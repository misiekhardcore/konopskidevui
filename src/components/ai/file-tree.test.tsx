import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { FileTree } from './file-tree';

import type { FileTreeNode } from './file-tree';

const files: FileTreeNode[] = [
  {
    type: 'folder',
    name: 'app',
    path: 'app',
    children: [
      { type: 'file', name: 'page.tsx', path: 'app/page.tsx' },
      { type: 'file', name: 'layout.tsx', path: 'app/layout.tsx' },
    ],
  },
  { type: 'file', name: 'README.md', path: 'README.md' },
];

describe('FileTree', () => {
  it('renders folders and files and marks the clicked file current', async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<FileTree files={files} onSelect={onSelect} />);

    expect(screen.getByRole('button', { name: /app/ })).toBeInTheDocument();
    const page = screen.getByRole('button', { name: 'page.tsx' });
    await user.click(page);

    expect(onSelect).toHaveBeenCalledWith('app/page.tsx');
    expect(page).toHaveAttribute('aria-current', 'true');
  });

  it('collapses and expands a folder', async () => {
    const user = userEvent.setup();
    render(<FileTree files={files} />);

    const folder = screen.getByRole('button', { name: /app/ });
    expect(folder).toHaveAttribute('aria-expanded', 'true');
    await user.click(folder);
    expect(folder).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('button', { name: 'page.tsx' })).toBeNull();
  });

  it('shows the default selection and keeps a controlled selection fixed', async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(
      <FileTree files={files} defaultSelected="README.md" onSelect={onSelect} />,
    );

    const readme = screen.getByRole('button', { name: 'README.md' });
    expect(readme).toHaveAttribute('aria-current', 'true');

    rerender(<FileTree files={files} selected="app/layout.tsx" onSelect={onSelect} />);
    const layout = screen.getByRole('button', { name: 'layout.tsx' });
    expect(layout).toHaveAttribute('aria-current', 'true');
    await user.click(screen.getByRole('button', { name: 'page.tsx' }));
    expect(onSelect).toHaveBeenCalledWith('app/page.tsx');
    expect(layout).toHaveAttribute('aria-current', 'true');
  });
});
