import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TraceStatusIcon } from './trace-status';

import type { TraceStatus } from './trace-status';

function markupOf(status?: TraceStatus) {
  return render(<TraceStatusIcon status={status} />).container.innerHTML;
}

describe('TraceStatusIcon', () => {
  it('spins only while running', () => {
    expect(render(<TraceStatusIcon status="running" />).container.querySelector('svg')).toHaveClass(
      'animate-spin',
    );
    expect(
      render(<TraceStatusIcon status="error" />).container.querySelector('svg'),
    ).not.toHaveClass('animate-spin');
  });

  it('shows a different icon for each status and a check by default', () => {
    const statuses: TraceStatus[] = ['done', 'running', 'active', 'pending', 'error'];
    const icons = statuses.map((status) => markupOf(status));

    expect(new Set(icons).size).toBe(icons.length);
    expect(markupOf()).toBe(icons[0]);
  });
});
