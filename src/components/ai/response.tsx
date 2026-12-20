'use client';

import { cn } from 'cn';
import * as React from 'react';
import { defaultRehypePlugins, defaultRemarkPlugins, Streamdown } from 'streamdown';

import { getCitations } from '../../lib/citations';
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from '../ui/code-block';
import { InlineCitation } from './inline-citation';

import type { Citation, SourceInputPart } from '../../lib/citations';
import type { CitationRender, DocumentHref } from './inline-citation';
import type { TextUIPart } from 'ai';
import type { Components } from 'streamdown';

/** The SDK's text part, as `useChat` hands it over. */
export type ResponsePart = TextUIPart;

/** One marker the prose contains, resolved to the source it points at. */
export type CitationMatch = {
  /** Where the marker starts in the text node being scanned. */
  start: number;
  /** Where it ends; the half-open slice the citation replaces. */
  end: number;
  citation: Citation;
};

/**
 * How a provider's markers are found in a text node.
 *
 * The default understands `[n]`; a provider with its own syntax passes one of
 * these instead of forking the component.
 */
export type CitationResolver = (
  text: string,
  citations: readonly Citation[],
) => readonly CitationMatch[];

// `part` is also a DOM attribute, so it has to leave the forwarded props or the
// element's `part?: string` would be intersected into the text part.
export type ResponseProps = Omit<
  React.ComponentProps<'div'>,
  'children' | 'part' | 'dir' | 'onAnimationStart' | 'onAnimationEnd'
> & {
  part: ResponsePart;
  /** Text direction; `auto` detects it per block. */
  dir?: 'auto' | 'ltr' | 'rtl';
  /** The message's parts: the markers inside the prose resolve against its sources. */
  parts?: readonly SourceInputPart[];
  /** How to find the markers; the documented `[n]` syntax when omitted. */
  resolveCitation?: CitationResolver;
  /** Replace the marker's whole rendering; the same override the sources list takes. */
  renderMarker?: CitationRender;
  /** Where the app serves a document, so its markers become downloads. */
  documentHref?: DocumentHref;
};

/** The little of the markdown tree this module reads. */
type MarkdownNode = {
  type?: string;
  value?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: MarkdownNode[];
  data?: unknown;
  position?: {
    start: { offset?: number };
    end: { offset?: number };
  };
};

/** A node's text, however deeply nested: a fence's code is a text node inside it. */
function textOf(node: MarkdownNode | undefined): string {
  if (!node) return '';
  if (node.type === 'text') return node.value ?? '';

  return (node.children ?? []).map(textOf).join('');
}

/** The fence's language, from the `language-*` class the parser puts on the code. */
function languageOf(node: MarkdownNode | undefined): string | null {
  const className = node?.properties?.className;
  const names = Array.isArray(className)
    ? className.map(String)
    : typeof className === 'string'
      ? className.split(/\s+/)
      : [];

  for (const name of names) {
    const language = /^language-(.+)$/.exec(name)?.[1]?.trim();

    if (language) return language;
  }

  return null;
}

/** The documented marker syntax: one-based, in the citation list's own numbering. */
const resolveMarkers: CitationResolver = (text, citations) => {
  const byMarker = new Map(citations.map((citation) => [citation.marker, citation]));
  const matches: CitationMatch[] = [];

  for (const match of text.matchAll(/\[(\d+)\]/g)) {
    const citation = byMarker.get(Number(match[1]));

    if (citation) {
      matches.push({ start: match.index, end: match.index + match[0].length, citation });
    }
  }

  return matches;
};

/**
 * Turns each resolved marker into its own node, before the tree reaches React.
 *
 * Only a marker the resolver answers for is replaced: an unresolved marker, a
 * half-typed one and a malformed one stay the characters the model produced,
 * and the next render upgrades one whose source has arrived. A link's label and
 * a code block are never scanned, so a citation cannot nest inside a link and a
 * fence's example syntax stays example syntax.
 */
function remarkCitations({
  citations,
  resolve,
}: {
  citations: readonly Citation[];
  resolve: CitationResolver;
}) {
  const scan = (node: MarkdownNode) => {
    if (!node.children || node.type === 'link' || node.type === 'linkReference') return;

    const next: MarkdownNode[] = [];

    for (const child of node.children) {
      if (child.type !== 'text' || !child.value) {
        scan(child);
        next.push(child);
        continue;
      }

      let cursor = 0;

      for (const match of resolve(child.value, citations)) {
        const { start, end, citation } = match;

        if (start < cursor || end <= start || end > child.value.length) continue;

        if (start > cursor) next.push({ type: 'text', value: child.value.slice(cursor, start) });

        next.push({
          type: 'citation',
          data: { hName: 'span', hProperties: { 'data-citation': citation.sourceId } },
          children: [{ type: 'text', value: child.value.slice(start, end) }],
        });

        cursor = end;
      }

      if (cursor === 0) {
        next.push(child);
      } else if (cursor < child.value.length) {
        next.push({ type: 'text', value: child.value.slice(cursor) });
      }
    }

    node.children = next;
  };

  return (tree: MarkdownNode) => scan(tree);
}

