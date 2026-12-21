import { ArrowUpRightIcon, GlobeIcon } from 'lucide-react';
import * as React from 'react';

import { fill } from '../../lib/fill-template';
import { hostOf } from '../../lib/source-link';
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '../ui/trace';

import type { SourceLink } from '../../lib/source-link';
import type { UIMessage } from 'ai';

/** One page the agent used for a reply. */
export type SourceItem = Omit<SourceLink, 'description'>;

/** The `source-url` parts of a message, as source items. */
export function sourceItemsOf(message: UIMessage): SourceItem[] {
  return message.parts.flatMap((part) =>
    part.type === 'source-url' ? [{ url: part.url, title: part.title }] : [],
  );
}

/** Every user-facing string, so the list can be translated without a fork. */
export type SourcesLabels = {
  /** `{count}` is where the number of sources goes. */
  used: string;
  opensInNewTab: string;
};

const DEFAULT_LABELS: SourcesLabels = {
  used: 'Used {count} sources',
  opensInNewTab: '(opens in a new tab)',
};

export type SourcesProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  /** The pages the agent cited, in the order they arrived. */
  sources?: readonly SourceItem[];
  /** Open the AI Elements list on mount. */
  defaultOpen?: boolean;
  labels?: Partial<SourcesLabels>;
};

/**
 * The links the agent used for a reply.
 *
 * It is the AI Elements sources list: one line names the count, repeats of the
 * same page collapse into one entry, and the links open in a new tab. Passing
 * the sources is the app's job, as AI Elements puts it: filter the message's
 * `source-url` parts. It renders nothing for an empty list.
 */
function Sources({ sources, defaultOpen = true, labels, className, ...props }: SourcesProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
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
