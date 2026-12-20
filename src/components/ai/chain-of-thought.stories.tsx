import { ChainOfThought } from './chain-of-thought';

import preview from '#.storybook/preview';

const steps = [
  { title: 'Searched the web for deploy cache key' },
  {
    title: 'Read the build log for dpl_8Kx2',
    children: <p>install 41s, compile 38s, images 3m 52s</p>,
  },
  { title: 'Searched the code for cacheKey' },
];

const meta = preview.meta({
  title: 'AI/ChainOfThought',
  component: ChainOfThought,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { steps },
});

/** While the steps run the summary is open and shimmers. */
export const Running = meta.story({
  args: { running: true },
  parameters: { chromatic: { disableSnapshot: false } },
});

/** When the steps finish the summary folds to the count. */
export const Done = meta.story({ args: { running: false } });

/** A reader who opened the summary keeps it open. */
export const Open = meta.story({ args: { running: false, open: true } });
