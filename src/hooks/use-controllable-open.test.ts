import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useControllableOpen } from './use-controllable-open';

describe('useControllableOpen', () => {
  it('starts closed, or from defaultOpen, and remembers the reader choice', () => {
    const { result: closed } = renderHook(() => useControllableOpen({}));
    expect(closed.current[0]).toBe(false);

    const { result } = renderHook(() => useControllableOpen({ defaultOpen: true }));
    expect(result.current[0]).toBe(true);

    act(() => result.current[1](false));
    expect(result.current[0]).toBe(false);

    act(() => result.current[1](true));
    expect(result.current[0]).toBe(true);
  });

  it('follows the app when open is set and still reports changes', () => {
    const onOpenChange = vi.fn();
    const { result, rerender } = renderHook(
      ({ open }) => useControllableOpen({ open, onOpenChange }),
      { initialProps: { open: false } },
    );

    expect(result.current[0]).toBe(false);

    act(() => result.current[1](true));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(result.current[0]).toBe(false);

    rerender({ open: true });
    expect(result.current[0]).toBe(true);
  });
});
