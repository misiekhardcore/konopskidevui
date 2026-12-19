import { Marker, MarkerIcon, MarkerContent } from './marker';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'Components/Marker',
  component: Marker,
  tags: ['autodocs'],
  subcomponents: { MarkerIcon, MarkerContent },
  parameters: {
    docs: {
      description: {
        component:
          'A small inline marker for a status or a tool result. It sits inside a line of text without taking it over.',
      },
    },
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['default', 'separator', 'border'],
      description: '`separator` draws a rule before the marker; `border` boxes it.',
      table: { category: 'Appearance', defaultValue: { summary: 'default' } },
    },
    asChild: { control: 'boolean', table: { category: 'Composition' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: {
    variant: 'default',
    asChild: false,
  },
});

export const Default = meta.story({
  // The one composition Chromatic snapshots for this component.
  parameters: { chromatic: { disableSnapshot: false } },
  render: (args) => (
    <div className="flex flex-col gap-2 text-sm">
      <Marker {...args}>
        <MarkerIcon>•</MarkerIcon>
        <MarkerContent>System prompt</MarkerContent>
      </Marker>
      <Marker variant="border">
        <MarkerContent>Context loaded</MarkerContent>
      </Marker>
    </div>
  ),
});

/** All three treatments against the same copy. */
export const Variants = meta.story({
  parameters: { controls: { include: ['asChild'] } },
  render: (args) => (
    <div className="flex flex-col gap-2 text-sm">
      {(['default', 'separator', 'border'] as const).map((variant) => (
        <Marker key={variant} {...args} variant={variant}>
          <MarkerContent>{variant}</MarkerContent>
        </Marker>
      ))}
    </div>
  ),
});

/** `asChild` makes the marker the interactive element, for a jump to a tool result. */
export const AsLink = meta.story({
  args: { asChild: true },
  parameters: { controls: { include: ['variant', 'asChild'] } },
  render: (args) => (
    <Marker {...args}>
      <a href="#tool-result">
        <MarkerIcon>•</MarkerIcon>
        <MarkerContent>Tool result</MarkerContent>
      </a>
    </Marker>
  ),
});
