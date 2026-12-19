import { Spinner } from './spinner';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'Components/Spinner',
  component: Spinner,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A small indeterminate activity indicator. Pair it with a label — a spinner alone does not tell anyone what is happening.',
      },
    },
  },
  argTypes: {
    className: { control: 'text', table: { category: 'Styling' } },
  },
  args: {},
});

export const Default = meta.story({
  // The one composition Chromatic snapshots for this component.
  parameters: { chromatic: { disableSnapshot: false } },
  render: (args) => (
    <div className="flex items-center gap-3 text-sm">
      <Spinner {...args} />
      <span>Saving…</span>
    </div>
  ),
});

/** Inside a button the spinner replaces the icon and the button keeps its width. */
export const InButton = meta.story({
  parameters: { controls: { disable: true } },
  render: () => (
    <button
      type="button"
      disabled
      className="inline-flex h-10 items-center gap-2 rounded-sm border border-input px-4 text-sm"
    >
      <Spinner className="size-4" />
      Publishing
    </button>
  ),
});

/** A panel with nothing in it yet: the live region is what a screen reader hears. */
export const Centered = meta.story({
  parameters: { controls: { disable: true } },
  render: () => (
    <div
      role="status"
      aria-live="polite"
      className="flex h-32 w-80 flex-col items-center justify-center gap-2 rounded-sm border border-border"
    >
      <Spinner className="size-5" />
      <span className="text-sm text-muted-foreground">Loading tokens…</span>
    </div>
  ),
});
