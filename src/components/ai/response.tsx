'use client';

import { cn } from 'cn';
import * as React from 'react';
import { Streamdown } from 'streamdown';

import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from '../ui/code-block';

import type { TextUIPart } from 'ai';
import type { Components } from 'streamdown';

/** The SDK's text part, as `useChat` hands it over. */
export type ResponsePart = TextUIPart;

// `part` is also a DOM attribute, so it has to leave the forwarded props or the
// element's `part?: string` would be intersected into the text part.
export type ResponseProps = Omit<
  React.ComponentProps<'div'>,
  'children' | 'part' | 'dir' | 'onAnimationStart' | 'onAnimationEnd'
> & {
  part: ResponsePart;
  /** Text direction; `auto` detects it per block. */
  dir?: 'auto' | 'ltr' | 'rtl';
};

/** The little of the markdown tree this module reads. */
type MarkdownNode = {
  type?: string;
  value?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: MarkdownNode[];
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

/** Streamdown renders strong as a span; the house prose styles target `<strong>`. */
const MarkdownStrong = ({
  children,
  node,
  ...props
}: React.ComponentProps<'strong'> & { node?: MarkdownNode }) => {
  // `node` is Streamdown's markdown node, not a DOM attribute, so it must not
  // reach the element.
  void node;

  return <strong {...props}>{children}</strong>;
};

/**
 * Module scope on purpose: a fresh component function on every chunk would be a
 * new element type to React, which unmounts and remounts every block of the
 * answer — losing selection, scroll and focus mid-stream.
 */
const COMPONENTS: Components = {
  pre: MarkdownPre,
  strong: MarkdownStrong,
};

/**
 * The model's answer, as GFM markdown.
 *
 * Streamdown heals incomplete markdown while the part streams and splits the
 * text into memoized blocks so finished blocks keep their DOM. Citations are
 * the app's choice: it places `InlineCitation` chips where the prose cites a
 * page, as AI Elements recommends.
 */
function Response({ part, className, ...props }: ResponseProps) {
  if (part.text.trim().length === 0) return null;

  return (
    <Streamdown
      data-slot="response"
      data-state={part.state}
      className={cn('prose-response flex min-w-0 flex-col gap-3 space-y-0', className)}
      components={COMPONENTS}
      controls={false}
      lineNumbers={false}
      linkSafety={{ enabled: false }}
      {...props}
    >
      {part.text}
    </Streamdown>
  );
}

export { Response };
