import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Queue } from './queue';

const todos = [
  { content: 'Read the theme tokens', status: 'completed' as const },
  { content: 'Add the dark variant', status: 'in_progress' as const },
  { content: 'Check the charts', status: 'pending' as const },
];

describe('Queue', () => {
  it('splits the tasks into open and completed sections', () => {
    render(<Queue todos={todos} />);

    expect(screen.getByRole('button', { name: '2 to do' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '1 completed' })).toBeInTheDocument();
    expect(screen.getByText('Add the dark variant')).toBeInTheDocument();
    expect(screen.getByText('Read the theme tokens')).toBeInTheDocument();
  });

  it('shimmers the task in progress only while streaming', () => {
    const { container, rerender } = render(<Queue todos={todos} streaming />);
    const running = container.querySelector('[data-slot="trace-line"][data-status="running"]');
    expect(running?.textContent).toContain('Add the dark variant');

    rerender(<Queue todos={todos} streaming={false} />);
    expect(container.querySelector('[data-slot="trace-line"][data-status="running"]')).toBeNull();
  });

  it('renders nothing when there are no tasks and translates the headings', () => {
    const { container, rerender } = render(<Queue todos={[]} />);
    expect(container).toBeEmptyDOMElement();

    rerender(
      <Queue todos={todos} labels={{ todo: '{count} zadań', completed: '{count} ukończonych' }} />,
    );
    expect(screen.getByRole('button', { name: '2 zadań' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '1 ukończonych' })).toBeInTheDocument();
  });
});
