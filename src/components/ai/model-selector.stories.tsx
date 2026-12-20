import { fn } from 'storybook/test';

import { ModelSelector } from './model-selector';

import preview from '#.storybook/preview';

const providers = [
  {
    name: 'OpenAI',
    models: [
      { id: 'gpt-5', name: 'GPT-5' },
      { id: 'gpt-5-mini', name: 'GPT-5 mini' },
    ],
  },
  {
    name: 'Anthropic',
    models: [
      { id: 'claude-sonnet-4-5', name: 'Claude Sonnet 4.5' },
      { id: 'claude-haiku-4-5', name: 'Claude Haiku 4.5' },
    ],
  },
];

const efforts = [
  { id: 'low', name: 'Low' },
  { id: 'medium', name: 'Medium' },
  { id: 'high', name: 'High' },
];

const meta = preview.meta({
  title: 'AI/ModelSelector',
  component: ModelSelector,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: {
    providers,
    value: 'gpt-5',
    onValueChange: fn(),
    efforts,
    effort: 'medium',
    onEffortChange: fn(),
  },
});

/** The model menu grouped by provider, with the effort menu beside it. */
export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
});

/** Without effort options only the model menu renders. */
export const ModelOnly = meta.story({
  args: { efforts: undefined, effort: undefined, onEffortChange: undefined },
});

/** Both menus are named in the app's language. */
export const Translated = meta.story({
  args: { labels: { model: 'Model', effort: 'Wysiłek', effortLabel: 'Wysiłek' } },
});
