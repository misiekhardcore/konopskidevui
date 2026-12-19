import { expect, screen, userEvent } from 'storybook/test';

import { Label } from './label';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from './select';

import type { StoryObj } from '@storybook/react-vite';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'Components/Select',
  component: Select,
  subcomponents: {
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectItem,
    SelectGroup,
    SelectLabel,
    SelectSeparator,
  },
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A listbox for choosing one option out of many. The trigger is a 40px control like `Input`, so a form row of selects and inputs lines up.',
      },
    },
  },
  argTypes: {
    defaultValue: {
      control: 'select',
      options: ['newest', 'oldest', 'az', 'za'],
      description: 'The option selected on first render.',
      table: { category: 'State' },
    },
    disabled: { control: 'boolean', table: { category: 'State' } },
    required: { control: 'boolean', table: { category: 'Validation' } },
    name: { control: 'text', description: 'Form field name.', table: { category: 'Form' } },
    open: {
      control: 'boolean',
      description: 'Controlled open state. Leave it unset to drive the list from the trigger.',
      table: { category: 'State' },
    },
    onOpenChange: { action: 'open changed', table: { category: 'Events' } },
    dir: { control: 'inline-radio', options: ['ltr', 'rtl'], table: { category: 'Accessibility' } },
  },
  args: { defaultValue: 'newest', disabled: false, required: false },
  decorators: [
    (Story) => (
      <div className="flex w-64 flex-col gap-2">
        <Label htmlFor="sort">Sort by</Label>
        <Story />
      </div>
    ),
  ],
});

/** The trigger's own `size`, plus where the popup is anchored. */
const triggerMeta = { component: SelectTrigger } as const;
const triggerStory = {
  story: (input: StoryObj<typeof triggerMeta>) => meta.story(input as never),
};
const contentMeta = { component: SelectContent } as const;
const contentStory = {
  story: (input: StoryObj<typeof contentMeta>) => meta.story(input as never),
};

const options = (
  <>
    <SelectItem value="newest">Newest first</SelectItem>
    <SelectItem value="oldest">Oldest first</SelectItem>
  </>
);

export const Default = meta.story({
  // The one composition Chromatic snapshots for this component.
  parameters: { chromatic: { disableSnapshot: false } },
  render: (args) => (
    <Select {...args}>
      <SelectTrigger id="sort" aria-label="Sort by">
        <SelectValue placeholder="Pick a sort order" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Date</SelectLabel>
          <SelectItem value="newest">Newest first</SelectItem>
          <SelectItem value="oldest">Oldest first</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Title</SelectLabel>
          <SelectItem value="az">A → Z</SelectItem>
          <SelectItem value="za">Z → A</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('combobox', { name: 'Sort by' }));
    await userEvent.click(await screen.findByRole('option', { name: 'Oldest first' }));

    await expect(canvas.getByRole('combobox', { name: 'Sort by' })).toHaveTextContent(
      'Oldest first',
    );
  },
});

export const WithPlaceholder = meta.story({
  args: { defaultValue: undefined },
  render: (args) => (
    <Select {...args}>
      <SelectTrigger id="sort" aria-label="Sort by">
        <SelectValue placeholder="Pick a sort order" />
      </SelectTrigger>
      <SelectContent>{options}</SelectContent>
    </Select>
  ),
});

export const Disabled = meta.story({
  args: { disabled: true },
  render: Default.input.render,
});

/** `sm` matches a 28px row; the default is the same height as `Input`. */
export const TriggerSize = triggerStory.story({
  args: { size: 'default' },
  argTypes: {
    size: {
      control: 'inline-radio',
      options: ['sm', 'default'],
      description: 'Trigger height.',
      table: { category: 'Appearance', defaultValue: { summary: 'default' } },
    },
    className: { control: false, table: { category: 'Styling' } },
  },
  render: ({ size }) => (
    <div className="flex flex-col gap-3">
      <Select defaultValue="newest">
        <SelectTrigger size={size ?? 'default'} aria-label="Sort by">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>{options}</SelectContent>
      </Select>
    </div>
  ),
});

/** `item-aligned` overlays the trigger; `popper` drops below it and can be aligned. */
export const ContentPosition = contentStory.story({
  args: { position: 'item-aligned', align: 'center' },
  argTypes: {
    position: {
      control: 'inline-radio',
      options: ['item-aligned', 'popper'],
      description: 'Whether the list covers the trigger or floats beside it.',
      table: { category: 'Layout', defaultValue: { summary: 'item-aligned' } },
    },
    align: {
      control: 'inline-radio',
      options: ['start', 'center', 'end'],
      description: 'Edge alignment, used with `position="popper"`.',
      table: { category: 'Layout', defaultValue: { summary: 'center' } },
    },
    sideOffset: { control: 'number', table: { category: 'Layout' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  render: (args) => (
    <Select defaultValue="newest">
      <SelectTrigger aria-label="Sort by">
        <SelectValue />
      </SelectTrigger>
      <SelectContent {...args}>{options}</SelectContent>
    </Select>
  ),
});
