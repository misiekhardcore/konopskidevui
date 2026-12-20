import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { getCitations } from '../../lib/citations';
import { sourceParts } from '../../testing/ai-parts';
import { InlineCitation } from './inline-citation';

const [urlCitation, documentCitation] = getCitations([sourceParts.url, sourceParts.document]);

describe('InlineCitation', () => {
  it('names the host without www and previews the source on hover', async () => {
    const user = userEvent.setup();
    render(
      <InlineCitation
        source={{
          url: 'https://www.example.com/docs',
          title: 'Example docs',
          description: 'How the cache works.',
        }}
      />,
    );

    const trigger = screen.getByRole('button', { name: 'example.com' });
    await user.hover(trigger);

    const link = await screen.findByRole('link', { name: /example\.com/ });
    expect(link).toHaveAttribute('href', 'https://www.example.com/docs');
    expect(link).toHaveAttribute('target', '_blank');
    expect(screen.getByText('Example docs')).toBeInTheDocument();
    expect(screen.getByText('How the cache works.')).toBeInTheDocument();
  });

  it('falls back to the raw string for a malformed URL', () => {
    render(<InlineCitation source={{ url: 'not a url' }} />);

    expect(screen.getByRole('button', { name: 'not a url' })).toBeInTheDocument();
  });

  it('translates the new-tab note in the link name', async () => {
    const user = userEvent.setup();
    render(
      <InlineCitation
        source={{ url: 'https://example.com' }}
        labels={{ opensInNewTab: '(nowa karta)' }}
      />,
    );

    await user.hover(screen.getByRole('button', { name: 'example.com' }));
    const link = await screen.findByRole('link');
    expect(link).toHaveTextContent('example.com');
    expect(link).toHaveAccessibleName(/nowa karta/);
  });

  it('shows a citation marker number, names it by the source title, and links the page', () => {
    render(<InlineCitation source={urlCitation} />);

    const marker = screen.getByRole('link', { name: 'Kraków forecast, 1' });

    expect(marker).toHaveAccessibleName('Kraków forecast, 1');
    expect(marker).not.toHaveAccessibleName('1');
    expect(marker).toHaveTextContent('1');
    expect(marker).toHaveAttribute('href', 'https://example.com/krakow-forecast');
  });

  it('previews the title and the URL on hover', async () => {
    const user = userEvent.setup();
    render(<InlineCitation source={urlCitation} />);

    await user.hover(screen.getByRole('link', { name: /Kraków forecast/ }));

    expect(await screen.findByText('Kraków forecast')).toBeInTheDocument();
    expect(screen.getByText('https://example.com/krakow-forecast')).toBeInTheDocument();
  });

  it('previews on keyboard focus, so the pointer is not required', async () => {
    const user = userEvent.setup();
    render(<InlineCitation source={urlCitation} />);

    await user.tab();

    expect(screen.getByRole('link', { name: /Kraków forecast/ })).toHaveFocus();
    expect(await screen.findByText('Kraków forecast')).toBeInTheDocument();
  });

  it('names and previews a document by its title and file', async () => {
    const user = userEvent.setup();
    render(<InlineCitation source={documentCitation} />);

    const marker = screen.getByRole('note', { name: 'Weather data policy, 2' });
    expect(marker).toHaveTextContent('2');

    await user.hover(marker);

    expect(await screen.findByText('Weather data policy')).toBeInTheDocument();
    expect(screen.getByText('weather-data-policy.pdf')).toBeInTheDocument();
  });

  it('downloads a document from the link the app resolves for it', () => {
    render(
      <InlineCitation
        source={documentCitation}
        documentHref={(citation) => `/documents/${citation.sourceId}`}
      />,
    );

    const marker = screen.getByRole('link', { name: 'Weather data policy, 2' });

    expect(marker).toHaveAttribute('href', '/documents/source_policy');
    expect(marker).toHaveAttribute('download', 'weather-data-policy.pdf');
    expect(screen.queryByRole('note', { name: /Weather data policy/ })).toBeNull();
  });

  it('keeps a document a note when the app resolves no download for it', () => {
    render(<InlineCitation source={documentCitation} documentHref={() => undefined} />);

    expect(screen.getByRole('note', { name: 'Weather data policy, 2' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Weather data policy/ })).toBeNull();
  });

  it('leaves a page citation to its page when the resolver answers for every source', () => {
    render(<InlineCitation source={urlCitation} documentHref={() => '/documents/elsewhere'} />);

    const marker = screen.getByRole('link', { name: 'Kraków forecast, 1' });

    expect(marker).toHaveAttribute('href', 'https://example.com/krakow-forecast');
    expect(marker).not.toHaveAttribute('download');
  });

  it('replaces the whole marker with the given override', () => {
    render(
      <InlineCitation
        source={urlCitation}
        render={(citation) => <button type="button">{`cited: ${citation.title}`}</button>}
      />,
    );

    expect(screen.getByRole('button', { name: 'cited: Kraków forecast' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Kraków forecast/ })).toBeNull();
  });

  it('renders a citation marker under server rendering without a browser', () => {
    const view = renderToString(<InlineCitation source={urlCitation} />);

    expect(view).toContain('Kraków forecast');
  });
});
