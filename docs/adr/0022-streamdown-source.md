# 0022 — `streamdown.css` registers Streamdown as a Tailwind source

Date: 2026-12-21
Status: Accepted

## Context

[ADR 0020](0020-ai-elements-review.md) decision 6 corrected [ADR 0018](0018-streamdown.md) decision
4: Streamdown's utility classes are in its installed dist modules, so Tailwind must scan them. At
the time the app added its own `@source '../node_modules/streamdown/dist/*.js';` line. That line
repeats the path in every consumer and breaks silently when the path is wrong, like the package's
own `@source` lines did before [ADR 0011](0011-release-and-guards.md).

Tailwind resolves `@source` against the file that declares it. The published
`dist/styles/streamdown.css` can therefore point at the optional peer as `streamdown` is linked
next to this package in `node_modules` (pnpm links the peer there for the package).

## Decision

1. **The published `streamdown.css` declares the Streamdown source.** `scripts/copy-styles.mjs`
   appends `@source '../../../../streamdown/dist/*.js';` to the copy in `dist/styles`, next to the
   package's own `@source` block in `globals.css`. `src/styles/streamdown.css` stays free of it
   because Storybook compiles the source file directly and keeps its own `@source` line.
2. **Apps import only the stylesheet.** An app that uses `Response` or `Chat` adds
   `@import '@konopskidev/ui/streamdown.css';` after `@konopskidev/ui/styles.css` and no longer
   adds a Streamdown `@source` line. This supersedes ADR 0020 decision 6 on the consumer `@source`
   line.
3. **The package test checks it.** `scripts/check-build.mjs` checks the registration in the built
   `streamdown.css`, and `scripts/test-package.mjs` builds a consumer stylesheet that imports both
   exports and asserts that a Streamdown-only class (`h-[46px]`) is emitted.

## Consequences

- Apps that use `response` or `chat` drop their Streamdown `@source` line and keep only the
  `@konopskidev/ui/streamdown.css` import.
- Streamdown remains an optional peer. A consumer that never imports `streamdown.css` never reads
  the source path. The package test links Streamdown into its throwaway consumer to exercise the
  path.
