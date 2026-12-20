import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Confirmation } from './confirmation';

describe('Confirmation', () => {
  it('renders the title, description and status with both actions', async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const user = userEvent.setup();
    render(
      <Confirmation
        title="Run rm -rf dist?"
        description="The command runs in this project."
        status="is waiting for your approval"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );

    expect(screen.getByText('Run rm -rf dist?')).toBeInTheDocument();
    expect(screen.getByText('The command runs in this project.')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('is waiting for your approval');

    await user.click(screen.getByRole('button', { name: 'Approve' }));
    await user.click(screen.getByRole('button', { name: 'Deny' }));
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('disables both actions while the answer is pending', () => {
    render(<Confirmation title="Run" pending onConfirm={() => {}} onCancel={() => {}} />);

    expect(screen.getByRole('button', { name: 'Approve' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Deny' })).toBeDisabled();
  });

  it('renders no actions without handlers and translates the labels', () => {
    const { container } = render(<Confirmation title="Recorded" status="was approved" />);

    expect(screen.queryByRole('button')).toBeNull();
    expect(container.querySelector('[data-slot="confirmation-actions"]')).toBeNull();
  });

  it('uses translated action labels', () => {
    render(
      <Confirmation
        title="Run"
        labels={{ confirm: 'Zatwierdź', cancel: 'Odrzuć' }}
        onConfirm={() => {}}
        onCancel={() => {}}
      />,
    );

    expect(screen.getByRole('button', { name: 'Zatwierdź' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Odrzuć' })).toBeInTheDocument();
  });
});
