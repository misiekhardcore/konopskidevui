# 0021 — AI components use the SDK's runtime helpers

Date: 2026-12-21
Status: Accepted

## Context

[ADR 0002](0002-type-only-sdk-coupling.md) made `ai` a type-only peer so that a consumer of
`components/ui` never resolves it. The AI components themselves are unusable without `ai`: every
consumer passes `UIMessage` parts from the SDK, and the README already tells them to install
`ai@^7`. Local copies of `isToolUIPart` and `getToolName` in `lib/tool-part` meant the library
maintained a second version of two SDK helpers, including their edge cases, for no saving on the
modules that need them.

## Decision

1. **AI components import the SDK's helpers directly.** `chat` checks a tool part with
   `isToolUIPart` and `tool` reads its name with `getToolName`, both from `ai`. The local
   `lib/tool-part` module and its tests are removed.
2. **`ai` stays an optional peer.** It remains deep-import only: the root barrel and `components/ui`
   do not import it, so an app that never uses the AI family never resolves it. This amends ADR 0002
   decision 1 and its "runtime coupling" alternative; all other ADR 0002 decisions stand.
3. **`sourceItemsOf` stays in the library.** The SDK exports part guards but no helper that collects
   `source-url` parts from a message.

## Consequences

- Apps that use the AI components already install `ai@^7`, so the runtime import adds no new
  requirement. An app without `ai` cannot import an AI component, which was already true for types.
- `pnpm test:package` still installs only the core dependencies and never imports the AI family, so
  it stays green. The published AI modules now reference `ai` at runtime, not only in `.d.ts` files.
- The SDK owns tool-part detection and tool-name parsing; an SDK change reaches the components
  without a local copy to update.
- The app uses `isToolUIPart` from `ai` directly and keeps using `sourceItemsOf` from
  `components/ai/sources`.
