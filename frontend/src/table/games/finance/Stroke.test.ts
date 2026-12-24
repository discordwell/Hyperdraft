/** Six attackers were six drags. One stroke along the row takes each it goes through, and nobody whom a single drag only passes. */
import { describe, expect, it } from 'vitest';
import { Taking, through } from './Stroke';

const box = (x: number, y = 600) => ({ x, y, w: 150, h: 200 });
const row = [['a', box(100)], ['b', box(300)], ['c', box(500)], ['d', box(700)]] as const;
/** Pressed on `a` and led there by these points: who comes along. It attacks from 620 on, and their half begins at 540. */
const led = (boxes: readonly (readonly [string, ReturnType<typeof box>])[], ...to: [number, number][]) => {
  const taking = new Taking({ x: 175, y: 700 }, box(100), 620, 540);
  for (const [x, y] of to) taking.on({ x, y }, boxes.slice(1));
  return taking.along;
};

describe('a stroke along the row', () => {
  it('a way comes through a box or not', () => {
    expect(through(box(100), { x: 0, y: 700 }, { x: 400, y: 700 })).toEqual({ x: 150, y: 0 });
    expect(through(box(100), { x: 0, y: 500 }, { x: 400, y: 500 })).toBeNull();
    expect(through(box(100), { x: 175, y: 900 }, { x: 175, y: 700 })).toEqual({ x: 0, y: -100 });
  });

  it('takes each it goes through, in order, however few points the page hears of', () => {
    expect(led(row, [900, 710])).toEqual(['b', 'c', 'd']);
    expect(led(row, [330, 690], [420, 700], [560, 715], [620, 700], [590, 560])).toEqual(['b', 'c']);
  });

  it('takes nobody it only passes on the way up the street, straight or far across', () => {
    expect(led(row, [175, 500])).toEqual([]);
    expect(led(row, [400, 500], [1500, 100])).toEqual([]);
    expect(led(row, [1500, 260])).toEqual([]); // to their banner in the far corner
    expect(led(row, [360, 700], [310, 560])).toEqual(['b']);
    expect(led(row, ...Array.from({ length: 200 }, (_, i): [number, number] => [175 + 6 * i, 700 - 2 * i]))).toEqual([]); // told in small steps, a third as far up as across
  });

  it('on a phone the row before his is passed on the way up, and swept when the pointer goes along in it', () => {
    const two = [row[0], ['x', box(60, 330)], ['y', box(260, 330)]] as const, back = new Taking({ x: 175, y: 700 }, box(100), 500, 300);
    back.on({ x: 170, y: 200 }, two.slice(1));
    expect(back.along).toEqual([]);
    const swept = new Taking({ x: 135, y: 700 }, box(60), 500, 300);
    for (const [x, y] of [[80, 450], [380, 455], [380, 200]]) swept.on({ x, y }, two.slice(1));
    expect(swept.along).toEqual(['x', 'y']);
    // Slantwise into the middle of the next row's first, and on along it: he was left out (2026-12-24).
    const down = new Taking({ x: 135, y: 430 }, box(60, 330), 280, 200), rows = [['a', box(260, 330)], ['b', { x: 65, y: 575, w: 100, h: 90 }], ['c', { x: 170, y: 560, w: 100, h: 100 }]] as const;
    const go = (x0: number, y0: number, x1: number, y1: number, n: number) => { for (let i = 1; i <= n; i++) down.on({ x: x0 + (x1 - x0) * i / n, y: y0 + (y1 - y0) * i / n }, rows); };
    go(135, 430, 330, 430, 30);
    go(330, 430, 115, 620, 18);
    go(115, 620, 320, 606, 31);
    expect(down.along).toEqual(['a', 'b', 'c']);
  });
});
