/** The lessons of 24 December 2026: over a finger the needle stood on their Elves, and Shock went to the creature under the finger. */
import { expect, it } from 'vitest';
import { overFinger } from './Needle';

it('the point over a finger stands in whom the spell would go to, and in nobody else', () => {
  const mine = { left: 100, right: 200, top: 400, bottom: 520 };
  const [x, y] = overFinger(150, 420, mine); // the finger is near its head, and 44 px above it stands one of theirs
  expect([x, y]).toEqual([150, 408]);
  expect(overFinger(150, 500, mine)).toEqual([150, 456]); // room enough: above the finger, to be seen
  expect(overFinger(96, 430, mine)[0]).toBeGreaterThan(100); // beside it, within a fingertip
  expect(overFinger(150, 420, null)).toEqual([150, 376]);
});
