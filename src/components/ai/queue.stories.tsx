import { Queue } from './queue';

import preview from '#.storybook/preview';

const todos = [
  { content: 'Add a dark variant to the theme tokens', status: 'completed' as const },
  { content: 'Read the theme from a cookie', status: 'completed' as const },
  { content: 'Add a toggle to the settings page', status: 'in_progress' as const },
  { content: 'Check contrast on the charts', status: 'pending' as const },
];

const meta = preview.meta({
  title: 'AI/Queue',
  component: Queue,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { todos, streaming: true },
});

/** Open and completed tasks, each in its own section. */
export const InProgress = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
});

/** Once the chat stops, the active task stops shimmering. */
export const Stopped = meta.story({ args: { streaming: false } });

/** Both section titles are translatable. */
export const Translated = meta.story({
  args: { labels: { todo: '{count} zadań', completed: '{count} ukończonych' } },
});
