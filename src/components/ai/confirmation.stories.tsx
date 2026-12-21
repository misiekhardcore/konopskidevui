import { expect, fn, userEvent, within } from 'storybook/test';

import { Confirmation } from './confirmation';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'AI/Confirmation',
  component: Confirmation,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  argTypes: {
    title: { control: 'text', table: { category: 'Content' } },
    description: { control: 'text', table: { category: 'Content' } },
    status: { control: 'text', table: { category: 'Content' } },
    children: { control: false, table: { category: 'Content' } },
    icon: { control: false, table: { category: 'Content' } },
    labels: { control: 'object', table: { category: 'Content' } },
    pending: { control: 'boolean', table: { category: 'State' } },
    onConfirm: { control: false, table: { category: 'Handlers' } },
    onCancel: { control: false, table: { category: 'Handlers' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: {
    title: 'Run rm -rf dist?',
    description: 'The command runs in this project.',
    onConfirm: fn(),
    onCancel: fn(),
  },
});

/** A pending decision with approve and deny actions below the content. */
export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Approve' }));

    await expect(args.onConfirm).toHaveBeenCalledOnce();
  },
});

/** Extra content, such as the arguments being approved, stays above the actions. */
export const WithContent = meta.story({
  args: {
    title: 'getWeather',
    description: 'This tool reads the locations saved in your account.',
    status: 'is waiting for your approval',
    children: (
      <pre className="overflow-x-auto rounded-sm border border-border bg-muted p-2 font-mono text-xs">
        {`{\n  "location": "Kraków"\n}`}
      </pre>
    ),
  },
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
