import { XIcon } from 'lucide-react';
import { useState } from 'react';
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test';

import { Button } from './button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './dialog';
import { Input } from './input';

import type { StoryObj } from '@storybook/react-vite';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'Components/Dialog',
  component: Dialog,
  subcomponents: {
    DialogTrigger,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
    DialogClose,
  },
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A modal that holds one focused task. konopskidev places it a third of the way down the viewport on small screens and centres it from `md` up, with a 4px radius and the only large shadow in the system.',
      },
    },
  },
  argTypes: {
    open: {
      control: 'boolean',
      description: 'Controlled open state. Leave it unset to drive the dialog from its trigger.',
      table: { category: 'State' },
    },
    defaultOpen: {
      control: 'boolean',
      description: 'Open on first render. The rest of the page is inert while it is open.',
      table: { category: 'State' },
    },
    modal: {
      control: 'boolean',
      description: 'Block interaction with everything behind the dialog.',
      table: { category: 'Behaviour', defaultValue: { summary: 'true' } },
    },
    onOpenChange: { action: 'open changed', table: { category: 'Events' } },
  },
  args: {
    defaultOpen: false,
    modal: true,
    onOpenChange: fn(),
  },
});

export const Default = meta.story({
  // The one composition Chromatic snapshots for this component.
  parameters: { chromatic: { disableSnapshot: false } },
  render: (args) => (
    <Dialog {...args}>
      <DialogTrigger asChild>
        <Button variant="outline">Rename article</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rename article</DialogTitle>
          <DialogDescription>
            The URL stays the same, so existing links keep working.
          </DialogDescription>
        </DialogHeader>
        <Input defaultValue="Designing with tokens" aria-label="Article title" />
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Rename article' }));
    await expect(await screen.findByRole('dialog')).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  },
});

export const OpenByDefault = meta.story({
  args: { defaultOpen: true },
  render: Default.input.render,
});

const contentMeta = { component: DialogContent } as const;
const contentStory = {
  story: (input: StoryObj<typeof contentMeta>) => meta.story(input as never),
};

/** `variant="bare"` drops the card chrome and the entrance animation. */
export const ContentVariant = contentStory.story({
  args: { variant: 'default', showOverlay: true },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['default', 'bare'],
      description:
        '`default` is the card; `bare` is a full-viewport layer with no chrome, for image viewers and canvases.',
      table: { category: 'Appearance', defaultValue: { summary: 'default' } },
    },
    showOverlay: {
      control: 'boolean',
      description: 'Render the backdrop. Turning it off makes the dialog non-modal in practice.',
      table: { category: 'Appearance', defaultValue: { summary: 'true' } },
    },
    overlayClassName: {
      control: 'text',
      description: 'Reaches the backdrop, e.g. `bg-foreground/50`.',
      table: { category: 'Styling' },
    },
    className: { control: false, table: { category: 'Styling' } },
  },
  render: ({ variant, showOverlay, overlayClassName }) => (
    <Dialog defaultOpen>
      <DialogContent
        variant={variant}
        showOverlay={showOverlay}
        overlayClassName={overlayClassName || undefined}
        className={variant === 'bare' ? 'flex items-center justify-center' : undefined}
      >
        <DialogHeader>
          <DialogTitle>Delete draft</DialogTitle>
          <DialogDescription>The draft is gone after this.</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  ),
});

const footerMeta = { component: DialogFooter } as const;
const footerStory = {
  story: (input: StoryObj<typeof footerMeta>) => meta.story(input as never),
};

/** `DialogFooter` can carry its own close button, which is the destructive-action layout. */
export const FooterClose = footerStory.story({
  args: { showCloseButton: true },
  argTypes: {
    showCloseButton: {
      control: 'boolean',
      description: 'Append a `Close` button, for a dialog whose corner close is turned off.',
      table: { category: 'Composition', defaultValue: { summary: 'false' } },
    },
    className: { control: false, table: { category: 'Styling' } },
  },
  render: (args) => (
    <Dialog defaultOpen>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Publish now?</DialogTitle>
          <DialogDescription>Subscribers get an email immediately.</DialogDescription>
        </DialogHeader>
        <DialogFooter {...args} />
      </DialogContent>
    </Dialog>
  ),
});

export const WithoutCloseButton = meta.story({
  parameters: { controls: { include: ['defaultOpen', 'modal'] } },
  render: (args) => (
    <Dialog {...args} defaultOpen>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>No corner close</DialogTitle>
          <DialogDescription>Dismiss with Escape or the button below.</DialogDescription>
        </DialogHeader>
        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  ),
});

export const FullBleed = meta.story({
  parameters: { controls: { disable: true } },
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">View image</Button>
      </DialogTrigger>
      {/*
       * The composition an image viewer needs: a theme-aware veil, no card, no
       * animation, and a close button the consumer colours. Before `variant`,
       * every one of these was a class string cancelling the card's defaults.
       */}
      <DialogContent
        variant="bare"
        overlayClassName="bg-foreground/50"
        closeButton={
          <Button variant="outline" size="icon-sm" className="absolute top-4 right-4">
            <XIcon className="size-5" />
            <span className="sr-only">Close preview</span>
          </Button>
        }
        aria-describedby={undefined}
        className="flex items-center justify-center p-4"
      >
        <DialogTitle className="sr-only">Image preview</DialogTitle>
        <div className="flex h-64 w-full max-w-2xl items-center justify-center border border-border bg-muted">
          <span className="text-sm text-muted-foreground">Full-bleed layer</span>
        </div>
      </DialogContent>
    </Dialog>
  ),
});

export const Controlled = meta.story({
  parameters: { controls: { disable: true } },
  render: () => {
    const [open, setOpen] = useState(false);

    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-sm text-muted-foreground">Open: {String(open)}</p>
        <Button onClick={() => setOpen(true)}>Publish article</Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Publish now?</DialogTitle>
              <DialogDescription>Subscribers get an email immediately.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Not yet
              </Button>
              <Button onClick={() => setOpen(false)}>Publish</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  },
});
