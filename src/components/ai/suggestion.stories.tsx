import { fn } from 'storybook/test';

import { Suggestion } from './suggestion';

import preview from '#.storybook/preview';

const suggestions = ['Add a dark mode toggle', 'Fix the failing build', 'Write tests for the form'];

const meta = preview.meta({
  title: 'AI/Suggestion',
  component: Suggestion,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { suggestions, onSelect: fn() },
});

/** The row scrolls sideways when the prompts run out of room. */
export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
});

/** One suggestion renders as a single button. */
export const Single = meta.story({ args: { suggestions: ['Fix the failing build'] } });

/** The group's accessible name is translatable. */
export const Translated = meta.story({ args: { labels: { suggestions: 'Propozycje' } } });
