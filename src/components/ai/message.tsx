'use client';

import { cn } from 'cn';
import * as React from 'react';

import { Bubble, BubbleContent } from '../ui/bubble';
import { Button } from '../ui/button';
import { Message as MessageRoot, MessageContent as MessageContentRoot } from '../ui/message';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';

import type { UIMessage } from 'ai';

/** The role of the person or model a message comes from, as the SDK reports it. */
export type MessageFrom = UIMessage['role'];

const MessageFromContext = React.createContext<MessageFrom>('assistant');

export type MessageProps = Omit<React.ComponentProps<typeof MessageRoot>, 'align'> & {
  /** The sender, straight from `message.role`. A user message aligns to the end. */
  from: MessageFrom;
  /** Override the alignment the role picks. */
  align?: 'start' | 'end';
};

/**
 * One message in an AI conversation, following the AI Elements composition.
 *
 * `from` sets the side: a user message aligns to the end and its content is a
 * muted bubble, while an assistant message aligns to the start. It builds on
 * the shadcn `ui/message` layout primitives, which are a different component
 * from this AI message wrapper.
 */
function Message({ from, align, className, ...props }: MessageProps) {
  return (
    <MessageFromContext.Provider value={from}>
      <MessageRoot
        align={align ?? (from === 'user' ? 'end' : 'start')}
        data-slot="message"
        data-from={from}
        className={cn('group/message-ai', className)}
        {...props}
      />
    </MessageFromContext.Provider>
  );
}

/**
 * The body of an AI message.
 *
 * For a user message it wraps the children in an end-aligned muted `Bubble`, as
 * the AI Elements pattern does; for the assistant the children sit directly in
 * the column so reasoning, tools, the answer and its actions stack in order.
 */
function MessageContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof MessageContentRoot>) {
  const from = React.useContext(MessageFromContext);

  return (
    <MessageContentRoot className={cn(from === 'user' ? 'gap-2' : 'gap-4', className)} {...props}>
      {from === 'user' ? (
        <Bubble align="end" variant="muted">
          <BubbleContent>{children}</BubbleContent>
        </Bubble>
      ) : (
        children
      )}
    </MessageContentRoot>
  );
}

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

export { Message, MessageContent, MessageAction };
