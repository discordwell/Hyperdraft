import { render } from '@testing-library/react';
import { useLayoutEffect, useRef } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useFlicker } from './flicker';

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

function Fire({ seen }: { seen: (e: Element | null) => void }) {
  const own = useRef<HTMLElement>(null);
  useFlicker(() => seen(own.current));
  return <i ref={own} />;
}
/** Whose going takes a while, as a whole board's does: the clock runs on in it. */
function Slow() {
  useLayoutEffect(() => () => { vi.advanceTimersByTime(500); }, []);
  return null;
}

// "Cannot read properties of null (reading 'children')", once or twice on every road: the board was gone from the page and its fire and its
// dust were moved once more (an upright phone, 2026-12-28).
it('what flickers is never moved once it is off the page', () => {
  const seen = vi.fn();
  const { rerender } = render(<><Fire seen={seen} /><Slow /></>);
  vi.advanceTimersByTime(500);
  expect(seen.mock.calls.length).toBeGreaterThan(3);
  rerender(<></>);
  vi.advanceTimersByTime(500);
  expect(seen.mock.calls.filter(([e]) => e === null)).toEqual([]);
});
