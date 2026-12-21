import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Checkpoint } from './checkpoint';

describe('Checkpoint', () => {
  it('shows the label and the restore action', async () => {
    const onRestore = vi.fn();
    const user = userEvent.setup();
    render(<Checkpoint label="Button renamed" onRestore={onRestore} />);

    expect(screen.getByText('Button renamed')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Restore' }));
    expect(onRestore).toHaveBeenCalledOnce();
  });

  it('is a plain note without a restore handler', () => {
    render(<Checkpoint label="Button renamed" />);

    expect(screen.getByText('Button renamed')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('translates the restore action', () => {
    render(<Checkpoint label="Zmiana" onRestore={() => {}} labels={{ restore: 'Przywróć' }} />);

    expect(screen.getByRole('button', { name: 'Przywróć' })).toBeInTheDocument();
  });
});
