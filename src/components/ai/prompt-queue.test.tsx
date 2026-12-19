import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { PromptQueue } from './prompt-queue';

const items = [
  { id: 'a', text: 'First prompt' },
  { id: 'b', text: 'Second prompt' },
  { id: 'c', text: 'Third prompt' },
  { id: 'd', text: 'Fourth prompt' },
  { id: 'e', text: 'Fifth prompt' },
  { id: 'f', text: 'Sixth prompt' },
];

const handlers = {
  onResume: () => {},
  onReorder: () => {},
  onEdit: () => {},
  onRemove: () => {},
  onSendNow: () => {},
};

describe('PromptQueue', () => {
  it('renders nothing when the queue is empty', () => {
    const { container } = render(<PromptQueue items={[]} {...handlers} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('collapsed shows only the next two prompts and the count', () => {
    render(<PromptQueue items={items} {...handlers} />);

    expect(screen.getByRole('region', { name: 'Queued prompts' })).toBeInTheDocument();
    expect(screen.getByText('6 queued')).toBeInTheDocument();
    expect(screen.getByText('First prompt')).toBeInTheDocument();
    expect(screen.getByText('Second prompt')).toBeInTheDocument();
    expect(screen.queryByText('Third prompt')).not.toBeInTheDocument();
  });

  it('expands to show the rest in a scrollable list and collapses again', async () => {
    render(<PromptQueue items={items} {...handlers} />);

    await userEvent.click(screen.getByRole('button', { name: 'Show all queued prompts' }));

    expect(screen.getByText('Fifth prompt')).toBeInTheDocument();
    expect(screen.getByText('Sixth prompt')).toBeInTheDocument();
    expect(screen.getByText('Sixth prompt').closest('[data-slot="prompt-queue-list"]')).toHaveClass(
      'overflow-y-auto',
    );

    await userEvent.click(screen.getByRole('button', { name: 'Collapse queued prompts' }));

    expect(screen.queryByText('Third prompt')).not.toBeInTheDocument();
  });

  it('shows no expand control when the queue fits collapsed', () => {
    render(<PromptQueue items={items.slice(0, 2)} {...handlers} />);

    expect(screen.queryByRole('button', { name: /queued prompts/ })).not.toBeInTheDocument();
  });

  it('shows Resume only while the queue is paused', async () => {
    const onResume = vi.fn();
    const { rerender } = render(
      <PromptQueue items={items} {...handlers} paused onResume={onResume} />,
    );

    expect(screen.getByText('Queue is paused')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Resume queue' }));
    expect(onResume).toHaveBeenCalledOnce();

    rerender(<PromptQueue items={items} {...handlers} />);

    expect(screen.queryByRole('button', { name: 'Resume queue' })).not.toBeInTheDocument();
    expect(screen.queryByText('Queue is paused')).not.toBeInTheDocument();
  });

  it('offers Send now, Edit and Remove in that order in the item menu', async () => {
    const onRemove = vi.fn();
    const onSendNow = vi.fn();
    render(<PromptQueue items={items} {...handlers} onRemove={onRemove} onSendNow={onSendNow} />);

    await userEvent.click(screen.getByRole('button', { name: 'Actions for: First prompt' }));
    expect(await screen.findByRole('menuitem', { name: 'Edit' })).toBeInTheDocument();
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual([
      'Send now',
      'Edit',
      'Remove',
    ]);
    await userEvent.click(screen.getByRole('menuitem', { name: 'Remove' }));
    expect(onRemove).toHaveBeenCalledExactlyOnceWith('a');

    await userEvent.click(screen.getByRole('button', { name: 'Actions for: Second prompt' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Send now' }));
    expect(onSendNow).toHaveBeenCalledExactlyOnceWith('b');
  });

  it('edits a prompt inline with Save and Cancel', async () => {
    const onEdit = vi.fn();
    render(<PromptQueue items={items} {...handlers} onEdit={onEdit} />);

    await userEvent.click(screen.getByRole('button', { name: 'Actions for: First prompt' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));

    const field = screen.getByRole('textbox', { name: 'Edit prompt' });
    expect(field).toHaveValue('First prompt');

    await userEvent.clear(field);
    await userEvent.type(field, '  Edited prompt  ');
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onEdit).not.toHaveBeenCalled();
    expect(screen.queryByRole('textbox', { name: 'Edit prompt' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Actions for: First prompt' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));
    const again = screen.getByRole('textbox', { name: 'Edit prompt' });
    await userEvent.clear(again);
    await userEvent.type(again, 'Edited prompt');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(onEdit).toHaveBeenCalledExactlyOnceWith('a', 'Edited prompt');
    expect(screen.queryByRole('textbox', { name: 'Edit prompt' })).not.toBeInTheDocument();

    screen.getByRole('button', { name: 'Actions for: First prompt' });
  });

  it('saves the edit with Enter and cancels it with Escape', async () => {
    const onEdit = vi.fn();
    render(<PromptQueue items={items} {...handlers} onEdit={onEdit} />);

    await userEvent.click(screen.getByRole('button', { name: 'Actions for: Second prompt' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));
    expect(screen.getByRole('textbox', { name: 'Edit prompt' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('textbox', { name: 'Edit prompt' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Actions for: Second prompt' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));
    const again = screen.getByRole('textbox', { name: 'Edit prompt' });
    await userEvent.type(again, '!');
    await userEvent.keyboard('{Enter}');
    expect(onEdit).toHaveBeenCalledExactlyOnceWith('b', 'Second prompt!');
  });

  it('does not save an empty edit', async () => {
    const onEdit = vi.fn();
    render(<PromptQueue items={items} {...handlers} onEdit={onEdit} />);

    await userEvent.click(screen.getByRole('button', { name: 'Actions for: First prompt' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));
    await userEvent.clear(screen.getByRole('textbox', { name: 'Edit prompt' }));

    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('reorders with the keyboard from the drag handle', async () => {
    const onReorder = vi.fn();
    render(<PromptQueue items={items} {...handlers} onReorder={onReorder} />);

    const handle = screen.getByRole('button', { name: 'Reorder: First prompt' });
    handle.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(onReorder).toHaveBeenLastCalledWith(['b', 'a', 'c', 'd', 'e', 'f']);

    screen.getByRole('button', { name: 'Reorder: Second prompt' }).focus();
    await userEvent.keyboard('{ArrowUp}');
    expect(onReorder).toHaveBeenLastCalledWith(['b', 'a', 'c', 'd', 'e', 'f']);
  });

  it('reorders by dragging one item onto another', () => {
    const onReorder = vi.fn();
    render(<PromptQueue items={items} {...handlers} onReorder={onReorder} />);

    const handle = screen.getByRole('button', { name: 'Reorder: First prompt' });
    const target = screen.getByText('Second prompt').closest('li');
    fireEvent.dragStart(handle);
    fireEvent.dragOver(target!);
    fireEvent.drop(target!);

    expect(onReorder).toHaveBeenCalledExactlyOnceWith(['b', 'a', 'c', 'd', 'e', 'f']);
  });

  it('shows a spinner and hides the handle and menu for an item in progress', () => {
    render(<PromptQueue items={[items[0], { ...items[1], inProgress: true }]} {...handlers} />);

    expect(screen.getByRole('status', { name: 'Sending: Second prompt' })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Reorder: Second prompt' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Actions for: Second prompt' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reorder: First prompt' })).toBeInTheDocument();
  });

  it('gives every control an accessible name and translates labels', () => {
    render(
      <PromptQueue
        items={items.slice(0, 3)}
        {...handlers}
        paused
        labels={{
          queue: 'Kolejka',
          count: '{count} w kolejce',
          expand: 'Pokaż całą kolejkę',
          collapse: 'Zwiń kolejkę',
          paused: 'Kolejka wstrzymana',
          resume: 'Wznów kolejkę',
          reorder: 'Zmień kolejność: {text}',
          actions: 'Opcje: {text}',
        }}
      />,
    );

    expect(screen.getByRole('region', { name: 'Kolejka' })).toBeInTheDocument();
    expect(screen.getByText('3 w kolejce')).toBeInTheDocument();
    expect(screen.getByText('Kolejka wstrzymana')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Wznów kolejkę' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pokaż całą kolejkę' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Zmień kolejność: First prompt' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Opcje: First prompt' })).toBeInTheDocument();
  });
});
