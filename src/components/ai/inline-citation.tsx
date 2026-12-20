import { cn } from 'cn';
import * as React from 'react';

import { Button } from '../ui/button';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '../ui/hover-card';

import type { Citation } from '../../lib/citations';

/** One page or document a reply cites. */
export type InlineCitationSource = {
  /** The page a source cites; a document source has no URL. */
  url?: string;
  title?: string;
  description?: string;
  /** Set when the chip is a numbered citation marker resolved from a message's parts. */
  marker?: number;
  sourceId?: string;
  /** A document's filename, when it has one. */
  filename?: string;
  /** A document's media type. */
  mediaType?: string;
};

/** Every user-facing string, so the citation can be translated without a fork. */
export type InlineCitationLabels = {
  opensInNewTab: string;
};

const DEFAULT_LABELS: InlineCitationLabels = {
  opensInNewTab: '(opens in a new tab)',
};

/** A marker's replacement: it receives the citation it resolves to and owns the whole render. */
export type CitationRender = (citation: Citation) => React.ReactNode;

/**
 * Where an app serves a document it cited, or `undefined` for one it cannot.
 *
 * A `source-document` part names its document but carries no URL, so the library
 * has no page to point a marker at; only the app knows where the file lives.
 */
export type DocumentHref = (citation: Citation) => string | undefined;

export type InlineCitationProps = Omit<
  React.ComponentProps<typeof Button>,
  'children' | 'aria-label'
> & {
  source: InlineCitationSource;
  labels?: Partial<InlineCitationLabels>;
  /** Citation marker mode: replace the marker's whole rendering. */
  render?: CitationRender;
  /** Citation marker mode: where the app serves a document, so its marker becomes a download. */
  documentHref?: DocumentHref;
};

/** The readable host name; a malformed URL falls back to the raw string. */
function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

const MARKER_CLASS =
  'inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-sm border border-current px-1 text-xs leading-none font-medium tabular-nums transition-colors focus-ring';

const TRIGGER_CLASS = cn(MARKER_CLASS, 'text-muted-foreground hover:text-foreground');

/**
 * A source in the sentence that opens on hover.
 *
 * A standalone source shows its host as a chip and previews its title,
 * description and link. A resolved citation source with a `marker` shows its
 * one-based number instead, keeps the source title in its accessible name,
 * links a page or downloads a served document, and previews the title and where
 * it came from. The `render` override replaces a citation marker entirely.
 */
function InlineCitation({
  source,
  labels,
  render,
  documentHref,
  variant = 'secondary',
  size = 'xs',
  className,
  ...props
}: InlineCitationProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const isMarker = source.marker !== undefined;
  const host = source.url ? hostOf(source.url) : null;
  const title =
    source.title?.trim() || host || source.filename || source.mediaType || source.url || 'Source';

  // An override is the whole marker, not a slot inside it: an app replacing the
  // rendering should not inherit the default's preview or its chip.
  if (render) return <>{render(source as Citation)}</>;

  const download = isMarker && !source.url ? documentHref?.(source as Citation) : undefined;
  const detail = isMarker
    ? (source.url ?? source.filename ?? source.mediaType ?? null)
    : source.description;

  const trigger = isMarker ? (
    source.url ? (
      <a
        data-slot="inline-citation"
        href={source.url}
        target="_blank"
        rel="noreferrer noopener"
        aria-label={`${title}, ${source.marker}`}
        className={cn(TRIGGER_CLASS, className)}
      >
        {source.marker}
      </a>
    ) : download ? (
      // The app serves this document, so the marker is the download of it.
      <a
        data-slot="inline-citation"
        href={download}
        download={source.filename ?? undefined}
        aria-label={`${title}, ${source.marker}`}
        className={cn(TRIGGER_CLASS, className)}
      >
        {source.marker}
      </a>
    ) : (
      // A document has no page to open and the app serves none, so its marker is
      // a note rather than a link: focusable for the preview, named by the title,
      // and not a dead button that would promise an action it cannot take.
      <span
        data-slot="inline-citation"
        role="note"
        tabIndex={0}
        aria-label={`${title}, ${source.marker}`}
        className={cn(TRIGGER_CLASS, className)}
      >
        {source.marker}
      </span>
    )
  ) : (
    <Button
      variant={variant}
      size={size}
      data-slot="inline-citation"
      className={cn('align-baseline', className)}
      {...props}
    >
      {host ?? title}
    </Button>
  );

  return (
    <HoverCard openDelay={10} closeDelay={100}>
      <HoverCardTrigger asChild>{trigger}</HoverCardTrigger>
      <HoverCardContent data-slot="inline-citation-content" className="flex w-64 flex-col gap-1">
        <div data-slot="inline-citation-title" className="font-medium">
          {title}
        </div>
        {detail ? (
          <p
            data-slot="inline-citation-description"
            className={cn('text-muted-foreground', isMarker && 'break-all')}
          >
            {detail}
          </p>
        ) : null}
        {!isMarker && source.url ? (
          <a
            href={source.url}
            target="_blank"
            rel="noreferrer noopener"
            data-slot="inline-citation-link"
            className="text-xs text-muted-foreground underline-offset-4 hover:underline"
          >
            {host}
            <span className="sr-only"> {text.opensInNewTab}</span>
          </a>
        ) : null}
      </HoverCardContent>
    </HoverCard>
  );
}

export { InlineCitation };
