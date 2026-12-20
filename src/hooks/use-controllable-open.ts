'use client';

import * as React from 'react';

/** How an app drives a disclosure, or leaves it to the reader. */
export type ControllableOpenOptions = {
  /** The open state from the app. Leave it unset to let the reader drive it. */
  open?: boolean;
  /** The state until the reader opens or closes it. Defaults to closed. */
  defaultOpen?: boolean;
  /** Called with the next state after the reader acts. */
  onOpenChange?: (open: boolean) => void;
};

/**
 * The open state of a collapsible that the reader can also drive.
 *
 * A controlled disclosure follows `open`. An uncontrolled one remembers the
 * reader's last choice, and falls back to `defaultOpen` until they make one.
 */
export function useControllableOpen({
  open,
  defaultOpen = false,
  onOpenChange,
}: ControllableOpenOptions) {
  const [uncontrolled, setUncontrolled] = React.useState<boolean | undefined>(undefined);
  const expanded = open ?? uncontrolled ?? defaultOpen;

  function handleOpenChange(next: boolean) {
    if (open === undefined) setUncontrolled(next);
    onOpenChange?.(next);
  }

  return [expanded, handleOpenChange] as const;
}
