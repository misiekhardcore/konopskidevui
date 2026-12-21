# @konopskidev/ui

The konopskidev design system: every component the shadcn registry ships, rendered in the exact
visual language of the [konopskidev](../konopskidev) site, on Tailwind CSS v4 and React 19.

- **66 components** — the full `radix-nova` registry, plus the hand-written house primitives.
- **One style source** — tokens, theme, base layers and prose live in [`src/styles`](src/styles), so
  every app imports the same stylesheet instead of re-deriving the palette.
- **ESM and CommonJS** — both formats ship, with declarations for each, so `import`, `require` and a
  Jest suite all resolve the package without a transform.
- **Only what you install loads** — a component built on a heavy library (`recharts`, `shiki`,
  `vaul`, …) asks for it as an optional peer, and is never re-exported from the root barrel.
- **Documented in Storybook 10** with real controls for every prop, including the parts of a
  compound component, and every story runs as a test in a real browser (render + play function + axe
  accessibility checks).
- **Tested with Vitest** — behaviour in jsdom, markup and a11y in Chromium.

## Install

```bash
pnpm add @konopskidev/ui next-themes
```

Peer dependencies: `react@^19`, `react-dom@^19`, `tailwindcss@^4`, `next-themes@^0.4`, and
`lucide-react` (optional).

`next-themes` is required because the root barrel carries `ThemeProvider` and `ThemeSwitcher`. It has
to be a peer rather than a bundled dependency: the app's copy and the components' copy must be one
instance, or the switcher would write a store nothing else reads. `Toaster` does not use it.

Some components are built on a heavy library. Those are **optional peers**: they are not installed
with the package, and you add the one a component needs — the manual half of what `shadcn add` does
for a copied component.

| Component                                       | Install alongside                    |
| ----------------------------------------------- | ------------------------------------ |
| `chart`                                         | `pnpm add recharts`                  |
| `carousel`                                      | `pnpm add embla-carousel-react`      |
| `drawer`                                        | `pnpm add vaul`                      |
| `calendar`                                      | `pnpm add react-day-picker`          |
| `resizable`                                     | `pnpm add react-resizable-panels`    |
| `command`                                       | `pnpm add cmdk`                      |
| `sonner`                                        | `pnpm add sonner`                    |
| `input-otp`                                     | `pnpm add input-otp`                 |
| `combobox`                                      | `pnpm add @base-ui/react`            |
| `message-scroller`, `questionnaire`             | `pnpm add @shadcn/react`             |
| `video`                                         | `pnpm add @videojs/react` (ESM only) |
| `lib/highlighter`, `hooks/use-highlighted-code` | `pnpm add shiki` (ESM only)          |
| `components/ai/response`                        | `pnpm add streamdown` (ESM only)     |
| `components/ai/*`                               | `pnpm add ai@^7`                     |

Those twelve components, and the AI family, are **not** in the root barrel: a barrel that re-exported
them would make every consumer resolve `recharts` on `import { Button } from '@konopskidev/ui'`, and
the AI family types against `ai@^7`, a peer a `Button` consumer should never resolve. Import them from
their subpath:

```tsx
import { ChartContainer } from '@konopskidev/ui/components/chart';
import { Tool } from '@konopskidev/ui/components/ai/tool';
```

