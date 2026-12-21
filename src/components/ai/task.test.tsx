import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Task } from './task';

const steps = [
  { title: 'Read the theme', status: 'done' as const },
  { title: 'Add the variant', status: 'running' as const },
];

describe('Task', () => {
  it('opens while a step runs during streaming', () => {
    render(<Task title="Add dark mode" steps={steps} streaming />);

    const trigger = screen.getByRole('button', { name: 'Add dark mode' });
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Add the variant')).toBeInTheDocument();
    expect(document.querySelector('[data-slot="task"]')).toHaveAttribute('data-status', 'running');
  });

  it('folds when the steps finish', () => {
    render(
      <Task
        title="Add dark mode"
        steps={[steps[0], { ...steps[1], status: 'done' }]}
        streaming={false}
      />,
    );

    expect(screen.getByRole('button', { name: 'Add dark mode' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(document.querySelector('[data-slot="task"]')).toHaveAttribute('data-status', 'done');
  });

  it('reads a running step outside a stream as stopped and reports open changes', async () => {
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    const { container, rerender } = render(
      <Task title="Add dark mode" steps={steps} streaming={false} />,
    );

    expect(container.querySelector('[data-slot="task"]')).toHaveAttribute('data-status', 'error');

    rerender(<Task title="Add dark mode" steps={steps} open onOpenChange={onOpenChange} />);
    await user.click(screen.getByRole('button', { name: 'Add dark mode' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole('button', { name: 'Add dark mode' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });
});
