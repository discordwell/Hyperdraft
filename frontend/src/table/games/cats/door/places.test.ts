import { expect, it } from 'vitest';
import { layoutOf } from '../layout';
import { frameOf } from '../paint/cat';
import { HOMES, basketAt, chinAt, livesIn, placesOf, type Lies } from './places';

/** The board under the strip: desks, phones, one in the bars of its browser, one on its side. */
const ROOMS = [[1728, 894], [1280, 680], [2560, 1260], [390, 800], [390, 620], [360, 596], [844, 350]];
const head = (l: Lies, s: number) => {
  const { size, head: [x, y, , big] } = frameOf(l.k, l.pose), z = l.u * s * size;
  return { x: l.x + (l.flip ? -x : x) * z, y: l.y + y * z, r: 28 * z * big };
};

it('whoever is at home on the door shows their face: it is in the picture, and not behind another face', () => {
  const wrong: string[] = [];
  for (const [w, h] of ROOMS) for (const who of ['you', 'foe'] as const) for (const deck of Object.keys(HOMES)) {
    const at = layoutOf(w, h), all = livesIn(at, who, deck).map((l) => ({ k: l.k, ...head(l, at.s) })), low = who === 'you' ? at.lap.y : at.hedge.y;
    all.forEach((a, i) => {
      if (a.x < a.r * 0.5 || a.x > at.W - a.r * 0.5 || a.y > low) wrong.push(`${w}x${h} ${who} ${deck}: ${a.k} is out of the picture`);
      for (const b of all.slice(i + 1)) if (Math.hypot(a.x - b.x, a.y - b.y) < Math.max(a.r, b.r) * 1.1) wrong.push(`${w}x${h} ${who} ${deck}: ${a.k} and ${b.k}`);
    });
  }
  expect(wrong).toEqual([]);
});

it('the six to press stand side by side, on the blanket and at the window, and no smaller than a finger needs', () => {
  for (const [w, h] of ROOMS) {
    const at = layoutOf(w, h), p = placesOf(at);
    for (const wide of [p['row-w'], p['sill-w']]) expect(wide / 6, `${w}x${h}`).toBeGreaterThan(44);
    for (let i = 0; i < 6; i++) {
      const basket = basketAt(at, i, 6), chin = chinAt(at, i, 6);
      expect(basket.x - 88 * basket.u, `basket ${i} at ${w}x${h}`).toBeGreaterThan(-2);
      expect(basket.y, `basket ${i} at ${w}x${h}`).toBeLessThan(at.H);
      expect(chin.y).toBeLessThan(at.lap.y);
    }
  }
});
