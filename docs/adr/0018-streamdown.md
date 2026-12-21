# 0018 — Streamdown replaces react-markdown in `response`

Date: 2026-12-20
Status: Accepted

## Context

[ADR 0008](0008-renderer-dependencies.md) chose `react-markdown` + `remark-gfm` for `response` and
kept the streaming edge cases as this library's code: an unterminated fence, a half-written link, and
a tree that stays mounted while chunks arrive. The AI Elements patterns now follow shadcn's `Message`
docs, which render the reply with [Streamdown](https://streamdown.ai/) — the streaming renderer the
AI Elements components use.

Streamdown has the same `components` and plugin API as `react-markdown`, heals incomplete markdown
with `remend` before parsing, splits the text into memoized blocks, and sanitizes the output with
`rehype-sanitize` and `rehype-harden`.

## Decision

1. **`response` uses Streamdown instead of `react-markdown` + `remark-gfm`.** `streamdown` becomes
   the optional peer for `response` and `chat`, replacing both removed peers. Both modules stay
   ESM-only.
2. **The hand-written incomplete-link pass is removed.** Streamdown's `remend` heals a half-typed link
   into an incomplete link (`data-incomplete="true"`, no unfinished URL as `href`) until the
   destination completes. A malformed marker such as `[1.` is healed to text, never to a citation.
3. **The code block chrome and the house prose stay.** `controls`, `lineNumbers` and `linkSafety`
   are off, and `strong` and `pre` render house elements. Citations are no longer inside `response`
   ([ADR 0019](0019-ai-elements-citations.md)).
4. **Streamdown's stylesheet is an opt-in export; its utilities still need scanning.**
   Streamdown's small stylesheet is published as its own `./streamdown.css` export, which imports
   `streamdown/styles.css`. `./styles.css` cannot import it too, because an app that never uses
   `response` must not need `streamdown` installed; importing the CSS from `response.tsx` would
   leave a CSS import in the ESM module that Node SSR and Vitest cannot load. An app that uses
   `response` or `chat` imports `@konopskidev/ui/streamdown.css` after the library stylesheet. Streamdown's own class names must be scanned by Tailwind with
   `@source "../node_modules/streamdown/dist/*.js";` in the app stylesheet (and Storybook's preview
   stylesheet). `response` renders plain house elements for headings, lists, tables, quotes, rules,
   inline code and images, so Streamdown's default utilities on those blocks do not override the
   house `prose-response` styles. This corrects the earlier claim that no `@source` line was needed.

## Consequences

- `response` and `chat` need `pnpm add streamdown` instead of `react-markdown remark-gfm`; the
  install pulls Streamdown's dependencies (`marked`, `remend`, `rehype-*`, `remark-*`).
- The fence and half-typed-link handling is no longer this library's code; the code block chrome and
  the house prose styles remain.
- `strong`, `pre` and the block elements with conflicting default utility classes are overridden
  so Streamdown's defaults do not replace the house markup or override the house prose styles.
- Apps that use `response` or `chat` import `@konopskidev/ui/streamdown.css` after
  `@konopskidev/ui/styles.css` and keep the `@source` line for Streamdown's utilities.

Supersedes decision 1 of [ADR 0008](0008-renderer-dependencies.md) and the markdown peer note in
[ADR 0017](0017-ai-elements.md). Decision 4 is corrected by [ADR 0020](0020-ai-elements-review.md).
