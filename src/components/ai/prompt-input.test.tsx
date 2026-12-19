import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PromptInput } from './prompt-input';

import type { PromptInputProps } from './prompt-input';

/**
 * The composer is controlled, so every suite drives it through the same
 * stateful harness an app would write: `onValueChange` is the only way the
 * value moves.
 */
function Composer(props: Partial<PromptInputProps> & Pick<PromptInputProps, 'onSubmit'>) {
  const [value, setValue] = React.useState(props.value ?? '');

  return (
    <PromptInput
      {...props}
      value={value}
      onValueChange={(next) => {
        setValue(next);
        props.onValueChange?.(next);
      }}
    />
  );
}

/**
 * jsdom has no object URLs, so both halves are stubbed and the URLs are
 * readable: every assertion about revocation can then name the URL it expects.
 */
function stubObjectUrls() {
  const createObjectURL = vi.fn((file: File) => `blob:${file.name}`);
  const revokeObjectURL = vi.fn();
  const original = {
    createObjectURL: URL.createObjectURL,
    revokeObjectURL: URL.revokeObjectURL,
  };

  URL.createObjectURL = createObjectURL;
  URL.revokeObjectURL = revokeObjectURL;

  return {
    createObjectURL,
    revokeObjectURL,
    restore() {
      URL.createObjectURL = original.createObjectURL;
      URL.revokeObjectURL = original.revokeObjectURL;
    },
  };
}

let objectUrls: ReturnType<typeof stubObjectUrls>;

beforeEach(() => {
  objectUrls = stubObjectUrls();
});

afterEach(() => {
  objectUrls.restore();
});

const notes = () => new File(['notes'], 'notes.txt', { type: 'text/plain' });
const cover = () => new Uint8Array([137, 80, 78, 71]);

function fileInput(container: HTMLElement) {
  const input = container.querySelector('input[type="file"]');

  if (!(input instanceof HTMLInputElement)) throw new Error('the composer has no file input');

  return input;
}

