import * as React from 'react';
import { expect, userEvent, within } from 'storybook/test';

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
  argTypes: {
    todos: { control: 'object', table: { category: 'Data' } },
    streaming: { control: 'boolean', table: { category: 'State' } },
    labels: { control: 'object', table: { category: 'Content' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: { todos, streaming: true },
});

/** Open and completed tasks, each in its own section. */
export const InProgress = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
});

/** Once the chat stops, the active task stops shimmering. */
export const Stopped = meta.story({ args: { streaming: false } });

/** The agent rewrites the todo list as it works, so the latest call replaces the list in place. */
export const Reactive = meta.story({
  render: (args) => {
    const [live, setLive] = React.useState([...todos]);

    return (
      <div className="flex flex-col gap-3">
        <Queue {...args} todos={live} />
        <button
          type="button"
          className="self-start text-sm underline"
          onClick={() =>
            setLive((current) => {
              const next = current.map((todo) => ({ ...todo }));
              const active = next.findIndex((todo) => todo.status === 'in_progress');

              if (active === -1) return next;

              next[active].status = 'completed';

              const waiting = next.findIndex((todo) => todo.status === 'pending');

              if (waiting !== -1) next[waiting].status = 'in_progress';

              return next;
            })
          }
        >
          Complete current task
        </button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Complete current task' }));

    await expect(canvas.getByText('Check contrast on the charts')).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: '1 to do' })).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: '3 completed' })).toBeInTheDocument();
  },
});

/** Both section titles are translatable. */
export const Translated = meta.story({
  args: { labels: { todo: '{count} zadań', completed: '{count} ukończonych' } },
});
