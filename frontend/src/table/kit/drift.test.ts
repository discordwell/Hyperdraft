import { describe, expect, it } from 'vitest';
import { covered, type Box } from './clear';
import { endOf, goesFar, onward, wayOf, type Way } from './drift';

const desk: Box = { left: 8, top: 46, width: 1712, height: 650 }, box = (left: number, top: number, width: number, height: number): Box => ({ left, top, width, height });
const long = ({ from, to }: Way) => Math.hypot(to.x - from.x, to.y - from.y), moved = (b: Box, p: { x: number; y: number }): Box => ({ ...b, left: b.left + p.x, top: b.top + p.y });

describe('the way of a card while it is read', () => {
  const home = box(1200, 60, 236, 420);

  it('leads toward what it is for, as far as it goes in that time', () => {
    const way = wayOf(home, { x: 700, y: 270 }, [], desk, 60);
    expect(way.from).toMatchObject({ x: expect.closeTo(0), y: expect.closeTo(0) });
    expect(way.to.x).toBeLessThan(-55);
    expect(Math.abs(way.to.y)).toBeLessThan(1);
    expect(goesFar(236, 1100)).toBeCloseTo(60, -1); // a finger's width in a second, not more
  });

  it('begins further back where it stands close to it already', () => {
    const at = box(1040, 200, 150, 200), way = wayOf(home, { x: 1115, y: 300 }, [at], desk, 60);
    expect(long(way)).toBeGreaterThan(50);
    expect(way.from.x).toBeGreaterThan(40);
    expect(covered(moved(home, way.to), [at])).toBe(0);
  });

  it('goes past what lies in its way, and never over what it is about or over your hand', () => {
    const wall = box(1040, 60, 150, 500), way = wayOf(box(1202, 280, 236, 420), { x: 1100, y: 100 }, [wall], desk, 60);
    expect(long(way)).toBeGreaterThan(40);
    for (const p of [way.from, way.to]) {
      const b = moved(box(1202, 280, 236, 420), p);
      expect(covered(b, [wall])).toBe(0);
      expect(b.top + b.height).toBeLessThanOrEqual(desk.top + desk.height + 5);
    }
  });

  it('stands where there is no room at all', () => {
    expect(long(wayOf(box(8, 46, 1712, 650), { x: 800, y: 900 }, [], desk, 60))).toBe(0);
  });
});

it('goes on as fast as it was going, and never from a halt', () => {
  const [x, y] = onward(236, 400, 300).match(/[\d.]+/g)!.map(Number);
  expect((y / x) * (400 / 0.3)).toBeCloseTo(0.17 * 236, -1);
});

// Find Diamonds went toward the lane it digs while one read it, and then turned round and flew to the pile (Minecraft, 2026-12-23).
it('ends in what a card was on its way to, and on its pile only if that was where it went', () => {
  const card = box(1200, 60, 200, 300), pile = box(1500, 60, 80, 110);
  expect(endOf(card, { x: 700, y: 400 }, pile)).toEqual(box(660, 340, 80, 120));
  expect(endOf(card, { x: 1540, y: 115 }, pile)).toBe(pile);
  expect(endOf(card, null, pile)).toBe(pile);
});
