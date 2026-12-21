import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import {
  dynamicToolParts,
  reasoningParts,
  sourceParts,
  stepStartPart,
  textParts,
  toolParts,
} from '../../testing/ai-parts';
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

  it('renders reasoning, tool calls and sources in an assistant message', () => {
    const assistant: UIMessage = {
      id: 'a2',
      role: 'assistant',
      parts: [
        reasoningParts.done,
        toolParts['output-available'],
        dynamicToolParts['input-available'],
        textParts.done,
        sourceParts.url,
        sourceParts.document,
        stepStartPart,
      ],
    };

    render(<Chat messages={[assistant]} />);

    expect(screen.getByRole('button', { name: 'Thought' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /getWeather/ })).toBeInTheDocument();
    expect(screen.getByText('lookup_order')).toBeInTheDocument();
    expect(screen.getByText(textParts.done.text)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Used 1 sources' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Kraków forecast/ })).toBeInTheDocument();
    expect(screen.queryByText('Weather data policy')).toBeNull();
  });

  it('forwards tool approval decisions to the chat handlers', async () => {
    const onApprove = vi.fn();
    const onDeny = vi.fn();
    const user = userEvent.setup();
    const assistant: UIMessage = {
      id: 'a3',
      role: 'assistant',
      parts: [toolParts['approval-requested']],
    };

    const { unmount } = render(<Chat messages={[assistant]} onApprove={onApprove} />);

    await user.click(screen.getByRole('button', { name: 'Approve' }));
    expect(onApprove).toHaveBeenCalledWith({ id: 'approval_getWeather' });

    unmount();

    render(<Chat messages={[assistant]} onDeny={onDeny} />);

    await user.type(screen.getByLabelText('Reason for declining (optional)'), 'Not my location.');
    await user.click(screen.getByRole('button', { name: 'Decline' }));

    expect(onDeny).toHaveBeenCalledWith({
      id: 'approval_getWeather',
      reason: 'Not my location.',
    });
  });

  it('ignores parts it does not render', () => {
    const assistant: UIMessage = {
      id: 'a4',
      role: 'assistant',
      parts: [stepStartPart],
    };

    const { container } = render(<Chat messages={[assistant]} />);

    expect(container.querySelector('[data-slot="response"]')).toBeNull();
    expect(container.querySelector('[data-slot="reasoning"]')).toBeNull();
    expect(container.querySelector('[data-slot="tool"]')).toBeNull();
    expect(container.querySelector('[data-slot="sources"]')).toBeNull();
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
