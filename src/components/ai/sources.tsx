import { cn } from 'cn';
import { ArrowUpRightIcon, GlobeIcon } from 'lucide-react';
import * as React from 'react';

import { getCitations } from '../../lib/citations';
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '../ui/trace';
import { InlineCitation } from './inline-citation';

import type { Citation, SourceInputPart } from '../../lib/citations';
import type { CitationRender, DocumentHref } from './inline-citation';

/** One page the agent used for a reply. */
export type SourceItem = {
  url: string;
  title?: string;
  description?: string;
};

/** Every user-facing string, so the list can be translated without a fork. */
export type SourcesLabels = {
  /** The part-derived citation list heading. */
  title: string;
  /** `{count}` is where the number of sources goes. */
  used: string;
  opensInNewTab: string;
};

const DEFAULT_LABELS: SourcesLabels = {
  title: 'Sources',
  used: 'Used {count} sources',
  opensInNewTab: '(opens in a new tab)',
};

export type SourcesProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  /** The pages the agent cited, in the order they arrived. */
  sources?: readonly SourceItem[];
  /** The message's parts; only the two source kinds are read. */
  parts?: readonly SourceInputPart[];
  /** Open the AI Elements list on mount. */
  defaultOpen?: boolean;
  labels?: Partial<SourcesLabels>;
  /** Replace a citation marker's whole rendering. */
  renderMarker?: CitationRender;
  /** Where the app serves a document, so its citation marker becomes a download. */
  documentHref?: DocumentHref;
};

function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/** The second line of a citation row: where the source can be reached, or what file it is. */
function detailOf(citation: Citation): string | null {
  if (citation.url) return citation.url;

  return citation.filename ?? citation.mediaType ?? null;
}

/**
 * The links the agent used for a reply.
 *
 * With `sources`, it is the AI Elements collapsible list: one line names the
 * count, repeats of the same page collapse into one entry, and the links open
 * in a new tab. With `parts`, it is the numbered citation list the response's
 * inline markers resolve against, including document downloads and a marker
 * override. Both render nothing for an empty list.
 */
function Sources({
  sources,
  parts,
  defaultOpen = true,
  labels,
  renderMarker,
  documentHref,
  className,
  ...props
}: SourcesProps) {
  const text = { ...DEFAULT_LABELS, ...labels };

  if (parts !== undefined) {
    const citations = getCitations(parts);

    if (citations.length === 0) return null;

    return (
      <div
        data-slot="sources"
        className={cn('flex w-full min-w-0 flex-col gap-2', className)}
        {...props}
      >
        <p
          data-slot="sources-title"
          className="text-xs font-medium tracking-wide text-muted-foreground uppercase"
        >
          {text.title}
        </p>
        <ol
          data-slot="sources-list"
          aria-label={text.title}
          className="flex min-w-0 list-none flex-col gap-1.5 p-0"
        >
          {citations.map((citation) => {
            const detail = detailOf(citation);

            return (
              <li
                key={citation.marker}
                data-slot="source"
                className="flex min-w-0 items-start gap-2 text-sm"
              >
                <InlineCitation
                  source={citation}
                  render={renderMarker}
                  documentHref={documentHref}
                />
                <span className="flex min-w-0 flex-col">
                  <span data-slot="source-title" className="wrap-break-word text-foreground">
                    {citation.title}
                  </span>
                  {detail ? (
                    <span
                      data-slot="source-detail"
                      className="text-xs break-all text-muted-foreground"
                    >
                      {detail}
                    </span>
                  ) : null}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  const unique = (sources ?? []).filter(
    (source, index, all) => all.findIndex((other) => other.url === source.url) === index,
  );

  if (unique.length === 0) return null;

  return (
    <Trace data-slot="sources" className={className} {...props}>
      <TraceCollapsible defaultOpen={defaultOpen}>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <GlobeIcon />
            </TraceIcon>
            <TraceTitle>{fill(text.used, { count: unique.length })}</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace>
            {unique.map((source) => (
              <a
                key={source.url}
                href={source.url}
                target="_blank"
                rel="noreferrer noopener"
                data-slot="source-link"
              >
                <TraceLine>
                  <TraceTitle>
                    {source.title?.trim() || hostOf(source.url)}
                    <span className="sr-only"> {text.opensInNewTab}</span>
                  </TraceTitle>
                  <TraceIcon>
                    <ArrowUpRightIcon />
                  </TraceIcon>
                </TraceLine>
              </a>
            ))}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}

export { Sources };
