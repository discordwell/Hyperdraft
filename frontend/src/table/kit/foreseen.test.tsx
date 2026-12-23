import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useArrival } from './foreseen';

beforeEach(() => void vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] }));
afterEach(() => void vi.useRealTimers());

function Life({ life, will, late = 200 }: { life: number; will: { to: number } | null; late?: number | null }) {
  const { now, then, went } = useArrival(life, will, late);
  return <>{now}{then && ` (${then.to})`}{went && ` <${went.to}>`}</>;
}

/** 2026-12-23, the draft: three blows of 1, 5 and 2; the tag "3" hung beside the die through all of them, under each of the numbers. */
it('the forecast goes as the first blow lands and does not come back for the others; the life goes down with each of them', () => {
  const page = render(<Life life={11} will={{ to: 3 }} />), says = () => page.container.textContent, waits = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
  expect(says()).toBe('11 (3)');
  page.rerender(<Life life={10} will={{ to: 3 }} />);
  waits(150);
  expect(says()).toBe('11 (3)'); // on its way
  waits(60);
  expect(says()).toBe('10 <3>');
  waits(300);
  expect(says()).toBe('10');
  page.rerender(<Life life={5} will={{ to: 3 }} />);
  waits(100);
  page.rerender(<Life life={3} will={null} />); // struck again before the last blow was there
  waits(110);
  expect([9, 8]).toContain(Number(says()));
  waits(100); // it lands as well
  expect(Number(says())).toBeLessThanOrEqual(5);
  waits(400);
  expect(says()).toBe('3');
  page.rerender(<Life life={3} will={{ to: 1 }} />); // the next one is aimed
  expect(says()).toBe('3 (1)');
});
