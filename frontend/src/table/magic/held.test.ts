/** What they hold up to be read lies over no creature (the fourth critic, 23 December 2026: on a full table it lay over one of theirs and one of yours). */
import { describe, expect, it } from 'vitest';
import { covered, type Box } from '../kit/clear';
import { makesRoom, swept, wayTo } from './held';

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
    const own = side === 'right' ? card : { ...card, left: 12 }, over = swept(own, wayTo(own, { x: WIDE / 2, y: 250 }, 42)), all = after(row(n as number), over);
    expect(covered(over, row(n as number))).toBeGreaterThan(0);
    expect(covered(over, all)).toBe(0);
    all.forEach((r, i) => {
      expect(r.left).toBeGreaterThanOrEqual(0);
      expect(r.left + r.width).toBeLessThanOrEqual(WIDE);
      if (i) expect(r.left).toBeGreaterThan(all[i - 1].left + all[i - 1].width);
    });
  });
  it('goes towards what it is aimed at, and never past it', () => {
    const way = wayTo(card, { x: 600, y: 500 }, 42);
    expect(way.x).toBeLessThan(0);
    expect(way.y).toBeGreaterThan(0);
    expect(wayTo(card, { x: 1594 - 10, y: 368 }, 42)).toEqual({ x: -10, y: 0 });
  });
});
