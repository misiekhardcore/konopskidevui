import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Suggestion } from './suggestion';

describe('Suggestion', () => {
  it('renders one button per prompt and reports the pick', async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<Suggestion suggestions={['Fix the build', 'Add tests']} onSelect={onSelect} />);

    expect(screen.getByRole('group', { name: 'Suggestions' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Fix the build' }));
    expect(onSelect).toHaveBeenCalledWith('Fix the build');
  });

  it('renders nothing when there are no suggestions', () => {
    const { container } = render(<Suggestion suggestions={[]} onSelect={() => {}} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('disables every suggestion when the composer cannot send', async () => {
    const onSelect = vi.fn();
    render(<Suggestion suggestions={['Fix the build']} onSelect={onSelect} disabled />);

    const suggestion = screen.getByRole('button', { name: 'Fix the build' });
    expect(suggestion).toBeDisabled();

    await userEvent.click(suggestion);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('translates the group name', () => {
    render(
      <Suggestion
        suggestions={['Fix the build']}
        onSelect={() => {}}
        labels={{ suggestions: 'Propozycje' }}
      />,
    );

    expect(screen.getByRole('group', { name: 'Propozycje' })).toBeInTheDocument();
  });
});
