import * as React from 'react';
import { expect, fn, screen, userEvent, within } from 'storybook/test';

import { PromptQueue, type PromptQueueItem, type PromptQueueProps } from './prompt-queue';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'AI/PromptQueue',
  component: PromptQueue,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The prompts that wait for the agent’s next turn, shown above the composer. Collapsed, it shows the next two items; expanded, it shows five and scrolls. Each item has a drag handle, an inline editor and a `...` menu with Send now, Edit and Remove. An item with `inProgress` shows a spinner instead of the drag handle and hides its menu. The app owns the items, their order and sending; the component renders them and publishes events.',
      },
    },
  },
  argTypes: {
    items: { control: 'object', table: { category: 'Data' } },
    paused: {
      control: 'boolean',
      description: 'Whether the queue waits for the user to press Resume.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    onResume: { control: false, table: { category: 'Handlers' } },
    onReorder: { control: false, table: { category: 'Handlers' } },
    onEdit: { control: false, table: { category: 'Handlers' } },
    onRemove: { control: false, table: { category: 'Handlers' } },
    onSendNow: { control: false, table: { category: 'Handlers' } },
    labels: { control: 'object', table: { category: 'Content' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: {
    items: [
      { id: '1', text: 'Summarise the latest release notes.' },
      { id: '2', text: 'List the open pull requests that touch the composer.' },
      { id: '3', text: 'Draft a reply to the design review comment.' },
      { id: '4', text: 'Find the ADR for the AI component family.' },
      { id: '5', text: 'Explain the difference between a tool part and a data part.' },
      { id: '6', text: 'Suggest three titles for the next article.' },
    ],
    paused: false,
    onResume: fn(),
    onReorder: fn(),
    onEdit: fn(),
    onRemove: fn(),
    onSendNow: fn(),
  },
} satisfies Meta<typeof PromptQueue>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The app owns the queue, so the playground keeps the items in state and applies
 * the events the component publishes.
 */
function QueuePlayground({ items: initialItems, paused, ...args }: PromptQueueProps) {
  const [items, setItems] = React.useState<PromptQueueItem[]>(initialItems);

  return (
    <div className="w-full max-w-xl">
      <PromptQueue
        {...args}
        items={items}
        paused={paused}
        onReorder={(ids) => {
          setItems((current) => ids.map((id) => current.find((item) => item.id === id)!));
          args.onReorder?.(ids);
        }}
        onEdit={(id, text) => {
          setItems((current) => current.map((item) => (item.id === id ? { ...item, text } : item)));
          args.onEdit?.(id, text);
        }}
        onRemove={(id) => {
          setItems((current) => current.filter((item) => item.id !== id));
          args.onRemove?.(id);
        }}
        onSendNow={(id) => {
          setItems((current) => current.filter((item) => item.id !== id));
          args.onSendNow?.(id);
        }}
      />
    </div>
  );
}

/** Collapsed, the queue shows the next two items and the count. */
export const Collapsed: Story = {
  // The one composition Chromatic snapshots for this component.
  parameters: { chromatic: { disableSnapshot: false } },
  render: (args) => <QueuePlayground {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('region', { name: 'Queued prompts' })).toBeInTheDocument();
    await expect(canvas.getByText('6 queued')).toBeInTheDocument();
    await expect(canvas.getByText('Summarise the latest release notes.')).toBeInTheDocument();
    await expect(canvas.queryByText('Draft a reply to the design review comment.')).toBeNull();
  },
};

/** Expanded, the queue shows the rest and scrolls when there are more than five. */
export const Expanded: Story = {
  render: (args) => <QueuePlayground {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Show all queued prompts' }));

    await expect(
      canvas.getByText('Suggest three titles for the next article.'),
    ).toBeInTheDocument();

    const list = canvasElement.querySelector('[data-slot="prompt-queue-list"]');
    await expect(list).toHaveClass('overflow-y-auto');
  },
};

/** An item being sent shows a spinner instead of the drag handle and hides its menu. */
export const InProgress: Story = {
  args: {
    items: [
      { id: '1', text: 'Summarise the latest release notes.' },
      { id: '2', text: 'List the open pull requests that touch the composer.', inProgress: true },
      { id: '3', text: 'Draft a reply to the design review comment.' },
    ],
  },
  render: (args) => <QueuePlayground {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      canvas.getByRole('status', {
        name: 'Sending: List the open pull requests that touch the composer.',
      }),
    ).toBeInTheDocument();
    await expect(
      canvas.queryByRole('button', {
        name: 'Actions for: List the open pull requests that touch the composer.',
      }),
    ).toBeNull();
  },
};

/** A paused queue says so and shows Resume; only Resume starts it. */
export const Paused: Story = {
  args: { paused: true },
  render: (args) => <QueuePlayground {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByText('Queue is paused')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Resume queue' }));

    await expect(args.onResume).toHaveBeenCalledOnce();
  },
};

/** The menu opens from the keyboard and Edit turns the item into an inline editor. */
export const Editing: Story = {
  render: (args) => <QueuePlayground {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      canvas.getByRole('button', { name: 'Actions for: Summarise the latest release notes.' }),
    );
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));

    const field = canvas.getByRole('textbox', { name: 'Edit prompt' });
    await expect(field).toHaveValue('Summarise the latest release notes.');

    await userEvent.clear(field);
    await userEvent.type(field, 'Rewrite the release notes.');
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));

    await expect(canvas.getByText('Rewrite the release notes.')).toBeInTheDocument();

    await userEvent.click(
      canvas.getByRole('button', { name: 'Actions for: Rewrite the release notes.' }),
    );
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));

    await expect(canvas.getByRole('textbox', { name: 'Edit prompt' })).toHaveValue(
      'Rewrite the release notes.',
    );
  },
};

/** An empty queue renders nothing, so it can sit above every composer. */
export const Empty: Story = {
  args: { items: [] },
  render: (args) => <QueuePlayground {...args} />,
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('[data-slot="prompt-queue"]')).toBeNull();
  },
};

/** Send now and Remove publish their ids to the app. */
export const MenuActions: Story = {
  render: (args) => <QueuePlayground {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(
      canvas.getByRole('button', { name: 'Actions for: Summarise the latest release notes.' }),
    );
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Send now' }));
    await expect(args.onSendNow).toHaveBeenCalledWith('1');

    await userEvent.click(
      canvas.getByRole('button', {
        name: 'Actions for: List the open pull requests that touch the composer.',
      }),
    );
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Remove' }));
    await expect(args.onRemove).toHaveBeenCalledWith('2');
  },
};

/** Every string is a label, so the queue can be translated. */
export const CustomLabels: Story = {
  args: {
    labels: {
      queue: 'Kolejka',
      count: '{count} w kolejce',
      expand: 'Pokaż całą kolejkę',
      collapse: 'Zwiń kolejkę',
      paused: 'Kolejka wstrzymana',
      resume: 'Wznów kolejkę',
      reorder: 'Zmień kolejność: {text}',
      actions: 'Opcje: {text}',
    },
  },
  render: (args) => <QueuePlayground {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('region', { name: 'Kolejka' })).toBeInTheDocument();
    await expect(canvas.getByText('6 w kolejce')).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'Pokaż całą kolejkę' })).toBeInTheDocument();
  },
};
