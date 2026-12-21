import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';

import { reasoningParts, sourceParts, textParts, toolParts } from '../../testing/ai-parts';
import { MessageGroup } from '../ui/message';
import { Message, MessageContent } from './message';
import { Reasoning } from './reasoning';
import { Response } from './response';
import { Sources } from './sources';
import { Tool } from './tool';

import type { ToolPart } from './tool';

/**
 * The composed seam the spec names: every AI module in one message, rendered
 * from the shared fixtures, so the family is proven to read as a conversation
 * rather than as a set of widgets that happen to share a screen.
 *
 * This suite asserts composition, not any module's internals: document order,
 * one layout owner, the source list under the answer, focus that walks the
 * message once, and an approval that updates its card without disturbing the
 * answer around it.
 */

/** The pages the app hands to the source list, as AI Elements recommends. */
const SOURCES = [
  { url: sourceParts.url.url, title: sourceParts.url.title },
  { url: 'https://example.com/weather-data-policy', title: 'Weather data policy' },
];

/**
 * The app's job, done the way an app does it: hold the part, answer the SDK,
 * and keep the row open so the decision it recorded stays in view.
 */
function AssistantMessage({ onApprove }: { onApprove?: (approval: { id: string }) => void }) {
  const [part, setPart] = React.useState<ToolPart>(toolParts['approval-requested']);
  const [open, setOpen] = React.useState(true);

  function handleApprove(approval: { id: string }) {
    onApprove?.(approval);
    setPart({ ...toolParts['approval-responded'], approval: { id: approval.id, approved: true } });
  }

  return (
    <MessageGroup>
      <Message from="assistant" role="article" aria-label="Assistant message">
        <MessageContent>
          <Reasoning part={reasoningParts.done} durationMs={4200} />
          <Tool part={part} open={open} onOpenChange={setOpen} onApprove={handleApprove} />
          <Response part={textParts.done} />
          <Sources sources={SOURCES} />
        </MessageContent>
      </Message>
    </MessageGroup>
  );
}

function message() {
  return screen.getByRole('article', { name: 'Assistant message' });
}

function contentOf(scope: HTMLElement) {
  const content = scope.querySelector('[data-slot="message-content"]');

  if (!(content instanceof HTMLElement)) throw new Error('the message has no content element');

  return content;
}

function partSlots(scope: HTMLElement) {
  return [...contentOf(scope).children].map((element) => element.getAttribute('data-slot'));
}

describe('composed assistant transcript', () => {
  it('reads in document order and gives one container the gaps between parts', () => {
    render(<AssistantMessage />);

    const article = message();

    // The four parts are siblings, in the order a person reads them. Nothing
    // wraps a part on its way into the message, so the container's gap is the
    // only vertical rhythm between them and no part can add a second one.
    expect(partSlots(article)).toEqual(['reasoning', 'tool', 'response', 'sources']);

    const content = contentOf(article);
    const [reasoning, tool, response, sources] = [...content.children];

    expect(reasoning.parentElement).toBe(content);
    expect(tool.parentElement).toBe(content);
    expect(response.parentElement).toBe(content);
    expect(sources.parentElement).toBe(content);

    // Document order is reading order: the thought, then the call, then the
    // answer, then its sources.
    expect(reasoning.compareDocumentPosition(tool)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(tool.compareDocumentPosition(response)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(response.compareDocumentPosition(sources)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);

    expect(reasoning).toHaveTextContent('Thought for 4.2s');
    expect(tool).toHaveTextContent('getWeather');
    expect(response).toHaveTextContent('The forecast for Kraków is 21 °C and clear');
    expect(sources).toHaveTextContent('Used 2 sources');
  });

  it('lists the message sources as links under the answer', () => {
    render(<AssistantMessage />);

    const article = message();
    const sources = within(article).getByRole('button', { name: 'Used 2 sources' });

    expect(sources).toHaveAttribute('aria-expanded', 'true');

    const links = within(article).getAllByRole('link');

    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute('href', 'https://example.com/krakow-forecast');
    expect(links[0]).toHaveAccessibleName(/Kraków forecast/);
    expect(links[1]).toHaveAttribute('href', 'https://example.com/weather-data-policy');
    expect(links[1]).toHaveAccessibleName(/Weather data policy/);
  });

  it('updates the approval card on approve without unmounting the answer around it', async () => {
    const onApprove = vi.fn();

    render(<AssistantMessage onApprove={onApprove} />);

    const article = message();
    const response = article.querySelector('[data-slot="response"]');
    const reasoning = article.querySelector('[data-slot="reasoning"]');
    const sources = article.querySelector('[data-slot="sources"]');
    const paragraph = response?.querySelector('p');

    await userEvent.click(screen.getByRole('button', { name: 'Approve' }));

    expect(onApprove).toHaveBeenCalledWith({ id: 'approval_getWeather' });

    expect(within(article).getByRole('status')).toHaveTextContent('was approved');
    expect(screen.queryByRole('button', { name: 'Approve' })).toBeNull();

    // The decision reached the card; nothing around it was thrown away.
    expect(article.querySelector('[data-slot="response"]')).toBe(response);
    expect(response?.querySelector('p')).toBe(paragraph);
    expect(article.querySelector('[data-slot="sources"]')).toBe(sources);
    expect(article.querySelector('[data-slot="reasoning"]')).toBe(reasoning);
  });

  it('exposes one message rather than a stack of unrelated widgets', () => {
    render(<AssistantMessage />);

    const article = message();
    const focusables = [
      ...article.querySelectorAll<HTMLElement>('a[href], button, input, [tabindex="0"]'),
    ];

    expect(focusables.length).toBeGreaterThan(0);
    // Every control belongs to the one message; none of them escapes it.
    for (const focusable of focusables) expect(article.contains(focusable)).toBe(true);

    // One live region announces the approval; the answer cannot talk over it.
    expect(within(article).getAllByRole('status')).toHaveLength(1);
    // One source list, with one link per source.
    expect(within(article).getAllByRole('link')).toHaveLength(2);
  });

  it('walks the message once, in reading order, without collision', async () => {
    render(<AssistantMessage />);

    const article = message();
    const focusables = [
      ...article.querySelectorAll<HTMLElement>('a[href], button, input, [tabindex="0"]'),
    ];
    const visited: Element[] = [];

    for (let step = 0; step < focusables.length; step += 1) {
      await userEvent.tab();
      visited.push(document.activeElement as Element);
    }

    // Each control is reached exactly once, in the order it is read.
    expect(visited).toEqual(focusables);
    expect(new Set(visited).size).toBe(focusables.length);
  });
});
