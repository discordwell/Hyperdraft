import { afterEach, expect, it, vi } from 'vitest';
import { ground, type GroundPlan } from './ground';

afterEach(() => vi.unstubAllGlobals());

/** A canvas that only counts its strokes, and gives up on a drawing that does not end. */
function strokes(most: number) {
  let n = 0;
  const pen: unknown = new Proxy({}, { get: () => () => { if (++n > most) throw new Error('the drawing does not end'); return pen; }, set: () => true });
  vi.stubGlobal('Path2D', class { constructor() { return pen as object; } });
  vi.stubGlobal('OffscreenCanvas', class { constructor(public width: number, public height: number) {} getContext() { return pen; } });
  return () => n;
}

const plan = (border: number | null): GroundPlan => ({
  w: 640, h: 340, k: 1.5, scale: 0.9, theirs: { y: 78, hang: 10, ripple: [2, 40] }, mine: { y: 244, hang: -10, ripple: [2, 33] }, dyes: { foe: ['B'], you: ['G'] }, border, beasts: [],
});

// The introduction's pictures asked for an edge of no width: the worker drew it for ever, and the page died of it.
it.each([null, 0, 11])('a ground with an edge of %s is woven to its end', (border) => {
  const drawn = strokes(400_000);
  ground(plan(border));
  expect(drawn()).toBeGreaterThan(1000);
});
