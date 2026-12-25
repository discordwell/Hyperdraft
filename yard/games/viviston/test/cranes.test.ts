import { describe, expect, it } from 'vitest';
import { HER, JIBS, stance } from '../look/cranes.ts';
import { UNDER_HER } from '../look/dock-lay.ts';
import { FLANK, SITS } from '../look/flank.ts';

const all = JIBS.map((_, i) => i), post = (i: number) => JIBS[i]!.post;
describe('the five cranes on her open back', () => {
  // 2026-12-24: on a phone the hands stopped halfway, and the containers flew on alone to what they paid.
  it.each([[667, 375, 0.28], [712, 325, 0.28], [740, 360, 0.28], [844, 390, 0.36], [932, 430, 0.4]] as const)('on a phone of %i by %i, where she is so small, each has its hand in every corner of the station', (w, h, long) => {
    const wide = long * w, k = (HER.k * wide) / FLANK.w, x0 = 0.5 * w + (HER.x / FLANK.w - 0.5 + SITS.x) * wide, y0 = h - 2 - UNDER_HER * wide + (SITS.y - FLANK.h / FLANK.w / 2 + HER.y / FLANK.w) * wide;
    for (const i of all) for (const x of [20, w / 3, w / 2, w - 100, w - 20]) for (const y of [48, 100, 150]) { const hand = { x: (x - x0) / k, y: (y - y0) / k }, { wrist } = stance(i, hand); expect(Math.hypot(wrist.x - hand.x, wrist.y - hand.y) * k, `crane ${i} at ${x}, ${y}`).toBeLessThan(2); }
  });
});
