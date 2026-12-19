import { Progress } from './progress';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'Components/Progress',
  component: Progress,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Shows how far along a known-length task is. Always give it an accessible name — a bar without a label is meaningless.',
      },
    },
  },
  argTypes: {
    value: {
      control: { type: 'range', min: 0, max: 100, step: 1 },
      description: 'Completion between 0 and 100. Pass `null` for indeterminate.',
      table: { category: 'State' },
    },
    max: {
      control: { type: 'number', min: 1 },
      description: 'Upper bound `value` is measured against.',
      table: { category: 'Range', defaultValue: { summary: '100' } },
    },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: {
    value: 40,
  },
});

export const Default = meta.story({
  // The one composition Chromatic snapshots for this component.
  parameters: { chromatic: { disableSnapshot: false } },
  render: (args) => (
    <div className="flex w-80 flex-col gap-2">
      <Progress {...args} aria-label="Upload progress" />
      <span className="text-sm text-muted-foreground">{args.value}% uploaded</span>
    </div>
  ),
});

/** A `null` value is indeterminate: no fill width, and no `aria-valuenow` to announce. */
export const Indeterminate = meta.story({
  args: { value: null },
  render: Default.input.render,
});

/** `max` changes what the value means, not how full the bar looks at 50. */
export const CustomRange = meta.story({
  args: { value: 3, max: 12 },
  render: (args) => (
    <div className="flex w-80 flex-col gap-2">
      <Progress {...args} aria-label="Onboarding steps" />
      <span className="text-sm text-muted-foreground">
        {args.value} of {args.max} steps
      </span>
    </div>
  ),
});
