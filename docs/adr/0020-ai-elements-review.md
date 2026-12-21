# 0020 — AI Elements review refinements

Date: 2026-12-20
Status: Accepted, amended by [0022](0022-streamdown-source.md)

## Context

Review of the AI Elements patterns (PR #66, issue #65) found that two house modules were unused by
the consuming apps, that `tool-approval` duplicated part of `tool` instead of following the AI
Elements composition, that `message` did not use the AI Elements composition, that some components
did not take AI SDK input directly, and that the input group looked disabled and drew a double
focus outline.

## Decision

1. **`data-part` and `file-part` are removed.** Neither `agentic-whiteboard` nor `konopskiwebdev`
   uses them; apps render their own `data-*` and `file` parts. Their fixtures stay in
   `src/testing/ai-parts.ts` as union guards (ADR 0016), but no module ships. This supersedes ADR
   0012 and amends ADRs 0005 and 0017.
2. **`tool-approval` is folded into `tool`.** A tool part carrying an approval renders the
   confirmation card inside the tool row, with the approve/decline buttons below the content like
   `ChatError`. The types `ToolApprovalResponse` and `ToolApprovalDenial` are exported from `tool`;
   the approval labels are part of `ToolLabels`. This amends ADRs 0006, 0009, 0014 and 0017.
3. **`StackTrace` is the failed-tool display, not a replacement for `ChatError`.** A tool part in
   `output-error` whose `errorText` carries stack frames renders `StackTrace` in its body; the error
   message is the frame source the AI SDK's `onError` returns. `ChatError` stays the
   conversation-level error (transport, model or stream failure).
4. **`message` follows the AI Elements composition.** `ai/message` exports `Message` (with
   `from: UIMessage['role']`, aligning a user message to the end), `MessageContent` (wrapping a
   user message in an end-aligned muted `Bubble`) and `MessageAction`. It builds on the separate
   `ui/message` layout primitives. `message-actions` is the premade action row built on
   `MessageFooter`, with a `branching` busy state.
5. **AI SDK input is taken directly where the SDK defines the shape.** `Context` takes
   `LanguageModelUsage` fields (`inputTokens`, `outputTokens`, `outputTokenDetails.reasoningTokens`)
   plus `limit`; used tokens are input plus output, as in the SDK. `Task` accepts an explicit
   `error` step status and keeps `pending` quiet. `Tool` shows `approval.requestReason` and a
   stated denial reason. `PromptInput` emits `files` as a `FileList`, matching
   `sendMessage({ text, files })`; this supersedes ADR 0010.
6. **Streamdown's stylesheet is an opt-in export, and its utilities are scanned.** `@source` for
   `streamdown/dist/*.js` is required in the consuming stylesheet and Storybook, correcting ADR
   0018 decision 4. Streamdown's own stylesheet is published as `@konopskidev/ui/streamdown.css`,
   which imports `streamdown/styles.css`; the library stylesheet does not include it, so an app
   that never uses `response` does not need the peer installed, and the upstream file is not
   copied into this package. `response` renders plain house elements for markdown blocks whose
   Streamdown utility classes would otherwise outrank the house prose styles.

## Consequences

- The AI family ships 26 modules instead of 29; the `components/ai/file-part` and
  `components/ai/tool-approval` entrypoints are gone.
- Consumers of `ToolApproval` move to `Tool` and pass approval labels in `labels`; consumers of
  `FilePart`/`DataPart` render their own components.
- Approval bodies and tool errors have richer AI SDK input, and `Context` usage can be passed from
  `message.metadata.usage` with the model's `limit` added.
- The app checks a tool part with `isToolUIPart` from `ai` and reads a message's sources with
  `sourceItemsOf` from `components/ai/sources`, instead of keeping its own copies.
- Apps that use `response` or `chat` import `@konopskidev/ui/streamdown.css` after
  `@konopskidev/ui/styles.css`.
