import * as React from 'react';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';

import { ModelSelector } from './model-selector';

import preview from '#.storybook/preview';

const providers = [
  {
    name: 'OpenAI',
    models: [
      { id: 'gpt-5', name: 'GPT-5' },
      { id: 'gpt-5-mini', name: 'GPT-5 mini' },
    ],
  },
  {
    name: 'Anthropic',
    models: [
      { id: 'claude-sonnet-4-5', name: 'Claude Sonnet 4.5' },
      { id: 'claude-haiku-4-5', name: 'Claude Haiku 4.5' },
    ],
  },
];

const efforts = [
  { id: 'low', name: 'Low' },
  { id: 'medium', name: 'Medium' },
  { id: 'high', name: 'High' },
];

const meta = preview.meta({
  title: 'AI/ModelSelector',
  component: ModelSelector,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  argTypes: {
    providers: { control: 'object', table: { category: 'Data' } },
    value: { control: 'text', table: { category: 'Data' } },
    onValueChange: { control: false, table: { category: 'Handlers' } },
    efforts: { control: 'object', table: { category: 'Data' } },
    effort: { control: 'text', table: { category: 'Data' } },
    onEffortChange: { control: false, table: { category: 'Handlers' } },
    labels: { control: 'object', table: { category: 'Content' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: {
    providers,
    value: 'gpt-5',
    onValueChange: fn(),
    efforts,
    effort: 'medium',
    onEffortChange: fn(),
  },
});

/** The model menu grouped by provider, with the effort menu beside it. */
export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Model: GPT-5' }));
    await expect(
      await screen.findByRole('menuitemradio', { name: 'Claude Sonnet 4.5' }),
    ).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
  },
});

/** Without effort options only the model menu renders. */
export const ModelOnly = meta.story({
  args: { efforts: undefined, effort: undefined, onEffortChange: undefined },
});

/** Both menus are named in the app's language. */
export const Translated = meta.story({
  args: { labels: { model: 'Model', effort: 'Wysiłek', effortLabel: 'Wysiłek' } },
});

/** The app owns both values, so picking a model updates the trigger immediately. */
export const Reactive = meta.story({
  render: (args) => {
    const [model, setModel] = React.useState(args.value);
    const [effort, setEffort] = React.useState(args.effort);

    return (
      <ModelSelector
        {...args}
        value={model}
        onValueChange={(next) => {
          setModel(next);
          args.onValueChange(next);
        }}
        effort={effort}
        onEffortChange={(next) => {
          setEffort(next);
          args.onEffortChange?.(next);
        }}
      />
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Model: GPT-5' }));
    await userEvent.click(await screen.findByRole('menuitemradio', { name: 'Claude Sonnet 4.5' }));
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());

    await expect(
      canvas.getByRole('button', { name: 'Model: Claude Sonnet 4.5' }),
    ).toBeInTheDocument();
    await expect(args.onValueChange).toHaveBeenCalledWith('claude-sonnet-4-5');

    await userEvent.click(canvas.getByRole('button', { name: 'Effort: Medium' }));
    await userEvent.click(await screen.findByRole('menuitemradio', { name: 'High' }));
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());

    await expect(canvas.getByRole('button', { name: 'Effort: High' })).toBeInTheDocument();
    await expect(args.onEffortChange).toHaveBeenCalledWith('high');
  },
});
