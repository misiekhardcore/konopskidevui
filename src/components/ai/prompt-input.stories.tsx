import * as React from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { PromptInput, type PromptInputProps } from './prompt-input';
import { Suggestion } from './suggestion';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'AI/PromptInput',
  component: PromptInput,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A chat composer: the draft is the app’s state, Enter submits and Shift+Enter inserts a newline, the send control becomes stop while the answer streams, and files chosen or pasted are previewed as attachments and handed back as browser `File`s. With `queue`, stop and send both show while `submitted` or `streaming` so the app can queue a prompt through `onSubmit`. The textarea grows with its content up to a limit and then scrolls. With `voiceInput`, the microphone toggles the app’s dictation: while `listening`, it shows the listening icon and the textarea is read-only. An optional `hint` renders under the field and describes the textarea and microphone.',
      },
    },
  },
  argTypes: {
    value: { control: false, table: { category: 'Data' } },
    onValueChange: { control: false, table: { category: 'Handlers' } },
    onSubmit: { control: false, table: { category: 'Handlers' } },
    onStop: { control: false, table: { category: 'Handlers' } },
    status: {
      control: 'inline-radio',
      options: ['ready', 'submitted', 'streaming', 'error'],
      description: 'The chat status; `streaming` replaces send with stop unless queue mode is on.',
      table: { category: 'State', defaultValue: { summary: 'ready' } },
    },
    queue: {
      control: 'boolean',
      description:
        'Keeps send beside stop while `submitted` or `streaming`, so the app can queue a prompt. The composer only calls `onSubmit`; the app owns the queue.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    maxHeight: {
      control: { type: 'number' },
      description: 'The height the textarea grows to before it scrolls, in pixels.',
      table: { category: 'Layout', defaultValue: { summary: '200' } },
    },
    voiceInput: {
      control: 'boolean',
      description:
        'Adds a microphone. The composer never records: the app starts its own recorder from `onListeningChange` and appends the text through `onValueChange`. Leave it out when the browser has no `SpeechRecognition`, so no microphone renders.',
      table: { category: 'Speech', defaultValue: { summary: 'false' } },
    },
    listening: {
      control: 'boolean',
      description:
        'Whether the app is dictating. Controlled like the draft, so the button follows the recorder rather than guessing. While true, the textarea is read-only and the microphone shows the listening icon.',
      table: { category: 'Speech', defaultValue: { summary: 'false' } },
    },
    onListeningChange: { control: false, table: { category: 'Handlers' } },
    readAloud: {
      control: 'boolean',
      description:
        'Whether responses are read aloud automatically. Controlled by the app; providing `onReadAloudChange` renders the speaker.',
      table: { category: 'Speech', defaultValue: { summary: 'false' } },
    },
    onReadAloudChange: { control: false, table: { category: 'Handlers' } },
    hint: {
      control: 'text',
      description:
        'A line under the composer, linked to the textarea and microphone through `aria-describedby`. The app supplies the text, such as an unsupported reason or a dictation error.',
      table: { category: 'Content' },
    },
    labels: { control: 'object', table: { category: 'Content' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: {
    value: '',
    onValueChange: fn(),
    onSubmit: fn(),
    onStop: fn(),
    onListeningChange: fn(),
    onReadAloudChange: fn(),
    status: 'ready',
    queue: false,
    maxHeight: 200,
    voiceInput: false,
    hint: '',
  },
});

/**
 * The draft, the send result and the stop request live in the app, so each
 * playground story is the same small harness an app would write.
 */
function ComposerPlayground({
  status,
  queue,
  maxHeight,
  labels,
  onValueChange,
  onSubmit,
  onStop,
  voiceInput,
  readAloud,
  onListeningChange,
  onReadAloudChange,
  hint,
}: PromptInputProps) {
  const [value, setValue] = React.useState('');
  const [sent, setSent] = React.useState('');
  const [sentFiles, setSentFiles] = React.useState(0);
  // The speaker is opt-in twice over: the app asks for one by owning the state,
  // and the app does the speaking, because only the app has the responses.
  const [autoRead, setAutoRead] = React.useState(readAloud ?? false);
  const speaker =
    readAloud === undefined
      ? {}
      : {
          readAloud: autoRead,
          onReadAloudChange: (next: boolean) => {
            setAutoRead(next);
            onReadAloudChange?.(next);
          },
        };
  // The composer renders the microphone but cannot record, so the harness owns
  // the state a real app would drive its recorder from.
  const [dictating, setDictating] = React.useState(false);
  const microphone = voiceInput
    ? {
        listening: dictating,
        onListeningChange: (next: boolean) => {
          setDictating(next);
          onListeningChange?.(next);
        },
      }
    : {};

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <PromptInput
        value={value}
        onValueChange={(next) => {
          setValue(next);
          onValueChange(next);
        }}
        onSubmit={(submission) => {
          setSent(submission.text);
          setSentFiles(submission.files.length);
          setValue('');
          onSubmit(submission);
        }}
        onStop={onStop}
        status={status}
        queue={queue}
        maxHeight={maxHeight}
        labels={labels}
        hint={hint}
        voiceInput={voiceInput}
        {...microphone}
        {...speaker}
      />
      {sent ? (
        <p data-slot="sent-prompt" className="text-sm text-muted-foreground">
          Sent: {sent}
          {sentFiles > 0 ? ` (${sentFiles} ${sentFiles === 1 ? 'file' : 'files'})` : ''}
        </p>
      ) : null}
    </div>
  );
}

