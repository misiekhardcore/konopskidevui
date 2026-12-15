import * as React from 'react';

import { MessageActions } from './message-actions';

import type { MessageActionsProps } from './message-actions';
import type { Meta, StoryObj } from '@storybook/react-vite';

/** The app owns the speech, so the story harness owns the read-aloud flag. */
function MessageActionsPlayground({ readAloud, onReadAloudChange, ...args }: MessageActionsProps) {
  const [reading, setReading] = React.useState(readAloud ?? false);

  return (
    <MessageActions
      {...args}
      readAloud={reading}
      onReadAloudChange={(next) => {
        setReading(next);
        onReadAloudChange?.(next);
      }}
    />
  );
}

const meta = {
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
    readAloud: { control: 'boolean', table: { category: 'Props' } },
    onReadAloudChange: { control: false, table: { category: 'Handlers' } },
    onRegenerate: { control: false, table: { category: 'Handlers' } },
    onBranch: { control: false, table: { category: 'Handlers' } },
    onEdit: { control: false, table: { category: 'Handlers' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: {},
} satisfies Meta<typeof MessageActions>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every action wired at once, the row at its fullest. */
export const Default: Story = {
  parameters: { chromatic: { disableSnapshot: false } },
  args: {
    copyValue: 'The capital of Poland is Kraków.',
    onCopy: () => {},
    feedback: null,
    onFeedbackChange: () => {},
    onReadAloudChange: () => {},
    onRegenerate: () => {},
    onBranch: () => {},
    onEdit: () => {},
  },
};

/** The vote the app recorded is the pressed state of the matching button. */
export const Voted: Story = {
  args: {
    copyValue: 'The capital of Poland is Kraków.',
    onCopy: () => {},
    feedback: 'up',
    onFeedbackChange: () => {},
  },
};

/** Only the copy control, when the app wants nothing else on this message. */
export const CopyOnly: Story = {
  args: {
    copyValue: 'The capital of Poland is Kraków.',
    onCopy: () => {},
  },
};

/** Copy and read aloud, for an answer the reader may want to listen to. */
export const ReadAloud: Story = {
  args: {
    copyValue: 'The capital of Poland is Kraków.',
    onCopy: () => {},
    onReadAloudChange: () => {},
  },
};

/** While the message is read aloud the speaker becomes a stop control. */
export const ReadingAloud: Story = {
  args: {
    copyValue: 'The capital of Poland is Kraków.',
    onCopy: () => {},
    readAloud: true,
    onReadAloudChange: () => {},
  },
};

/**
 * Read aloud wired to local state, so pressing the speaker starts and stops the
 * reading the way an app would. The story speaks nothing; the app owns the voice.
 */
export const ReadAloudInteractive: Story = {
  args: {
    copyValue: 'The capital of Poland is Kraków.',
    onCopy: () => {},
    onReadAloudChange: () => {},
  },
  render: (args) => <MessageActionsPlayground {...args} />,
};

/** Regenerate and edit, for a message the reader can act on but not rate. */
export const RegenerateAndEdit: Story = {
  args: {
    onRegenerate: () => {},
    onEdit: () => {},
  },
};

/** Branch only, for a message a reader continues in a new conversation. */
export const Branch: Story = {
  args: {
    onBranch: () => {},
  },
};
