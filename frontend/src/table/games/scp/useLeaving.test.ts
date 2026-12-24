import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { useLeaving } from './useLeaving';

// While somebody climbed, what `useClimb` says was made anew at every drawing and stored each time: the drain was drawn again without end (2026-12-23).
it('is content with a thing that is made anew at every drawing, and keeps the last one until it has left', () => {
  vi.useFakeTimers();
  let drawn = 0;
  const { result, rerender } = renderHook(({ on }) => {
    if (++drawn > 20) throw new Error('drawn without end');
    return useLeaving(on ? { rungs: 1 } : null, 480);
  }, { initialProps: { on: true } });
  rerender({ on: true });
  expect(drawn).toBe(2);
  rerender({ on: false });
  expect(result.current).toEqual({ shown: { rungs: 1 }, gone: true });
  act(() => void vi.advanceTimersByTime(500));
  expect(result.current).toEqual({ shown: null, gone: true });
  vi.useRealTimers();
});