/**
 * The AI SDK suggestion pattern: a suggestion click fills the draft, then Enter
 * sends it through the same composer.
 */
function SuggestionComposer({
  onValueChange,
  onSubmit,
}: Pick<PromptInputProps, 'onValueChange' | 'onSubmit'>) {
  const [value, setValue] = React.useState('');
  const [sent, setSent] = React.useState('');

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <Suggestion
        suggestions={['Summarise the release notes', 'Find the failing test']}
        onSelect={(suggestion) => {
          setValue(suggestion);
          onValueChange(suggestion);
        }}
      />
      <PromptInput
        value={value}
        onValueChange={(next) => {
          setValue(next);
          onValueChange(next);
        }}
        onSubmit={(submission) => {
          setSent(submission.text);
          setValue('');
          onSubmit(submission);
        }}
      />
      {sent ? <p className="text-sm text-muted-foreground">Sent: {sent}</p> : null}
    </div>
  );
}

/** Enter submits the draft, and the app clears it. */
export const Default = meta.story({
  // The one composition Chromatic snapshots for this component.
  parameters: { chromatic: { disableSnapshot: false } },
  render: (args) => <ComposerPlayground {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByRole('textbox', { name: 'Message' });

    await userEvent.type(textarea, 'Forecast for Kraków?');
    await expect(canvas.getByRole('button', { name: 'Send message' })).toBeEnabled();

    await userEvent.keyboard('{Enter}');

    await expect(canvas.getByText('Sent: Forecast for Kraków?')).toBeInTheDocument();
    await expect(textarea).toHaveValue('');
  },
});

/** Shift+Enter is a newline, so a prompt can be more than one line. */
export const Multiline = meta.story({
  render: (args) => <ComposerPlayground {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByRole('textbox', { name: 'Message' });

    await userEvent.type(textarea, 'First line');
    await userEvent.keyboard('{Shift>}{Enter}{/Shift}');
    await userEvent.keyboard('Second line');

    await expect(textarea).toHaveValue('First line\nSecond line');
    await expect(canvas.queryByText(/^Sent:/)).toBeNull();
  },
});

/** While the answer streams, the send control is a stop control instead. */
export const Streaming = meta.story({
  args: { status: 'streaming', onStop: fn() },
  render: (args) => <ComposerPlayground {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const stop = canvas.getByRole('button', { name: 'Stop generating' });

    await expect(canvas.queryByRole('button', { name: 'Send message' })).toBeNull();

    await userEvent.click(stop);

    await expect(args.onStop).toHaveBeenCalledOnce();
  },
});

/**
 * With queue mode on while idle, send behaves as it does today: the send control
 * is enabled only for a non-space draft, and the queue label appears only while busy.
 */
export const QueueIdle = meta.story({
  args: { queue: true },
  render: (args) => <ComposerPlayground {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByRole('textbox', { name: 'Message' });

    await expect(canvas.getByRole('button', { name: 'Send message' })).toBeDisabled();

    await userEvent.type(textarea, 'Queue mode idle');

    await expect(canvas.getByRole('button', { name: 'Send message' })).toBeEnabled();
    await expect(canvas.queryByRole('button', { name: 'Stop generating' })).toBeNull();
    await expect(canvas.queryByRole('button', { name: 'Queue prompt' })).toBeNull();

    await userEvent.click(canvas.getByRole('button', { name: 'Send message' }));

    await expect(canvas.getByText('Sent: Queue mode idle')).toBeInTheDocument();
  },
});