/**
 * A fenced block is the library's code block chrome, never a bare `<pre>`.
 *
 * The chrome is markup only: the language is a title and the copy button takes
 * the raw text, so the response needs no syntax engine and no highlighting peer.
 */
function MarkdownPre({ node }: { node?: MarkdownNode; children?: React.ReactNode }) {
  const code = node?.children?.[0];
  const text = textOf(code);
  const language = languageOf(code);

  return (
    <CodeBlock>
      <CodeBlockHeader>
        {language ? <CodeBlockTitle>{language}</CodeBlockTitle> : null}
        <CodeBlockActions>
          <CodeBlockCopyButton value={text} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent>{text}</CodeBlockContent>
    </CodeBlock>
  );
}

/** What a marker needs from the response to render itself. */
const CitationContext = React.createContext<{
  citations: readonly Citation[];
  renderMarker?: CitationRender;
  documentHref?: DocumentHref;
}>({ citations: [] });

/** The marker node the citation pass inserts; every other span is left alone. */
function MarkdownSpan({
  node,
  children,
  ...props
}: Omit<React.ComponentProps<'span'>, 'children'> & {
  children?: React.ReactNode;
  node?: MarkdownNode;
}) {
  const sourceId = node?.properties?.['data-citation'];
  const { citations, renderMarker, documentHref } = React.useContext(CitationContext);
  const citation =
    typeof sourceId === 'string'
      ? citations.find((candidate) => candidate.sourceId === sourceId)
      : undefined;

  if (citation) {
    return <InlineCitation source={citation} render={renderMarker} documentHref={documentHref} />;
  }

  return <span {...props}>{children}</span>;
}

/**
 * Module scope on purpose: a fresh component function on every chunk would be a
 * new element type to React, which unmounts and remounts every block of the
 * answer — losing selection, scroll and focus mid-stream.
 */
const MarkdownStrong = ({
  children,
  ...props
}: React.ComponentProps<'strong'> & { node?: MarkdownNode }) => (
  <strong {...props}>{children}</strong>
);

const COMPONENTS: Components = {
  pre: MarkdownPre,
  span: MarkdownSpan,
  strong: MarkdownStrong,
};

type RehypePlugin = NonNullable<React.ComponentProps<typeof Streamdown>['rehypePlugins']>[number];

/** The sanitize schema with the citation marker's attribute allowed through. */
const [sanitize, sanitizeSchema] = defaultRehypePlugins.sanitize as unknown as [
  RehypePlugin,
  { attributes?: Record<string, unknown> } & Record<string, unknown>,
];

/**
 * Streamdown's defaults without `rehype-raw`: raw HTML is off, as it was with
 * `react-markdown`, and the citation marker keeps its `data-citation` attribute
 * through sanitization.
 */
const REHYPE_PLUGINS = [
  [
    sanitize,
    {
      ...sanitizeSchema,
      attributes: { ...sanitizeSchema.attributes, span: ['data-citation'] },
    },
  ],
  defaultRehypePlugins.undoubleClobberPrefix,
  defaultRehypePlugins.harden,
] as NonNullable<React.ComponentProps<typeof Streamdown>['rehypePlugins']>;

/**
 * The model's answer, as GFM markdown.
 *
 * Streamdown heals incomplete markdown while the part streams, splits the text
 * into memoized blocks so finished blocks keep their DOM, and passes the tree
 * through the citation pass. The citation markers in the prose resolve against
 * the message's source parts.
 */
function Response({
  part,
  parts = [],
  resolveCitation = resolveMarkers,
  renderMarker,
  documentHref,
  className,
  ...props
}: ResponseProps) {
  if (part.text.trim().length === 0) return null;

  const citations = getCitations(parts);
  const plugins = [
    ...Object.values(defaultRemarkPlugins),
    [remarkCitations, { citations, resolve: resolveCitation }],
  ] as NonNullable<React.ComponentProps<typeof Streamdown>['remarkPlugins']>;

  return (
    <CitationContext.Provider value={{ citations, renderMarker, documentHref }}>
      <Streamdown
        data-slot="response"
        data-state={part.state}
        className={cn('prose-response flex min-w-0 flex-col gap-3 space-y-0', className)}
        components={COMPONENTS}
        remarkPlugins={plugins}
        rehypePlugins={REHYPE_PLUGINS}
        controls={false}
        lineNumbers={false}
        linkSafety={{ enabled: false }}
        {...props}
      >
        {part.text}
      </Streamdown>
    </CitationContext.Provider>
  );
}

export { Response };
