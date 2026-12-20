import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { InlineCitation } from './inline-citation';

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

  it('falls back to the host for a missing title and omits an empty description', async () => {
    const user = userEvent.setup();
    render(<InlineCitation source={{ url: 'https://www.example.com/docs', title: '  ' }} />);

    await user.hover(screen.getByRole('button', { name: 'example.com' }));
    await screen.findByRole('link');

    const preview = document.querySelector('[data-slot="inline-citation-content"]');

    expect(preview).toHaveTextContent('example.com');
    expect(preview?.querySelector('[data-slot="inline-citation-description"]')).toBeNull();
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

  it('renders under server rendering without a browser', () => {
    const view = renderToString(
      <InlineCitation source={{ url: 'https://example.com', title: 'Example' }} />,
    );

    expect(view).toContain('example.com');
  });
});