/**
 * While busy in queue mode, stop and send both render: send is named by the
 * queue label, calls `onSubmit`, and leaves stopping to the stop control.
 */
export const QueueBusy = meta.story({
  args: { queue: true, status: 'streaming', onStop: fn() },
  render: (args) => <ComposerPlayground {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByRole('textbox', { name: 'Message' });

    await userEvent.type(textarea, 'Queue this next');

    await expect(canvas.getByRole('button', { name: 'Stop generating' })).toBeInTheDocument();
    await expect(canvas.queryByRole('button', { name: 'Send message' })).toBeNull();
    await expect(canvas.getByRole('button', { name: 'Queue prompt' })).toBeEnabled();

    await userEvent.click(canvas.getByRole('button', { name: 'Queue prompt' }));

    await expect(canvas.getByText('Sent: Queue this next')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Stop generating' }));
    await expect(args.onStop).toHaveBeenCalledOnce();
  },
});

/** With an empty or whitespace draft, the queue send stays disabled while busy. */
export const QueueEmptyDraft = meta.story({
  args: { queue: true, status: 'streaming', onStop: fn() },
  render: (args) => <ComposerPlayground {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByRole('textbox', { name: 'Message' });

    await expect(canvas.getByRole('button', { name: 'Queue prompt' })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'Stop generating' })).toBeInTheDocument();

    await userEvent.type(textarea, '   ');

    await expect(canvas.getByRole('button', { name: 'Queue prompt' })).toBeDisabled();
  },
});

/**
 * Opt-in speech controls: a microphone that toggles the app's dictation and a
 * speaker that toggles whether the app reads its responses aloud. Both exist
 * here because the story owns their state; recording and speaking belong to the
 * app, which is free to use any recognizer or voice it likes.
 */
