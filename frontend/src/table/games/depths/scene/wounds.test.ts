/** What a Flagship shows on herself of how she stands. */
import { expect, it } from 'vitest';
import META from '../hulls/hulls.json';
import { hullOf } from './hulls';
import { firesOf, harmOf, type Harm } from './wounds';

// critic-14e, 2026-12-24: a Flagship at 1 looked like one at 23.
it('a Flagship is whole down to half her hull, burns under it, and is worse off under a quarter; no other boat shows it', () => {
  const at = (left: number, flagship = true) => harmOf({ flagship, hull: 25, left });
  expect([25, 13, 12, 7, 6, 1, 0].map((left) => at(left))).toEqual([0, 0, 1, 1, 2, 2, 2]);
  expect(at(1, false)).toBe(0);
  expect(harmOf({ flagship: true })).toBe(0);
});

it('of every Flagship the holes lie in her plates, and clear of the numbers at her middle', () => {
  for (const art of ['shadow_vector', 'pressure_hull_veteran', 'wolf_at_the_door', 'coelacanth_class'] as const) {
    const hull = hullOf({ art: `/${art}.png` }), { top, foot, mid } = META[art];
    for (const harm of [1, 2] as Harm[]) {
      const fires = firesOf(hull, harm);
      expect(fires).toHaveLength(harm);
      for (const { x, y, r } of fires) {
        const eighth = Math.floor((x + 0.5) * 8), high = (y * hull.w) / hull.h + mid;
        expect(high, `${art} ${x}`).toBeGreaterThan(top[eighth]);
        expect(high, `${art} ${x}`).toBeLessThan(foot[eighth]);
        expect(Math.abs(x) - r, `${art} ${x}`).toBeGreaterThan(0.09);
      }
    }
  }
});
