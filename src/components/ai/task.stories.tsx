import { Task } from './task';

import preview from '#.storybook/preview';

const steps = [
  { title: 'Read the theme tokens', status: 'done' as const },
  { title: 'Add the dark variant', status: 'running' as const },
  { title: 'Update the settings page', status: 'pending' as const },
];

const meta = preview.meta({
  title: 'AI/Task',
  component: Task,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { title: 'Add dark mode', steps, streaming: true },
});

/** While a step runs the task is open and shimmers. */
export const Running = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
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
