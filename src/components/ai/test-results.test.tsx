import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TestResults } from './test-results';

const passing = [
  {
    name: 'button.test.tsx',
    tests: [
      { name: 'renders the label', status: 'passed' as const },
      { name: 'handles a click', status: 'passed' as const },
    ],
  },
];

const failing = [
  {
    name: 'dialog.test.tsx',
    tests: [
      { name: 'opens on trigger', status: 'passed' as const },
      {
        name: 'closes on Escape',
        status: 'failed' as const,
        error: 'Expected true, received false',
      },
      { name: 'traps focus', status: 'skipped' as const },
    ],
  },
];

describe('TestResults', () => {
  it('folds a passing run into one quiet summary', () => {
    render(<TestResults suites={passing} command="pnpm test" />);

    expect(screen.getByRole('button', { name: 'Ran 2 tests' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('opens failed suites and tests with their error output', () => {
    render(<TestResults suites={failing} />);

    expect(
      screen.getByRole('button', { name: 'Ran 3 tests, 1 failed, 1 skipped' }),
    ).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Expected true, received false')).toBeInTheDocument();
    expect(screen.getByText('Skipped traps focus')).toBeInTheDocument();
  });

  it('shows the command while running and when the run itself fails', () => {
    const { rerender } = render(<TestResults suites={[]} command="pnpm test" running />);
    expect(screen.getByText('Running pnpm test')).toBeInTheDocument();

    rerender(<TestResults suites={[]} command="pnpm test" error="exit 1" />);
    expect(screen.getByText('Failed to run pnpm test')).toBeInTheDocument();
  });

  it('translates the summary and status labels', () => {
    render(
      <TestResults
        suites={failing}
        labels={{
          ran: 'Uruchomiono {counts}',
          failed: '{count} błędów',
          skippedTest: 'Pominięto {name}',
        }}
      />,
    );

    expect(
      screen.getByRole('button', { name: /Uruchomiono 3 tests, 1 błędów, 1 skipped/ }),
    ).toBeInTheDocument();
    expect(screen.getByText('Pominięto traps focus')).toBeInTheDocument();
  });
});
