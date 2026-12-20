import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Chat } from './chat';

import type { UIMessage } from 'ai';

const messages: UIMessage[] = [
  {
    id: 'u1',
    role: 'user',
    parts: [{ type: 'text', text: 'Which package managers are installed?', state: 'done' }],
  },
  {
    id: 'a1',
    role: 'assistant',
    parts: [{ type: 'text', text: 'Node 24 and npm 11 are installed.', state: 'done' }],
  },
];

describe('Chat', () => {
  it('shows the empty prompt when there are no messages', () => {
    render(<Chat messages={[]} />);

    expect(screen.getByText('What should we build?')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Message' })).toBeInTheDocument();
  });

  it('renders user and assistant messages under the header', () => {
    render(<Chat messages={messages} title="Project thread" description="Ask the agent." />);

    expect(screen.getByText('Project thread')).toBeInTheDocument();
    expect(screen.getByText('Ask the agent.')).toBeInTheDocument();
    expect(screen.getByText('Which package managers are installed?')).toBeInTheDocument();
    expect(screen.getByText('Node 24 and npm 11 are installed.')).toBeInTheDocument();
  });

  it('sends the typed text and clears the draft', async () => {
    const onSend = vi.fn();
    const user = userEvent.setup();
    render(<Chat messages={[]} onSend={onSend} />);

    const textbox = screen.getByRole('textbox', { name: 'Message' });
    await user.type(textbox, 'Fix the build');
    await user.click(screen.getByRole('button', { name: 'Send message' }));

    expect(onSend).toHaveBeenCalledWith(expect.objectContaining({ text: 'Fix the build' }));
    expect(textbox).toHaveValue('');
  });

  it('resets the conversation and disables reset while streaming', async () => {
    const onReset = vi.fn();
    const onStop = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(<Chat messages={messages} onReset={onReset} />);

    await user.click(screen.getByRole('button', { name: 'Reset conversation' }));
    expect(onReset).toHaveBeenCalledOnce();

    rerender(<Chat messages={messages} status="streaming" onReset={onReset} onStop={onStop} />);
    expect(screen.getByRole('button', { name: 'Reset conversation' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Stop generating' })).toBeInTheDocument();
  });

  it('uses translated copy when supplied', () => {
    render(
      <Chat
        messages={[]}
        labels={{
          title: 'Nowy wątek',
          description: 'Opisz zmianę.',
          reset: 'Wyczyść',
          emptyTitle: 'Co zbudujemy?',
          emptyDescription: 'Napisz wiadomość.',
        }}
        onReset={() => {}}
      />,
    );

    expect(screen.getByText('Nowy wątek')).toBeInTheDocument();
    expect(screen.getByText('Co zbudujemy?')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Wyczyść' })).toBeInTheDocument();
  });
});
