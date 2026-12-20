import { render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { sourceParts } from '../../testing/ai-parts';
import { Sources } from './citations';

describe('Sources', () => {
  it('lists both source kinds once each, in arrival order, numbered from one', () => {
    render(<Sources parts={[sourceParts.url, sourceParts.document, { ...sourceParts.url }]} />);

    const list = screen.getByRole('list', { name: 'Sources' });
    const items = within(list).getAllByRole('listitem');

    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('1Kraków forecast');
    expect(items[0]).toHaveTextContent('https://example.com/krakow-forecast');
    expect(items[1]).toHaveTextContent('2Weather data policy');
    expect(items[1]).toHaveTextContent('weather-data-policy.pdf');
  });

  it('renders nothing when the message cited nothing', () => {
    const { container } = render(<Sources parts={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('falls back to the media type when a document has no filename', () => {
    render(<Sources parts={[{ ...sourceParts.document, filename: undefined }]} />);

    expect(screen.getByRole('listitem')).toHaveTextContent('application/pdf');
  });

  it('takes the marker override for the list markers too', () => {
    render(
      <Sources
        parts={[sourceParts.document]}
        renderMarker={(citation) => <span>marker {citation.marker}</span>}
      />,
    );

    expect(screen.getByText('marker 1')).toBeInTheDocument();
    expect(screen.queryByRole('note', { name: /Weather data policy/ })).toBeNull();
  });

  it('downloads the documents the resolver names, and only those', () => {
    render(
      <Sources
        parts={[sourceParts.url, sourceParts.document]}
        documentHref={(citation) =>
          citation.filename ? `/documents/${citation.filename}` : undefined
        }
      />,
    );

    const items = within(screen.getByRole('list', { name: 'Sources' })).getAllByRole('listitem');
    const documentMarker = within(items[1]).getByRole('link', { name: 'Weather data policy, 2' });
    const pageMarker = within(items[0]).getByRole('link', { name: 'Kraków forecast, 1' });

    expect(documentMarker).toHaveAttribute('href', '/documents/weather-data-policy.pdf');
    expect(documentMarker).toHaveAttribute('download', 'weather-data-policy.pdf');
    expect(pageMarker).not.toHaveAttribute('download');
  });

  it('translates the heading and names the list with it', () => {
    render(<Sources parts={[sourceParts.url]} labels={{ title: 'Źródła' }} />);

    expect(screen.getByRole('list', { name: 'Źródła' })).toBeInTheDocument();
    expect(screen.getByText('Źródła')).toBeInTheDocument();
  });

  it('renders under server rendering without a browser', () => {
    const view = renderToString(<Sources parts={[sourceParts.url]} />);

    expect(view).toContain('Sources');
    expect(view).toContain('Kraków forecast');
  });
});
