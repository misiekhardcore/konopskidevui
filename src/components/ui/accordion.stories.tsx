import { expect, userEvent } from 'storybook/test';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './accordion';

import type { StoryObj } from '@storybook/react-vite';
import type { ComponentProps } from 'react';

import preview from '#.storybook/preview';

type AccordionSingleArgs = Extract<ComponentProps<typeof Accordion>, { type: 'single' }>;
type AccordionMultipleArgs = Extract<ComponentProps<typeof Accordion>, { type: 'multiple' }>;

const meta = preview.meta({
  title: 'Components/Accordion',
  component: Accordion,
  subcomponents: { AccordionItem, AccordionTrigger, AccordionContent },
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Stacks collapsible sections so a long page stays scannable. `type="single"` behaves like an FAQ; `type="multiple"` lets independent sections stay open together.',
      },
    },
  },
  argTypes: {
    type: {
      control: 'inline-radio',
      options: ['single', 'multiple'],
      description:
        'How many sections can be open at once. A discriminated prop: `collapsible` and a string `defaultValue` only apply to `single`.',
      table: { category: 'Behaviour' },
    },
    collapsible: {
      control: 'boolean',
      description: 'Only with `type="single"`: allow closing the open section.',
      table: { category: 'Behaviour', defaultValue: { summary: 'false' } },
    },
    value: {
      control: 'text',
      description: 'Controlled open section(s): a string for `single`, an array for `multiple`.',
      table: { category: 'State' },
    },
    onValueChange: { action: 'value changed', table: { category: 'Events' } },
    orientation: {
      control: 'inline-radio',
      options: ['vertical', 'horizontal'],
      table: { category: 'Layout' },
    },
    dir: { control: 'inline-radio', options: ['ltr', 'rtl'], table: { category: 'Accessibility' } },
    disabled: { control: 'boolean', table: { category: 'State' } },
  } as never,
  args: { type: 'single', disabled: false },
  render: (args) => (
    <Accordion
      {...(args as AccordionSingleArgs)}
      type="single"
      defaultValue="shipping"
      className="w-96"
    >
      <AccordionItem value="shipping">
        <AccordionTrigger>How long does shipping take?</AccordionTrigger>
        <AccordionContent>Two to four working days within the EU.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionTrigger>Can I return an item?</AccordionTrigger>
        <AccordionContent>Within 30 days, unopened and in its original packaging.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="support">
        <AccordionTrigger>How do I reach support?</AccordionTrigger>
        <AccordionContent>Reply to your order confirmation email.</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
});

export const Single = meta.story({
  // The one composition Chromatic snapshots for this component.
  args: { collapsible: true },
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'How long does shipping take?' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await userEvent.click(trigger);

    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  },
});

export const Multiple = meta.story({
  args: { type: 'multiple' },
  parameters: { controls: { include: ['disabled'] } },
  render: (args) => (
    <Accordion
      {...(args as AccordionMultipleArgs)}
      type="multiple"
      defaultValue={['shipping', 'returns']}
      className="w-96"
    >
      <AccordionItem value="shipping">
        <AccordionTrigger>Shipping</AccordionTrigger>
        <AccordionContent>Two to four working days.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionTrigger>Returns</AccordionTrigger>
        <AccordionContent>Within 30 days.</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
});

export const Disabled = meta.story({
  args: { collapsible: true, disabled: true },
});

const itemMeta = { component: AccordionItem } as const;
const itemStory = {
  story: (input: StoryObj<typeof itemMeta>) => meta.story(input as never),
};

/** `disabled` on one item leaves the rest usable, which is how a locked section works. */
export const DisabledItem = itemStory.story({
  args: { value: 'billing', disabled: true },
  argTypes: {
    value: {
      control: 'text',
      description: 'Identifier the item is opened by.',
      table: { category: 'State' },
    },
    disabled: {
      control: 'boolean',
      description: 'Keep this section closed while the others stay usable.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    className: { control: false, table: { category: 'Styling' } },
  },
  render: ({ value, disabled }) => (
    <Accordion type="single" defaultValue="shipping" className="w-96">
      <AccordionItem value="shipping">
        <AccordionTrigger>Shipping</AccordionTrigger>
        <AccordionContent>Two to four working days.</AccordionContent>
      </AccordionItem>
      <AccordionItem value={value ?? 'billing'} disabled={disabled}>
        <AccordionTrigger>Billing</AccordionTrigger>
        <AccordionContent>Invoices are sent on the first of the month.</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
});

/** A trigger takes any content; the chevron rotates from the item's open state. */
export const WithIcon = meta.story({
  args: { collapsible: true },
  parameters: { controls: { include: ['collapsible', 'disabled'] } },
  render: (args) => (
    <Accordion
      {...(args as AccordionSingleArgs)}
      type="single"
      defaultValue="shipping"
      className="w-96"
    >
      <AccordionItem value="shipping">
        <AccordionTrigger>
          <span className="rounded-sm bg-muted px-1.5 py-0.5 text-xs">Shipping</span>
          Two to four working days
        </AccordionTrigger>
        <AccordionContent>Within the EU. Outside it, five to ten.</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
});
