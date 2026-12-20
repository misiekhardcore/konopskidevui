'use client';

import { cn } from 'cn';
import { MessageCircleDashedIcon, RotateCwIcon } from 'lucide-react';
import * as React from 'react';

import { Bubble, BubbleContent } from '../ui/bubble';
import { Button } from '../ui/button';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../ui/empty';
import { Message, MessageContent } from '../ui/message';
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '../ui/message-scroller';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { PromptInput } from './prompt-input';
import { Reasoning } from './reasoning';
import { Response } from './response';
import { Sources } from './sources';
import { Tool } from './tool';

import type { PromptInputProps, PromptInputSubmission } from './prompt-input';
import type { SourceItem } from './sources';
import type { ToolPart } from './tool';
import type { ToolApprovalDenial, ToolApprovalResponse } from './tool-approval';
import type { UIMessage, ChatStatus } from 'ai';

/** Every user-facing string, so the thread can be translated without a fork. */
export type ChatLabels = {
  title: string;
  description: string;
  reset: string;
  emptyTitle: string;
  emptyDescription: string;
};

const DEFAULT_LABELS: ChatLabels = {
  title: 'New Thread',
  description: 'Ask the agent to change your code.',
  reset: 'Reset conversation',
  emptyTitle: 'What should we build?',
  emptyDescription:
    'The agent can read your code, run commands and make changes. Press send to start.',
};

export type ChatProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  /** The thread's messages, in order. */
  messages: readonly UIMessage[];
  /** The chat status, straight from the app's SDK hook. */
  status?: ChatStatus;
  /** Called with the composer's text and files; the app sends them. */
  onSend?: (submission: PromptInputSubmission) => void | Promise<void>;
  onStop?: () => void;
  /** Clears the thread; the reset button only shows when this is set. */
  onReset?: () => void;
  /** Called with the approval id; the app forwards it to `addToolApprovalResponse`. */
  onApprove?: (approval: ToolApprovalResponse) => void | Promise<void>;
  /** Called with the denial and its optional reason. */
  onDeny?: (denial: ToolApprovalDenial) => void | Promise<void>;
  title?: string;
  description?: string;
  labels?: Partial<ChatLabels>;
  /** Extra props for the composer, such as voice input or labels. */
  composerProps?: Omit<PromptInputProps, 'value' | 'onValueChange' | 'onSubmit' | 'status'>;
};

function textOf(message: UIMessage) {
  return message.parts.map((part) => (part.type === 'text' ? part.text : '')).join('');
}

function sourceItemsOf(message: UIMessage): SourceItem[] {
  return message.parts.flatMap((part) =>
    part.type === 'source-url' ? [{ url: part.url, title: part.title }] : [],
  );
}

function AssistantParts({
  message,
  onApprove,
  onDeny,
}: {
  message: UIMessage;
  onApprove?: ChatProps['onApprove'];
  onDeny?: ChatProps['onDeny'];
}) {
  const sources = sourceItemsOf(message);

  return (
    <>
      {message.parts.map((part, index) => {
        if (part.type === 'text') {
          return <Response key={index} part={part} parts={message.parts} />;
        }

        if (part.type === 'reasoning') {
          return <Reasoning key={index} part={part} />;
        }

        if (part.type === 'dynamic-tool' || part.type.startsWith('tool-')) {
          const toolPart = part as ToolPart;

          return (
            <Tool key={toolPart.toolCallId} part={toolPart} onApprove={onApprove} onDeny={onDeny} />
          );
        }

        return null;
      })}
      {sources.length > 0 ? <Sources sources={sources} /> : null}
    </>
  );
}

/**
 * A complete chat thread: a header, the message list in a scroller, and the
 * composer.
 *
 * It owns no conversation state. Messages, status and events come from the app,
 * and the draft is local until the app sends it, so the component works with
 * any transport. An empty thread shows a prompt to start instead of a blank
 * screen.
 */
function Chat({
  messages,
  status = 'ready',
  onSend,
  onStop,
  onReset,
  onApprove,
  onDeny,
  title,
  description,
  labels,
  composerProps,
  className,
  ...props
}: ChatProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const [draft, setDraft] = React.useState('');
  const busy = status === 'submitted' || status === 'streaming';

  function handleSubmit(submission: PromptInputSubmission) {
    setDraft('');
    void onSend?.(submission);
  }

  return (
    <div
      data-slot="chat"
      className={cn('flex h-full min-h-0 w-full flex-col gap-4', className)}
      {...props}
    >
      <MessageScrollerProvider>
        <div className="flex min-h-0 flex-1 flex-col gap-3">
          <div data-slot="chat-header" className="flex items-start justify-between gap-4 px-1">
            <div className="flex min-w-0 flex-col gap-1">
              <div className="font-medium">{title ?? text.title}</div>
              <div className="text-sm text-muted-foreground">{description ?? text.description}</div>
            </div>
            {onReset ? (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label={text.reset}
                      disabled={busy}
                      onClick={() => void onReset()}
                    >
                      <RotateCwIcon />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{text.reset}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ) : null}
          </div>

          {messages.length === 0 ? (
            <Empty className="min-h-48 flex-1">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <MessageCircleDashedIcon />
                </EmptyMedia>
                <EmptyTitle>{text.emptyTitle}</EmptyTitle>
                <EmptyDescription>{text.emptyDescription}</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <MessageScroller className="min-h-0 flex-1 rounded-sm border border-border">
              <MessageScrollerViewport>
                <MessageScrollerContent className="p-4">
                  {messages.map((message) => (
                    <MessageScrollerItem key={message.id}>
                      <Message align={message.role === 'user' ? 'end' : 'start'}>
                        <MessageContent className={message.role === 'user' ? 'gap-2' : 'gap-4'}>
                          {message.role === 'user' ? (
                            <Bubble align="end" variant="muted">
                              <BubbleContent>{textOf(message)}</BubbleContent>
                            </Bubble>
                          ) : (
                            <AssistantParts
                              message={message}
                              onApprove={onApprove}
                              onDeny={onDeny}
                            />
                          )}
                        </MessageContent>
                      </Message>
                    </MessageScrollerItem>
                  ))}
                </MessageScrollerContent>
              </MessageScrollerViewport>
              <MessageScrollerButton />
            </MessageScroller>
          )}

          <div data-slot="chat-composer" className="px-1 pb-1">
            <PromptInput
              {...composerProps}
              value={draft}
              onValueChange={setDraft}
              onSubmit={handleSubmit}
              status={status}
              onStop={onStop}
            />
          </div>
        </div>
      </MessageScrollerProvider>
    </div>
  );
}

export { Chat };
