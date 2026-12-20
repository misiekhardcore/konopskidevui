import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { StackTrace } from './stack-trace';

const stack = `TypeError: Cannot read properties of undefined (reading 'email')
    at loadProfile (/app/src/profile.ts:42:18)
    at async handler (/app/src/server.ts:18:4)
    at async node_modules/next/dist/server/request.js:120:9`;

describe('StackTrace', () => {
  it('shows the error and app frames, and folds framework frames', async () => {
    const user = userEvent.setup();
    render(<StackTrace stack={stack} />);

    expect(
      screen.getByRole('button', { name: /Failed: TypeError: Cannot read properties/ }),
    ).toHaveAttribute('aria-expanded', 'true');
    expect(
      screen.getByRole('link', { name: /loadProfile in \/app\/src\/profile.ts:42/ }),
    ).toHaveAttribute('href', '#/app/src/profile.ts:42');

    const internal = screen.getByRole('button', { name: '1 framework frames' });
    expect(internal).toHaveAttribute('aria-expanded', 'false');
    await user.click(internal);
    expect(screen.getByText(/node_modules\/next\/dist\/server\/request\.js/)).toBeInTheDocument();
  });

  it('renders nothing for an empty stack', () => {
    const { container } = render(<StackTrace stack="   " />);

    expect(container).toBeEmptyDOMElement();
  });

  it('can start collapsed', () => {
    render(<StackTrace stack={stack} defaultOpen={false} />);

    const trigger = screen.getByRole('button', { name: /Failed: TypeError/ });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('translates the labels', () => {
    render(
      <StackTrace
        stack={stack}
        labels={{ failed: 'Błąd: {error}', frameworkFrames: '{count} ramek' }}
      />,
    );

    expect(screen.getByRole('button', { name: /Błąd: TypeError/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '1 ramek' })).toBeInTheDocument();
  });
});
