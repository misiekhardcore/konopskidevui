# Architecture decisions

One file per decision, immutable once accepted. A decision that changes gets a new number and a
superseded pointer on the old one.

These cover the AI component family: what it is, what it may depend on, what it ships and how it is released. Vocabulary lives in [GLOSARY.md](../../GLOSSARY.md).

| ADR                                       | Decision                                                            | Status                                |
| ----------------------------------------- | ------------------------------------------------------------------- | ------------------------------------- |
| [0001](0001-ai-component-family.md)       | AI components are a separate source family, kind and import path    | Accepted                              |
| [0002](0002-type-only-sdk-coupling.md)    | Components take parts; `ai` is coupled by type only                 | Accepted, amended by 0021             |
| [0003](0003-one-sdk-major.md)             | Only the current SDK major (`^6`, amended by 0016)                  | Accepted                              |
| [0004](0004-presentational-only.md)       | The family never calls `useChat`                                    | Accepted                              |
| [0005](0005-v1-inventory.md)              | v1 covers every part type; eleven modules, in build order           | Accepted, amended by 0012, 0019       |
| [0006](0006-module-naming.md)             | Kebab-case module names, named after the part                       | Accepted                              |
| [0007](0007-dispatcher-deferred.md)       | The dispatcher arrives after the leaves                             | Accepted                              |
| [0008](0008-renderer-dependencies.md)     | Markdown peer for `response`; `code-block` reuse in `tool`          | Accepted, amended by 0013, 0018       |
| [0009](0009-approval-is-inline.md)        | Approval is an inline card; `AlertDialog` is escalation             | Accepted                              |
| [0010](0010-composer-emits-files.md)      | The composer emits `File[]`; the app converts                       | Superseded by 0020                    |
| [0011](0011-release-and-guards.md)        | `0.10.0`, README section, both families guarded                     | Accepted                              |
| [0012](0012-data-part-fallback.md)        | `data-part` is a fallback plus a `render` prop, no registry         | Superseded by 0020                    |
| [0013](0013-inline-citations.md)          | Citations are a list and an inline marker (amends 0008)             | Superseded by 0019                    |
| [0014](0014-tool-call-is-a-disclosure.md) | One collapsed row per tool call, opened on demand                   | Accepted                              |
| [0015](0015-streaming-motion.md)          | Streaming growth is eased in CSS; appended blocks fade in           | Accepted                              |
| [0016](0016-ai-sdk-7.md)                  | AI SDK 7 is the supported major; `reasoning-file` joins `file-part` | Amended by 0020                       |
| [0017](0017-ai-elements.md)               | All 21 AI Elements patterns join the AI family                      | Accepted, amended by 0018, 0019, 0020 |
| [0018](0018-streamdown.md)                | Streamdown replaces `react-markdown` in `response`                  | Accepted                              |
| [0019](0019-ai-elements-citations.md)     | Citations follow AI Elements: host chip and source list             | Accepted                              |
| [0020](0020-ai-elements-review.md)        | Review: drop data/file parts, merge tool approval, AI SDK input     | Accepted                              |
| [0021](0021-runtime-ai-helpers.md)        | AI components use the SDK's runtime helpers                         | Accepted                              |
| [0022](0022-streamdown-source.md)         | `streamdown.css` registers Streamdown as a Tailwind source          | Accepted                              |

## Verification that gated the release

Nothing in the family was blocked on a decision. Three items were blocked on verification, and
`0.10.0` settles them:

- `attw --profile node16` now names every AI module as an entrypoint, because a wildcard subpath is
  reported as a wildcard: the published `.d.ts` that reference `ai` types are resolved rather than
  skipped ([ADR 0002](0002-type-only-sdk-coupling.md)).
- `check-build.mjs` samples `./components/ai/*` with `tool` beside `./components/*` with
  `button`, so a stale or missing sample fails the build ([ADR 0011](0011-release-and-guards.md)).
- `test:package` still installs only the core dependencies and never imports the family, so it
  proves nothing about the family's peers. That remains the documented gap
  ([ADR 0008](0008-renderer-dependencies.md)).
