import { Sources } from './sources';

import preview from '#.storybook/preview';

const sources = [
  {
    url: 'https://nextjs.org/docs/app/getting-started/linking-and-navigating',
    title: 'Linking and Navigating',
  },
  { url: 'https://react.dev/reference/react/Suspense' },
  { url: 'https://nextjs.org/docs/app/getting-started/linking-and-navigating' },
];

const meta = preview.meta({
  title: 'AI/Sources',
  component: Sources,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { sources },
});

/** A collapsible list of the links the agent used. */
export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
});

/** The list can start folded to its count. */
export const Collapsed = meta.story({ args: { defaultOpen: false } });

/** Count and screen-reader note are translatable. */
export const Translated = meta.story({
  args: {
    labels: { used: 'Użyto {count} źródeł', opensInNewTab: '(otwiera się w nowej karcie)' },
  },
});
