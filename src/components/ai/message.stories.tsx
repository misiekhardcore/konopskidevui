import { CopyIcon, RefreshCcwIcon } from 'lucide-react';
import * as React from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { reasoningParts, sourceParts, textParts, toolParts } from '../../testing/ai-parts';
import { MessageFooter, MessageGroup } from '../ui/message';
import { Message, MessageAction, MessageContent } from './message';
import { MessageActions } from './message-actions';
import { Reasoning } from './reasoning';
import { Response } from './response';
import { Sources } from './sources';
import { Tool } from './tool';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'AI/Message',
  component: Message,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'One AI message, following the AI Elements composition: `Message` takes `from` (the SDK role), `MessageContent` renders a muted end-aligned bubble for a user and a plain column for the assistant, and `MessageFooter` / `MessageActions` / `MessageAction` sit under the content. These are the AI family components, distinct from the layout primitives in `ui/message`.',
      },
    },
  },
  argTypes: {
    from: {
      control: 'inline-radio',
      options: ['user', 'assistant', 'system'],
      table: { category: 'Data' },
    },
    align: { control: 'inline-radio', options: ['start', 'end'], table: { category: 'Layout' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: { from: 'assistant' },
});

/** A whole exchange composed the AI Elements way: user bubble, then assistant parts and actions. */
export const Conversation = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  render: (args) => (
    <MessageGroup className="max-w-lg">
      <Message from="user">
        <MessageContent>What is the forecast for Kraków?</MessageContent>
      </Message>
      <Message from={args.from}>
        <MessageContent>
          <Reasoning part={reasoningParts.done} durationMs={4200} />
          <Tool part={toolParts['output-available']} />
          <Response part={textParts.done} />
          <Sources sources={[{ url: sourceParts.url.url, title: sourceParts.url.title }]} />
          <MessageActions
            copyValue={textParts.done.text}
            onCopy={fn()}
            onFeedbackChange={fn()}
            onReadAloud={fn()}
            onRegenerate={fn()}
            onBranch={fn()}
            onEdit={fn()}
          />
        </MessageContent>
      </Message>
    </MessageGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByText('What is the forecast for Kraków?')).toBeInTheDocument();
    await expect(canvas.getByText(/The forecast for Kraków/)).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Copy message' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Copied to clipboard');
  },
});

/** A user message is a muted bubble at the end of the row. */
export const User = meta.story({
  args: { from: 'user' },
  render: (args) => (
    <Message {...args}>
      <MessageContent>Add a dark mode toggle to the settings page.</MessageContent>
    </Message>
  ),
  play: async ({ canvasElement }) => {
    const bubble = canvasElement.querySelector('[data-slot="bubble"]');
    await expect(bubble).toHaveTextContent('Add a dark mode toggle');
  },
});

/** An assistant message with no bubble, holding a body and custom footer actions. */
export const CustomActions = meta.story({
  render: (args) => (
    <Message {...args}>
      <MessageContent>
        <Response part={textParts.done} />
        <MessageFooter className="gap-1">
          <MessageAction label="Copy" onClick={fn()}>
            <CopyIcon />
          </MessageAction>
          <MessageAction label="Retry" onClick={fn()}>
            <RefreshCcwIcon />
          </MessageAction>
        </MessageFooter>
      </MessageContent>
    </Message>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.queryByRole('tooltip')).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Retry' }));
  },
});