> **Just released?** pnpm quarantines packages published in the last 24 hours. While you are the one
> publishing, add the package to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`.

## Wire up the styles

The package does **not** import `tailwindcss` itself — the app owns that, so its own `@theme`,
`@source` and `@utility` blocks keep working.

```css
/* app.css */
@import 'tailwindcss';
@import '@konopskidev/ui/styles.css';
```

No `@source` line is needed for the package's own styles. Tailwind does not scan `node_modules`, so
the published stylesheet registers the package's own modules with `@source` — the path is relative
to that file, so it cannot drift from your install. Before that existed, a wrong consumer-side path
failed silently: every component rendered unstyled with no error in the build or the console.

One exception: `components/ai/response` (and `chat`, which renders it) is built on Streamdown.
Streamdown's stylesheet is an opt-in export, `@konopskidev/ui/streamdown.css`, which imports
`streamdown/styles.css`; it is not part of `@konopskidev/ui/styles.css`, because `streamdown` is an
optional peer. An app that uses those components imports it after the library stylesheet and adds
`@source "../node_modules/streamdown/dist/*.js";` after the Tailwind import:

```css
@import 'tailwindcss';
@import '@konopskidev/ui/styles.css';
@import '@konopskidev/ui/streamdown.css';
@source '../node_modules/streamdown/dist/*.js';
```

Dark mode is the `.dark` class on `<html>`, which is where `ThemeProvider` writes it. A `.dark` on a
descendant (including `<body>`) still re-themes the components inside it, because the tokens
cascade, but `<html>` keeps `color-scheme: light`: the root canvas and the scrollbars stay light.
The `--font-*` variables come from the app (konopskidev sets them with `next/font`); every style has
a sensible fallback.

## Theming

`next-themes` owns the theme; the package supplies the house defaults and the control. Mount the
provider once near the app root — it writes `.dark` onto `<html>`, starts on `system`, and suppresses
transitions for the frame the class flips:

```tsx
import { ThemeProvider } from '@konopskidev/ui';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
```

The `<html>` element needs `suppressHydrationWarning`: the inline script next-themes renders has
already set the class by the time React hydrates.

`ThemeSwitcher` is the three-state control — Light, System, Dark — and writes that same store, so it
takes no `value` and no `onChange`:

```tsx
import { ThemeSwitcher } from '@konopskidev/ui';

<ThemeSwitcher />;
```

It brings its own tooltip provider, so it renders anywhere below `ThemeProvider`. `labels` translates
the three names for an app that is not in English, `showLabels` puts them on the surface for a touch
target or a drawer row, and `fallbackTheme` keeps an option pressed until the provider reports one
(set it to the provider's `defaultTheme` when that is not `system`). The group defaults to the 40px
house control height; pass `size="sm"` for a compact header.

`Toaster` follows the same `.dark` class on `<html>`, not the provider, so a theme change flips
toasts with no prop and no mount order to get wrong. Its `theme` prop is an opt-out: it gives that
one toaster sonner's own palette. `richColors` also keeps sonner's tinted palette and does not follow
the house tokens. Anything else reads or sets the theme through the re-exported hook, so a consumer
never pairs this package with a second `next-themes` import:

```tsx
import { useTheme } from '@konopskidev/ui';

const { theme, setTheme } = useTheme();
```

## Use it

```tsx
import { Button, Card, CardContent, Dialog, DialogContent, DialogTitle } from '@konopskidev/ui';

