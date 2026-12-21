import * as React from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { reasoningParts, sourceParts, toolParts } from '../../testing/ai-parts';
import { Chat } from './chat';

import type { ChatProps } from './chat';
import type { UIMessage } from 'ai';

import preview from '#.storybook/preview';

const conversation: UIMessage[] = [
  {
    id: 'u1',
    role: 'user',
    parts: [{ type: 'text', text: 'What is the forecast for Kraków?', state: 'done' }],
  },
  {
    id: 'a1',
    role: 'assistant',
    parts: [
      reasoningParts.done,
      toolParts['output-available'],
      {
        type: 'text',
        text: 'Kraków is **21 °C** and clear. A light jacket is enough for the morning.',
        state: 'done',
      },
      sourceParts.url,
    ],
  },
];

const approvalConversation: UIMessage[] = [
  {
    id: 'u2',
    role: 'user',
    parts: [{ type: 'text', text: 'Where am I?', state: 'done' }],
  },
  {
    id: 'a2',
    role: 'assistant',
    parts: [toolParts['approval-requested']],
  },
];

const meta = preview.meta({
  title: 'AI/Chat',
  component: Chat,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A complete chat thread: header, message scroller and composer. It renders each AI SDK message with the AI Elements message composition (reasoning, tool calls, streamed response, sources and approval requests) and sends the composer text and `FileList` to the app. Messages, status and approvals stay in the app; the playground stories show a likely app harness.',
      },
    },
  },
  argTypes: {
    messages: { control: false, table: { category: 'Data' } },
    status: {
      control: 'inline-radio',
      options: ['ready', 'submitted', 'streaming', 'error'],
      table: { category: 'State' },
    },
    onSend: { control: false, table: { category: 'Handlers' } },
    onStop: { control: false, table: { category: 'Handlers' } },
    onReset: { control: false, table: { category: 'Handlers' } },
    onApprove: { control: false, table: { category: 'Handlers' } },
    onDeny: { control: false, table: { category: 'Handlers' } },
    composerProps: { control: false, table: { category: 'Composer' } },
    labels: { control: 'object', table: { category: 'Content' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: {
    messages: conversation,
    status: 'ready',
    onSend: fn(),
    onStop: fn(),
    onReset: fn(),
    onApprove: fn(),
    onDeny: fn(),
    className: 'h-[32rem] w-full max-w-xl',
  },
});

/**
 * The app owns the conversation, so this harness reacts to composer sends,
 * resets and approval decisions the way a real chat screen does.
 */
function ChatPlayground({
  messages: initial,
  onSend,
  onReset,
  onApprove,
  onDeny,
  ...args
}: ChatProps) {
  const [messages, setMessages] = React.useState<UIMessage[]>([...initial]);
  const [status, setStatus] = React.useState<ChatProps['status']>('ready');

  function handleSend(submission: { text: string; files: FileList }) {
    onSend?.(submission);

    if (!submission.text) return;

    const userId = `user-${Date.now()}`;
    const assistantId = `assistant-${Date.now()}`;

    setMessages((current) => [
      ...current,
      { id: userId, role: 'user', parts: [{ type: 'text', text: submission.text, state: 'done' }] },
    ]);
    setStatus('streaming');

    window.setTimeout(() => {
      setMessages((current) => [
        ...current,
        {
          id: assistantId,
          role: 'assistant',
          parts: [
            {
              type: 'text',
              text: `Got it. I will look into “${submission.text}” and report back with the details.`,
              state: 'done',
            },
          ],
        },
      ]);
      setStatus('ready');
    }, 150);
  }

  function handleReset() {
    onReset?.();
    setMessages([]);
    setStatus('ready');
  }

  function handleApprove(approval: { id: string }) {
    onApprove?.(approval);
    setMessages(
      (current) =>
        current.map((message) => ({
          ...message,
          parts: message.parts.map((part) =>
            part.type === 'tool-getWeather' || part.type === 'dynamic-tool'
              ? {
                  ...toolParts['approval-responded'],
                  approval: { id: approval.id, approved: true },
                }
              : part,
          ),
        })) as UIMessage[],
    );
  }

  function handleDeny(denial: { id: string; reason?: string }) {
    onDeny?.(denial);
    setMessages(
      (current) =>
        current.map((message) => ({
          ...message,
          parts: message.parts.map((part) =>
            part.type === 'tool-getWeather' || part.type === 'dynamic-tool'
              ? {
                  ...toolParts['output-denied'],
                  approval: {
                    id: denial.id,
                    approved: false,
                    reason: denial.reason ?? 'Denied in the story.',
                  },
                }
              : part,
          ),
        })) as UIMessage[],
    );
  }

  return (
    <Chat
      {...args}
      messages={messages}
      status={status}
      onSend={handleSend}
      onReset={handleReset}
      onApprove={handleApprove}
      onDeny={handleDeny}
    />
  );
}

/** A full thread: reasoning, a tool call, the answer and its sources, with a working composer. */
export const Thread = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  render: (args) => <ChatPlayground {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const textbox = canvas.getByRole('textbox', { name: 'Message' });

    await expect(canvas.getByText('What is the forecast for Kraków?')).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'Thought' })).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'Used 1 sources' })).toBeInTheDocument();

    await userEvent.type(textbox, 'And tomorrow?');
    await userEvent.click(canvas.getByRole('button', { name: 'Send message' }));

    await expect(args.onSend).toHaveBeenCalledWith(
      expect.objectContaining({ text: 'And tomorrow?' }),
    );
    await waitFor(() => expect(canvas.getByText(/Got it\. I will look into/)).toBeInTheDocument(), {
      timeout: 3000,
    });
  },
});

/** An empty thread invites the first prompt instead of showing a blank box. */
export const Empty = meta.story({
  args: { messages: [] },
  render: (args) => <ChatPlayground {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByText('What should we build?')).toBeInTheDocument();
    await userEvent.type(canvas.getByRole('textbox', { name: 'Message' }), 'Start a new thread');
    await userEvent.click(canvas.getByRole('button', { name: 'Send message' }));
    await expect(canvas.getByText('Start a new thread')).toBeInTheDocument();
  },
});

/** While the answer streams, the composer offers stop and the reset control is disabled. */
export const Streaming = meta.story({
  args: {
    messages: [
      conversation[0],
      {
        id: 'a-streaming',
        role: 'assistant',
        parts: [
          reasoningParts.streaming,
          toolParts['input-streaming'],
          { type: 'text', text: 'Checking the forecast', state: 'streaming' },
        ],
      },
    ],
    status: 'streaming',
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('button', { name: 'Stop generating' })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Stop generating' }));
    await expect(args.onStop).toHaveBeenCalledOnce();
  },
});

/** An approval request is answered in place, then the row summarises the recorded decision. */
export const Approval = meta.story({
  args: { messages: approvalConversation },
  render: (args) => <ChatPlayground {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Approve' }));

    await expect(args.onApprove).toHaveBeenCalledWith({ id: 'approval_getWeather' });
    const answered = canvas.getByRole('button', { name: /getWeather was approved/ });
    await userEvent.click(answered);
    await expect(canvas.getByRole('status')).toHaveTextContent('was approved');
  },
});

/** Resetting clears the thread back to the empty prompt. */
export const Reset = meta.story({
  render: (args) => <ChatPlayground {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Reset conversation' }));

    await expect(args.onReset).toHaveBeenCalledOnce();
    await expect(canvas.getByText('What should we build?')).toBeInTheDocument();
  },
});
