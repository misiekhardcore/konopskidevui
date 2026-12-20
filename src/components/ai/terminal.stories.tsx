import { Terminal } from './terminal';

import preview from '#.storybook/preview';

const commands = [
  { command: 'node --version', output: 'v24.18.0' },
  { command: 'npm --version', output: '11.6.2', defaultOpen: true },
];

const meta = preview.meta({
  title: 'AI/Terminal',
  component: Terminal,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { commands },
});

/** Finished commands open into their output. */
export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
});

/** A running command is a single shimmering line. */
export const Running = meta.story({
  args: { commands: [{ command: 'pnpm install', running: true }] },
});

/** A failed command shows its output in the destructive colour. */
export const Failed = meta.story({
  args: { commands: [{ command: 'pnpm --version', error: 'command not found: pnpm' }] },
});
