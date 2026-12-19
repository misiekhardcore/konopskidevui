import { Checkbox } from './checkbox';
import { Input } from './input';
import { Label } from './label';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'Components/Label',
  component: Label,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'The accessible name of a form control. Always associate it with `htmlFor`, and never rely on a placeholder instead.',
      },
    },
  },
  argTypes: {
    children: { control: 'text', table: { category: 'Content' } },
    htmlFor: {
      control: 'text',
      description: 'The `id` of the control this label names. Required for a real form.',
      table: { category: 'Accessibility' },
    },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: {
    children: 'Article title',
    htmlFor: 'title',
  },
});

export const Default = meta.story({
  // The one composition Chromatic snapshots for this component.
  parameters: { chromatic: { disableSnapshot: false } },
  render: (args) => (
    <div className="flex flex-col gap-2">
      <Label {...args}>{args.children}</Label>
      <Input id="title" placeholder="On design systems" />
    </div>
  ),
});

/** A required field says so in the label; the asterisk is decoration, `required` is the contract. */
export const Required = meta.story({
  args: { children: 'Article title', htmlFor: 'title-required' },
  render: (args) => (
    <div className="flex flex-col gap-2">
      <Label {...args}>
        {args.children}
        <span aria-hidden="true" className="text-destructive">
          *
        </span>
      </Label>
      <Input id="title-required" placeholder="On design systems" required />
    </div>
  ),
});

/** Next to a checkbox the label is clickable, so the whole row toggles. */
export const WithCheckbox = meta.story({
  parameters: { controls: { include: ['children'] } },
  args: { children: 'Email me about releases', htmlFor: 'label-checkbox' },
  render: (args) => (
    <div className="flex items-center gap-2">
      <Checkbox id="label-checkbox" />
      <Label {...args}>{args.children}</Label>
    </div>
  ),
});
