import * as React from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { Suggestion } from './suggestion';

import preview from '#.storybook/preview';

const suggestions = ['Add a dark mode toggle', 'Fix the failing build', 'Write tests for the form'];

const meta = preview.meta({
  title: 'AI/Suggestion',
  component: Suggestion,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    suggestions: { control: 'object', table: { category: 'Data' } },
    onSelect: { control: false, table: { category: 'Handlers' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
    labels: { control: 'object', table: { category: 'Content' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: { suggestions, onSelect: fn(), disabled: false },
});

/** The row scrolls sideways when the prompts run out of room. */
export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Fix the failing build' }));

    await expect(args.onSelect).toHaveBeenCalledWith('Fix the failing build');
  },
});

/** One suggestion renders as a single button. */
export const Single = meta.story({ args: { suggestions: ['Fix the failing build'] } });

/** Suggestions can be disabled while the composer cannot send. */
export const Disabled = meta.story({ args: { disabled: true } });

/** Clicking a suggestion feeds the composer, the AI SDK pattern where the label becomes the message. */
export const Reactive = meta.story({
  render: (args) => {
    const [sent, setSent] = React.useState('');

    return (
      <div className="flex flex-col gap-3">
        <Suggestion
          {...args}
          onSelect={(suggestion) => {
            setSent(suggestion);
            args.onSelect(suggestion);
          }}
        />
        {sent ? <p className="text-sm text-muted-foreground">Message: {sent}</p> : null}
      </div>
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Add a dark mode toggle' }));

    await expect(canvas.getByText('Message: Add a dark mode toggle')).toBeInTheDocument();
    await expect(args.onSelect).toHaveBeenCalledWith('Add a dark mode toggle');
  },
});

/** The group's accessible name is translatable. */
export const Translated = meta.story({ args: { labels: { suggestions: 'Propozycje' } } });
