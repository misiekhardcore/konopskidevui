import { Subagent } from './subagent';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'AI/Subagent',
  component: Subagent,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: {
    title: 'Ran the research subagent',
    status: 'done',
    children: <p>3 tool calls</p>,
    report: 'The cache key includes the commit hash, so every deploy misses it.',
  },
});

/** A finished subagent opens into its steps and report. */
export const Done = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
});

/** While the subagent runs its line shimmers. */
export const Running = meta.story({ args: { status: 'running' } });

/** A failed subagent shows the error treatment and its report. */
export const Failed = meta.story({ args: { status: 'error' } });
