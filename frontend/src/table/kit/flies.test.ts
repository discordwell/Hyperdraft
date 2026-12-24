import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { flies } from './flies';

let over: HTMLElement;
const pushed: { words: string; delay: number }[] = [];
const hits = (by: number, late = 0, step = 1) => flies(over, { of: 'stat:you.life', by, late, step }, 100, () => 200);
const hang = () => [...over.children].filter((f) => (f as HTMLElement).dataset.pushed === undefined).map((f) => f.textContent);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
  pushed.length = 0;
  document.body.innerHTML = '<div></div>';
  over = document.querySelector('div')!;
  HTMLElement.prototype.animate = function animate(this: HTMLElement, _frames: unknown, { delay }: KeyframeAnimationOptions) {
    pushed.push({ words: this.textContent!, delay: Number(delay) });
    return {} as Animation;
  } as unknown as HTMLElement['animate'];
});
afterEach(() => {
  vi.useRealTimers();
  delete (HTMLElement.prototype as { animate?: unknown }).animate;
});

/** The critic, 2026-12-23: an 8 and then a 4 struck, and "-13" stood there; it had added up all that hit in the turn (Nine Fires, Clankers, the draft). */
it('every blow says its own number, and pushes up the one before it as it lands', () => {
  hits(-8);
  vi.advanceTimersByTime(300);
  hits(-4, 200);
  expect(hang()).toEqual(['−4']);
  expect(pushed).toEqual([{ words: '−8', delay: 200 }]);
  vi.advanceTimersByTime(300);
  hits(-1, 0, 2);
  expect(hang()).toEqual(['−1']);
});

it('only hits of one step that nobody could tell apart count up as one', () => {
  hits(-2);
  vi.advanceTimersByTime(60);
  hits(-1);
  expect(hang()).toEqual(['−3']);
  hits(-1, 0, 2); // as soon, but of another step
  expect(hang()).toEqual(['−1']);
  vi.advanceTimersByTime(130);
  hits(-1, 0, 2);
  expect(pushed.map((p) => p.words)).toEqual(['−3', '−1']);
});

/** "-3" off the foe's flag stood across "Combat damage: they take 3" on a phone (critic-6b, Magic, 2026-12-23). */
it('rises only as far as there is room under what is written at the top', () => {
  const strip = document.createElement('div');
  strip.className = 't-strip';
  strip.getBoundingClientRect = () => new DOMRect(0, 0, 390, 44);
  document.body.append(strip);
  const size = (top: number) => ({ offsetTop: { configurable: true, get: () => top }, offsetHeight: { configurable: true, get: () => 34 } });
  const rises = (top: number) => {
    Object.defineProperties(HTMLElement.prototype, size(top));
    return parseFloat(hits(-3, 0, top)!.style.getPropertyValue('--rises') || '54');
  };
  try {
    expect(85 - 17 - rises(85)).toBeGreaterThanOrEqual(44);
    expect(rises(50)).toBe(0);
    expect(rises(300)).toBe(54);
  } finally {
    for (const own of ['offsetTop', 'offsetHeight']) delete (HTMLElement.prototype as unknown as Record<string, unknown>)[own];
  }
});

/** "+2" on the "+2" of the number beside it, for a tenth of a second (Cats on a phone, 2026-12-24). */
it('does not lie on what flies off the number beside it', () => {
  const size = { offsetWidth: { configurable: true, get: () => 40 }, offsetHeight: { configurable: true, get: () => 34 } };
  Object.defineProperties(HTMLElement.prototype, size);
  try {
    const at = (of: string, x: number, y = 300) => flies(over, { of, by: 2 }, y, () => x)!;
    const all = [at('one', 100), at('two', 130), at('three', 152), at('four', 240, 290)].map(({ style }) => [parseFloat(style.left), parseFloat(style.top)]);
    for (const [i, [x, y]] of all.entries()) for (const [u, v] of all.slice(i + 1)) expect(Math.abs(x - u) >= 40 || Math.abs(y - v) >= 34).toBe(true);
    expect(all[3]).toEqual([240, 290]);
    for (const [i, x] of [100, 130, 152].entries()) expect(Math.abs(all[i][0] - x)).toBeLessThanOrEqual(25);
  } finally {
    for (const own of Object.keys(size)) delete (HTMLElement.prototype as unknown as Record<string, unknown>)[own];
  }
});
