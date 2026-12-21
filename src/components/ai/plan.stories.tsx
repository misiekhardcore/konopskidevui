import * as React from 'react';
import { expect, userEvent, within } from 'storybook/test';

import { Plan, type PlanStep } from './plan';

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

/** Streaming the plan as a data part replaces the same plan in place as steps advance. */
export const Reactive = meta.story({
  render: (args) => {
    const [current, setCurrent] = React.useState(1);
    const live: PlanStep[] = steps.map((step, index) => {
      let status: PlanStep['status'] = 'pending';
      if (index < current) status = 'done';
      else if (index === current) status = 'running';
      return {
        title: step.title,
        status,
      };
    });

    return (
      <div className="flex flex-col gap-3">
        <Plan {...args} steps={live} streaming={current < steps.length} />
        <button
          type="button"
          className="self-start text-sm underline"
          onClick={() => setCurrent((value) => Math.min(value + 1, steps.length))}
        >
          Advance plan
        </button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByText('1 of 4 done')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Advance plan' }));
    await expect(canvas.getByText('2 of 4 done')).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: /Plan: migrate to Base UI/ })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  },
});
