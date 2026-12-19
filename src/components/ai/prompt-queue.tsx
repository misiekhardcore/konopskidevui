'use client';

import { cn } from 'cn';
import { ChevronDownIcon, ChevronUpIcon, GripVerticalIcon, MoreHorizontalIcon } from 'lucide-react';
import * as React from 'react';

import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Spinner } from '../ui/spinner';
import { Textarea } from '../ui/textarea';

/** One prompt waiting to be sent, in the app's own order. */
export type PromptQueueItem = {
  id: string;
  text: string;
  /** Whether the prompt is being sent right now. */
  inProgress?: boolean;
};

/** Every user-facing string, so the queue can be translated without a fork. */
export type PromptQueueLabels = {
  /** The queue region's accessible name. */
  queue: string;
  /** The header count; `{count}` is where the number of items goes. */
  count: string;
  /** The expand control's accessible name. */
  expand: string;
  /** The collapse control's accessible name. */
  collapse: string;
  /** The header note shown while the queue is paused. */
  paused: string;
  /** The resume control's label. */
  resume: string;
  /** The drag handle's accessible name; `{text}` is where the prompt goes. */
  reorder: string;
  /** The item menu's accessible name; `{text}` is where the prompt goes. */
  actions: string;
  /** The menu action that starts an inline edit. */
  edit: string;
  /** The menu action that removes the item. */
  remove: string;
  /** The menu action that sends the item next. */
  sendNow: string;
  /** The loading indicator's accessible name; `{text}` is where the prompt goes. */
  sending: string;
  /** The inline edit field's accessible name. */
  editPrompt: string;
  /** The inline edit save action. */
  save: string;
  /** The inline edit cancel action. */
  cancel: string;
};

const DEFAULT_LABELS: PromptQueueLabels = {
  queue: 'Queued prompts',
  count: '{count} queued',
  expand: 'Show all queued prompts',
  collapse: 'Collapse queued prompts',
  paused: 'Queue is paused',
  resume: 'Resume queue',
  reorder: 'Reorder: {text}',
  actions: 'Actions for: {text}',
  edit: 'Edit',
  remove: 'Remove',
  sendNow: 'Send now',
  sending: 'Sending: {text}',
  editPrompt: 'Edit prompt',
  save: 'Save',
  cancel: 'Cancel',
};

/** How many items show while the queue is collapsed. */
const COLLAPSED_COUNT = 2;

export type PromptQueueProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  /** The queued prompts, in send order. */
  items: PromptQueueItem[];
  /** Whether the queue waits for the user to press Resume. */
  paused?: boolean;
  /** Called by the Resume control. */
  onResume?: () => void;
  /** Called with the ids in their new order after a reorder. */
  onReorder?: (ids: string[]) => void;
  /** Called with the edited text when the inline editor is saved. */
  onEdit?: (id: string, text: string) => void;
  /** Called by the Remove action. */
  onRemove?: (id: string) => void;
  /** Called by the Send now action. */
  onSendNow?: (id: string) => void;
  /** Override the strings shown, one at a time. */
  labels?: Partial<PromptQueueLabels>;
};

function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

/**
 * The prompts that wait for the agent's next turn, shown above the composer.
 * Collapsed, it shows the next two items; expanded, it shows five and scrolls.
 * Each item has a drag handle, an inline editor and a menu with Send now, Edit
 * and Remove. An item with `inProgress` shows a spinner instead of the drag
 * handle and hides its menu. The app owns the items, their order and sending;
 * this component renders them and publishes events.
 */
