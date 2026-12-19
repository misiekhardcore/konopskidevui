import { expect, fireEvent, screen } from 'storybook/test';

import {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
} from './context-menu';

import type { StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'Components/ContextMenu',
  component: ContextMenu,
  tags: ['autodocs'],
  subcomponents: {
    ContextMenuTrigger,
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuCheckboxItem,
    ContextMenuRadioItem,
    ContextMenuLabel,
    ContextMenuSeparator,
    ContextMenuShortcut,
    ContextMenuGroup,
    ContextMenuPortal,
    ContextMenuSub,
    ContextMenuSubContent,
    ContextMenuSubTrigger,
    ContextMenuRadioGroup,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Actions for one item, opened with a right click or the context-menu key. The same actions must also be reachable from a visible control.',
      },
    },
  },
  argTypes: {
    open: {
      control: 'boolean',
      description: 'Controlled open state. Leave it unset to open on right click.',
      table: { category: 'State' },
    },
    dir: { control: 'inline-radio', options: ['ltr', 'rtl'], table: { category: 'Accessibility' } },
    onOpenChange: { action: 'open changed', table: { category: 'Events' } },
  },
  args: {},
});

/** Same Radix modal-layer exemption the dropdown menu documents. */
const openMenuA11y = {
  a11y: { config: { rules: [{ id: 'aria-hidden-focus', enabled: false }] } },
};

const itemMeta = { component: ContextMenuItem } as const;
const itemStory = {
  story: (input: StoryObj<typeof itemMeta>) => meta.story(input as never),
};
const subTriggerMeta = { component: ContextMenuSubTrigger } as const;
const subTriggerStory = {
  story: (input: StoryObj<typeof subTriggerMeta>) => meta.story(input as never),
};

export const Default = meta.story({
  // The one composition Chromatic snapshots for this component.
  parameters: { chromatic: { disableSnapshot: false } },
  render: (args) => (
    <>
      <ContextMenu {...args}>
        <ContextMenuTrigger className="flex h-32 w-80 items-center justify-center rounded-sm border border-dashed border-border text-sm">
          Right click here
        </ContextMenuTrigger>
        <ContextMenuContent className="w-48">
          <ContextMenuLabel>Article</ContextMenuLabel>
          <ContextMenuItem>
            Open <ContextMenuShortcut>↵</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem>Duplicate</ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuSub>
            <ContextMenuSubTrigger>Share</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem>Copy link</ContextMenuItem>
              <ContextMenuItem>Email</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuSeparator />
          <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </>
  ),
});

