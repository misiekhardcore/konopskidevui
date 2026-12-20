import { fn } from 'storybook/test';

import { FileTree } from './file-tree';

import type { FileTreeNode } from './file-tree';

import preview from '#.storybook/preview';

const files: FileTreeNode[] = [
  {
    type: 'folder',
    name: 'app',
    path: 'app',
    children: [
      { type: 'file', name: 'layout.tsx', path: 'app/layout.tsx' },
      { type: 'file', name: 'page.tsx', path: 'app/page.tsx' },
    ],
  },
  {
    type: 'folder',
    name: 'components',
    path: 'components',
    children: [
      { type: 'file', name: 'button.tsx', path: 'components/button.tsx' },
      { type: 'file', name: 'dialog.tsx', path: 'components/dialog.tsx' },
    ],
  },
];

const meta = preview.meta({
  title: 'AI/FileTree',
  component: FileTree,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { files, onSelect: fn() },
});

/** Folders open and close; files can be picked. */
export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
});

/** The initially selected file is highlighted. */
export const Selected = meta.story({
  args: { defaultSelected: 'components/button.tsx' },
});

/** The app can control which file is selected. */
export const Controlled = meta.story({
  args: { selected: 'app/page.tsx' },
});
