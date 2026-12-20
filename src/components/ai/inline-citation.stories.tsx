import { expect, screen, userEvent, within } from 'storybook/test';

import { InlineCitation } from './inline-citation';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'AI/InlineCitation',
  component: InlineCitation,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: {
    source: {
      url: 'https://nextjs.org/docs/app',
      title: 'Next.js App Router',
      description: 'How the App Router streams a route to the browser.',
    },
  },
});

/** The chip names the host; hover it to open the preview. */
export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: /nextjs\.org/ });

    await userEvent.hover(trigger);
    await expect(await screen.findByText('Next.js App Router')).toBeInTheDocument();
    await expect(screen.getByRole('link', { name: /nextjs\.org/ })).toHaveAttribute(
      'href',
      'https://nextjs.org/docs/app',
    );
  },
});

/** A source without a description shows its title and link only. */
export const NoDescription = meta.story({
  args: {
    source: {
      url: 'https://react.dev/reference/react/Suspense',
      title: 'Suspense',
    },
  },
});

/** The link says it opens in a new tab in the app's language. */
export const Translated = meta.story({
  args: { labels: { opensInNewTab: '(otwiera się w nowej karcie)' } },
});
