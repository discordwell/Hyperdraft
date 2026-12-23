import { describe, expect, it } from 'vitest';
import type { Box } from './clear';
import { covered } from './clear';
import { besidePile, laid, roomBeside } from './tray';

const desk: Box = { left: 16, top: 48, width: 1696, height: 870 }, phone: Box = { left: 6, top: 52, width: 378, height: 786 };
/** Where piles lie on the boards: at the right edge, at the left, over the hand, in their half of a phone. */
const piles: [string, Box, Box, boolean][] = [
  ['beside the hand', { left: 1600, top: 700, width: 44, height: 58 }, desk, false], ['at the left', { left: 30, top: 480, width: 80, height: 112 }, desk, false],
  ['at their end', { left: 1500, top: 50, width: 60, height: 80 }, desk, false], ['over a phone\'s hand', { left: 340, top: 610, width: 27, height: 38 }, phone, true],
  ['at the head of a phone', { left: 330, top: 60, width: 30, height: 40 }, phone, true],
];

describe('an open pile', () => {
  for (const [where, pile, page, small] of piles) it(`${where} stands beside its pile, in the window, and never over it`, () => {
    const room = roomBeside(pile, page, small);
    for (const own of [{ width: 200, height: 300 }, { width: room.width, height: room.height }]) {
      const box = { ...own, ...besidePile(own, pile, room, small) };
      expect(covered(box, [pile])).toBe(0);
      expect(box.left).toBeGreaterThanOrEqual(page.left);
      expect(box.top).toBeGreaterThanOrEqual(page.top);
      expect(box.left + box.width).toBeLessThanOrEqual(page.left + page.width);
      expect(box.top + box.height).toBeLessThanOrEqual(page.top + page.height);
    }
  });

  const how = { tall: 1.4, room: { width: 1480, height: 780 }, gap: 14, most: 252, least: 150 };
  it('shows all of its cards at once as long as they can be read', () => {
    for (let n = 1; n <= 24; n++) {
      const { columns, width } = laid({ n, ...how }), rows = Math.ceil(n / columns);
      expect(columns * width + (columns - 1) * how.gap).toBeLessThanOrEqual(how.room.width);
      expect(rows * width * how.tall + (rows - 1) * how.gap).toBeLessThanOrEqual(how.room.height + 1);
      expect(width).toBeGreaterThanOrEqual(how.least);
    }
  });
  it('is low where that costs little, and even', () => {
    expect(laid({ n: 4, ...how }).columns).toBe(4);
    expect(laid({ n: 7, ...how }).columns).toBe(7);
    expect(laid({ n: 8, ...how }).columns).toBe(4);
    expect(laid({ n: 18, ...how, tall: 1.3, room: { width: 1440, height: 770 } }).columns).toBe(6); // nine would be too small to read
  });
  it('scrolls in itself when there are too many, and its cards stay large enough', () => {
    const many = laid({ n: 60, ...how });
    expect(many.width).toBeGreaterThanOrEqual(how.least);
    expect(many.columns * many.width + (many.columns - 1) * how.gap).toBeLessThanOrEqual(how.room.width);
  });
});
