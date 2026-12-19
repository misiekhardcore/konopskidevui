import { expect, fn, userEvent } from 'storybook/test';

import { Checkbox } from './checkbox';
import { Label } from './label';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'Components/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A boolean choice that is only applied on submit. For a setting that takes effect immediately, use a `Switch` instead.',
      },
    },
  },
  argTypes: {
    checked: {
      control: 'boolean',
      description:
        'Controlled checked state. Leave it unset and use `defaultChecked` for uncontrolled use.',
      table: { category: 'State' },
    },
    defaultChecked: {
      control: 'boolean',
      description: 'Checked on first render.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    disabled: { control: 'boolean', table: { category: 'State' } },
    required: { control: 'boolean', table: { category: 'Validation' } },
    onCheckedChange: { action: 'checked changed', table: { category: 'Events' } },
  },
  args: { defaultChecked: false, disabled: false, required: false, onCheckedChange: fn() },
  render: (args) => (
    <div className="flex items-center gap-3">
      <Checkbox id="newsletter" {...args} />
      <Label htmlFor="newsletter">Send me the monthly digest</Label>
    </div>
  ),
});

export const Default = meta.story({
  // The one composition Chromatic snapshots for this component.
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ canvas }) => {
    const box = canvas.getByRole('checkbox', { name: /monthly digest/i });
    await expect(box).not.toBeChecked();

    await userEvent.click(box);

    await expect(box).toBeChecked();
  },
});

export const Checked = meta.story({
  args: { defaultChecked: true },
});

export const Disabled = meta.story({
  args: { disabled: true },
});

export const DisabledChecked = meta.story({
  args: { disabled: true, defaultChecked: true },
});
