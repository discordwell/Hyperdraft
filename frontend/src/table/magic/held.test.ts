/** What they hold up to be read lies over no creature (the fourth critic, 23 December 2026: on a full table it lay over one of theirs and one of yours). */
import { describe, expect, it } from 'vitest';
import { covered, type Box } from '../kit/clear';
import { goesOn, makesRoom, swept } from './held';
import type { MagicBoard } from './shape';

const WIDE = 1728, card: Box = { left: 1472, top: 150, width: 244, height: 436 };
const row = (n: number, w = 244, gap = 18): Box[] => Array.from({ length: n }, (_, i) => ({ left: (WIDE - n * (w + gap) + gap) / 2 + i * (w + gap), top: 160, width: w, height: 170 }));
const after = (all: Box[], over: Box) => {
  const aside = makesRoom(all, over, WIDE);
  return aside ? all.map((r, i) => { const w = r.width * aside[i].scale, h = r.height * aside[i].scale; return { left: r.left + r.width / 2 + aside[i].x - w / 2, top: r.top + r.height / 2 - h / 2, width: w, height: h }; }) : all;
};

describe('a card they hold up over the rows', () => {
  it('moves nobody while there is nobody under it', () => {
    for (const n of [0, 1, 2, 3, 4]) expect(makesRoom(row(n), card, WIDE)).toBeNull();
  });
  it.each([[5, 'right'], [6, 'right'], [5, 'left'], [6, 'left']])('has nobody under it where %i stand and it is held at the %s', (n, side) => {
    const own = side === 'right' ? card : { ...card, left: 12 }, over = swept(own, { x: 0, y: 0 }, { x: side === 'right' ? -58 : 58, y: -12 }), all = after(row(n as number), over);
    expect(covered(over, row(n as number))).toBeGreaterThan(0);
    expect(covered(over, all)).toBe(0);
    all.forEach((r, i) => {
      expect(r.left).toBeGreaterThanOrEqual(0);
      expect(r.left + r.width).toBeLessThanOrEqual(WIDE);
      if (i) expect(r.left).toBeGreaterThan(all[i - 1].left + all[i - 1].width);
    });
  });
});

// Ouroboroid stood still in the air for half a second while Spider Manifestation's ability went off (23 December 2026).
describe('a spell that was read and waits to happen', () => {
  const at = (b: Box) => { const e = document.createElement('div'); e.getBoundingClientRect = () => new DOMRect(b.left, b.top, b.width, b.height); Object.defineProperty(e, 'offsetWidth', { value: b.width }); return e; };
  const goes = (from: Box, goal: { x: number; y: number }, stands: Box[]) => {
    const it = at(from), said: { x: number; y: number; ms: number }[] = [];
    it.animate = (frames, more) => { const [x, y] = String((frames as Keyframe[])[1].transform).match(/-?[\d.e-]+(?=px)/g)!.map(Number); said.push({ x, y, ms: Number((more as KeyframeAnimationOptions).duration) }); return {} as Animation; };
    const side = (id: string, creatures: string[]) => ({ id, creatures, others: [] }), all = new Map(stands.map((b, i) => [`thing:c${i}`, at(b)]));
    goesOn(it, goal, { board: { you: side('p1', [...all.keys()].map((k) => k.slice(6))), foe: side('p2', []) } as unknown as MagicBoard, el: (key) => all.get(key as string) ?? null });
    return said[0];
  };
  const read: Box = { left: 298, top: 82, width: 250, height: 340 };

  it('goes on toward where it acts, no slower than it was read', () => {
    const { x, y, ms } = goes(read, { x: 864, y: 380 }, []);
    expect(x).toBeGreaterThan(60);
    expect(y).toBeGreaterThan(10);
    expect(1.5 * Math.hypot(x, y) / (ms / 1000)).toBeCloseTo(0.17 * 250, 0); // as it begins; then it slows down
  });
  it('lies over nobody who stands there', () => {
    const them: Box[] = [{ left: 580, top: 60, width: 150, height: 240 }], { x, y } = goes(read, { x: 864, y: 180 }, them);
    expect(covered({ ...read, left: read.left + x, top: read.top + y }, them)).toBe(0);
  });
});
