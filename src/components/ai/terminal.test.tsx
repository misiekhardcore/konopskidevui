import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Terminal } from './terminal';

describe('Terminal', () => {
  it('shows a finished command and opens its output', () => {
    render(
      <Terminal
        commands={[{ command: 'node --version', output: 'v24.18.0', defaultOpen: true }]}
      />,
    );

    expect(screen.getByRole('button', { name: 'Ran node --version' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.getByText('v24.18.0')).toBeInTheDocument();
  });

  it('shows a running command as one shimmering line', () => {
    const { container } = render(
      <Terminal commands={[{ command: 'pnpm install', running: true }]} />,
    );

    expect(screen.getByText('Running pnpm install')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="trace-line"]')).toHaveAttribute(
      'data-status',
      'running',
    );
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('shows a failed command with its error output and translated labels', () => {
    render(
      <Terminal
        commands={[{ command: 'pnpm --version', error: 'command not found: pnpm' }]}
        labels={{ failed: 'Nie udało się uruchomić {command}' }}
      />,
    );

    expect(
      screen.getByRole('button', { name: 'Nie udało się uruchomić pnpm --version' }),
    ).toBeInTheDocument();
    expect(document.querySelector('[data-slot="trace-line"]')).toHaveAttribute(
      'data-status',
      'error',
    );
  });
});
