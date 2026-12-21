import { expect, userEvent, waitFor, within } from 'storybook/test';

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
  argTypes: {
    sources: { control: 'object', table: { category: 'Data' } },
    defaultOpen: { control: 'boolean', table: { category: 'State' } },
    labels: { control: 'object', table: { category: 'Content' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: { sources },
});

/** A collapsible list of the links the agent used; repeated URLs collapse. */
export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Used 2 sources' });

    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getAllByRole('link')).toHaveLength(2);
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => expect(canvas.queryAllByRole('link')).toHaveLength(0));
  },
});

/** The list can start folded to its count. */
export const Collapsed = meta.story({ args: { defaultOpen: false } });

/** Count and screen-reader note are translatable. */
export const Translated = meta.story({
  args: {
    labels: { used: 'Użyto {count} źródeł', opensInNewTab: '(otwiera się w nowej karcie)' },
  },
});
