import { Button } from './button';
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from './button-group';

import type { StoryObj } from '@storybook/react-vite';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'Components/ButtonGroup',
  component: ButtonGroup,
  tags: ['autodocs'],
  subcomponents: { ButtonGroupText, ButtonGroupSeparator },
  parameters: {
    docs: {
      description: {
        component:
          'Joins related buttons into one control: a segmented picker, a split action. The radius collapses between items so the group reads as a single surface.',
      },
    },
  },
  argTypes: {
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
      description: 'Which way the group stacks.',
      table: { category: 'Layout' },
    },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: { orientation: 'horizontal' },
});

const textMeta = { component: ButtonGroupText } as const;
const textStory = {
  story: (input: StoryObj<typeof textMeta>) => meta.story(input as never),
};
const separatorMeta = { component: ButtonGroupSeparator } as const;
const separatorStory = {
  story: (input: StoryObj<typeof separatorMeta>) => meta.story(input as never),
};

export const Default = meta.story({
  // The one composition Chromatic snapshots for this component.
  parameters: { chromatic: { disableSnapshot: false } },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="outline">Day</Button>
      <Button variant="outline">Week</Button>
      <Button variant="outline">Month</Button>
    </ButtonGroup>
  ),
});

/** Vertical groups stack and collapse the top and bottom radii instead of the sides. */
export const Vertical = meta.story({
  args: { orientation: 'vertical' },
  render: Default.input.render,
});

/** `ButtonGroupText` is the label half of a split control: a value next to its actions. */
export const Text = textStory.story({
  args: { children: 'https://konopski.dev' },
  argTypes: {
    children: { control: 'text', table: { category: 'Content' } },
    asChild: {
      control: 'boolean',
      description: 'Render the child element, e.g. a link.',
      table: { category: 'Composition', defaultValue: { summary: 'false' } },
    },
    className: { control: false, table: { category: 'Styling' } },
  },
  render: ({ children, ...args }) => (
    <ButtonGroup>
      <ButtonGroupText {...args}>{children}</ButtonGroupText>
      <Button variant="outline">Copy</Button>
    </ButtonGroup>
  ),
});

/** `ButtonGroupText` can be the link itself, so the whole label is clickable. */
export const TextAsLink = meta.story({
  parameters: { controls: { disable: true } },
  render: () => (
    <ButtonGroup>
      <ButtonGroupText asChild>
        <a href="https://konopski.dev">konopski.dev</a>
      </ButtonGroupText>
      <Button variant="outline">Copy</Button>
    </ButtonGroup>
  ),
});

/** A separator divides two actions that are related but not the same choice. */
export const Separator = separatorStory.story({
  args: { orientation: 'vertical' },
  argTypes: {
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
      description: 'Direction of the rule between items.',
      table: { category: 'Layout', defaultValue: { summary: 'vertical' } },
    },
    className: { control: false, table: { category: 'Styling' } },
  },
  render: ({ orientation }) => (
    <ButtonGroup>
      <Button variant="outline">Save</Button>
      <ButtonGroupSeparator orientation={orientation} />
      <Button variant="outline">Publish</Button>
    </ButtonGroup>
  ),
});
