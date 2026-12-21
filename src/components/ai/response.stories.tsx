import * as React from 'react';
import { expect, within } from 'storybook/test';

import { Response } from './response';

import type { ResponsePart, ResponseProps } from './response';

import preview from '#.storybook/preview';

const answer = `## The forecast

Kraków is **21 °C** and *clear*, according to the [forecast](https://example.com/krakow-forecast).

- A light jacket for the morning
- Sunglasses for the afternoon
  1. The wind picks up after 16:00
  2. The UV index stays high

> A passing front may bring rain tomorrow.

| Day | Temp  | Sky   |
| --- | ----- | ----- |
| Mon | 21 °C | Clear |
| Tue | 19 °C | Rain  |

\`\`\`ts
const forecast = await getForecast('Kraków');
\`\`\``;

function part(text: string, state: ResponsePart['state'] = 'done'): ResponsePart {
  return { type: 'text', text, state };
}

/** How the story feeds the answer: small enough steps to read, quick enough to watch. */
const CHUNK = 6;
const TICK = 80;
/** A finished answer holds, then the story replays itself: it is watched, not read. */
const HOLD = 2000;

/**
 * Story-only: the text grows the way a provider sends it.
 *
 * The motion is CSS and lives in the component; without new chunks there is
 * nothing for it to animate, because `@starting-style` only runs for a block
 * that has just been inserted. This harness supplies the chunks so the fade, the
 * height ease and the caret can be watched in a story instead of imagined.
 */
function useStreamedText(text: string): string {
  const [length, setLength] = React.useState(() => Math.min(CHUNK, text.length));

  React.useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    const advance = (from: number) => {
      timer = setTimeout(() => {
        if (cancelled) return;

        const next = Math.min(from + CHUNK, text.length);

        setLength(next);

        if (next < text.length) {
          advance(next);
          return;
        }

        timer = setTimeout(() => {
          if (cancelled) return;

          setLength(Math.min(CHUNK, text.length));
          advance(CHUNK);
        }, HOLD);
      }, TICK);
    };

    advance(Math.min(CHUNK, text.length));

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [text]);

  return text.slice(0, length);
}

/** A story's part, with its text handed over chunk by chunk; the part's own state is kept. */
function StreamedResponse({ part: streamedPart, ...props }: ResponseProps) {
  const text = useStreamedText(streamedPart.text);

  return <Response part={{ ...streamedPart, text }} {...props} />;
}

const meta = preview.meta({
  title: 'AI/Response',
  component: Response,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A text part, rendered as GFM with Streamdown while it streams, with a fenced block using the library’s code block chrome without a highlighting peer.',
      },
    },
  },
  argTypes: {
    part: {
      control: false,
      description: 'The SDK text part, as `useChat` hands it over.',
      table: { category: 'Data' },
    },
    dir: { control: false, table: { category: 'Rendering' } },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: { part: part(answer) },
});

/** Every GFM block an answer uses, rendered as one finished part. */
export const Markdown = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
});

/**
 * A part in flight: every block arrives in turn, so a block that is new fades in
 * and the caret stays on the one the stream is writing.
 */
export const Streaming = meta.story({
  args: { part: part(answer, 'streaming') },
  render: (args) => <StreamedResponse {...args} />,
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('[data-slot="response"]');

    await expect(root).toHaveAttribute('data-state', 'streaming');

    // The caret is a pseudo-element on the last block, never a character in the
    // answer's text.
    const last = root?.lastElementChild as Element;

    await expect(getComputedStyle(last, '::after').content).not.toBe('none');
    // The motion itself is a review item, not a timing assertion (ADR 0015).
  },
});

/** A fence still being typed is already the code block the finished one will be. */
export const UnfinishedFence = meta.story({
  args: {
    part: part('Run the lookup:\n\n```ts\nconst forecast = await getForecast(', 'streaming'),
  },
  render: (args) => <StreamedResponse {...args} />,
  play: async ({ canvasElement }) => {
    // The fence opens a few chunks in, so wait for the chrome rather than
    // assuming the first chunk already contains it.
    const copy = await within(canvasElement).findByRole(
      'button',
      { name: 'Copy' },
      { timeout: 3000 },
    );

    await expect(copy).toBeInTheDocument();
    await expect(canvasElement.querySelector('[data-slot="code-block"]')).not.toBeNull();
    await expect(canvasElement.querySelector('[data-slot="response"]')).toHaveAttribute(
      'data-state',
      'streaming',
    );
  },
});
