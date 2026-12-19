import { FileTextIcon, HomeIcon, SettingsIcon } from 'lucide-react';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
} from './sidebar';

import type { StoryObj } from '@storybook/react-vite';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'Components/Sidebar',
  component: Sidebar,
  subcomponents: {
    SidebarProvider,
    SidebarContent,
    SidebarHeader,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarInset,
    SidebarTrigger,
  },
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Application navigation. It needs `SidebarProvider` at the top (shared shell: mobile breakpoint and the list of mounted sidebars), and the whole thing renders inside whatever container you give it — it is not a portal. Each `Sidebar` owns its own open state, so you can mount one on each side and close them independently.',
      },
    },
    layout: 'fullscreen',
  },
  argTypes: {
    side: {
      control: 'inline-radio',
      options: ['left', 'right'],
      description: 'Which edge the rail is attached to.',
      table: { category: 'Layout', defaultValue: { summary: 'left' } },
    },
    variant: {
      control: 'inline-radio',
      options: ['sidebar', 'floating', 'inset'],
      description: 'Surface treatment of the rail.',
      table: { category: 'Appearance', defaultValue: { summary: 'sidebar' } },
    },
    collapsible: {
      control: 'inline-radio',
      options: ['offcanvas', 'icon', 'none'],
      description: 'How it collapses: slide away, shrink to icons, or not at all.',
      table: { category: 'Behaviour', defaultValue: { summary: 'offcanvas' } },
    },
    id: {
      control: 'text',
      description: 'Identifies this sidebar for `SidebarTrigger sidebar` and `useSidebar(id)`.',
      table: { category: 'Behaviour' },
    },
    shortcut: {
      control: 'text',
      description:
        'Key that toggles this sidebar with Ctrl or Cmd, for example `b`. Off when omitted.',
      table: { category: 'Behaviour' },
    },
    defaultOpen: {
      control: 'boolean',
      description: 'Whether this sidebar starts expanded. Ignored once `open` is set.',
      table: { category: 'State', defaultValue: { summary: 'true' } },
    },
  },
  args: { side: 'left', variant: 'sidebar', collapsible: 'offcanvas', shortcut: 'b' },
});

export const Default = meta.story({
  // The one composition Chromatic snapshots for this component.
  parameters: { chromatic: { disableSnapshot: false } },
  render: (args) => (
    <SidebarProvider>
      <Sidebar {...args}>
        <SidebarHeader className="p-3">
          <span className="font-display text-h4 font-semibold">konopskidev</span>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Journal</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive>
                    <HomeIcon />
                    <span>Overview</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <FileTextIcon />
                    <span>Articles</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton>
                <SettingsIcon />
                <span>Settings</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center gap-2 border-b px-4">
          <SidebarTrigger />
          <span className="text-sm font-medium">Overview</span>
        </header>
        <div className="p-6 text-sm">Content sits in the inset region.</div>
      </SidebarInset>
    </SidebarProvider>
  ),
});

export const IconCollapsible = meta.story({
  args: { collapsible: 'icon' },
  render: Default.input.render,
});

export const Floating = meta.story({
  args: { variant: 'floating' },
  render: Default.input.render,
});

const menuButtonMeta = { component: SidebarMenuButton } as const;
const menuButtonStory = {
  story: (input: StoryObj<typeof menuButtonMeta>) => meta.story(input as never),
};
const skeletonMeta = { component: SidebarMenuSkeleton } as const;
const skeletonStory = {
  story: (input: StoryObj<typeof skeletonMeta>) => meta.story(input as never),
};
const actionMeta = { component: SidebarMenuAction } as const;
const actionStory = {
  story: (input: StoryObj<typeof actionMeta>) => meta.story(input as never),
};

