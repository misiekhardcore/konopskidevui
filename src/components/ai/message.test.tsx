import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { MessageAction } from './message';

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
