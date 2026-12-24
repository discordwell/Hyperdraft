/** On 2026-12-22 Minecraft's world went out in the middle of a match and never came back: the browser had taken the canvas's drawing away.
 *  On 2026-12-24 it said at the start of a match on a phone that the browser had WebGL 2 switched off, and never asked it again: Chrome gives
 *  a page none for two minutes after its drawing process has died twice. */
import { act, fireEvent, render } from '@testing-library/react';
import { useEffect, useRef } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AWAY_MS, useCanvasKey } from './canvas';

let gives = true, lent = 0;
beforeEach(() => {
  [gives, lent] = [true, 0];
  vi.useFakeTimers();
  vi.stubGlobal('WebGL2RenderingContext', class {});
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => {
    if (!gives) return null;
    lent += 1;
    return { isContextLost: () => false, getExtension: () => ({ loseContext: () => { lent -= 1; } }) } as unknown as RenderingContext;
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const hides = (hidden: boolean) => {
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(hidden);
  act(() => { document.dispatchEvent(new Event('visibilitychange')); });
};

/** A board with a painter, which has a drawing or is refused one. */
function board() {
  const painted: { canvas: HTMLCanvasElement; works: boolean }[] = [];
  function World() {
    const canvas = useRef<HTMLCanvasElement>(null), { key, at, refused } = useCanvasKey(canvas);
    useEffect(() => {
      painted.push({ canvas: canvas.current!, works: gives });
      if (!gives) refused();
    }, [key, refused]);
    return <><canvas key={key} ref={canvas} />{at === 'away' && <p>away</p>}</>;
  }
  const { container } = render(<World />), shown = () => container.querySelector('canvas')!;
  return { painted, shown, says: () => !!container.querySelector('p'), loses: () => fireEvent(shown(), new Event('webglcontextlost')), after: (ms: number) => act(() => { vi.advanceTimersByTime(ms); }) };
}

it('a canvas whose drawing the browser takes away is replaced, and painted again, however often', () => {
  const { painted, shown, loses, after } = board();
  for (let lost = 1; lost < 10; lost++) {
    loses();
    after(10_000);
    expect(painted).toHaveLength(lost + 1);
    expect(painted[lost].canvas).toBe(shown());
  }
  expect(new Set(painted.map((p) => p.canvas)).size).toBe(10);
  expect(lent).toBe(0); // what it was only asked with is given back
});

it('is asked again when it gives nothing, says so only after a while, and stands as soon as it gives again', () => {
  gives = false;
  const { painted, says, after } = board();
  after(AWAY_MS - 100);
  expect(says()).toBe(false);
  after(200);
  expect([says(), painted.length]).toEqual([true, 1]);
  after(120_000);
  gives = true;
  after(10_000);
  expect([says(), painted.length, painted[1].works]).toEqual([false, 2, true]);
});

it('is not asked while nobody sees the page, and at once when somebody does', () => {
  const { painted, loses, after } = board();
  hides(true);
  loses();
  after(60_000);
  expect(painted).toHaveLength(1);
  hides(false);
  expect(painted).toHaveLength(2);
});

it('says at once that a browser without it never will', () => {
  vi.stubGlobal('WebGL2RenderingContext', undefined);
  gives = false;
  const { says, after } = board();
  after(0);
  expect(says()).toBe(true);
});
