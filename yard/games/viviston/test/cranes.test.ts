import { describe, expect, it } from 'vitest';
import { JIBS, rests, stance } from '../look/cranes.ts';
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
    for (const i of all) { const [near, far] = [60, 140].map((beside) => stance(i, { x: post(i).x + beside, y: 370 })); expect(near!.top).toBeLessThan(far!.top); const { wrist, bend } = stance(i, { x: post(i).x + 900, y: 0 }); expect(wrist.x - post(i).x).toBeLessThan(250); expect(wrist.y - bend.y).toBeCloseTo(34, 3); }
  });
});
describe('a strip along a line', () => {
  const w = 20, h = 200, dots = new Uint8ClampedArray(w * h * 4).fill(255), strip = { dots, w, h, fine: 1 };
  it('has no gap and no tooth in a bend, however round that is', () => {
    const line = Array.from({ length: 13 }, (_, k) => { const way = (k / 12) * Math.PI; return { x: 60 - 14 * Math.cos(way), y: 60 - 14 * Math.sin(way), way, s: k * 4 }; }), { x, y, w: wide, h: high, dots: is } = laid(strip, line, 2);
    for (let py = 0; py < high; py++) for (let px = 0; px < wide; px++) { const dx = x + (px + 0.5) / 2 - 60, dy = y + (py + 0.5) / 2 - 60, far = Math.hypot(dx, dy); if (dy < -1 && far > 5 && far < 23) expect(is[(py * wide + px) * 4 + 3], `${dx} ${dy}`).toBe(255); if (far > 24.5) expect(is[(py * wide + px) * 4 + 3]).toBe(0); }
  });
});
