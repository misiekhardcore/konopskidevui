import { describe, expect, it } from 'vitest';

import { hostOf } from './source-link';

describe('hostOf', () => {
  it('reads the host name without the www prefix', () => {
    expect(hostOf('https://www.example.com/a/b')).toBe('example.com');
  });

  it('keeps the raw string when the URL is malformed', () => {
    expect(hostOf('not a url')).toBe('not a url');
  });
});
