import { expect, fn, userEvent, within } from 'storybook/test';

import { Checkpoint } from './checkpoint';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'AI/Checkpoint',
  component: Checkpoint,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    label: { control: 'text', table: { category: 'Content' } },
    onRestore: { control: false, table: { category: 'Handlers' } },
    labels: { control: 'object', table: { category: 'Content' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: { label: 'Button renamed', onRestore: fn() },
});

/** A divider that marks a point the conversation can return to. */
export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Restore' }));
    await expect(args.onRestore).toHaveBeenCalledOnce();
  },
});

/** Without a restore handler the checkpoint is a readable note only. */
export const ReadOnly = meta.story({ args: { onRestore: undefined } });

/** A translated restore action. */
export const Translated = meta.story({
  args: { labels: { restore: 'Przywróć' } },
});
