import { fn } from 'storybook/test';

import { Confirmation } from './confirmation';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'AI/Confirmation',
  component: Confirmation,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: {
    title: 'Run rm -rf dist?',
    description: 'The command runs in this project.',
    onConfirm: fn(),
    onCancel: fn(),
  },
});

/** A pending decision with approve and deny actions. */
export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
});

/** While the app records the answer, both actions stay disabled. */
export const Pending = meta.story({ args: { pending: true } });

/** A decision already recorded: the card stays a note with no actions. */
export const Recorded = meta.story({
  args: {
    title: 'getWeather',
    description: undefined,
    status: 'was approved',
    onConfirm: undefined,
    onCancel: undefined,
  },
});
