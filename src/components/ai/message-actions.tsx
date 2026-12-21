'use client';

import { cn } from 'cn';
import {
  CheckIcon,
  CopyIcon,
  Pencil,
  GitBranchIcon,
  RefreshCw,
  SquareIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
  Volume2Icon,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { MessageFooter } from '../ui/message';
import { MessageAction } from './message';

import type { ComponentProps } from 'react';

/** The vote a reader can record on a message. */
export type MessageFeedbackVote = 'up' | 'down';

/** Every user-facing string, so the action row can be translated without a fork. */
export type MessageActionsLabels = {
  copy: string;
  copied: string;
  helpful: string;
  notHelpful: string;
  readAloud: string;
  stopReading: string;
  regenerate: string;
  branch: string;
  edit: string;
};

const DEFAULT_LABELS: MessageActionsLabels = {
  copy: 'Copy message',
  copied: 'Copied to clipboard',
  helpful: 'Helpful',
  notHelpful: 'Not helpful',
  readAloud: 'Read aloud',
  stopReading: 'Stop reading aloud',
  regenerate: 'Regenerate message',
  branch: 'Branch conversation',
  edit: 'Edit message',
};

/** How long the copy control stays in its confirmed state. */
const CONFIRMATION_MS = 2000;

/**
 * The per-message action row.
 *
 * Every action is optional and an action is rendered only when the app wires the
 * handler that makes it work: an unhandled action is absent, never a dead
 * button. With no handlers at all the row renders nothing, so it can be mounted
 * under every message in a transcript.
 *
 * Copy receives the message text and writes it itself; the row then shows a
 * check and announces the confirmation through a live region once the write
 * resolves. Feedback is two separate toggle buttons — helpful and not helpful —
 * whose pressed states both read the single vote the app recorded, so recording
 * the other vote replaces the previous one instead of leaving both pressed.
 * Read aloud is a toggle fed by the app's `isReading` flag: while the app is
 * speaking this message the speaker becomes a stop control, and pressing it
 * asks the app to toggle the reading. The row never speaks anything itself. Regenerate,
 * branch and edit only emit: the row never changes what the message displays.
 * Branch emits without an argument — the row knows which message it sits under,
 * and the app owns the conversation it creates from that point.
 */
export type MessageActionsProps = Omit<ComponentProps<'div'>, 'children' | 'onCopy'> & {
  /** The message text; the copy action needs it to have something to write. */
  copyValue?: string;
  /** Writes the message text, e.g. to the clipboard. Copy is absent without it. */
  onCopy?: (value: string) => void | Promise<void>;
  /** The vote recorded for this message, or `null` for none. */
  feedback?: MessageFeedbackVote | null;
  /** Reports the vote the reader pressed. Without it, no feedback is rendered. */
  onFeedbackChange?: (vote: MessageFeedbackVote | null) => void;
  /** Whether this message is being read aloud. Controlled by the app, like the vote. */
  isReading?: boolean;
  /**
   * Called when the speaker is pressed. Providing it renders the speaker;
   * speaking the message and stopping the speech are the app's job, because
   * only the app owns the voice.
   */
  onReadAloud?: () => void | Promise<void>;
  onRegenerate?: () => void | Promise<void>;
  /** Starts a new conversation from this message. The branch action is absent without it. */
  onBranch?: () => void | Promise<void>;
  /** Disable the branch action while the app creates the branch. */
  branching?: boolean;
  onEdit?: () => void | Promise<void>;
  /** Override the strings shown, one at a time. */
  labels?: Partial<MessageActionsLabels>;
};

function MessageActions({
  copyValue,
  onCopy,
  feedback,
  onFeedbackChange,
  isReading = false,
  onReadAloud,
  onRegenerate,
  onBranch,
  branching = false,
  onEdit,
  labels,
  className,
  ...props
}: MessageActionsProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    },
    [],
  );

  const copies = Boolean(onCopy) && copyValue !== undefined;

  // Copy without the text it would write is not an action the app wired up, so
  // it does not count towards rendering the row.
  if (!copies && !onFeedbackChange && !onReadAloud && !onRegenerate && !onBranch && !onEdit)
    return null;

  async function handleCopy() {
    if (!onCopy || copyValue === undefined) return;

    try {
      await onCopy(copyValue);
    } catch {
      // The app reports its own failure; the row must not claim success.
      setCopied(false);
      return;
    }

    setCopied(true);

    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setCopied(false), CONFIRMATION_MS);
  }

  return (
    <MessageFooter
      data-slot="message-actions"
      className={cn('flex max-w-full min-w-0 flex-wrap items-center gap-1', className)}
      {...props}
    >
      {copies && (
        <>
          <MessageAction
            data-slot="message-copy"
            data-copied={copied || undefined}
            label={text.copy}
            onClick={() => void handleCopy()}
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
          </MessageAction>
          <span data-slot="message-copy-status" role="status" className="sr-only">
            {copied ? text.copied : ''}
          </span>
        </>
      )}

      {onFeedbackChange && (
        // Two separate buttons fed by one vote: both read their pressed state
        // from `feedback`, so they can never both be pressed and a new vote
        // replaces the previous one.
        <MessageAction
          data-slot="message-feedback-up"
          label={text.helpful}
          aria-pressed={feedback === 'up'}
          onClick={() => onFeedbackChange(feedback === 'up' ? null : 'up')}
        >
          <ThumbsUpIcon className={feedback === 'up' ? 'fill-current' : undefined} />
        </MessageAction>
      )}

      {onFeedbackChange && (
        <MessageAction
          data-slot="message-feedback-down"
          label={text.notHelpful}
          aria-pressed={feedback === 'down'}
          onClick={() => onFeedbackChange(feedback === 'down' ? null : 'down')}
        >
          <ThumbsDownIcon className={feedback === 'down' ? 'fill-current' : undefined} />
        </MessageAction>
      )}

      {onReadAloud && (
        <MessageAction
          data-slot="message-read-aloud"
          data-read-aloud={isReading || undefined}
          label={isReading ? text.stopReading : text.readAloud}
          onClick={() => void onReadAloud()}
        >
          {isReading ? <SquareIcon /> : <Volume2Icon />}
        </MessageAction>
      )}

      {onRegenerate && (
        <MessageAction
          data-slot="message-regenerate"
          label={text.regenerate}
          onClick={() => void onRegenerate()}
        >
          <RefreshCw />
        </MessageAction>
      )}

      {onBranch && (
        <MessageAction
          data-slot="message-branch"
          label={text.branch}
          disabled={branching}
          onClick={() => void onBranch()}
        >
          <GitBranchIcon />
        </MessageAction>
      )}

      {onEdit && (
        <MessageAction data-slot="message-edit" label={text.edit} onClick={() => void onEdit()}>
          <Pencil />
        </MessageAction>
      )}
    </MessageFooter>
  );
}

// Lets the AI message content keep this row under a user bubble instead of inside it.
(MessageActions as typeof MessageActions & { __messageFooter?: boolean }).__messageFooter = true;

export { MessageActions };
