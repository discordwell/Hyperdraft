import { expect, it } from 'vitest';
import { widest } from './ranks';

// Thirteen attackers in one line were 21 pixels wide each on a phone, and nothing could be blocked.
it('a crowd breaks into lines that hold it', () => {
  const crowd = Array(13).fill(1);
  expect([1, 2, 3].map((k) => widest(crowd, k))).toEqual([13, 7, 5]);
  expect(widest([1, 3, 1, 1], 2)).toBe(4);
  expect(widest([], 2)).toBe(1);
});
