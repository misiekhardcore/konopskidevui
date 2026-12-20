import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Subagent } from './subagent';

describe('Subagent', () => {
  it('opens into its steps and report', () => {
    render(
      <Subagent title="Ran the research subagent" status="done" report="The cache misses.">
        <p>3 tool calls</p>
      </Subagent>,
    );

    expect(screen.getByRole('button', { name: 'Ran the research subagent' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.getByText('3 tool calls')).toBeInTheDocument();
    expect(screen.getByText('The cache misses.')).toBeInTheDocument();
    expect(document.querySelector('[data-slot="subagent"]')).toHaveAttribute('data-status', 'done');
  });

  it('is a single line without a body', () => {
    render(<Subagent title="Ran the research subagent" />);

    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Ran the research subagent')).toBeInTheDocument();
  });

  it('marks running and failed runs with the matching status', () => {
    const { container, rerender } = render(
      <Subagent title="Working" status="running" report="partial" />,
    );
    expect(container.querySelector('[data-slot="trace-line"]')).toHaveAttribute(
      'data-status',
      'running',
    );

    rerender(<Subagent title="Working" status="error" report="failed" />);
    expect(container.querySelector('[data-slot="subagent"]')).toHaveAttribute(
      'data-status',
      'error',
    );
    expect(container.querySelector('[data-slot="trace-line"]')).toHaveAttribute(
      'data-status',
      'error',
    );
  });
});