/** A menu row: `isActive` marks the current page, `variant` outlines a nested one. */
export const MenuButton = menuButtonStory.story({
  args: { isActive: true, variant: 'default', size: 'default' },
  argTypes: {
    isActive: {
      control: 'boolean',
      description: 'Marks the current page and tints the row.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    variant: {
      control: 'inline-radio',
      options: ['default', 'outline'],
      description: '`outline` boxes the row, for a nested item.',
      table: { category: 'Appearance', defaultValue: { summary: 'default' } },
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'default', 'lg'],
      description: 'Row height.',
      table: { category: 'Appearance', defaultValue: { summary: 'default' } },
    },
    tooltip: {
      control: 'text',
      description: 'Label shown when the sidebar is collapsed to icons.',
      table: { category: 'Accessibility' },
    },
    asChild: { control: 'boolean', table: { category: 'Composition' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  render: (args) => (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton {...args}>
                    <HomeIcon />
                    <span>Overview</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <FileTextIcon />
                    <span>Articles</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div className="p-6 text-sm">Content sits in the inset region.</div>
      </SidebarInset>
    </SidebarProvider>
  ),
});

/** The loading placeholder keeps the menu's rhythm while the data arrives. */
export const Skeleton = skeletonStory.story({
  args: { showIcon: true },
  argTypes: {
    showIcon: {
      control: 'boolean',
      description: 'Reserve the icon column, so rows do not jump when the data lands.',
      table: { category: 'Layout', defaultValue: { summary: 'false' } },
    },
    className: { control: false, table: { category: 'Styling' } },
  },
  render: (args) => (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuSkeleton {...args} />
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuSkeleton />
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div className="p-6 text-sm">Loading the menu…</div>
      </SidebarInset>
    </SidebarProvider>
  ),
});

/** `showOnHover` keeps the row quiet until the pointer or focus arrives. */
export const MenuAction = actionStory.story({
  args: { showOnHover: true },
  argTypes: {
    showOnHover: {
      control: 'boolean',
      description: 'Reveal the action on hover and focus instead of always.',
      table: { category: 'Appearance', defaultValue: { summary: 'false' } },
    },
    className: { control: false, table: { category: 'Styling' } },
  },
  render: (args) => (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <HomeIcon />
                    <span>Overview</span>
                  </SidebarMenuButton>
                  <SidebarMenuAction {...args} aria-label="More options">
                    ⋯
                  </SidebarMenuAction>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div className="p-6 text-sm">Hover the row to see its action.</div>
      </SidebarInset>
    </SidebarProvider>
  ),
});

const providerMeta = { component: SidebarProvider } as const;
const providerStory = {
  story: (input: StoryObj<typeof providerMeta>) => meta.story(input as never),
};
const subButtonMeta = { component: SidebarMenuSubButton } as const;
const subButtonStory = {
  story: (input: StoryObj<typeof subButtonMeta>) => meta.story(input as never),
};
const triggerMeta = { component: SidebarTrigger } as const;
const triggerStory = {
  story: (input: StoryObj<typeof triggerMeta>) => meta.story(input as never),
};

/** The provider is a shared shell; each `Sidebar` owns its own open state and shortcut. */
export const Provider = providerStory.story({
  args: {},
  argTypes: {
    className: { control: false, table: { category: 'Styling' } },
  },
  render: (args) => (
    <SidebarProvider {...args}>
      <Sidebar shortcut="b">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <HomeIcon />
                    <span>Overview</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center gap-2 border-b px-4">
          <SidebarTrigger />
          <span className="text-sm font-medium">Overview</span>
        </header>
      </SidebarInset>
    </SidebarProvider>
  ),
});

/** Two sidebars, one per edge. Each trigger closes only its own sidebar, and the canvas grows in the freed space. */
export const TwoSidebars = meta.story({
  args: { side: 'left' },
  parameters: {
    docs: {
      description: {
        story:
          'Tools on the left, properties on the right. `SidebarTrigger sidebar` picks the sidebar to toggle. Without it, a trigger is ambiguous when two sidebars are mounted.',
      },
    },
  },
  render: () => (
    <SidebarProvider>
      <Sidebar id="tools" side="left" shortcut="b">
        <SidebarHeader className="p-3">
          <span className="font-display text-h4 font-semibold">Tools</span>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Tools</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive>
                    <HomeIcon />
                    <span>Move</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <FileTextIcon />
                    <span>Frame</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center gap-2 border-b px-4">
          <SidebarTrigger sidebar="tools" />
          <span className="text-sm font-medium">Canvas</span>
          <div className="ml-auto">
            <SidebarTrigger sidebar="properties" />
          </div>
        </header>
        <div className="p-6 text-sm">The canvas takes the space between the sidebars.</div>
      </SidebarInset>
      <Sidebar id="properties" side="right" shortcut="p">
        <SidebarHeader className="p-3">
          <span className="font-display text-h4 font-semibold">Properties</span>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Selection</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <SettingsIcon />
                    <span>Fill</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  ),
});

/** A trigger toggles the sidebar named by `sidebar`. Without it, the trigger uses the nearest sidebar. */
export const Trigger = triggerStory.story({
  args: { sidebar: 'tools' },
  argTypes: {
    sidebar: {
      control: 'text',
      description:
        'Id of the sidebar this trigger toggles. Needed when more than one sidebar is mounted.',
      table: { category: 'Behaviour' },
    },
    className: { control: false, table: { category: 'Styling' } },
  },
  render: (args) => (
    <SidebarProvider>
      <Sidebar id="tools" side="left" shortcut="b">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <HomeIcon />
                    <span>Overview</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center gap-2 border-b px-4">
          <SidebarTrigger {...args} />
          <span className="text-sm font-medium">Canvas</span>
          <div className="ml-auto">
            <SidebarTrigger sidebar="properties" />
          </div>
        </header>
        <div className="p-6 text-sm">Each trigger toggles its own sidebar.</div>
      </SidebarInset>
      <Sidebar id="properties" side="right" shortcut="p">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <SettingsIcon />
                    <span>Fill</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  ),
});

/** A sub-row: `isActive` marks the page, `size="sm"` tightens it under its parent. */
export const SubButton = subButtonStory.story({
  args: { isActive: true, size: 'sm', children: 'Getting started' },
  argTypes: {
    isActive: {
      control: 'boolean',
      description: 'Marks the current page.',
      table: { category: 'State', defaultValue: { summary: 'false' } },
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
      description: 'Row height; `sm` fits under an expanded parent row.',
      table: { category: 'Appearance', defaultValue: { summary: 'md' } },
    },
    children: { control: 'text', table: { category: 'Content' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  render: ({ children, ...args }) => (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <FileTextIcon />
                    <span>Articles</span>
                  </SidebarMenuButton>
                  <SidebarMenuSub>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton {...args}>{children}</SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton>Publishing</SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  </SidebarMenuSub>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div className="p-6 text-sm">The nested rows sit under Articles.</div>
      </SidebarInset>
    </SidebarProvider>
  ),
});
