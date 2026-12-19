import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from './pagination';

import type { StoryObj } from '@storybook/react-vite';
import type * as React from 'react';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'Components/Pagination',
  component: Pagination,
  tags: ['autodocs'],
  subcomponents: {
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
  },
  parameters: {
    docs: {
      description: {
        component:
          "Moves through a long result set. Every link is a real URL so the page stays shareable and crawlable; `as` swaps the anchor for your router's link, e.g. `next/link`.",
      },
    },
  },
  argTypes: {
    className: { control: false, table: { category: 'Styling' } },
  },
  args: {},
});

const linkMeta = { component: PaginationLink } as const;
const linkStory = {
  story: (input: StoryObj<typeof linkMeta>) => meta.story(input as never),
};
const previousMeta = { component: PaginationPrevious } as const;
const previousStory = {
  story: (input: StoryObj<typeof previousMeta>) => meta.story(input as never),
};
const nextMeta = { component: PaginationNext } as const;
const nextStory = {
  story: (input: StoryObj<typeof nextMeta>) => meta.story(input as never),
};

export const Default = meta.story({
  // The one composition Chromatic snapshots for this component.
  parameters: { chromatic: { disableSnapshot: false } },
  render: (args) => (
    <>
      <Pagination {...args}>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href="?page=1" />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="?page=1">1</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="?page=2" isActive>
              2
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="?page=3" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </>
  ),
});

/** `isActive` marks the current page and sets `aria-current`; `size` is the numeral box. */
export const Link = linkStory.story({
  args: { isActive: true, size: 'icon', children: '2' },
  argTypes: {
    isActive: {
      control: 'boolean',
      description: 'Marks the page the reader is on, with `aria-current="page"`.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    size: {
      control: 'inline-radio',
      options: ['icon', 'default'],
      description: 'Square numeral or a text link.',
      table: { category: 'Appearance', defaultValue: { summary: 'icon' } },
    },
    children: { control: 'text', table: { category: 'Content' } },
    as: {
      control: false,
      description:
        "Tag or component the link renders as. Pass `next/link`'s `Link` to keep navigation client-side.",
      table: { category: 'Composition', defaultValue: { summary: 'a' } },
    },
    className: { control: false, table: { category: 'Styling' } },
  },
  render: ({ children, ...args }) => (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationLink href="?page=1">1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="?page=2" {...args}>
            {children}
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="?page=3">3</PaginationLink>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
});

/** The arrows carry a visible label; `text` is for a locale that needs another word. */
export const PreviousLabel = previousStory.story({
  args: { text: 'Previous' },
  argTypes: {
    text: {
      control: 'text',
      table: { category: 'Content', defaultValue: { summary: 'Previous' } },
    },
    className: { control: false, table: { category: 'Styling' } },
  },
  render: ({ text }) => (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="?page=1" text={text} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
});

export const NextLabel = nextStory.story({
  args: { text: 'Next' },
  argTypes: {
    text: { control: 'text', table: { category: 'Content', defaultValue: { summary: 'Next' } } },
    className: { control: false, table: { category: 'Styling' } },
  },
  render: ({ text }) => (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationNext href="?page=3" text={text} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
});

function RouterLink({ href, children, ...props }: React.ComponentProps<'a'>) {
  // Stands in for `next/link`: the library only needs a component that forwards
  // its props and children to an anchor, so no router becomes a dependency.
  return (
    <a href={href} data-router-link="" {...props}>
      {children}
    </a>
  );
}

/** `as` takes the router's link, so every page change is a client-side navigation. */
export const WithRouterLink = meta.story({
  parameters: { controls: { disable: true } },
  render: () => (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious as={RouterLink} href="?page=1" />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink as={RouterLink} href="?page=1">
            1
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink as={RouterLink} href="?page=2" isActive>
            2
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext as={RouterLink} href="?page=3" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
});

/** Long ranges collapse with `PaginationEllipsis`; there is no page-count prop. */
export const WithEllipsis = meta.story({
  parameters: { controls: { disable: true } },
  render: () => (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="?page=7" />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="?page=1">1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="?page=8" isActive>
            8
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="?page=9">9</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="?page=9" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
});
