import { Context } from './context';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'AI/Context',
  component: Context,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: {
    usage: { input: 8420, output: 1260, reasoning: 980, limit: 128000 },
  },
});

/** The context meter; hover the trigger to open the breakdown. */
export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
});

/** Usage without a reasoning figure shows only input and output. */
export const WithoutReasoning = meta.story({
  args: { usage: { input: 3200, output: 640, limit: 128000 } },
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
