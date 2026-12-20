import { StackTrace } from './stack-trace';

import preview from '#.storybook/preview';

const stack = `TypeError: Cannot read properties of undefined (reading 'email')
    at loadProfile (/app/src/profile.ts:42:18)
    at async handler (/app/src/server.ts:18:4)
    at async node_modules/next/dist/server/request.js:120:9
    at async node:internal/process/task_queues:95:5`;

const meta = preview.meta({
  title: 'AI/StackTrace',
  component: StackTrace,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { stack },
});

/** The app's frames stay open; framework frames fold into one line. */
export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
});

/** The trace can start collapsed to its error line. */
export const Collapsed = meta.story({ args: { defaultOpen: false } });

/** The title and framework note are translatable. */
export const Translated = meta.story({
  args: { labels: { failed: 'Błąd: {error}', frameworkFrames: '{count} ramek frameworka' } },
});
