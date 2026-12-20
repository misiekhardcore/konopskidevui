import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Plan } from './plan';

const steps = [
  { title: 'Install the package', status: 'done' as const },
  { title: 'Replace the imports', status: 'running' as const },
  { title: 'Run the tests', status: 'pending' as const },
];

describe('Plan', () => {
  it('shows the title, progress and steps open by default', () => {
    render(<Plan title="Plan: migrate" steps={steps} />);

    const trigger = screen.getByRole('button', { name: /Plan: migrate/ });
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('1 of 3 done')).toBeInTheDocument();
    expect(screen.getByText('Replace the imports')).toBeInTheDocument();
  });

  it('does not shimmer when the plan is not streaming', () => {
    const { container } = render(<Plan title="Plan: migrate" steps={steps} />);
    expect(container.querySelector('[data-slot="trace-line"][data-status="running"]')).toBeNull();
  });

  it('shimmers the active line while streaming and can start collapsed', () => {
    render(<Plan title="Plan: migrate" steps={steps} streaming defaultOpen={false} />);

    const trigger = screen.getByRole('button', { name: /Plan: migrate/ });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(
      document.querySelector('[data-slot="trace-line"][data-status="running"]'),
    ).not.toBeNull();
  });

  it('translates the progress label', () => {
    render(
      <Plan title="Plan: migrate" steps={steps} labels={{ progress: 'Gotowe {done} z {total}' }} />,
    );

    expect(screen.getByText('Gotowe 1 z 3')).toBeInTheDocument();
  });
});
