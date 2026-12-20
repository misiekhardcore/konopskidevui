import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { MessageFooter } from '../ui/message';
import { Message, MessageAction, MessageContent } from './message';

describe('Message', () => {
  it('renders a user message as an end-aligned muted bubble', () => {
    const { container } = render(
      <Message from="user">
        <MessageContent>Hello there</MessageContent>
      </Message>,
    );

    const message = container.querySelector('[data-slot="message"]');
    const bubble = container.querySelector('[data-slot="bubble"]');

    expect(message).toHaveAttribute('data-from', 'user');
    expect(message).toHaveAttribute('data-align', 'end');
    expect(bubble).toHaveTextContent('Hello there');
    expect(bubble).toHaveAttribute('data-align', 'end');
    expect(bubble).toHaveAttribute('data-variant', 'muted');
  });

  it('renders an assistant message as a plain column without a bubble', () => {
    const { container } = render(
      <Message from="assistant">
        <MessageContent>
          <p>The answer</p>
        </MessageContent>
      </Message>,
    );

    const message = container.querySelector('[data-slot="message"]');

    expect(message).toHaveAttribute('data-from', 'assistant');
    expect(message).toHaveAttribute('data-align', 'start');
    expect(container.querySelector('[data-slot="bubble"]')).toBeNull();
    expect(screen.getByText('The answer')).toBeInTheDocument();
  });

  it('keeps a user message footer under the bubble, not inside it', () => {
    const { container } = render(
      <Message from="user">
        <MessageContent>
          Hello there
          <MessageFooter>Sent</MessageFooter>
        </MessageContent>
      </Message>,
    );

    const content = container.querySelector<HTMLElement>('[data-slot="message-content"]');
    const bubble = container.querySelector<HTMLElement>('[data-slot="bubble"]');
    const footer = container.querySelector<HTMLElement>('[data-slot="message-footer"]');

    expect(footer?.parentElement).toBe(content);
    expect(bubble).not.toContainElement(footer);
    expect(bubble).toHaveTextContent('Hello there');
    expect(bubble).not.toHaveTextContent('Sent');
  });

  it('lets the caller override the side the role picks', () => {
    const { container } = render(
      <Message from="user" align="start">
        <MessageContent>Hello</MessageContent>
      </Message>,
    );

    expect(container.querySelector('[data-slot="message"]')).toHaveAttribute('data-align', 'start');
  });

  it('forwards wrapper props to the message root', () => {
    render(
      <Message from="assistant" role="article" aria-label="Assistant message">
        <MessageContent>Answer</MessageContent>
      </Message>,
    );

    expect(screen.getByRole('article', { name: 'Assistant message' })).toBeInTheDocument();
  });
});

describe('MessageAction', () => {
  it('renders an icon button named by its label', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(
      <MessageAction label="Copy" onClick={onClick}>
        <span aria-hidden="true">icon</span>
      </MessageAction>,
    );

    const button = screen.getByRole('button', { name: 'Copy' });
    expect(button).toHaveAttribute('data-slot', 'message-action');
    await user.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('passes button state through', () => {
    render(
      <MessageAction label="Good response" aria-pressed="true" disabled>
        <span aria-hidden="true">icon</span>
      </MessageAction>,
    );

    const button = screen.getByRole('button', { name: 'Good response' });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toBeDisabled();
  });

  it('uses the label as the accessible name for each action', () => {
    render(
      <MessageAction label="Retry">
        <span aria-hidden="true">icon</span>
      </MessageAction>,
    );

    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });
});
