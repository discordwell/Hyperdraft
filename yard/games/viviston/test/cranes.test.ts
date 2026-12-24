import { describe, expect, it } from 'vitest';
import { armed, JIBS, rests, stance } from '../look/cranes.ts';
import { boom } from '../look/jib.ts';
import { laid } from '../look/laid.ts';

const all = JIBS.map((_, i) => i), post = (i: number) => JIBS[i]!.post;
describe('the five cranes on her open back', () => {
  it('each reaches both upper cubicles of its own bay, from over their edge down to their floor, and its foot stays on its post', () => {
    for (const i of all) for (const beside of [52, 75, 98, 121, 144]) for (const y of [340, 385]) {
      const hand = { x: post(i).x + beside, y }, { line, wrist, bend } = stance(i, hand);
      expect(wrist.x, `crane ${i} at ${beside}`).toBeCloseTo(hand.x, 0); expect(wrist.y).toBe(y); expect(bend.x).toBe(wrist.x); expect(bend.y).toBeLessThan(y);
      for (const p of line.filter((p) => p.s < 42)) expect(Math.abs(p.x - post(i).x)).toBeLessThan(2);
    }
  });
  it('at rest they hang as they are painted, at five heights, and none hangs over the bay of another', () => {
    const is = all.map((i) => stance(i, rests(i)));
    is.forEach(({ wrist, line }, i) => { expect(wrist).toEqual({ x: expect.closeTo(rests(i).x, 0), y: rests(i).y }); for (const p of line) if (i + 1 < JIBS.length) expect(p.x).toBeLessThan(post(i + 1).x - 12); });
    const tops = is.map((c) => c.top).sort((a, b) => a - b); tops.slice(1).forEach((t, n) => expect(t - tops[n]!).toBeGreaterThan(8));
  });
  it('nearer to its post a crane stands higher, and what is out of its reach it goes as near to as it can', () => {
    for (const i of all) { const [near, far] = [60, 140].map((beside) => stance(i, { x: post(i).x + beside, y: 370 })); expect(near!.top).toBeLessThan(far!.top); const { wrist, bend } = stance(i, { x: post(i).x + 9000, y: -9000 }); expect(wrist.x - post(i).x).toBeLessThan(5000); expect(wrist.y - bend.y).toBeCloseTo(34, 6); }
  });
  it('has its hand wherever something stands on the station over her, on either side of its post', () => {
    for (const i of all) for (const beside of [-800, -300, -60, 0, 60, 300, 800]) for (const over of [250, 450, 700]) { const hand = { x: post(i).x + beside, y: post(i).y - over }, { wrist, bend } = stance(i, hand); expect(Math.abs(wrist.x - hand.x), `crane ${i}, ${beside} beside, ${over} up`).toBeLessThan(2); expect(wrist.y).toBeCloseTo(hand.y, 3); expect(bend.y).toBeLessThan(hand.y - 33); }
  });
});
describe('an arm along a line of its own', () => {
  const { line, bend } = boom({ x: 400, y: 508 }, { x: 0, y: -1 }, { x: 470, y: 210 }, { x: 0.1, y: -0.995 }, 90, 1);
  it('is all of a crane from its foot to its wrist, as wide there as it is asked to be, and only one that comes out of her hide is broader at its foot', () => {
    for (const foot of ['post', 'hide'] as const) { const all = armed({ i: 2, id: 'a', line, bend, wrist: 14, foot, under: 8 }); all.slice(1).forEach((p, n) => expect(p.s).toBeGreaterThanOrEqual(all[n]!.s)); expect(all.at(-1)!.s).toBe(JIBS[2]!.long - 1); expect(all.at(-1)!.broad).toBeCloseTo(14 / 14.6, 2); expect(all[0]!.broad! / all.at(-1)!.broad!).toBeCloseTo(foot === 'post' ? 1 : 1.9, 2); expect(all[0]!.y).toBeCloseTo(500 + 42 * (14 / 14.6), 0); expect(all[0]!.s).toBeCloseTo(0, 3); }
  });
});
describe('a strip along a line', () => {
  const w = 20, h = 200, dots = new Uint8ClampedArray(w * h * 4).fill(255), strip = { dots, w, h, fine: 1 };
  it('has no gap and no tooth in a bend, however round that is', () => {
    const line = Array.from({ length: 13 }, (_, k) => { const way = (k / 12) * Math.PI; return { x: 60 - 14 * Math.cos(way), y: 60 - 14 * Math.sin(way), way, s: k * 4 }; }), { x, y, w: wide, h: high, dots: is } = laid(strip, line, 2);
    for (let py = 0; py < high; py++) for (let px = 0; px < wide; px++) { const dx = x + (px + 0.5) / 2 - 60, dy = y + (py + 0.5) / 2 - 60, far = Math.hypot(dx, dy); if (dy < -1 && far > 5 && far < 23) expect(is[(py * wide + px) * 4 + 3], `${dx} ${dy}`).toBe(255); if (far > 24.5) expect(is[(py * wide + px) * 4 + 3]).toBe(0); }
  });
});
