import * as React from 'react';

import { Button } from '../ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';

export type MessageActionProps = Omit<
  React.ComponentProps<typeof Button>,
  'children' | 'aria-label' | 'size' | 'variant'
> & {
  /** The accessible name of the button and the text of its tooltip. */
  label: string;
  children?: React.ReactNode;
};

/**
 * One icon action under a message: copy, feedback, retry or edit.
 *
 * It is a ghost icon button named by its tooltip, so the label and the tooltip
 * cannot drift apart.
 */
function MessageAction({ label, children, ...props }: MessageActionProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            data-slot="message-action"
            aria-label={label}
            {...props}
          >
            {children}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{label}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export { MessageAction };