export function PublishCard() {
  return (
    <Card>
      <CardContent>
        <Button variant="destructive">Publish</Button>
        <Dialog>
          <DialogContent>
            <DialogTitle>Confirm</DialogTitle>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
```

Deep imports keep a page from pulling in the whole library, and they are the only way in for the
components in the peer table above:

```tsx
import { Button } from '@konopskidev/ui/components/button';
import { cn } from '@konopskidev/ui/lib/utils';
```

`Toaster` and `toast` come from the same module, so a consumer never imports `sonner` directly:
mount the region once, then queue into it from anywhere in the client tree.

```tsx
import { Button } from '@konopskidev/ui/components/button';
import { Toaster, toast } from '@konopskidev/ui/components/sonner';

export function PublishButton() {
  return <Button onClick={() => toast.success('Article published')}>Publish</Button>;
}
```

### Video

`video` is built on [Video.js 10](https://videojs.org) (`@videojs/react`). That peer has no CommonJS
build, so the component is ESM-only and deep-import only. A player takes a poster, one rendition per
quality, and the chapter and caption data an editor attached:

```tsx
import { Video } from '@konopskidev/ui/components/video';

export function Tutorial() {
  return (
    <Video
      title="Installing the design system"
      poster="/media/poster.jpg"
      renditions={[
        { src: '/media/tutorial-1080.mp4', height: 1080 },
        { src: '/media/tutorial-720.mp4', height: 720 },
      ]}
      chapters={[
        { startTime: 0, title: 'Introduction' },
        { startTime: 65, title: 'Installing' },
      ]}
      captionTrack={{ src: '/media/tutorial.vtt', label: 'English', language: 'en' }}
    />
  );
}
```

No Video.js stylesheet is involved: the control bar is built from the design tokens, so a player
installed this way looks like the rest of the library in both themes. The dependency stays an
optional peer, so an app that never renders a player never resolves Video.js.

Auto starts on the lowest rendition on a viewport under 768px, when save-data is on, or on a
`slow-2g`, `2g` or `3g` connection, and on the highest otherwise. It stays on that rendition; picking
720p or 1080p from the settings menu swaps the source, keeps the playback position and resumes if
the video was playing. The same menu holds the playback speed and the caption language, so it stays
useful when the video has one rendition and no quality choice. Chapters become the
player's chapters track, which draws the segments on the timeline and names the chapter under the
scrubber. The Chapters button in the control bar opens a scrollable list: picking any entry jumps to
it, and the chapter at the playhead is marked.

Every module that calls a hook, or wraps a primitive with no client boundary of its own, carries
`'use client'`, so it renders inside a React Server Component tree. Two kinds of module stay
unmarked on purpose:

- **`Slot`-only presentational components** — `Button`, `Card`, `Badge`, `Item`, `Breadcrumb` and the
  prose primitives. `Slot` is `asChild` plumbing with no behaviour, and Radix leaves it unmarked for
  the same reason. Because the directive is file-level, marking `button.tsx` would also make
  `buttonVariants` a client reference, and `buttonVariants()` from a server component would throw.
- **Thin wrappers over a dependency that declares the boundary itself** — `cmdk`, `next-themes`,
  `react-resizable-panels`, `@shadcn/react`, `sonner`. The client graph already starts inside the
  dependency, so marking the wrapper only moves its own few lines into the client bundle.

A test enforces both directions and re-checks that every package in the second group still ships the
directive, so a new component cannot silently regress the rule:

```bash
pnpm test src/client-directive.test.ts
```

### AI components

The AI family renders the AI SDK's message parts and follows the shadcn AI Elements patterns — all
21 of them, from `message` and `prompt-input` to `chain-of-thought`, `plan`, `queue`, `confirmation`
and `chat` — restyled on the house primitives and kept presentational. It covers a tool call and its
approval, reasoning, a streamed answer, inline citations, the source list, message actions, the
composer, the prompt queue, an error and a waiting indicator. Approval requests are part of the
`Tool` component, as in AI Elements; `DataPart` and `FilePart` are not shipped, because the apps
that consume the family render their own data and file parts. A component takes the part itself —
`<Tool part={part} />` — so it receives exactly what `useChat` hands over, and the published types
follow the SDK's part shape rather than a wrapper this package maintains.

```bash
pnpm add @konopskidev/ui ai@^7
```

`ai` is required by every module in the family, and only its current major (`^7`) is supported
([ADR 0003](docs/adr/0003-one-sdk-major.md), amended by [ADR 0016](docs/adr/0016-ai-sdk-7.md)).
`chat` and `tool` use its `isToolUIPart` and `getToolName` helpers at runtime, and the rest of the
family imports only types. Like the components in the peer table above, the family is deep-import
only and never part of the root barrel, so an app that does not use it never resolves `ai`
([ADRs 0001](docs/adr/0001-ai-component-family.md),
[0002](docs/adr/0002-type-only-sdk-coupling.md) and
[0021](docs/adr/0021-runtime-ai-helpers.md)).

```tsx
import { Response } from '@konopskidev/ui/components/ai/response';
import { Tool } from '@konopskidev/ui/components/ai/tool';

<Response part={part} />;
<Tool part={part} onApprove={({ id }) => addToolApprovalResponse({ id, approved: true })} />;
```

When the person viewing the transcript cannot answer an approval, pass `approvalUnavailable` with
the reason. The approval body then renders read-only, with no actions.

| Module (under `components/ai/`) | Install alongside                |
| ------------------------------- | -------------------------------- |
| `response`                      | `pnpm add streamdown` (ESM only) |
| `chat`                          | `pnpm add streamdown` (ESM only) |

Every other module — `chain-of-thought`, `chat-error`, `checkpoint`, `confirmation`, `context`,
`file-tree`, `inline-citation`, `message`, `message-actions`, `model-selector`, `plan`,
`prompt-input`, `prompt-queue`, `queue`, `reasoning`, `sources`, `stack-trace`, `subagent`,
`suggestion`, `task`, `terminal`, `test-results`, `tool`, `typing-indicator` — needs only `ai@^7`.

The AI Elements patterns (issue
[#65](https://github.com/misiekhardcore/konopskidevui/issues/65)) cover the conversation shell and
its parts: `chat` (scroller + message parts), `message` (message row and `MessageAction`),
`confirmation`, `checkpoint`, `context`, `file-tree`, `inline-citation`, `model-selector`,
`suggestion`, `chain-of-thought`, `plan`, `queue`, `sources`, `stack-trace`, `subagent`, `task`,
`terminal` and `test-results`, alongside `reasoning`, `tool` (with approvals) and `prompt-input`
rebuilt on the same primitives. They share the house trace, collapsible, hover-card, item,
dropdown-menu and input-group primitives. `response` renders markdown with Streamdown, so `response`
and `chat` add `streamdown` as their markdown peer; the other patterns add no new dependency.
`message` follows the AI Elements composition (`Message` with `from`, `MessageContent`,
`MessageAction`); `message-actions` is the premade action row built on the house `MessageFooter`.
`StackTrace` is the tool-call failure display (`output-error` with frames), while `ChatError` is the
conversation-level error.

The family is presentational: no `useChat`, no transport and no message state, so the app owns the
conversation and this package owns how a part looks
([ADR 0004](docs/adr/0004-presentational-only.md)). The decisions behind it — the separate import
family, the SDK coupling, the peer split and the release shape — live in
[`docs/adr/`](docs/adr/README.md).

### AI citations

Citations follow the AI Elements pattern: the app owns them. `InlineCitation` is a source chip for a
page — it shows the host and opens a hover card with the title, description and link. `Sources` is
the collapsible list of links under a reply, with a count and one entry per URL. The library does not
parse marker syntax, number sources or serve documents: the app picks the `source-url` parts and
places the citations where it wants them.

```tsx
import { InlineCitation } from '@konopskidev/ui/components/ai/inline-citation';
import { Sources } from '@konopskidev/ui/components/ai/sources';

const sources = message.parts.filter((part) => part.type === 'source-url');

<p>
  The forecast is clear. <InlineCitation source={sources[0]} />
</p>;
<Sources sources={sources} />;
```

A `source-url` part has the shape `InlineCitation` takes: `url`, and optional `title` and
`description`. `Sources` collapses a page the provider streams twice, and renders nothing for an empty
list, so it can be mounted under every message. `labels` translates the count and the new-tab note.

### AI answers

`Response` renders a `text` part as GFM with Streamdown, which heals incomplete markdown while the
part streams and splits it into memoized blocks. Its stylesheet is the opt-in
`@konopskidev/ui/streamdown.css` export, which imports `streamdown/styles.css`; an app imports it
after `@konopskidev/ui/styles.css`. Streamdown's own Tailwind utility classes still need scanning:
an app (and Storybook) must add `@source "../node_modules/streamdown/dist/*.js";` after the
Tailwind import. `Response` renders plain house elements for headings, lists, tables, quotes,
rules, inline code and images, so Streamdown's default utilities on those blocks do not override
the house `prose-response` styles.

```tsx
import { Response } from '@konopskidev/ui/components/ai/response';

<Response part={part} />;
```

Fenced code uses the code block chrome without syntax highlighting. While the part streams, new
blocks fade and rise, the box eases to its new height where the engine supports `interpolate-size`,
and `prefers-reduced-motion` leaves the caret still.

### AI composer

`PromptInput` renders the chat composer. The app owns the draft, the chat status and the speech
state; the component renders them and publishes events.

```tsx
import { PromptInput } from '@konopskidev/ui/components/ai/prompt-input';

<PromptInput
  value={draft}
  onValueChange={setDraft}
  onSubmit={({ text, files }) => sendMessage({ text, files })}
  status={status}
  voiceInput={speechSupported}
  listening={listening}
  onListeningChange={setListening}
  hint={hint}
/>;
```

`voiceInput` adds the microphone. Pass it only when the browser has `SpeechRecognition`: when the
browser has no speech API (Firefox, for example), leave `voiceInput` out, so no microphone renders,
and use `hint` for the reason. While `listening` is true, the microphone shows the listening icon
and the textarea is read-only, so dictation owns the draft without changing its value. `hint`
renders a line under the field and links the textarea and microphone to it through
`aria-describedby`; the app supplies the text for an unsupported browser or a dictation error.

## The style contract

The registry ships its own look (rounded-xl surfaces, ring borders, h-8 controls). Everything in
this package is normalised onto the house scale, and [`scripts/apply-house-style.mjs`](scripts/apply-house-style.mjs)
is the single place that says how:

| Registry                                 | konopskidev                       |
| ---------------------------------------- | --------------------------------- |
| `rounded-xl`, `rounded-lg`, `rounded-md` | `rounded-sm`                      |
| `rounded-t-xl`, `rounded-l-lg`, …        | `rounded-t-sm`, `rounded-l-sm`, … |
| `ring-1 ring-foreground/10` borders      | `border border-input`             |
| `h-8` / `h-7` controls                   | `h-10` / `h-8` controls           |
| `rounded-[2px]`, `rounded-[4px]`         | `rounded-sm`                      |

It is idempotent — run `pnpm style` after pulling new registry components in, then `pnpm format`.

Control heights stay hand-written because not every `h-8` is a control. The scale is 24 / 32 / 40 /
48: single-line controls default to 40px and drop to 32px at `sm`; `Button` exposes all four as `xs`
/ `sm` / `default` / `lg` (and square `icon-*` sizes). `Textarea`, the sidebar rows, questionnaire
options and calendar cells are deliberately outside it — they are multi-line, navigation or touch
targets, not form controls.

### Variant weight

Every variant-bearing control says the same thing with its names: a fill is emphasis, a border is
structure, and its absence is neither.

| Variant             | Look                                      | Use for                                        |
| ------------------- | ----------------------------------------- | ---------------------------------------------- |
| `default`/`primary` | solid `--primary` fill                    | the one action a view exists for (Save, Pay)   |
| `secondary`         | solid `--secondary` fill, no border       | a second action that still deserves a fill     |
| `outline`           | no fill, 1px border in the label's colour | the action beside a primary one (Cancel, Back) |
| `ghost`             | no chrome until hover                     | repeated, low-stakes actions in toolbars/rows  |
| `link`              | primary text, underline on hover          | a minor action inside a sentence               |

`outline` is the one that gets flattened. `bg-background` on a page background is not a fill, and
`--border` is a hairline a step away from `--secondary`, so an outline button and a secondary button
end up as two pale boxes of the same weight. A border is an unfilled button's only affordance, so it
is drawn in the label's own colour: transparent background, `border-current`, `text-foreground`, and
`--accent` on hover. The tinted forms `outline-primary` and `outline-destructive` keep the pair on
the accent instead of the body colour, next to the existing `ghost-primary` / `ghost-destructive`.
`Badge`'s `outline` follows the same rule, because it competes with `secondary` in exactly the same
way.

Outline variants that describe a container rather than an action — `Item`'s outlined row, the
sidebar's outlined menu button, an outlined `Bubble` — keep the structural `--border` /
`--sidebar-border` hairline: there is no fill for them to be confused with, and a current-colour
border on a surface reads as emphasis it does not have.

Conventions that are behaviour, not class strings:

- **Optional placeholders announce themselves.** `Input` and `Textarea` append ` (optional)` to a
  placeholder unless the field is `required` — see [`get-placeholder.ts`](src/lib/get-placeholder.ts).
- **Slider names live on the thumbs**, where focus goes; pass `thumbLabels` for ranges.
- **`Item` rows are list items** inside `ItemGroup`; with `asChild` the consumer's element keeps its
  own role.
- **`Pagination` links take the router's element.** `PaginationLink`, `PaginationPrevious` and
  `PaginationNext` render an `<a>`, and `as` swaps it for `next/link` —
  `<PaginationLink as={Link} href="/page/2">2</PaginationLink>` — so navigation stays client-side and
  Next's internal-link rule (`@next/next/no-html-link-for-pages`) has nothing to flag. `asChild`
  cannot do this job here: the arrows and labels belong to the component, so only the element that
  wraps them is swappable. The library never imports a router, so `next` stays out of the package.
- **`CardImage` requires content.** The aspect box exists to frame media, so `children` is required
  rather than every call site guarding an empty frame.
- **`DialogContent` composes.** `variant="bare"` gives a full-viewport layer with no card chrome and
  no entrance animation (image viewers, canvases); `overlayClassName` reaches the backdrop,
  `showOverlay={false}` removes it, and `closeButton` takes `false` or your own element when the
  default ghost button would be unreadable. `DialogContentPrimitive` is exported for layouts the
  props cannot express.
- **Theme state is next-themes state.** `ThemeSwitcher` takes no `value`/`onValueChange` of its own:
  it reads and writes the nearest provider, which is how the header control and any `useTheme()`
  call stay on one theme; `Toaster` follows the `.dark` class that provider writes. One option is
  always pressed — `fallbackTheme` covers the frame before the provider reports — so re-clicking the
  current one cannot clear the group.

## Storybook

```bash
pnpm dev            # storybook on http://localhost:6006
pnpm build:storybook
```

Every component has a `*.stories.tsx` with controls for each public prop, grouped by category
(Appearance / State / Behaviour / Accessibility / Styling), plus the compositions that are easy to
get wrong — at least three stories per file.

**Controls belong to one component.** Storybook builds the Controls panel from a story's meta, and a
`subcomponents` entry in the meta is documentation only: those parts get a props table but never a
control. So a part that takes a prop of its own (`InputGroupAddon.align`, `ItemMedia.variant`,
`DialogFooter.showCloseButton`, `SidebarMenuButton.isActive`) documents itself in a story of its own,
in the same file, with its props as that story's args:

```tsx
const addonMeta = { component: InputGroupAddon } as const satisfies Partial<
  Meta<typeof InputGroupAddon>
>;

export const Addon: StoryObj<typeof addonMeta> = {
  args: { align: 'inline-start' },
  argTypes: { align: { control: 'inline-radio', options: [...] } },
  render: (args) => <InputGroup><InputGroupAddon {...args}>…</InputGroupAddon></InputGroup>,
};
```

A part with nothing but forwarded props — `InputGroupText` takes `React.ComponentProps<'span'>` — has
no control to offer; what it needs is a story that shows it, not a panel. [`src/story-coverage.test.ts`](src/story-coverage.test.ts)
enforces the whole arrangement: every component module has a stories file, every stories file exports
at least three stories, and every part with an optional prop of its own has a story rendering it.

## Tests

```bash
pnpm test           # jsdom behaviour tests, plus the story-coverage guard
pnpm test:stories   # every story rendered in Chromium, play functions + axe
pnpm test:coverage  # both projects, with the thresholds below
pnpm test:package   # packs the tarball and consumes it, both formats + Tailwind
```

`pnpm test:stories` and `pnpm test:coverage` need a browser: `pnpm exec playwright install chromium`.

`pnpm test:package` is the check the metadata validators cannot make: it `npm pack`s the package,
installs it into a scratch consumer with only React and Tailwind, then `import`s and `require`s it,
asserts the barrel resolves without any optional peer, and runs a Tailwind build to prove the shipped
stylesheet styles the components with no consumer configuration.

**Jest.** Because the package ships CommonJS alongside ESM, `require` resolves it directly: no
`moduleNameMapper`, no transform for the package, no `transformIgnorePatterns` exception. One
`moduleNameMapper` per export family (`components/*`, `lib/*`, `hooks/*`) is enough if you need to
point at the files explicitly.

Coverage is measured across both projects, so the interactions the play functions exercise count
towards the same number as the jsdom suites. The thresholds are a ratchet — the floors sit just under
what the suite reaches today (97 % statements, 97 % lines, 96 % functions, 95 % branches), so a new
component without tests fails the run instead of sliding past. Raise them when a change lifts the
number; never lower them to get a branch green.

The provider is Istanbul rather than V8. V8 instruments the first line of every module as a branch it
never takes, which is about sixty branches the suite can never cover; a 90 % floor on top of that is
both unreachable and impossible to hold as files are added. Istanbul measures the source instead, so
the number on screen is the number the tests earn.

A component's parts are covered where they are used: `ChartTooltipContent` and `ChartLegendContent`
are driven with crafted recharts payloads (one per series, a nested label, a formatter, a missing
value) rather than by hoping a rendered chart shows a tooltip in jsdom.

## Visual tests

```bash
pnpm test:visual    # Chromatic: builds Storybook, uploads, compares against the baselines
```

Storybook 10 has no built-in screenshot diffing — its "Visual tests" panel is Chromatic — so the
snapshots live in Chromatic rather than in this repository. One story per component is snapshotted,
not all 272: `parameters.chromatic.disableSnapshot` is `true` project-wide in
[`.storybook/preview.tsx`](.storybook/preview.tsx), and the one composition worth watching opts back
in with `disableSnapshot: false`. That opt-in is a property of the story, so a rename cannot drop a
component out of the visual suite — `pnpm test` checks every stories file still carries one.

The token is `CHROMATIC_PROJECT_TOKEN`: in `.env` for `pnpm test:visual`, which loads it with Node's
`--env-file-if-exists` (Node ≥ 22.9; otherwise export the variable before running the script), and as
a repository secret for [`.github/workflows/visual.yml`](.github/workflows/visual.yml), which runs on
every pull request and on `main`. The job skips rather than fails when the secret is absent, so a fork
still gets a green build.

`main` auto-accepts its own changes, so a fix merged there becomes the new baseline. A pull request
compares against that baseline and **fails** when a snapshot differs: the workflow passes
`exitZeroOnChanges: false` to the Chromatic action, which otherwise exits zero on a `pull_request`
regardless of the config file. Review the diff in Chromatic and accept it there to unblock the pull
request. A story that newly joins the suite counts as a change too, so the first build that snapshots
it needs an acceptance as well.

## Quality gates

```bash
pnpm verify         # lint → tsc → tests → build → package smoke test → publint + attw
```

The build is [`scripts/build.mjs`](scripts/build.mjs): every publishable source module is a Rollup
entry ([`scripts/entries.mjs`](scripts/entries.mjs)), so one file is emitted per module and nothing
that a wildcard export can reach is left out. Vite runs twice — ESM, then CommonJS — `tsc` writes the
declarations, and the post-steps copy `src/styles` into `dist/styles`, add the CommonJS `.d.cts`
declarations, and normalise relative specifiers so `moduleResolution: node16` consumers resolve them
([`scripts/fix-declarations.mjs`](scripts/fix-declarations.mjs)).

[`scripts/check-build.mjs`](scripts/check-build.mjs) then fails the build on any of the ways this
package has broken before: a module with declarations but no JavaScript, a `'use client'` that is
missing or duplicated, an `exports` target that does not exist, or a stylesheet that is not in `dist`.
`attw` runs with `--profile node16`, so both the `import` and `require` branches are validated. A
wildcard subpath is reported as a wildcard and proves nothing, so every AI module is named as an
entrypoint as well; that is the check which resolves the declarations referencing `ai` types.
`./styles.css`, `./streamdown.css` and the ESM-only modules (`video`, `response`, `chat`,
`lib/highlighter`, `hooks/use-highlighted-code`) are excluded, and publint validates the
stylesheets as plain assets.

## Adding a component

```bash
pnpm dlx shadcn@latest add <component>   # components.json is already configured
pnpm style                                # apply the house style (ui and ai families)
pnpm format
```

Then write `src/components/ui/<component>.stories.tsx` and `<component>.test.tsx`, export it from
`src/components/ui/<component>.tsx` and regenerate the barrel with `pnpm barrel`.

A module that renders an AI SDK part belongs to the AI family instead — `src/components/ai`, the
`AI/*` Storybook kind and the `components/ai/*` import subpath, never the root barrel; everything
else is a `components/ui` module and may join it ([ADR 0001](docs/adr/0001-ai-component-family.md)).

Three rules are enforced by tests rather than convention:

- **Documented?** The stories file needs at least three stories, and every part with a prop of its
  own needs a story that renders it. `pnpm test` fails on a component that ships without either, so a
  missing story is a red build rather than a note in review.

- **Client or server?** A module that calls a hook, or wraps a primitive that does not declare its
  own client boundary, needs `'use client'` as its first line; `pnpm test` fails both when it is
  missing and when it is unnecessary, and the build fails if the directive is emitted twice or not at
  all. `Slot`-only modules stay unmarked — see the client/server section above.
- **Heavy peer?** If the component needs a library the core does not already have, add it to
  `peerDependencies` + `peerDependenciesMeta` (optional) + `devDependencies` and to
  `OPTIONAL_PEER_COMPONENTS` in [`scripts/generate-barrel.mjs`](scripts/generate-barrel.mjs), so it
  stays out of the root barrel. Add the row to the install table above.

## Releasing

Releases run from **Actions → Release → Run workflow**. The only choice is the bump — `patch`,
`minor` or `major` — applied to the version in `package.json`. There is no free-text version field,
so a release is always the next version in sequence.

In order, the workflow:

1. `pnpm version <bump> --no-git-tag-version` — rewrites `package.json` only, since the root version
   is not recorded in `pnpm-lock.yaml`.
2. `git-cliff --tag vX.Y.Z -o CHANGELOG.md` — regenerates the whole changelog from the tag history,
   labelling everything merged since the previous tag with the new version. This runs before the
   release commit exists, so a release never lists itself.
3. Commits `package.json` and `CHANGELOG.md`, tags `vX.Y.Z`, and pushes both to `main`.
4. `pnpm build` and `pnpm verify:package` — publint and attw gate the tarball before it can reach the
   registry.
5. `pnpm publish` with npm provenance, authenticated by trusted publishing (OIDC).
6. Creates the GitHub release from the generated notes — last, so a failed publish never leaves a
   release pointing at a version that is not on npm.

Ticking `dry_run` exercises steps 1–4 and prints the changelog plus the exact file list `npm pack`
would upload, without committing, tagging or publishing anything.

### One-time setup

`@konopskidev/ui` needs an npm organisation named `konopskidev`, and npm only exposes the trusted
publisher settings for a package that already exists. So the first publish is one of:

- create the organisation, publish `0.1.0` by hand, then add a trusted publisher on npmjs.com
  pointing at `misiekhardcore/konopskidevui` and the workflow file `release.yml`; or
- add a granular `NPM_TOKEN` repository secret and let the workflow do the first publish.

Every release after that needs no secrets. Provenance and trusted-publisher matching both key off
the `repository` field in `package.json`, which is why it is pinned to this repo.

### When a publish fails

npm versions are immutable, but the run has already pushed the tag. To retry the same version,
delete the tag, revert the `chore: release vX.Y.Z` commit on `main`, and dispatch the same bump
again. Otherwise accept the gap and dispatch the next bump.

## Licence

MIT.
