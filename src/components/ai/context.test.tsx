import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Context } from './context';

describe('Context', () => {
  it('shows the rounded percent of the context window', () => {
    render(<Context usage={{ input: 500, output: 400, reasoning: 100, limit: 1000 }} />);

    expect(screen.getByRole('button', { name: '100% context' })).toBeInTheDocument();
  });

  it('counts input and output when reasoning is absent', () => {
    render(<Context usage={{ input: 250, output: 250, limit: 1000 }} />);

    expect(screen.getByRole('button', { name: '50% context' })).toBeInTheDocument();
  });

  it('never exceeds 100 percent and tolerates a zero limit', () => {
    const { rerender } = render(<Context usage={{ input: 2000, output: 0, limit: 1000 }} />);
    expect(screen.getByRole('button', { name: '100% context' })).toBeInTheDocument();

    rerender(<Context usage={{ input: 2000, output: 0, limit: 0 }} />);
    expect(screen.getByRole('button', { name: '0% context' })).toBeInTheDocument();
  });

  it('translates the trigger label', () => {
    render(
      <Context
        usage={{ input: 250, output: 250, limit: 1000 }}
        labels={{ label: '{percent}% used' }}
      />,
    );

    expect(screen.getByRole('button', { name: '50% used' })).toBeInTheDocument();
  });
});
