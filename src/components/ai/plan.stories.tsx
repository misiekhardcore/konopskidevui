import { Plan } from './plan';

import preview from '#.storybook/preview';

const steps = [
  { title: 'Install @base-ui/react', status: 'done' as const },
  { title: 'Replace the Radix imports', status: 'done' as const },
  { title: 'Rename asChild to render', status: 'running' as const },
  { title: 'Run the type checker', status: 'pending' as const },
];

const meta = preview.meta({
  title: 'AI/Plan',
  component: Plan,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { title: 'Plan: migrate to Base UI', steps, streaming: true },
});

/** The plan while it runs: the active step shimmers. */
export const Running = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
});

/** All steps finished: the plan stops shimmering. */
export const Done = meta.story({
  args: {
    streaming: false,
    steps: steps.map((step) => ({ ...step, status: 'done' as const })),
  },
});

/** The plan can start collapsed. */
export const Collapsed = meta.story({ args: { defaultOpen: false } });