describe('PromptInput', () => {
  it('submits the typed text on Enter and leaves the value to the app', async () => {
    const onSubmit = vi.fn();
    render(<Composer onSubmit={onSubmit} />);

    const textarea = screen.getByRole('textbox', { name: 'Message' });
    await userEvent.type(textarea, 'Forecast for Kraków?');
    await userEvent.keyboard('{Enter}');

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      text: 'Forecast for Kraków?',
      files: [],
    });
    expect(textarea).toHaveValue('Forecast for Kraków?');
  });

  it('inserts a newline on Shift+Enter instead of submitting', async () => {
    const onSubmit = vi.fn();
    render(<Composer onSubmit={onSubmit} />);

    const textarea = screen.getByRole('textbox', { name: 'Message' });
    await userEvent.type(textarea, 'First line');
    await userEvent.keyboard('{Shift>}{Enter}{/Shift}');
    await userEvent.keyboard('Second line');

    expect(onSubmit).not.toHaveBeenCalled();
    expect(textarea).toHaveValue('First line\nSecond line');
  });

  it('does not submit empty or whitespace-only input', async () => {
    const onSubmit = vi.fn();
    render(<Composer onSubmit={onSubmit} />);

    const textarea = screen.getByRole('textbox', { name: 'Message' });
    expect(screen.getByRole('button', { name: 'Send message' })).toBeDisabled();

    await userEvent.type(textarea, '   ');
    await userEvent.keyboard('{Enter}');
    await userEvent.click(screen.getByRole('button', { name: 'Send message' }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Send message' })).toBeDisabled();
  });

  it('stops the stream instead of submitting while the status is streaming', async () => {
    const onSubmit = vi.fn();
    const onStop = vi.fn();
    render(<Composer onSubmit={onSubmit} onStop={onStop} status="streaming" value="Hello" />);

    expect(screen.queryByRole('button', { name: 'Send message' })).not.toBeInTheDocument();

    const stop = screen.getByRole('button', { name: 'Stop generating' });
    expect(stop.className).toContain('bg-destructive');

    await userEvent.click(stop);

    expect(onStop).toHaveBeenCalledOnce();

    await userEvent.type(screen.getByRole('textbox', { name: 'Message' }), '{Enter}');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('previews chosen files through the attachment component', async () => {
    const { container } = render(<Composer onSubmit={vi.fn()} />);

    await userEvent.upload(fileInput(container), [
      new File([cover()], 'cover.png', { type: 'image/png' }),
      notes(),
    ]);

    expect(screen.getByText('cover.png')).toBeInTheDocument();
    expect(screen.getByText('image/png · 4 B')).toBeInTheDocument();
    expect(screen.getByText('notes.txt')).toBeInTheDocument();
    expect(screen.getByText('text/plain · 5 B')).toBeInTheDocument();

    // An image preview is the attachment's own media box, filled by an object URL.
    const preview = container.querySelector('[data-slot="attachment-media"] img');
    expect(preview).toHaveAttribute('src', 'blob:cover.png');
  });

  it('opens the file picker from the attach control', async () => {
    const open = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => {});
    render(<Composer onSubmit={vi.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: 'Attach files' }));

    expect(open).toHaveBeenCalledOnce();
    open.mockRestore();
  });

  it('leaves the attachments alone when the picker is cancelled', () => {
    const { container } = render(<Composer onSubmit={vi.fn()} />);

    fireEvent.change(fileInput(container));

    expect(screen.queryByRole('group', { name: 'Attachments' })).not.toBeInTheDocument();
  });

  it('accepts a pasted file as an attachment', async () => {
    render(<Composer onSubmit={vi.fn()} />);

    fireEvent.paste(screen.getByRole('textbox', { name: 'Message' }), {
      clipboardData: { files: [notes()] },
    });

    expect(screen.getByText('notes.txt')).toBeInTheDocument();
  });

  it('removes an attachment and revokes the object URL it previewed with', async () => {
    const { container } = render(<Composer onSubmit={vi.fn()} />);

    await userEvent.upload(fileInput(container), notes());
    await userEvent.click(screen.getByRole('button', { name: 'Remove notes.txt' }));

    expect(screen.queryByText('notes.txt')).not.toBeInTheDocument();
    expect(objectUrls.revokeObjectURL).toHaveBeenCalledExactlyOnceWith('blob:notes.txt');
  });

  it('reports submitted attachments as browser files and clears the previews', async () => {
    const onSubmit = vi.fn();
    const { container } = render(<Composer onSubmit={onSubmit} />);
    const file = notes();

    await userEvent.upload(fileInput(container), file);
    await userEvent.type(screen.getByRole('textbox', { name: 'Message' }), 'Summarise this');
    await userEvent.click(screen.getByRole('button', { name: 'Send message' }));

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      text: 'Summarise this',
      files: [file],
    });
    expect(screen.queryByText('notes.txt')).not.toBeInTheDocument();
    expect(objectUrls.revokeObjectURL).toHaveBeenCalledWith('blob:notes.txt');
  });

  it('revokes every object URL it created when it unmounts', async () => {
    const { container, unmount } = render(<Composer onSubmit={vi.fn()} />);

    await userEvent.upload(fileInput(container), [
      new File([cover()], 'cover.png', { type: 'image/png' }),
      notes(),
    ]);
    unmount();

    expect(objectUrls.revokeObjectURL).toHaveBeenCalledWith('blob:cover.png');
    expect(objectUrls.revokeObjectURL).toHaveBeenCalledWith('blob:notes.txt');
  });

  it('stops the textarea growing at the max height it is given', () => {
    const { unmount } = render(<Composer onSubmit={vi.fn()} />);
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveStyle({ maxHeight: '200px' });
    unmount();

    render(<Composer onSubmit={vi.fn()} maxHeight={320} />);
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveStyle({ maxHeight: '320px' });
  });

  it('ignores Enter while an input method is still composing', () => {
    const onSubmit = vi.fn();
    render(<Composer onSubmit={onSubmit} value="こんにち" />);

    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Message' }), {
      key: 'Enter',
      isComposing: true,
    });

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('stays usable with the keyboard alone', async () => {
    render(<Composer onSubmit={vi.fn()} value="Hello" />);

    await userEvent.tab();
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveFocus();

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Attach files' })).toHaveFocus();

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Send message' })).toHaveFocus();
  });

  it('takes a label for every control, so the composer can be translated', () => {
    render(
      <Composer
        onSubmit={vi.fn()}
        value="Dzień dobry"
        labels={{
          message: 'Wiadomość',
          send: 'Wyślij wiadomość',
          attach: 'Dołącz pliki',
          attachments: 'Załączniki',
          remove: 'Usuń {name}',
        }}
      />,
    );

    expect(screen.getByRole('textbox', { name: 'Wiadomość' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Dołącz pliki' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Wyślij wiadomość' })).toBeInTheDocument();
  });

  it('names an attachment group and its remove action', async () => {
    const { container } = render(<Composer onSubmit={vi.fn()} />);

    await userEvent.upload(fileInput(container), notes());

    expect(screen.getByRole('group', { name: 'Attachments' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove notes.txt' })).toBeInTheDocument();
  });

  it('describes a file without a media type by its size alone', async () => {
    const { container } = render(<Composer onSubmit={vi.fn()} />);

    await userEvent.upload(fileInput(container), new File([new Uint8Array(2048)], 'archive.bin'));

    expect(screen.getByText('File · 2 KB')).toBeInTheDocument();
  });

  it('still previews an attachment where the browser has no object URLs', async () => {
    URL.createObjectURL = undefined as unknown as typeof URL.createObjectURL;
    const { container } = render(<Composer onSubmit={vi.fn()} />);

    await userEvent.upload(
      fileInput(container),
      new File([cover()], 'cover.png', { type: 'image/png' }),
    );

    expect(screen.getByText('cover.png')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Remove cover.png' }));
    expect(screen.queryByText('cover.png')).not.toBeInTheDocument();
    expect(objectUrls.revokeObjectURL).not.toHaveBeenCalled();
  });

  it('leaves a text-only paste alone', async () => {
    render(<Composer onSubmit={vi.fn()} />);

    fireEvent.paste(screen.getByRole('textbox', { name: 'Message' }), {
      clipboardData: { files: [] },
    });

    expect(screen.queryByRole('group', { name: 'Attachments' })).not.toBeInTheDocument();
  });
});

describe('PromptInput voice toggle', () => {
  it('shows no microphone unless the app asks for one', () => {
    render(<Composer onSubmit={vi.fn()} />);

    expect(screen.queryByRole('button', { name: /voice input/i })).not.toBeInTheDocument();
  });

  it('shows the microphone without any browser speech API', () => {
    render(<Composer onSubmit={vi.fn()} voiceInput />);

    // The composer carries no recognition of its own: the app records.
    expect('SpeechRecognition' in window).toBe(false);
    expect('webkitSpeechRecognition' in window).toBe(false);
    expect(screen.getByRole('button', { name: 'Start voice input' })).toBeInTheDocument();
  });

  it('turns the microphone into a stop control once the app is listening', async () => {
    const onListeningChange = vi.fn();
    render(<Composer onSubmit={vi.fn()} voiceInput onListeningChange={onListeningChange} />);

    const microphone = screen.getByRole('button', { name: 'Start voice input' });
    expect(microphone).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(microphone);

    expect(onListeningChange).toHaveBeenCalledExactlyOnceWith(true);
    expect(screen.getByRole('button', { name: 'Stop voice input' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('asks the app to stop when the microphone is pressed again', async () => {
    const onListeningChange = vi.fn();
    render(<Composer onSubmit={vi.fn()} voiceInput onListeningChange={onListeningChange} />);

    await userEvent.click(screen.getByRole('button', { name: 'Start voice input' }));
    await userEvent.click(screen.getByRole('button', { name: 'Stop voice input' }));

    expect(onListeningChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole('button', { name: 'Start voice input' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it("follows the app's answer instead of toggling itself", async () => {
    const onListeningChange = vi.fn();
    render(
      <Composer
        onSubmit={vi.fn()}
        voiceInput
        listening={false}
        onListeningChange={onListeningChange}
      />,
    );

    const microphone = screen.getByRole('button', { name: 'Start voice input' });
    await userEvent.click(microphone);

    expect(onListeningChange).toHaveBeenCalledExactlyOnceWith(true);
    expect(microphone).toHaveAttribute('aria-pressed', 'false');
  });

  it('shows a session the app started somewhere else', () => {
    render(<Composer onSubmit={vi.fn()} voiceInput listening onListeningChange={() => {}} />);

    expect(screen.getByRole('button', { name: 'Stop voice input' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('shows the microphone while idle and the listening icon while listening', () => {
    const { rerender } = render(
      <Composer
        key="idle"
        onSubmit={vi.fn()}
        voiceInput
        listening={false}
        onListeningChange={() => {}}
      />,
    );

    const idle = screen.getByRole('button', { name: 'Start voice input' });
    expect(idle.querySelector('.lucide-mic')).not.toBeNull();
    expect(idle.querySelector('.lucide-mic-audio-lines')).toBeNull();

    rerender(
      <Composer
        key="listening"
        onSubmit={vi.fn()}
        voiceInput
        listening
        onListeningChange={() => {}}
      />,
    );

    const listening = screen.getByRole('button', { name: 'Stop voice input' });
    expect(listening.querySelector('.lucide-mic-audio-lines')).not.toBeNull();
    expect(listening.querySelector('.lucide-mic-off')).toBeNull();
  });

  it('makes the textarea read-only while listening without changing the draft', async () => {
    const onValueChange = vi.fn();
    const { unmount } = render(
      <Composer
        key="idle"
        onSubmit={vi.fn()}
        voiceInput
        listening={false}
        onListeningChange={() => {}}
        value="Drafting aloud"
        onValueChange={onValueChange}
      />,
    );

    const idle = screen.getByRole('textbox', { name: 'Message' });
    expect(idle).not.toHaveAttribute('readonly');
    unmount();

    render(
      <Composer
        key="listening"
        onSubmit={vi.fn()}
        voiceInput
        listening
        onListeningChange={() => {}}
        value="Drafting aloud"
        onValueChange={onValueChange}
      />,
    );

    const listening = screen.getByRole('textbox', { name: 'Message' });
    expect(listening).toHaveAttribute('readonly');
    expect(listening).toHaveValue('Drafting aloud');

    await userEvent.type(listening, ' edited');

    expect(onValueChange).not.toHaveBeenCalled();
    expect(listening).toHaveValue('Drafting aloud');
  });

  it('names the microphone through labels', () => {
    render(
      <Composer
        onSubmit={vi.fn()}
        voiceInput
        listening
        onListeningChange={() => {}}
        labels={{ voice: 'Rozpocznij dyktowanie', stopVoice: 'Zatrzymaj dyktowanie' }}
      />,
    );

    expect(screen.getByRole('button', { name: 'Zatrzymaj dyktowanie' })).toBeInTheDocument();
  });
});

describe('PromptInput hint', () => {
  it('renders the app’s hint and links the textarea and microphone to it', () => {
    render(
      <Composer
        onSubmit={vi.fn()}
        voiceInput
        hint="Voice input is not supported in this browser."
      />,
    );

    const hint = screen.getByText('Voice input is not supported in this browser.');
    expect(hint).toHaveAttribute('data-slot', 'prompt-input-hint');

    const textarea = screen.getByRole('textbox', { name: 'Message' });
    const microphone = screen.getByRole('button', { name: 'Start voice input' });
    expect(textarea).toHaveAttribute('aria-describedby', hint.id);
    expect(microphone).toHaveAttribute('aria-describedby', hint.id);
    expect(document.getElementById(hint.id)).toBe(hint);
  });

  it('renders the hint without a microphone when the app leaves out voiceInput', () => {
    const { container } = render(
      <Composer onSubmit={vi.fn()} hint="Voice input is not supported in this browser." />,
    );

    const hint = screen.getByText('Voice input is not supported in this browser.');
    expect(screen.queryByRole('button', { name: /voice input/i })).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveAttribute(
      'aria-describedby',
      hint.id,
    );
    expect(container.querySelector('[data-slot="prompt-input"]')).not.toHaveAttribute('hint');
  });

  it('leaves the textarea and microphone undescribed without a hint', () => {
    render(<Composer onSubmit={vi.fn()} voiceInput />);

    expect(screen.getByRole('textbox', { name: 'Message' })).not.toHaveAttribute(
      'aria-describedby',
    );
    expect(screen.getByRole('button', { name: 'Start voice input' })).not.toHaveAttribute(
      'aria-describedby',
    );
    expect(document.querySelector('[data-slot="prompt-input-hint"]')).toBeNull();
  });
});

describe('PromptInput read aloud toggle', () => {
  it('shows a muted speaker while reading aloud is off and a speaking one while it is on', async () => {
    const onReadAloudChange = vi.fn();
    const { rerender } = render(
      <Composer
        key="off"
        onSubmit={vi.fn()}
        readAloud={false}
        onReadAloudChange={onReadAloudChange}
      />,
    );

    const off = screen.getByRole('button', { name: 'Read responses aloud' });
    expect(off.querySelector('.lucide-volume-x')).not.toBeNull();
    expect(off).toHaveAttribute('aria-pressed', 'false');

    rerender(
      <Composer key="on" onSubmit={vi.fn()} readAloud onReadAloudChange={onReadAloudChange} />,
    );

    const on = screen.getByRole('button', { name: 'Stop reading responses aloud' });
    expect(on.querySelector('.lucide-volume-2')).not.toBeNull();
    expect(on).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(on);
    expect(onReadAloudChange).toHaveBeenCalledExactlyOnceWith(false);
  });
});

describe('PromptInput textarea ref', () => {
  it('hands the textarea to the app so it can read the selection and restore the caret', () => {
    const textareaRef = React.createRef<HTMLTextAreaElement>();
    render(<Composer onSubmit={vi.fn()} value="Hello" textareaRef={textareaRef} />);

    const textarea = screen.getByRole('textbox', { name: 'Message' });
    expect(textareaRef.current).toBe(textarea);

    textareaRef.current?.setSelectionRange(1, 2);
    expect(textareaRef.current?.selectionStart).toBe(1);
    expect(textareaRef.current?.selectionEnd).toBe(2);
  });
});

describe('PromptInput queue mode', () => {
  it('shows stop beside a queue send control while streaming, and submits through it', async () => {
    const onSubmit = vi.fn();
    const onStop = vi.fn();
    render(
      <Composer
        onSubmit={onSubmit}
        onStop={onStop}
        queue
        status="streaming"
        value="Queue this next"
      />,
    );

    const stop = screen.getByRole('button', { name: 'Stop generating' });
    expect(stop).toBeInTheDocument();
    expect(stop.className).toContain('bg-destructive');
    expect(screen.queryByRole('button', { name: 'Send message' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Queue prompt' }));

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      text: 'Queue this next',
      files: [],
    });
    expect(onStop).not.toHaveBeenCalled();
  });

  it('treats submitted as busy in queue mode', () => {
    render(
      <Composer onSubmit={vi.fn()} onStop={vi.fn()} queue status="submitted" value="Follow up" />,
    );

    expect(screen.getByRole('button', { name: 'Stop generating' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Queue prompt' })).toBeEnabled();
  });

  it('keeps send as today while ready or error in queue mode', () => {
    const { rerender } = render(
      <Composer onSubmit={vi.fn()} onStop={vi.fn()} queue status="ready" value="Hello" />,
    );

    expect(screen.getByRole('button', { name: 'Send message' })).toBeEnabled();
    expect(screen.queryByRole('button', { name: 'Stop generating' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Queue prompt' })).not.toBeInTheDocument();

    rerender(<Composer onSubmit={vi.fn()} onStop={vi.fn()} queue status="error" value="Hello" />);

    expect(screen.getByRole('button', { name: 'Send message' })).toBeEnabled();
    expect(screen.queryByRole('button', { name: 'Stop generating' })).not.toBeInTheDocument();
  });

  it('keeps today’s behavior without queue mode when submitted', () => {
    render(<Composer onSubmit={vi.fn()} onStop={vi.fn()} status="submitted" value="Hello" />);

    expect(screen.getByRole('button', { name: 'Send message' })).toBeEnabled();
    expect(screen.queryByRole('button', { name: 'Stop generating' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Queue prompt' })).not.toBeInTheDocument();
  });

  it('disables the queue send for an empty or whitespace-only draft', async () => {
    const onSubmit = vi.fn();
    const { rerender } = render(
      <Composer onSubmit={onSubmit} onStop={vi.fn()} queue status="streaming" value="" />,
    );

    expect(screen.getByRole('button', { name: 'Queue prompt' })).toBeDisabled();

    rerender(
      <Composer onSubmit={onSubmit} onStop={vi.fn()} queue status="streaming" value="   " />,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Queue prompt' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Message' }), '{Enter}');

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Queue prompt' })).toBeDisabled();
  });

  it('submits on Enter while busy in queue mode and keeps Shift+Enter as a newline', async () => {
    const onSubmit = vi.fn();
    const onStop = vi.fn();
    render(<Composer onSubmit={onSubmit} onStop={onStop} queue status="streaming" />);

    const textarea = screen.getByRole('textbox', { name: 'Message' });
    await userEvent.type(textarea, 'First line');
    await userEvent.keyboard('{Shift>}{Enter}{/Shift}');
    await userEvent.keyboard('Second line');

    expect(onSubmit).not.toHaveBeenCalled();
    expect(textarea).toHaveValue('First line\nSecond line');

    await userEvent.keyboard('{Enter}');

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      text: 'First line\nSecond line',
      files: [],
    });
    expect(onStop).not.toHaveBeenCalled();
  });

  it('names the queue control through labels', () => {
    render(
      <Composer
        onSubmit={vi.fn()}
        onStop={vi.fn()}
        queue
        status="streaming"
        value="Następny"
        labels={{ queue: 'Dodaj do kolejki' }}
      />,
    );

    expect(screen.getByRole('button', { name: 'Dodaj do kolejki' })).toBeEnabled();
    expect(screen.queryByRole('button', { name: 'Queue prompt' })).not.toBeInTheDocument();
  });
});

describe('PromptInput composition', () => {
  it('renders no form of its own, so the app can put it inside one', () => {
    const { container } = render(
      <form aria-label="Chat" onSubmit={(event) => event.preventDefault()}>
        <Composer onSubmit={vi.fn()} />
      </form>,
    );

    expect(container.querySelectorAll('form')).toHaveLength(1);
    expect(screen.getByRole('textbox', { name: 'Message' }).closest('form')).toBe(
      screen.getByRole('form', { name: 'Chat' }),
    );
  });

  it('leaves submission to the app, so the app can call a server action', async () => {
    const onSubmit = vi.fn();
    const submitEnclosingForm = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
      <form aria-label="Chat" onSubmit={submitEnclosingForm}>
        <Composer onSubmit={onSubmit} value="Hello" />
      </form>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Send message' }));

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ text: 'Hello', files: [] });
    expect(submitEnclosingForm).not.toHaveBeenCalled();
  });
});
