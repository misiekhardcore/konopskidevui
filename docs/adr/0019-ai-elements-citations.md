# 0019 — Citations follow AI Elements

Date: 2026-12-20
Status: Accepted

## Context

[ADR 0013](0013-inline-citations.md) made citations a library concern: `Response` parsed `[n]`
markers against `message.parts`, `Sources` numbered the parts, and `lib/citations` resolved
documents and deduplicated. The AI Elements docs do the opposite. `InlineCitation` is a host chip
the app places in its sentence; `Sources` takes the links the app selects (`source-url` parts); the
library keeps no marker syntax, numbering or document handling.

## Decision

1. **Drop the marker pass from `response`.** It no longer takes `parts`, `resolveCitation`,
   `renderMarker` or `documentHref`; it renders a text part and nothing else.
2. **`inline-citation` is the AI Elements form.** `source` is `{ url, title?, description? }`, the
   chip shows the hostname, and the hover card shows the title (falling back to the host), the
   description and the link.
3. **`sources` is the explicit list.** The app passes `sources`; the component deduplicates by URL
   and shows the count. There is no `parts` mode, numbered list or document download.
4. **Remove `src/lib/citations.ts` and the `citations` entrypoint**, with their tests and stories.
   The app selects `source-url` parts itself through the exported `sourceItemsOf` helper, as the AI
   Elements docs show.

## Consequences

- `response`, `inline-citation` and `sources` shrink; the app decides how prose cites pages.
- `source-document` parts have no citation UI in this library; AI Elements describes `source-url`.
- This is breaking for apps that used `getCitations`, the `citations` entrypoint or the marker props
  on `Response` and `Sources`; the AI Elements API replaces them.

Supersedes [ADR 0013](0013-inline-citations.md) and the citation parts of
[ADR 0017](0017-ai-elements.md) and [ADR 0018](0018-streamdown.md).
