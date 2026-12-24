import { expect, it } from 'vitest';
import { PULLS, downBy, laidOn, moved, rested, type Handle } from './pull';

/** A hand's way over the handle: a height it goes to, or `null` where it rests. Gives the strokes after the first. */
const strokes = (way: (number | null)[]): number => {
  let handle: Handle = laidOn(way[0]!), y = way[0]!, n = 0;
  for (const to of way) {
    if (to === null) {
      handle = rested(handle, y);
      continue;
    }
    while (y !== to) {
      y += Math.sign(to - y);
      const next = moved(handle, y);
      handle = next.handle;
      n += Number(next.stroke);
    }
  }
  return n;
};

// Whoever thought for a second at the pump had borrowed twice (a critic on a phone, 2026-12-23).
it('a hand that lies still borrows nothing more, however long, and neither does one that trembles or sinks slowly', () => {
  expect(strokes([700, null, null, null, null])).toBe(0);
  expect(strokes([700, null, 703, null, 699, 704, null, 700, null])).toBe(0);
  expect(strokes([700, null, 710, null, 720, null, 730, null, 740, null])).toBe(0);
});

it('laid on from high above it goes down once, not once more for the rest of the way', () => {
  expect(strokes([700, 790])).toBe(0);
  expect(strokes([700, 790, 784])).toBe(0);
});

it('each pull down is one stroke, as one pumps or after a rest', () => {
  expect(strokes([700, 680, 700])).toBe(1);
  expect(strokes([700, 680, 700, 680, 700, 670, 710])).toBe(3);
  expect(strokes([700, null, 700 + PULLS])).toBe(1);
  expect(strokes([700, null, 720, null, 740])).toBe(2);
  expect(strokes([700, null, 790])).toBe(1); // one long pull is one
});

it('the handle is where the hand is', () => {
  const down = laidOn(700), up = moved(down, 690).handle;
  expect([downBy(down, 700), downBy(down, 696), downBy(up, 690), downBy(up, 697), downBy(rested(down, 700), 700)]).toEqual([1, 0.5, 0, 0.5, 0]);
});
