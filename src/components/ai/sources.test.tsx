import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Sources } from './sources';

const sources = [
  { url: 'https://example.com/docs', title: 'Example docs' },
  { url: 'https://example.com/docs', title: 'Example docs again' },
  { url: 'https://other.test/guide' },
];

describe('Sources', () => {
  it('dedupes by URL and lists the links under the count', () => {
    render(<Sources sources={sources} />);

    expect(screen.getByRole('button', { name: 'Used 2 sources' })).toBeInTheDocument();
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute('href', 'https://example.com/docs');
    expect(links[1]).toHaveTextContent('other.test');
  });

  it('can start collapsed and renders nothing for an empty list', () => {
    const { container, rerender } = render(<Sources sources={sources} defaultOpen={false} />);
    expect(screen.getByRole('button', { name: 'Used 2 sources' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(screen.queryAllByRole('link')).toHaveLength(0);

    rerender(<Sources sources={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('translates the count and the new-tab note', () => {
    render(
      <Sources
        sources={sources}
        labels={{ used: 'Użyto {count} źródeł', opensInNewTab: '(nowa karta)' }}
      />,
    );

    expect(screen.getByRole('button', { name: 'Użyto 2 źródeł' })).toBeInTheDocument();
    const [first] = screen.getAllByRole('link');
    expect(first).toHaveTextContent('Example docs');
    expect(first).toHaveAccessibleName(/nowa karta/);
  });
});
