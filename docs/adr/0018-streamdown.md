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
4. **Streamdown's utilities still need scanning.** The house `prose-response` styles style the
   rendered elements and `streamdown/styles.css` is not imported, but Streamdown's own class names
   must be scanned by Tailwind with `@source "../node_modules/streamdown/dist/*.js";` in the app
   stylesheet (and Storybook's preview stylesheet). This corrects the earlier claim that no
   `@source` line was needed.

## Consequences

- `response` and `chat` need `pnpm add streamdown` instead of `react-markdown remark-gfm`; the
  install pulls Streamdown's dependencies (`marked`, `remend`, `rehype-*`, `remark-*`).
- The fence and half-typed-link handling is no longer this library's code; the code block chrome and
  the house prose styles remain.
- `strong` and `pre` are overridden so Streamdown's default `<span>` strong and code block wrapper
  do not replace the house markup.

Supersedes decision 1 of [ADR 0008](0008-renderer-dependencies.md) and the markdown peer note in
[ADR 0017](0017-ai-elements.md). Decision 4 is corrected by [ADR 0020](0020-ai-elements-review.md).
