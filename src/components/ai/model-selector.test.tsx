import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ModelSelector } from './model-selector';

const providers = [
  {
    name: 'OpenAI',
    models: [
      { id: 'gpt-5', name: 'GPT-5' },
      { id: 'gpt-5-mini', name: 'GPT-5 mini' },
    ],
  },
  { name: 'Anthropic', models: [{ id: 'claude-sonnet', name: 'Claude Sonnet' }] },
];

const efforts = [
  { id: 'low', name: 'Low' },
  { id: 'medium', name: 'Medium' },
  { id: 'high', name: 'High' },
];

describe('ModelSelector', () => {
  it('shows the current model and picks another from the grouped menu', async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    render(
      <ModelSelector
        providers={providers}
        value="gpt-5"
        onValueChange={onValueChange}
        efforts={efforts}
        effort="medium"
        onEffortChange={() => {}}
      />,
    );

    const trigger = screen.getByRole('button', { name: 'Model: GPT-5' });
    await user.click(trigger);
    expect(screen.getByText('OpenAI')).toBeInTheDocument();
    expect(screen.getByText('Anthropic')).toBeInTheDocument();
    await user.click(screen.getByRole('menuitemradio', { name: 'GPT-5 mini' }));

    expect(onValueChange).toHaveBeenCalledWith('gpt-5-mini');
  });

  it('shows the effort menu only when efforts and a handler are given', async () => {
    const onEffortChange = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(
      <ModelSelector providers={providers} value="gpt-5" onValueChange={() => {}} />,
    );
    expect(screen.queryByRole('button', { name: /Effort/ })).toBeNull();

    rerender(
      <ModelSelector
        providers={providers}
        value="gpt-5"
        onValueChange={() => {}}
        efforts={efforts}
        effort="medium"
        onEffortChange={onEffortChange}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Effort: Medium' }));
    await user.click(screen.getByRole('menuitemradio', { name: 'High' }));
    expect(onEffortChange).toHaveBeenCalledWith('high');
  });

  it('falls back to the first model and translates the menu names', () => {
    render(
      <ModelSelector
        providers={providers}
        value="missing"
        onValueChange={() => {}}
        efforts={efforts}
        effort="high"
        onEffortChange={() => {}}
        labels={{ model: 'Model', effort: 'Wysiłek', effortLabel: 'Wysiłek' }}
      />,
    );

    expect(screen.getByRole('button', { name: 'Model: GPT-5' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Wysiłek: High' })).toHaveTextContent('Wysiłek');
  });
});
