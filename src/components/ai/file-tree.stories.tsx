import * as React from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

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
  argTypes: {
    files: { control: 'object', table: { category: 'Data' } },
    selected: { control: 'text', table: { category: 'State' } },
    defaultSelected: { control: 'text', table: { category: 'State' } },
    onSelect: { control: false, table: { category: 'Handlers' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: { files, onSelect: fn() },
});

/** Folders open and close; files can be picked. */
export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
});

/** Selecting a file updates the highlight and publishes its path. */
export const Reactive = meta.story({
  render: (args) => {
    const [selected, setSelected] = React.useState<string>();

    return (
      <FileTree
        {...args}
        selected={selected}
        onSelect={(path) => {
          setSelected(path);
          args.onSelect?.(path);
        }}
      />
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'button.tsx' }));

    await expect(canvas.getByRole('button', { name: 'button.tsx' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    await expect(args.onSelect).toHaveBeenCalledWith('components/button.tsx');
  },
});

/** The initially selected file is highlighted. */
export const Selected = meta.story({
  args: { defaultSelected: 'components/button.tsx' },
});

/** The app can control which file is selected. */
export const Controlled = meta.story({
  args: { selected: 'app/page.tsx' },
});