/** `inset` aligns an item with its labelled siblings; `destructive` tints it. */
export const Item = itemStory.story({
  args: { inset: false, variant: 'default', children: 'Open' },
  parameters: openMenuA11y,
  argTypes: {
    inset: {
      control: 'boolean',
      description: 'Extra left padding, for items that sit under a label or icon.',
      table: { category: 'Layout', defaultValue: { summary: 'false' } },
    },
    variant: {
      control: 'inline-radio',
      options: ['default', 'destructive'],
      description: '`destructive` tints the row; it never fills it.',
      table: { category: 'Appearance', defaultValue: { summary: 'default' } },
    },
    children: { control: 'text', table: { category: 'Content' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  render: ({ children, ...args }) => (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-32 w-80 items-center justify-center rounded-sm border border-dashed border-border text-sm">
        Right click here
      </ContextMenuTrigger>
      <ContextMenuContent className="w-48">
        <ContextMenuLabel>Article</ContextMenuLabel>
        <ContextMenuItem inset>Duplicate</ContextMenuItem>
        <ContextMenuItem {...args}>{children}</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
  // Context menus have no controlled open state, so the story opens it the way
  // a user does — and that is what `pnpm test:stories` then asserts.
  play: async ({ canvas }) => {
    fireEvent.contextMenu(canvas.getByText('Right click here'));
    await expect(await screen.findByRole('menu')).toHaveAttribute('data-state', 'open');
  },
});

/** The submenu trigger carries the inset too, so a nested tree keeps its left edge. */
export const SubTrigger = subTriggerStory.story({
  args: { inset: false, children: 'Share' },
  parameters: openMenuA11y,
  argTypes: {
    inset: {
      control: 'boolean',
      description: 'Match the inset of the sibling items.',
      table: { category: 'Layout', defaultValue: { summary: 'false' } },
    },
    children: { control: 'text', table: { category: 'Content' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  render: ({ children, ...args }) => (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-32 w-80 items-center justify-center rounded-sm border border-dashed border-border text-sm">
        Right click here
      </ContextMenuTrigger>
      <ContextMenuContent className="w-48">
        <ContextMenuSub>
          <ContextMenuSubTrigger {...args}>{children}</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem>Copy link</ContextMenuItem>
            <ContextMenuItem>Email</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  ),
  play: async ({ canvas }) => {
    fireEvent.contextMenu(canvas.getByText('Right click here'));
    await expect(await screen.findByRole('menuitem', { name: 'Share' })).toBeInTheDocument();
  },
});

const contentMeta = { component: ContextMenuContent } as const;
const contentStory = {
  story: (input: StoryObj<typeof contentMeta>) => meta.story(input as never),
};
const checkboxMeta = { component: ContextMenuCheckboxItem } as const;
const checkboxStory = {
  story: (input: StoryObj<typeof checkboxMeta>) => meta.story(input as never),
};
const radioMeta = { component: ContextMenuRadioItem } as const;
const radioStory = {
  story: (input: StoryObj<typeof radioMeta>) => meta.story(input as never),
};
const labelMeta = { component: ContextMenuLabel } as const;
const labelStory = {
  story: (input: StoryObj<typeof labelMeta>) => meta.story(input as never),
};

function RightClickFrame({ children }: { children: ReactNode }) {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-32 w-80 items-center justify-center rounded-sm border border-dashed border-border text-sm">
        Right click here
      </ContextMenuTrigger>
      <ContextMenuContent className="w-48">{children}</ContextMenuContent>
    </ContextMenu>
  );
}

/** Which side of the pointer the menu prefers. */
export const Content = contentStory.story({
  args: { side: 'bottom' },
  parameters: openMenuA11y,
  argTypes: {
    side: {
      control: 'inline-radio',
      options: ['top', 'right', 'bottom', 'left'],
      description: 'Preferred side of the pointer; it flips when the viewport runs out.',
      table: { category: 'Layout', defaultValue: { summary: 'bottom' } },
    },
    className: { control: false, table: { category: 'Styling' } },
  },
  render: (args) => (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-32 w-80 items-center justify-center rounded-sm border border-dashed border-border text-sm">
        Right click here
      </ContextMenuTrigger>
      <ContextMenuContent {...args} className="w-48">
        <ContextMenuItem>Open</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
  play: async ({ canvas }) => {
    fireEvent.contextMenu(canvas.getByText('Right click here'));
    await expect(await screen.findByRole('menu')).toBeInTheDocument();
  },
});

/** A checkbox row toggles in place and keeps the menu open. */
export const CheckboxItem = checkboxStory.story({
  args: { inset: false, defaultChecked: true, children: 'Show grid' },
  parameters: openMenuA11y,
  argTypes: {
    inset: {
      control: 'boolean',
      description: 'Extra left padding, for rows under a label or an icon column.',
      table: { category: 'Layout', defaultValue: { summary: 'false' } },
    },
    children: { control: 'text', table: { category: 'Content' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  render: ({ children, ...args }) => (
    <RightClickFrame>
      <ContextMenuCheckboxItem {...args}>{children}</ContextMenuCheckboxItem>
    </RightClickFrame>
  ),
  play: async ({ canvas }) => {
    fireEvent.contextMenu(canvas.getByText('Right click here'));
    await expect(await screen.findByRole('menu')).toBeInTheDocument();
  },
});

/** A radio row needs the group that owns the value. */
export const RadioItem = radioStory.story({
  args: { inset: false, value: 'grid', children: 'Grid' },
  parameters: openMenuA11y,
  argTypes: {
    inset: {
      control: 'boolean',
      description: 'Extra left padding, for rows under a label or an icon column.',
      table: { category: 'Layout', defaultValue: { summary: 'false' } },
    },
    children: { control: 'text', table: { category: 'Content' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  render: ({ children, ...args }) => (
    <RightClickFrame>
      <ContextMenuRadioGroup value="grid">
        <ContextMenuRadioItem {...args}>{children}</ContextMenuRadioItem>
      </ContextMenuRadioGroup>
    </RightClickFrame>
  ),
  play: async ({ canvas }) => {
    fireEvent.contextMenu(canvas.getByText('Right click here'));
    await expect(await screen.findByRole('menu')).toBeInTheDocument();
  },
});

/** The label is a heading, not a disabled row: it takes `inset` and nothing else. */
export const Label = labelStory.story({
  args: { inset: false, children: 'Layout' },
  parameters: openMenuA11y,
  argTypes: {
    inset: {
      control: 'boolean',
      description: 'Match the inset of the rows below it.',
      table: { category: 'Layout', defaultValue: { summary: 'false' } },
    },
    children: { control: 'text', table: { category: 'Content' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  render: ({ children, ...args }) => (
    <RightClickFrame>
      <ContextMenuLabel {...args}>{children}</ContextMenuLabel>
      <ContextMenuSeparator />
      <ContextMenuItem>Grid</ContextMenuItem>
    </RightClickFrame>
  ),
  play: async ({ canvas }) => {
    fireEvent.contextMenu(canvas.getByText('Right click here'));
    await expect(await screen.findByRole('menu')).toBeInTheDocument();
  },
});
