import { fn } from 'storybook/test';

import { Chat } from './chat';

import type { UIMessage } from 'ai';

import preview from '#.storybook/preview';

const messages: UIMessage[] = [
  {
    id: 'u1',
    role: 'user',
    parts: [{ type: 'text', text: 'Which package managers are installed?', state: 'done' }],
  },
  {
    id: 'a1',
    role: 'assistant',
    parts: [
      {
        type: 'text',
        text: 'Node 24 and npm 11 are installed. **pnpm** is not.',
        state: 'done',
      },
    ],
  },
];

const meta = preview.meta({
  title: 'AI/Chat',
  component: Chat,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: {
    messages,
    onSend: fn(),
    className: 'h-96 w-full max-w-lg',
  },
});

/** A thread with the message list in a scroller and the composer below. */
export const Thread = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
});

/** An empty thread invites the first prompt instead of showing a blank box. */
export const Empty = meta.story({
  args: { messages: [], onReset: fn() },
});

/** While the answer streams the composer offers stop. */
export const Streaming = meta.story({
  args: { status: 'streaming', onStop: fn() },
});
