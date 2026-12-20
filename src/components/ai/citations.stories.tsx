import { sourceParts } from '../../testing/ai-parts';
import { Sources } from './sources';

import type { Citation } from '../../lib/citations';

import preview from '#.storybook/preview';

const meta = preview.meta({
  title: 'AI/Citations',
  component: Sources,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { parts: [sourceParts.url, sourceParts.document, { ...sourceParts.url }] },
});

/** The message's sources: one entry per source, in arrival order, numbered from one. */
export const List = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
});

/** The heading and list name are translatable. */
export const Translated = meta.story({
  args: { labels: { title: 'Źródła' } },
});

/** The list takes the same marker override the response uses. */
export const CustomMarkers = meta.story({
  args: {
    parts: [sourceParts.url],
    renderMarker: (citation: Citation) => (
      <span className="text-xs">{`marker ${citation.marker}`}</span>
    ),
  },
});

/** The same document resolver the response takes makes document markers download. */
export const DocumentDownloads = meta.story({
  args: {
    parts: [sourceParts.url, sourceParts.document],
    documentHref: (citation: Citation) =>
      citation.mediaType ? `/documents/${encodeURIComponent(citation.sourceId)}` : undefined,
  },
});

/** With nothing cited the list renders nothing, so it can be mounted unconditionally. */
export const NothingCited = meta.story({
  args: { parts: [] },
});
