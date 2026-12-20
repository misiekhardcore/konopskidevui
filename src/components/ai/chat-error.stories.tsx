import { expect, fn, userEvent, within } from 'storybook/test';

import { ChatError } from './chat-error';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'AI/ChatError',
  component: ChatError,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A conversation-level error, shown in place of the answer that never arrived. The message is rendered word for word, retry and dismiss appear only when their handlers are wired, and a missing message falls back to a readable sentence.',
      },
    },
  },
  argTypes: {
    error: { control: 'text', table: { category: 'Props' } },
    labels: { control: false, table: { category: 'Props' } },
    onRetry: { control: false, table: { category: 'Handlers' } },
    onDismiss: { control: false, table: { category: 'Handlers' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: { error: '', onRetry: fn(), onDismiss: fn() },
});

const PROVIDER_MESSAGE = 'Upstream service unavailable: quota exhausted (429, request 4f2c)';

/** Retry and dismiss together, the surface at its fullest. */
export const Default = meta.story({
  // The one composition Chromatic snapshots for this component.
  parameters: { chromatic: { disableSnapshot: false } },
  args: {
    error: PROVIDER_MESSAGE,
    onRetry: fn(),
    onDismiss: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }));
    await expect(args.onRetry).toHaveBeenCalledOnce();
    await userEvent.click(canvas.getByRole('button', { name: 'Dismiss' }));
    await expect(args.onDismiss).toHaveBeenCalledOnce();
  },
});

/** A provider's own wording, passed through untouched. */
export const ProviderMessage = meta.story({
  args: {
    error: 'Request rejected: quota exhausted for this billing period (429).',
    onRetry: undefined,
    onDismiss: undefined,
  },
});

/** Only retry, for a failure the app expects to be temporary. */
export const RetryOnly = meta.story({
  args: {
    error: PROVIDER_MESSAGE,
    onRetry: fn(),
    onDismiss: undefined,
  },
});

/** An error with no message of its own still reads as a sentence. */
export const Fallback = meta.story({
  args: {
    error: undefined,
    onRetry: fn(),
    onDismiss: undefined,
    labels: {},
  },
});
