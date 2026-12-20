import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { ChainOfThought } from './chain-of-thought';

const steps = [
  { title: 'Searched the web' },
  {
    title: 'Read the build log',
    children: <p>install 41s, compile 38s</p>,
  },
  { title: 'Read the source' },
];

describe('ChainOfThought', () => {
  it('opens while running and labels the summary "Researching"', () => {
    render(<ChainOfThought steps={steps} running />);

    const trigger = screen.getByRole('button', { name: 'Researching' });
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Searched the web')).toBeInTheDocument();
  });

  it('folds to the step count when finished and expands nested children', async () => {
    const user = userEvent.setup();
    render(<ChainOfThought steps={steps} />);

    const trigger = screen.getByRole('button', { name: 'Researched in 3 steps' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await user.click(trigger);
    expect(screen.getByText('Searched the web')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Read the build log' }));
    expect(screen.getByText('install 41s, compile 38s')).toBeInTheDocument();
  });

  it('marks a failed step and translates the summary', () => {
    render(
      <ChainOfThought
        steps={[{ title: 'Read the source', status: 'error' }]}
        labels={{ researched: 'Zbadano w {count} krokach' }}
      />,
    );

    expect(screen.getByRole('button', { name: 'Zbadano w 1 krokach' })).toBeInTheDocument();
    expect(document.querySelector('[data-slot="trace-line"][data-status="error"]')).not.toBeNull();
  });
});
