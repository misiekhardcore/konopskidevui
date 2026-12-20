# 0017 — AI Elements patterns join the AI family

Date: 2026-12-20
Status: Accepted, amended by [0018](0018-streamdown.md), [0019](0019-ai-elements-citations.md) and [0020](0020-ai-elements-review.md)

## Context

The AI family started as a hand-written set of modules for the AI SDK's part types. shadcn's AI
Elements docs publish 21 copy-paste patterns (https://ui.shadcn.com/docs/ai-elements) with a shared
visual language, and the family should look and feel like those patterns without taking a dependency
on a package: AI Elements ships as source you copy into your app.

The family's constraints still hold: presentational only, `ai` coupled by type only, one current SDK
major, house styling through `components/ui` primitives, no new dependencies.

## Decision

All 21 AI Elements patterns live in `src/components/ai` as modules of the same family:

`chain-of-thought`, `chat`, `checkpoint`, `confirmation`, `context`, `file-tree`,
`inline-citation`, `message`, `model-selector`, `plan`, `prompt-input`, `queue`, `reasoning`,
`sources`, `stack-trace`, `subagent`, `suggestion`, `task`, `terminal`, `test-results`, `tool`.

- Overlapping patterns replace the hand-written versions while keeping their existing exports and
  props: `reasoning`, `tool`, `prompt-input`, and `tool-approval` (now built on `confirmation`).
- House-only modules stay because the package needs them and AI Elements has no equivalent:
  `response`, `message-actions`, `prompt-queue`, `file-part`, `data-part`, `chat-error`,
  `typing-indicator`. `message-actions` stays the stateful action row and builds its icon buttons on
  `message`'s `MessageAction`. `prompt-queue` is the list of waiting prompts; `queue` is the task
  list.
- `queue` is the AI Elements task list; `prompt-queue` stays the composer's queue of pending
  prompts, so the two names do not collide.
- `sources` is the AI Elements collapsible source list: the app passes the links, repeats of a URL
  collapse and the count is shown. The old `CitationMarker` is replaced by `inline-citation`, the
  AI Elements host chip with a hover preview. The marker syntax and the `citations` entrypoint are
  removed ([ADR 0019](0019-ai-elements-citations.md)).
- Patterns are rebuilt on the house primitives (`trace`, `collapsible`, `hover-card`, `item`,
  `dropdown-menu`, `input-group`, `attachment`, `message-scroller`, `empty`, `progress`, `badge`,
  `button`, `tooltip`) and keep translation through `labels` props where copy is visible.
- `response` renders markdown with `streamdown`, replacing `react-markdown`
  ([ADR 0018](0018-streamdown.md)). `streamdown` is ESM-only, and `chat` imports `response`, so
  `response`, `chat` and `file-part` ship ESM only.
- `scripts/apply-house-style.mjs` now covers both `src/components/ui` and `src/components/ai`, with
  import paths rewritten per family.

Every module stays presentational: data in, events out, with `import type` from `ai` only
([ADR 0002](0002-type-only-sdk-coupling.md), [ADR 0004](0004-presentational-only.md)).

## Consequences

- The published `components/ai/*` surface grows to 29 modules, and `verify:package` names every one
  as an entrypoint except the ESM-only `response`, `chat` and `file-part`, which are import-only.
- `chat` is the first AI module that composes other AI modules; its consumers install the
  `streamdown` peer too.
- Future AI Elements updates are pulled by copying the pattern into `src/components/ai`, running
  `pnpm style`, and adapting imports to `components/ui`; there is no registry script to upgrade.
- `queue` stays separate from `prompt-queue`, and `tool-approval` wraps `confirmation`.

Tracks issue [#65](https://github.com/misiekhardcore/konopskidevui/issues/65).

Amended by [0020](0020-ai-elements-review.md): `data-part` and `file-part` are removed, and
`tool-approval` is folded into `tool`; the family ships 26 modules, with `response`, `chat` and
`message-actions` (the premade `MessageFooter` row) plus the AI Elements `message` composition.
