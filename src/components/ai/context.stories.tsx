import { expect, screen, userEvent, within } from 'storybook/test';

import { Context } from './context';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'AI/Context',
  component: Context,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  argTypes: {
    usage: { control: 'object', table: { category: 'Data' } },
    labels: { control: 'object', table: { category: 'Content' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: {
    usage: {
      inputTokens: 8420,
      outputTokens: 1260,
      outputTokenDetails: { reasoningTokens: 980 },
      limit: 128000,
    },
  },
});

/** The context meter; hover the trigger to open the breakdown. */
export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: '8% context' });

    await userEvent.hover(trigger);
    await expect(await screen.findByText('9.7k / 128k')).toBeInTheDocument();
    await expect(screen.getByText('Reasoning')).toBeInTheDocument();
  },
});

/** Usage without a reasoning figure shows only input and output. */
export const WithoutReasoning = meta.story({
  args: { usage: { inputTokens: 3200, outputTokens: 640, limit: 128000 } },
});

/** Every string is translatable. */
export const Translated = meta.story({
  args: {
    labels: {
      label: '{percent}% kontekstu',
      context: 'Kontekst',
      input: 'Wejście',
      output: 'Wyjście',
      reasoning: 'Rozumowanie',
      progress: 'Użycie kontekstu',
    },
  },
});
