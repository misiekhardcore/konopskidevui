import * as React from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { Task } from './task';

import type { TaskStep } from './task';

import preview from '#.storybook/preview';

const steps: TaskStep[] = [
  { title: 'Read the theme tokens', status: 'done' },
  { title: 'Add the dark variant', status: 'running' },
  { title: 'Update the settings page', status: 'pending' },
];

const meta = preview.meta({
  title: 'AI/Task',
  component: Task,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    title: { control: 'text', table: { category: 'Data' } },
    steps: { control: 'object', table: { category: 'Data' } },
    streaming: { control: 'boolean', table: { category: 'State' } },
    open: { control: 'boolean', table: { category: 'State' } },
    onOpenChange: { control: false, table: { category: 'Handlers' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: { title: 'Add dark mode', steps, streaming: true, onOpenChange: fn() },
});

/** While a step runs the task is open and shimmers. */
export const Running = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Add dark mode' });

    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(trigger);
    await expect(args.onOpenChange).toHaveBeenCalledWith(false);
  },
});

/** All steps done: the task folds and shows a check. */
export const Done = meta.story({
  args: {
    streaming: false,
    steps: steps.map((step) => ({ ...step, status: 'done' as const })),
  },
});

/** A step that stopped before it finished reads as an error. */
export const Stopped = meta.story({ args: { streaming: false } });

/** A step the tool reported as failed shows the error treatment directly. */
export const StepFailed = meta.story({
  args: {
    streaming: false,
    steps: [
      { title: 'Read the theme tokens', status: 'done' },
      { title: 'Update the settings page', status: 'error' },
    ],
  },
});

/** Streaming task data parts update the same task in place as steps finish. */
export const Reactive = meta.story({
  render: (args) => {
    const [current, setCurrent] = React.useState(1);
    const live: TaskStep[] = steps.map((step, index) => {
      let status: TaskStep['status'] = 'pending';
      if (index < current) status = 'done';
      else if (index === current) status = 'running';
      return {
        title: step.title,
        status,
      };
    });

    return (
      <div className="flex flex-col gap-3">
        <Task {...args} steps={live} streaming={current < steps.length} />
        <button
          type="button"
          className="self-start text-sm underline"
          onClick={() => setCurrent((value) => Math.min(value + 1, steps.length))}
        >
          Finish step
        </button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Finish step' }));

    await expect(canvas.getByRole('button', { name: 'Add dark mode' })).toBeInTheDocument();
    await expect(canvas.getByText('Update the settings page')).toBeInTheDocument();
  },
});
