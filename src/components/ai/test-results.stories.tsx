import { TestResults } from './test-results';

import preview from '#.storybook/preview';

const suites = [
  {
    name: 'button.test.tsx',
    tests: [
      { name: 'renders the label', status: 'passed' as const },
      { name: 'handles a click', status: 'passed' as const },
    ],
  },
  {
    name: 'dialog.test.tsx',
    tests: [
      { name: 'opens on trigger', status: 'passed' as const },
      {
        name: 'closes on Escape',
        status: 'failed' as const,
        error: 'Expected true, received false',
      },
      { name: 'traps focus', status: 'skipped' as const },
    ],
  },
];

const meta = preview.meta({
  title: 'AI/TestResults',
  component: TestResults,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { suites, command: 'pnpm test' },
});

/** Passing suites stay folded; failures open with their output. */
export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
});

/** A run with no failures stays one quiet line. */
export const Passing = meta.story({
  args: {
    suites: [
      {
        name: 'button.test.tsx',
        tests: [
          { name: 'renders the label', status: 'passed' as const },
          { name: 'handles a click', status: 'passed' as const },
        ],
      },
    ],
  },
});

/** While the run streams, the command is one shimmering line. */
export const Running = meta.story({
  args: { suites: [], running: true },
});

/** A test command that failed before producing suites keeps its own error line. */
export const CommandFailed = meta.story({
  args: { suites: [], running: false, command: 'pnpm test', error: 'Vitest exited with code 1' },
});
