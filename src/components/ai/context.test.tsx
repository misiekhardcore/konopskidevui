import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Context } from './context';

describe('Context', () => {
  it('shows the rounded percent of the context window', () => {
    render(
      <Context
        usage={{
          inputTokens: 500,
          outputTokens: 400,
          outputTokenDetails: { reasoningTokens: 100 },
          limit: 1000,
        }}
      />,
    );

    expect(screen.getByRole('button', { name: '90% context' })).toBeInTheDocument();
  });

  it('counts input and output when reasoning is absent', () => {
    render(<Context usage={{ inputTokens: 250, outputTokens: 250, limit: 1000 }} />);

    expect(screen.getByRole('button', { name: '50% context' })).toBeInTheDocument();
  });

  it('never exceeds 100 percent and tolerates a zero limit', () => {
    const { rerender } = render(
      <Context usage={{ inputTokens: 2000, outputTokens: 0, limit: 1000 }} />,
    );
    expect(screen.getByRole('button', { name: '100% context' })).toBeInTheDocument();

    rerender(<Context usage={{ inputTokens: 2000, outputTokens: 0, limit: 0 }} />);
    expect(screen.getByRole('button', { name: '0% context' })).toBeInTheDocument();
  });

  it('translates the trigger label', () => {
    render(
      <Context
        usage={{ inputTokens: 250, outputTokens: 250, limit: 1000 }}
        labels={{ label: '{percent}% used' }}
      />,
    );

    expect(screen.getByRole('button', { name: '50% used' })).toBeInTheDocument();
  });
});