function PromptQueue({
  items,
  paused = false,
  onResume,
  onReorder,
  onEdit,
  onRemove,
  onSendNow,
  labels,
  className,
  ...props
}: PromptQueueProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const [expanded, setExpanded] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState('');
  const draggingId = React.useRef<string | null>(null);

  if (items.length === 0) return null;

  const visible = expanded ? items : items.slice(0, COLLAPSED_COUNT);
  const canExpand = items.length > COLLAPSED_COUNT;

  function startEdit(item: PromptQueueItem) {
    setEditingId(item.id);
    setDraft(item.text);
  }

  function cancelEdit() {
    setEditingId(null);
    setDraft('');
  }

  function saveEdit() {
    if (editingId === null) return;

    const next = draft.trim();
    if (!next) return;

    onEdit?.(editingId, next);
    cancelEdit();
  }

  function moveItem(id: string, offset: -1 | 1) {
    const from = items.findIndex((item) => item.id === id);
    const to = from + offset;

    if (from === -1 || to < 0 || to >= items.length) return;

    const ids = items.map((item) => item.id);
    ids.splice(to, 0, ids.splice(from, 1)[0]);
    onReorder?.(ids);
  }

  function dropOn(targetId: string) {
    const dragged = draggingId.current ?? null;
    draggingId.current = null;

    if (!dragged || dragged === targetId) return;

    const targetItem = items.find((item) => item.id === targetId);

    if (!targetItem || targetItem.inProgress) return;

    const target = items.findIndex((item) => item.id === targetId);

    const ids = items.map((item) => item.id).filter((id) => id !== dragged);
    ids.splice(target, 0, dragged);
    onReorder?.(ids);
  }

  return (
    <div
      role="region"
      aria-label={text.queue}
      data-slot="prompt-queue"
      data-state={expanded ? 'expanded' : 'collapsed'}
      data-paused={paused ? '' : undefined}
      className={cn(
        'flex w-full min-w-0 flex-col gap-1 rounded-sm border border-border bg-background p-1 text-sm',
        className,
      )}
      {...props}
    >
      <div data-slot="prompt-queue-header" className="flex items-center justify-between gap-2 px-1">
        <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
          <span data-slot="prompt-queue-count">{fill(text.count, { count: items.length })}</span>
          {paused && (
            <span data-slot="prompt-queue-paused" className="font-medium text-foreground">
              {text.paused}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {paused && (
            <Button type="button" variant="outline" size="xs" onClick={() => onResume?.()}>
              {text.resume}
            </Button>
          )}
          {canExpand && (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={expanded ? text.collapse : text.expand}
              aria-expanded={expanded}
              onClick={() => setExpanded((current) => !current)}
            >
              {expanded ? (
                <ChevronUpIcon aria-hidden="true" />
              ) : (
                <ChevronDownIcon aria-hidden="true" />
              )}
            </Button>
          )}
        </div>
      </div>

      <ul
        data-slot="prompt-queue-list"
        className={cn(
          'flex min-w-0 flex-col gap-1',
          expanded && 'max-h-60 overflow-x-hidden overflow-y-auto',
        )}
      >
        {visible.map((item) => {
          const editing = editingId === item.id;
          const inProgress = Boolean(item.inProgress);

          return (
            <li
              key={item.id}
              data-slot="prompt-queue-item"
              data-editing={editing ? '' : undefined}
              data-in-progress={inProgress ? '' : undefined}
              aria-busy={inProgress || undefined}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                dropOn(item.id);
              }}
              className="flex min-w-0 items-start gap-1 rounded-sm px-1 py-1 hover:bg-accent/50"
            >
              {inProgress ? (
                <span className="flex size-6 shrink-0 items-center justify-center">
                  <Spinner
                    aria-label={fill(text.sending, { text: item.text })}
                    className="size-3.5"
                  />
                </span>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  draggable
                  data-slot="prompt-queue-handle"
                  aria-label={fill(text.reorder, { text: item.text })}
                  onDragStart={(event) => {
                    draggingId.current = item.id;
                    event.dataTransfer?.setData('text/plain', item.id);
                    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
                  }}
                  onDragEnd={() => {
                    draggingId.current = null;
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowUp') {
                      event.preventDefault();
                      moveItem(item.id, -1);
                    }
                    if (event.key === 'ArrowDown') {
                      event.preventDefault();
                      moveItem(item.id, 1);
                    }
                  }}
                >
                  <GripVerticalIcon aria-hidden="true" />
                </Button>
              )}

              {editing && !inProgress ? (
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <Textarea
                    autoFocus
                    autoHeight
                    value={draft}
                    aria-label={text.editPrompt}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Escape') {
                        event.preventDefault();
                        cancelEdit();
                      }
                      if (event.key === 'Enter' && !event.shiftKey) {
                        event.preventDefault();
                        saveEdit();
                      }
                    }}
                    className="min-h-8 py-1"
                  />
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      type="button"
                      size="xs"
                      onClick={saveEdit}
                      disabled={draft.trim().length === 0}
                    >
                      {text.save}
                    </Button>
                    <Button type="button" variant="outline" size="xs" onClick={cancelEdit}>
                      {text.cancel}
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <span
                    data-slot="prompt-queue-text"
                    className="min-w-0 flex-1 py-1 wrap-break-word whitespace-pre-wrap"
                  >
                    {item.text}
                  </span>
                  {!inProgress && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          data-slot="prompt-queue-actions"
                          aria-label={fill(text.actions, { text: item.text })}
                        >
                          <MoreHorizontalIcon aria-hidden="true" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onSelect={() => onSendNow?.(item.id)}>
                          {text.sendNow}
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => startEdit(item)}>
                          {text.edit}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant="destructive"
                          onSelect={() => onRemove?.(item.id)}
                        >
                          {text.remove}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export { PromptQueue };
