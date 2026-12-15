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

import { Button } from '../ui/button';
import { Toggle } from '../ui/toggle';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';

import type { ComponentProps } from 'react';

/** The vote a reader can record on a message. */
export type MessageFeedbackVote = 'up' | 'down';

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
 * Read aloud is a toggle fed by the app's `readAloud` flag: while the app is
 * speaking this message the speaker becomes a stop control, and pressing it
 * reports the next state. The row never speaks anything itself. Regenerate,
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
  readAloud?: boolean;
  /**
   * Called with the next read-aloud state when the speaker is pressed. Providing
   * it renders the speaker; speaking the message and stopping the speech are
   * the app's job, because only the app owns the voice.
   */
  onReadAloudChange?: (readAloud: boolean) => void;
  onRegenerate?: () => void | Promise<void>;
  /** Starts a new conversation from this message. The branch action is absent without it. */
  onBranch?: () => void | Promise<void>;
  onEdit?: () => void | Promise<void>;
};

export function MessageActions({
  copyValue,
  onCopy,
  feedback,
  onFeedbackChange,
  readAloud = false,
  onReadAloudChange,
  onRegenerate,
  onBranch,
  onEdit,
  className,
  ...props
}: MessageActionsProps) {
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
  if (!copies && !onFeedbackChange && !onReadAloudChange && !onRegenerate && !onBranch && !onEdit)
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
    <TooltipProvider>
      <div
        data-slot="message-actions"
        className={cn('flex max-w-full min-w-0 flex-wrap items-center gap-2', className)}
        {...props}
      >
        {copies && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                data-slot="message-copy"
                data-copied={copied || undefined}
                aria-label="Copy message"
                variant="ghost"
                size="icon-xs"
                onClick={() => void handleCopy()}
              >
                {copied ? (
                  <CheckIcon className="h-3.5 w-3.5" />
                ) : (
                  <CopyIcon className="h-3.5 w-3.5" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Copy to clipboard</TooltipContent>
          </Tooltip>
        )}

        {copies && (
          <span data-slot="message-copy-status" role="status" className="sr-only">
            {copied ? 'Copied to clipboard' : ''}
          </span>
        )}

        {onFeedbackChange && (
          // Two separate buttons fed by one vote: both read their pressed state
          // from `feedback`, so they can never both be pressed and a new vote
          // replaces the previous one.
          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                size="sm"
                data-slot="message-feedback-up"
                pressed={feedback === 'up'}
                aria-label="Helpful"
                className="size-6 min-w-6 px-0"
                onPressedChange={(pressed) => onFeedbackChange(pressed ? 'up' : null)}
              >
                <ThumbsUpIcon className="h-3.5 w-3.5" />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent>Helpful</TooltipContent>
          </Tooltip>
        )}

        {onFeedbackChange && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                size="sm"
                data-slot="message-feedback-down"
                pressed={feedback === 'down'}
                aria-label="Not helpful"
                className="size-6 min-w-6 px-0"
                onPressedChange={(pressed) => onFeedbackChange(pressed ? 'down' : null)}
              >
                <ThumbsDownIcon className="h-3.5 w-3.5" />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent>Not helpful</TooltipContent>
          </Tooltip>
        )}

        {onReadAloudChange && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                data-slot="message-read-aloud"
                data-read-aloud={readAloud || undefined}
                aria-label={readAloud ? 'Stop reading aloud' : 'Read aloud'}
                onClick={() => onReadAloudChange(!readAloud)}
              >
                {readAloud ? (
                  <SquareIcon className="h-3.5 w-3.5" />
                ) : (
                  <Volume2Icon className="h-3.5 w-3.5" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>{readAloud ? 'Stop reading aloud' : 'Read aloud'}</TooltipContent>
          </Tooltip>
        )}

        {onRegenerate && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                data-slot="message-regenerate"
                aria-label="Regenerate message"
                onClick={() => void onRegenerate()}
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Regenerate message</TooltipContent>
          </Tooltip>
        )}

        {onBranch && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                data-slot="message-branch"
                aria-label="Branch conversation"
                onClick={() => void onBranch()}
              >
                <GitBranchIcon className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Branch conversation from here</TooltipContent>
          </Tooltip>
        )}

        {onEdit && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                data-slot="message-edit"
                aria-label="Edit message"
                onClick={() => void onEdit()}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Edit message</TooltipContent>
          </Tooltip>
        )}
      </div>
    </TooltipProvider>
  );
}
