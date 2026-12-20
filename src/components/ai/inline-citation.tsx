import { cn } from 'cn';
import * as React from 'react';

import { Button } from '../ui/button';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '../ui/hover-card';

/** One page a reply cites. */
export type InlineCitationSource = {
  url: string;
  title?: string;
  description?: string;
};

/** Every user-facing string, so the citation can be translated without a fork. */
export type InlineCitationLabels = {
  opensInNewTab: string;
};

const DEFAULT_LABELS: InlineCitationLabels = {
  opensInNewTab: '(opens in a new tab)',
};

export type InlineCitationProps = Omit<React.ComponentProps<typeof Button>, 'children'> & {
  source: InlineCitationSource;
  labels?: Partial<InlineCitationLabels>;
};

/** The readable host name; a malformed URL falls back to the raw string. */
function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/**
 * A source in the sentence that opens on hover.
 *
 * The chip names the host. The preview carries the title, the description and
 * the link, which says it opens in a new tab to a screen reader.
 */
function InlineCitation({
  source,
  labels,
  variant = 'secondary',
  size = 'xs',
  className,
  ...props
}: InlineCitationProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const host = hostOf(source.url);
  const title = source.title?.trim() || host;

  return (
    <HoverCard openDelay={10} closeDelay={100}>
      <HoverCardTrigger asChild>
        <Button
          variant={variant}
          size={size}
          data-slot="inline-citation"
          className={cn('align-baseline', className)}
          {...props}
        >
          {host}
        </Button>
      </HoverCardTrigger>
      <HoverCardContent data-slot="inline-citation-content" className="flex w-64 flex-col gap-1">
        <div data-slot="inline-citation-title" className="font-medium">
          {title}
        </div>
        {source.description ? (
          <p data-slot="inline-citation-description" className="text-muted-foreground">
            {source.description}
          </p>
        ) : null}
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
      </HoverCardContent>
    </HoverCard>
  );
}

export { InlineCitation };