export const VoiceAndReadAloud = meta.story({
  args: { voiceInput: true, readAloud: false },
  render: (args) => <ComposerPlayground {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const off = canvas.getByRole('button', { name: 'Read responses aloud' });

    await expect(off).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(off);

    await expect(
      canvas.getByRole('button', { name: 'Stop reading responses aloud' }),
    ).toHaveAttribute('aria-pressed', 'true');

    // The microphone appears without any browser speech API: the app records.
    await userEvent.click(canvas.getByRole('button', { name: 'Start voice input' }));

    await expect(canvas.getByRole('button', { name: 'Stop voice input' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  },
});

/**
 * While dictation listens, the microphone shows `mic-audio-lines` and the
 * textarea is read-only, so the draft stays intact until the app commits words.
 */
export const Listening = meta.story({
  args: { voiceInput: true },
  render: (args) => <ComposerPlayground {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByRole('textbox', { name: 'Message' });

    await userEvent.type(textarea, 'Keep this draft');
    await userEvent.click(canvas.getByRole('button', { name: 'Start voice input' }));

    const stop = canvas.getByRole('button', { name: 'Stop voice input' });
    await expect(stop).toHaveAttribute('aria-pressed', 'true');
    await expect(stop.querySelector('.lucide-mic-audio-lines')).not.toBeNull();
    await expect(textarea).toHaveAttribute('readonly');
    await expect(textarea).toHaveValue('Keep this draft');

    await userEvent.click(stop);

    const idle = canvas.getByRole('button', { name: 'Start voice input' });
    await expect(idle.querySelector('.lucide-mic')).not.toBeNull();
    await expect(textarea).not.toHaveAttribute('readonly');
  },
});

/**
 * Without speech recognition the app leaves out `voiceInput`: no microphone
 * renders, and the hint gives the reason.
 */
export const UnsupportedVoice = meta.story({
  args: { hint: 'Voice input is not supported in this browser.' },
  render: (args) => <ComposerPlayground {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const hint = canvas.getByText('Voice input is not supported in this browser.');

    await expect(canvas.queryByRole('button', { name: /voice input/i })).toBeNull();
    await expect(hint).toHaveAttribute('data-slot', 'prompt-input-hint');
    await expect(canvas.getByRole('textbox', { name: 'Message' })).toHaveAttribute(
      'aria-describedby',
      hint.id,
    );
  },
});

/** The app owns a dictation error message from the recognizer. */
export const DictationError = meta.story({
  args: { voiceInput: true, hint: 'We could not reach the speech service.' },
  render: (args) => <ComposerPlayground {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const hint = canvas.getByText('We could not reach the speech service.');
    const microphone = canvas.getByRole('button', { name: 'Start voice input' });

    await expect(microphone).toHaveAttribute('aria-describedby', hint.id);
    await expect(canvas.getByRole('textbox', { name: 'Message' })).toHaveAttribute(
      'aria-describedby',
      hint.id,
    );
  },
});

/** A suggestion click fills the draft, and submitting hands text and files to the app. */
export const WithSuggestions = meta.story({
  render: (args) => (
    <SuggestionComposer onValueChange={args.onValueChange} onSubmit={args.onSubmit} />
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByRole('textbox', { name: 'Message' });

    await userEvent.click(canvas.getByRole('button', { name: 'Summarise the release notes' }));
    await expect(textarea).toHaveValue('Summarise the release notes');
    await expect(args.onValueChange).toHaveBeenCalledWith('Summarise the release notes');

    await userEvent.click(textarea);
    await userEvent.keyboard('{Enter}');
    await expect(args.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ text: 'Summarise the release notes' }),
    );
  },
});

/** A submitted attachment arrives as the `files` a `sendMessage` call takes. */
export const SubmittingAttachments = meta.story({
  render: (args) => <ComposerPlayground {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const picker = canvasElement.querySelector('input[type="file"]');
    const file = new File(['release notes'], 'notes.txt', { type: 'text/plain' });

    await userEvent.upload(picker as HTMLInputElement, file);
    await userEvent.type(canvas.getByRole('textbox', { name: 'Message' }), 'Summarise this');
    await userEvent.click(canvas.getByRole('button', { name: 'Send message' }));

    await expect(args.onSubmit).toHaveBeenCalledOnce();
    await expect(canvas.getByText('Sent: Summarise this (1 file)')).toBeInTheDocument();
  },
});

/** Files chosen from the picker preview through `Attachment` and can be removed. */
export const Attachments = meta.story({
  render: (args) => <ComposerPlayground {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const picker = canvasElement.querySelector('input[type="file"]');
    const image = new File([new Uint8Array([137, 80, 78, 71])], 'cover.png', {
      type: 'image/png',
    });

    await userEvent.upload(picker as HTMLInputElement, image);

    await expect(canvas.getByText('cover.png')).toBeInTheDocument();
    await expect(canvas.getByRole('group', { name: 'Attachments' })).toBeInTheDocument();

    const preview = canvasElement.querySelector('[data-slot="attachment-media"] img');
    await expect(preview?.getAttribute('src')?.startsWith('blob:')).toBe(true);

    await userEvent.click(canvas.getByRole('button', { name: 'Remove cover.png' }));

    await expect(canvas.queryByText('cover.png')).toBeNull();
  },
});

/** The textarea grows with the draft, then stops at `maxHeight` and scrolls. */
export const GrowsThenScrolls = meta.story({
  args: { maxHeight: 120 },
  render: (args) => <ComposerPlayground {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByRole('textbox', { name: 'Message' });

    await expect(textarea.clientHeight).toBeLessThan(120);

    const lines = Array.from({ length: 12 }, (_, line) => `Line ${line}`);
    await userEvent.type(textarea, lines.map((line) => `${line}{Shift>}{Enter}{/Shift}`).join(''));

    // `max-height` is a border-box height, so the client box stays just under it.
    await waitFor(() => expect(textarea.clientHeight).toBeLessThanOrEqual(120));
    await expect(textarea.clientHeight).toBeGreaterThan(100);
    await expect(textarea.scrollHeight).toBeGreaterThan(textarea.clientHeight);
  },
});

/** Every string is a label, so the composer can be translated. */
export const CustomLabels = meta.story({
  args: {
    labels: {
      message: 'Wiadomość',
      send: 'Wyślij wiadomość',
      stop: 'Zatrzymaj generowanie',
      queue: 'Dodaj do kolejki',
      attach: 'Dołącz pliki',
      attachments: 'Załączniki',
      remove: 'Usuń {name}',
      voice: 'Rozpocznij dyktowanie',
      stopVoice: 'Zatrzymaj dyktowanie',
      read: 'Czytaj odpowiedzi na głos',
      stopReading: 'Przestań czytać odpowiedzi',
    },
  },
  render: (args) => <ComposerPlayground {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('textbox', { name: 'Wiadomość' })).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'Dołącz pliki' })).toBeInTheDocument();
  },
});
