import { cn } from 'cn';
import * as React from 'react';

import { Button } from '../ui/button';
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '../ui/item';

/** Every user-facing string, so the confirmation can be translated without a fork. */
export type ConfirmationLabels = {
  confirm: string;
  cancel: string;
};

const DEFAULT_LABELS: ConfirmationLabels = {
  confirm: 'Approve',
  cancel: 'Deny',
};

export type ConfirmationProps = Omit<React.ComponentProps<'div'>, 'children' | 'title'> & {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  /** A short status line, announced as it changes. */
  status?: React.ReactNode;
  /** Extra content under the title, such as the arguments being approved. */
  children?: React.ReactNode;
  labels?: Partial<ConfirmationLabels>;
  pending?: boolean;
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void | Promise<void>;
};

/**
 * A prompt that waits for a decision: approve or deny.
 *
 * It is a body, not a dialog. The app owns the decision and passes the events
 * that answer it, so the prompt can sit inline in a message under the call it
 * is about.
 */
function Confirmation({
  title,
  description,
  icon,
  status,
  children,
  labels,
  pending = false,
  onConfirm,
  onCancel,
  className,
  ...props
}: ConfirmationProps) {
  const text = { ...DEFAULT_LABELS, ...labels };

  return (
    <Item
      role="group"
      variant="outline"
      size="sm"
      data-slot="confirmation"
      data-pending={pending || undefined}
      className={cn('min-w-0', className)}
      {...props}
    >
      {icon ? <ItemMedia variant="icon">{icon}</ItemMedia> : null}
      <ItemContent className="min-w-0 gap-2">
        <div
          data-slot="confirmation-summary"
          className="flex min-w-0 flex-wrap items-baseline gap-x-1.5"
        >
          <ItemTitle data-slot="confirmation-title" className="min-w-0 wrap-break-word">
            {title}
          </ItemTitle>
          {status ? (
            <span data-slot="confirmation-status" role="status" className="text-muted-foreground">
              {status}
            </span>
          ) : null}
        </div>
        {description ? <ItemDescription>{description}</ItemDescription> : null}
        {children}
        {onConfirm || onCancel ? (
          <div data-slot="confirmation-actions" className="mt-2 flex flex-wrap items-center gap-2">
            {onCancel ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={pending}
                onClick={() => void onCancel()}
              >
                {text.cancel}
              </Button>
            ) : null}
            {onConfirm ? (
              <Button type="button" size="sm" disabled={pending} onClick={() => void onConfirm()}>
                {text.confirm}
              </Button>
            ) : null}
          </div>
        ) : null}
      </ItemContent>
    </Item>
  );
}

export { Confirmation };
