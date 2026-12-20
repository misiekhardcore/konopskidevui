import { CopyIcon, RefreshCcwIcon, ThumbsUpIcon } from 'lucide-react';

import { MessageAction } from './message';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'AI/MessageAction',
  component: MessageAction,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: { label: 'Copy', children: <CopyIcon /> },
});

/** A ghost icon button named by its tooltip. */
export const Copy = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
});

/** Feedback is a toggle; the app sets `aria-pressed`. */
export const Feedback = meta.story({
  args: { label: 'Good response', 'aria-pressed': true, children: <ThumbsUpIcon /> },
});

/** Retry runs the turn again. */
export const Retry = meta.story({
  args: { label: 'Retry', children: <RefreshCcwIcon /> },
});
