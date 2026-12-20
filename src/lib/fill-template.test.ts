import { describe, expect, it } from 'vitest';

import { fill } from './fill-template';

describe('fill', () => {
  it('replaces every placeholder with its value', () => {
    expect(fill('{done} of {total} done', { done: 2, total: 5 })).toBe('2 of 5 done');
  });

  it('keeps a placeholder that has no value', () => {
    expect(fill('Hi {name}', {})).toBe('Hi {name}');
  });

  it('replaces a placeholder that appears more than once', () => {
    expect(fill('{name} and {name}', { name: 'Ada' })).toBe('Ada and Ada');
  });
});
