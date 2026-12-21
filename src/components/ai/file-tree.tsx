'use client';

import { cn } from 'cn';
import { ChevronRightIcon, FileIcon, FolderIcon } from 'lucide-react';
import * as React from 'react';

import { Button } from '../ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../ui/collapsible';

/** One file in the tree. */
export type FileTreeFile = {
  type: 'file';
  name: string;
  path: string;
};

/** One folder in the tree, with its children. */
export type FileTreeFolder = {
  type: 'folder';
  name: string;
  path: string;
  children: readonly FileTreeNode[];
};

export type FileTreeNode = FileTreeFile | FileTreeFolder;

export type FileTreeProps = Omit<React.ComponentProps<'div'>, 'children' | 'onSelect'> & {
  /** The top-level files and folders, in the order they show. */
  files: readonly FileTreeNode[];
  /** The selected path, controlled by the app. */
  selected?: string;
  /** The initial selection when the tree manages it itself. */
  defaultSelected?: string;
  /** Called with the path of the file the reader picked. */
  onSelect?: (path: string) => void;
};

function FileTreeItem({
  node,
  selected,
  onSelect,
}: {
  node: FileTreeNode;
  selected: string | undefined;
  onSelect: (path: string) => void;
}) {
  if (node.type === 'folder') {
    return (
      <Collapsible defaultOpen className="group/folder">
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="sm" className="w-full justify-start font-normal">
            <ChevronRightIcon className="transition-transform group-data-[state=open]/folder:rotate-90" />
            <FolderIcon />
            {node.name}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="ml-4 flex flex-col">
            {node.children.map((child) => (
              <FileTreeItem key={child.path} node={child} selected={selected} onSelect={onSelect} />
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    );
  }

  const current = selected === node.path;

  return (
    <Button
      variant="ghost"
      size="sm"
      className={cn(
        'w-full justify-start font-normal',
        current && 'bg-accent text-accent-foreground',
      )}
      aria-current={current ? 'true' : undefined}
      onClick={() => onSelect(node.path)}
    >
      <FileIcon />
      {node.name}
    </Button>
  );
}

/**
 * The files the agent changed, as a folder tree.
 *
 * Folders open and close; files are picked by the reader. The selection is
 * controlled when the app passes `selected`, and local otherwise.
 */
function FileTree({
  files,
  selected,
  defaultSelected,
  onSelect,
  className,
  ...props
}: FileTreeProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultSelected);
  const current = selected ?? uncontrolled;

  function handleSelect(path: string) {
    if (selected === undefined) setUncontrolled(path);
    onSelect?.(path);
  }

  return (
    <div
      data-slot="file-tree"
      className={cn('flex w-full min-w-0 flex-col text-sm', className)}
      {...props}
    >
      {files.map((node) => (
        <FileTreeItem key={node.path} node={node} selected={current} onSelect={handleSelect} />
      ))}
    </div>
  );
}

export { FileTree };
