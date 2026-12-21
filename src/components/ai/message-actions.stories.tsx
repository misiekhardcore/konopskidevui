import * as React from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { MessageActions } from './message-actions';

import type { MessageActionsProps } from './message-actions';

import preview from '#.storybook/preview';

/** The app owns the speech, so the story harness owns the read-aloud flag. */
function MessageActionsPlayground({ isReading, onReadAloud, ...args }: MessageActionsProps) {
  const [reading, setReading] = React.useState(isReading ?? false);
  const [vote, setVote] = React.useState(args.feedback ?? null);

  return (
    <MessageActions
      {...args}
      feedback={vote}
      onFeedbackChange={(next) => {
        setVote(next);
        args.onFeedbackChange?.(next);
      }}
      isReading={reading}
      onReadAloud={() => {
        setReading((on) => !on);
        onReadAloud?.();
      }}
    />
  );
}

const meta = preview.meta({
  title: 'AI/MessageActions',
  component: MessageActions,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A per-message action row for AI chats: copy, two separate feedback buttons, regenerate, branch and edit. Every action is optional and renders only when its handler is wired; with none provided nothing renders.',
      },
    },
  },
  argTypes: {
    copyValue: { control: 'text', table: { category: 'Props' } },
    feedback: {
      control: 'inline-radio',
      options: ['up', 'down', null],
      table: { category: 'Props' },
    },
    onCopy: { control: false, table: { category: 'Handlers' } },
    onFeedbackChange: { control: false, table: { category: 'Handlers' } },
    isReading: { control: 'boolean', table: { category: 'Props' } },
    onReadAloud: { control: false, table: { category: 'Handlers' } },
    onRegenerate: { control: false, table: { category: 'Handlers' } },
    onBranch: { control: false, table: { category: 'Handlers' } },
    branching: { control: 'boolean', table: { category: 'Props' } },
    onEdit: { control: false, table: { category: 'Handlers' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: {
    copyValue: 'The capital of Poland is Kraków.',
    onCopy: fn(),
    feedback: null,
    onFeedbackChange: fn(),
    isReading: false,
    onReadAloud: fn(),
    onRegenerate: fn(),
    onBranch: fn(),
    branching: false,
    onEdit: fn(),
  },
});

/** Every action wired at once, the row at its fullest. */
export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Branch conversation' }));
    await expect(args.onBranch).toHaveBeenCalledOnce();
    await userEvent.click(canvas.getByRole('button', { name: 'Helpful' }));
    await expect(args.onFeedbackChange).toHaveBeenCalledWith('up');
  },
});

/** The vote the app recorded is the pressed state of the matching button. */
export const Voted = meta.story({
  args: {
    copyValue: 'The capital of Poland is Kraków.',
    onCopy: fn(),
    feedback: 'up',
    onFeedbackChange: fn(),
    onReadAloud: fn(),
    onRegenerate: fn(),
    onBranch: fn(),
    onEdit: fn(),
  },
});

/** Only the copy control, when the app wants nothing else on this message. */
export const CopyOnly = meta.story({
  args: {
    copyValue: 'The capital of Poland is Kraków.',
    onCopy: fn(),
    onFeedbackChange: undefined,
    onReadAloud: undefined,
    onRegenerate: undefined,
    onBranch: undefined,
    onEdit: undefined,
  },
});

/** Copy and read aloud, for an answer the reader may want to listen to. */
export const ReadAloud = meta.story({
  args: {
    copyValue: 'The capital of Poland is Kraków.',
    onCopy: fn(),
    onFeedbackChange: undefined,
    onReadAloud: fn(),
    onRegenerate: undefined,
    onBranch: undefined,
    onEdit: undefined,
  },
});

/** While the message is read aloud the speaker becomes a stop control. */
export const ReadingAloud = meta.story({
  args: {
    copyValue: 'The capital of Poland is Kraków.',
    onCopy: fn(),
    onFeedbackChange: undefined,
    isReading: true,
    onReadAloud: fn(),
    onRegenerate: undefined,
    onBranch: undefined,
    onEdit: undefined,
  },
});

/**
 * Read aloud, feedback and branch wired to local state, so pressing them reacts
 * the way an app would. The story speaks nothing; the app owns the voice.
 */
export const Interactive = meta.story({
  render: (args) => <MessageActionsPlayground {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Helpful' }));
    await expect(canvas.getByRole('button', { name: 'Helpful' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(args.onFeedbackChange).toHaveBeenCalledWith('up');

    await userEvent.click(canvas.getByRole('button', { name: 'Read aloud' }));
    await expect(canvas.getByRole('button', { name: 'Stop reading aloud' })).toBeInTheDocument();
    await expect(args.onReadAloud).toHaveBeenCalledOnce();
  },
});

/** Regenerate and edit, for a message the reader can act on but not rate. */
export const RegenerateAndEdit = meta.story({
  args: {
    copyValue: undefined,
    onCopy: undefined,
    onFeedbackChange: undefined,
    onReadAloud: undefined,
    onRegenerate: fn(),
    onBranch: undefined,
    onEdit: fn(),
  },
});

/** Branch only, disabled while the app is branching. */
export const Branch = meta.story({
  args: {
    copyValue: undefined,
    onCopy: undefined,
    onFeedbackChange: undefined,
    onReadAloud: undefined,
    onRegenerate: undefined,
    onBranch: fn(),
    branching: true,
    onEdit: undefined,
  },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('button', { name: 'Branch conversation' }),
    ).toBeDisabled();
  },
});
