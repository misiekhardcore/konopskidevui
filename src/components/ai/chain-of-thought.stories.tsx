import * as React from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { ChainOfThought } from './chain-of-thought';

import preview from '#.storybook/preview';

const steps = [
  { title: 'Searched the web for deploy cache key' },
  {
    title: 'Read the build log for dpl_8Kx2',
    children: <p>install 41s, compile 38s, images 3m 52s</p>,
  },
  { title: 'Searched the code for cacheKey' },
];

const meta = preview.meta({
  title: 'AI/ChainOfThought',
  component: ChainOfThought,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    steps: { control: 'object', table: { category: 'Data' } },
    running: { control: 'boolean', table: { category: 'State' } },
    open: { control: 'boolean', table: { category: 'State' } },
    onOpenChange: { control: false, table: { category: 'Handlers' } },
    labels: { control: 'object', table: { category: 'Content' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: { steps, onOpenChange: fn() },
});

/** While the steps run the summary is open and shimmers. */
export const Running = meta.story({
  args: { running: true },
  parameters: { chromatic: { disableSnapshot: false } },
});

/** When the steps finish the summary folds to the count. */
export const Done = meta.story({ args: { running: false } });

/** A reader who opened the summary keeps it open. */
export const Open = meta.story({ args: { running: false, open: true } });

/** Steps arrive while the agent works; opening the summary calls the handler. */
export const Reactive = meta.story({
  render: (args) => {
    const [count, setCount] = React.useState(1);
    const [running, setRunning] = React.useState(true);
    const visible = steps
      .slice(0, count)
      .map((step) => ({ ...step, status: running ? ('running' as const) : undefined }));

    return (
      <div className="flex flex-col gap-3">
        <ChainOfThought {...args} running={running} steps={visible} />
        <button
          type="button"
          className="self-start text-sm underline"
          onClick={() => {
            if (count < steps.length) setCount((value) => value + 1);
            else setRunning((value) => !value);
          }}
        >
          {count < steps.length ? 'Next step' : 'Toggle running'}
        </button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('button', { name: 'Researching' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );

    await userEvent.click(canvas.getByRole('button', { name: 'Next step' }));
    await expect(canvas.getByText('Searched the web for deploy cache key')).toBeInTheDocument();

    await userEvent.click(canvas.getByRole('button', { name: 'Next step' }));
    await expect(canvas.getByText('Searched the code for cacheKey')).toBeInTheDocument();

    await userEvent.click(canvas.getByRole('button', { name: 'Toggle running' }));
    await expect(canvas.getByRole('button', { name: 'Researched in 3 steps' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  },
});
