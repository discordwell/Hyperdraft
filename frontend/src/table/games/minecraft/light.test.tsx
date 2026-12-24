/** The light on the door goes round only while somebody looks at it, and not for who wants less motion. */
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { goesRound, useLight } from './light';

const Light = () => <i>{useLight()}</i>;
let calm = false, hidden = false;
beforeEach(() => {
  [calm, hidden] = [false, false];
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: calm && query.includes('reduce'), addEventListener() {}, removeEventListener() {} }));
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
const after = (seconds: number) => act(() => { vi.advanceTimersByTime(seconds * 1000); });

it('is day, dusk, night and day again', () => {
  const ends = goesRound(), { container } = render(<Light />), seen = [container.textContent];
  for (let s = 0; s < 80; s++) {
    after(1);
    if (container.textContent !== seen.at(-1)) seen.push(container.textContent);
  }
  expect(seen).toEqual(['day', 'dusk', 'night', 'day']);
  ends();
  after(300);
  expect(container.textContent).toBe('day');
});

it('stands still behind another page, and for who wants less motion', () => {
  const { container } = render(<Light />);
  let ends = () => {};
  const begins = () => act(() => { ends = goesRound(); });
  begins();
  hidden = true;
  document.dispatchEvent(new Event('visibilitychange'));
  after(600);
  expect(container.textContent).toBe('day');
  hidden = false;
  document.dispatchEvent(new Event('visibilitychange'));
  after(30);
  expect(container.textContent).toBe('dusk');
  ends();
  calm = true;
  begins();
  after(600);
  ends();
  expect(container.textContent).toBe('day');
});
