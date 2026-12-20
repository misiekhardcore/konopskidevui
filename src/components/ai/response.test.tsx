import { render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { textParts } from '../../testing/ai-parts';
import { Response } from './response';

import type { ResponsePart } from './response';

function textPart(text: string, state: ResponsePart['state'] = 'done'): ResponsePart {
  return { type: 'text', text, state };
}

describe('Response', () => {
  it('renders a text part as a paragraph', () => {
    render(<Response part={textParts.done} />);

    expect(screen.getByText('The forecast for Kraków is 21 °C and clear.')).toBeInTheDocument();
  });

  it('renders headings, lists, tables, links, emphasis and blockquotes as GFM', () => {
    render(
      <Response
        part={textPart(`# Kraków

The **forecast** is *clear* and [sourced](https://example.com/krakow-forecast).

## Details

- first
- second
  1. nested
  2. nested

> Bring a jacket.

| Day | Temp  |
| --- | ----- |
| Mon | 21 °C |
| Tue | 19 °C |`)}
      />,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Kraków' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Details' })).toBeInTheDocument();
    expect(screen.getByText('forecast').tagName).toBe('STRONG');
    expect(screen.getByText('forecast')).not.toHaveAttribute('node');
    expect(screen.getByText('clear').tagName).toBe('EM');
    expect(screen.getByRole('link', { name: 'sourced' })).toHaveAttribute(
      'href',
      'https://example.com/krakow-forecast',
    );

    // Two lists, with the ordered one nested in the second bullet.
    expect(screen.getAllByRole('list')).toHaveLength(2);
    expect(screen.getAllByRole('listitem')).toHaveLength(4);

    expect(screen.getByText('Bring a jacket.').closest('blockquote')).not.toBeNull();

    const table = screen.getByRole('table');
    expect(within(table).getByRole('columnheader', { name: 'Day' })).toBeInTheDocument();
    expect(within(table).getByRole('cell', { name: '21 °C' })).toBeInTheDocument();
  });

  it('renders bold text as a real element without a leaked markdown node', () => {
    render(<Response part={textPart('The **forecast** is clear.')} />);

    const strong = screen.getByText('forecast');

    expect(strong.tagName).toBe('STRONG');
    expect(strong.outerHTML).toBe('<strong>forecast</strong>');
  });

  it('renders an unterminated fence as the code block chrome', () => {
    render(<Response part={textPart('Run this:\n\n```ts\nconst total = 1 + 1;\n', 'streaming')} />);

    const block = document.querySelector('[data-slot="code-block"]');

    expect(block).not.toBeNull();
    expect(within(block as HTMLElement).getByText('ts')).toBeInTheDocument();
    expect(block).toHaveTextContent('const total = 1 + 1;');
    expect(within(block as HTMLElement).getByRole('button', { name: 'Copy' })).toBeInTheDocument();
    // The finished fence is a code block too, not a second kind of block.
  });

  it('keeps inline code inline rather than in the code block chrome', () => {
    render(<Response part={textPart('Run `pnpm test` before you ship.')} />);

    expect(screen.getByText('pnpm test').tagName).toBe('CODE');
    expect(document.querySelector('[data-slot="code-block"]')).toBeNull();
  });

  it('heals a half-typed link without pointing at the unfinished URL', () => {
    render(
      <Response part={textPart('See [the forecast](https://example.com/krak', 'streaming')} />,
    );

    const link = screen.getByRole('link', { name: 'the forecast' });

    expect(link).toHaveTextContent('the forecast');
    expect(link).toHaveAttribute('data-incomplete', 'true');
    expect(link.getAttribute('href')).not.toBe('https://example.com/krak');
  });

  it('renders nothing for a part with no text', () => {
    const { container } = render(<Response part={textPart('')} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('reports whether it is streaming for the motion layer', () => {
    const { rerender } = render(<Response part={textPart('A', 'streaming')} />);

    expect(document.querySelector('[data-slot="response"]')).toHaveAttribute(
      'data-state',
      'streaming',
    );

    rerender(<Response part={textPart('A finished answer.')} />);

    expect(document.querySelector('[data-slot="response"]')).toHaveAttribute('data-state', 'done');
  });

  it('leaves bracket citation text to the app as plain prose', () => {
    const { container } = render(<Response part={textPart('The forecast is clear [1].')} />);

    expect(container).toHaveTextContent('The forecast is clear [1].');
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('keeps the rendered tree mounted while a chunk is appended', () => {
    const { rerender } = render(<Response part={textPart('The forecast is', 'streaming')} />);

    const paragraph = document.querySelector('[data-slot="response"] > p');

    rerender(<Response part={textPart('The forecast is clear.', 'streaming')} />);

    // The paragraph is the same DOM node, not re-created: selection, scroll and
    // focus survive the chunk.
    expect(document.querySelector('[data-slot="response"] > p')).toBe(paragraph);
    expect(paragraph).toHaveTextContent('The forecast is clear.');
  });

  it('appends a new block without remounting the ones already rendered', () => {
    const { rerender } = render(
      <Response part={textPart('The forecast is clear.', 'streaming')} />,
    );

    const firstParagraph = document.querySelector('[data-slot="response"] > p');

    rerender(
      <Response part={textPart('The forecast is clear.\n\nBring a jacket.', 'streaming')} />,
    );

    expect(document.querySelectorAll('[data-slot="response"] > p')).toHaveLength(2);
    expect(document.querySelector('[data-slot="response"] > p')).toBe(firstParagraph);
  });

  it('adds no characters to the text for the streaming caret', () => {
    const { container } = render(
      <Response part={textPart('The forecast is clear.', 'streaming')} />,
    );

    // The caret is painted by CSS, so it can never be selected or copied with
    // the answer.
    expect(container.textContent).toBe('The forecast is clear.');
  });

  it('turns the healed link into a real link once the destination completes', () => {
    const { rerender } = render(
      <Response part={textPart('See [the forecast](https://example.com/kra', 'streaming')} />,
    );

    expect(screen.getByRole('link', { name: 'the forecast' })).toHaveAttribute(
      'data-incomplete',
      'true',
    );

    rerender(
      <Response part={textPart('See [the forecast](https://example.com/krakow).', 'streaming')} />,
    );

    const link = screen.getByRole('link', { name: 'the forecast' });

    expect(link).toHaveAttribute('href', 'https://example.com/krakow');
    expect(link).toHaveAttribute('data-incomplete', 'false');
  });

  it('renders under server rendering without a browser', () => {
    const view = renderToString(<Response part={textPart('The forecast is clear.')} />);

    expect(view).toContain('The forecast is clear.');
  });
});
