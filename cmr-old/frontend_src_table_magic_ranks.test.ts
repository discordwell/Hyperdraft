import { expect, it } from 'vitest';
import { standAside, widest } from './ranks';

// Thirteen attackers in one line were 21 pixels wide each on a phone, and nothing could be blocked.
it('a crowd breaks into lines that hold it', () => {
  const crowd = Array(13).fill(1);
  expect([1, 2, 3].map((k) => widest(crowd, k))).toEqual([13, 7, 5]);
  expect(widest([1, 3, 1, 1], 2)).toBe(4);
  expect(widest([], 2)).toBe(1);
});

const stays = (...at: number[]) => at.map((n) => ({ wide: 1, at: n }));
it('in a fight the others part where the attackers stood, and nobody at home stands in a lane', () => {
  // The second of four attacks two: one of its own stays to the left, two to the right; theirs take no more room than that.
  const { attack, guard, left, right } = standAside({ stays: stays(0, 2, 3), out: [1], all: 4 }, { stays: stays(0, 1), out: [], all: 2 }, 1);
  expect(attack.map((s) => [s.side, s.off])).toEqual([['left', 0], ['right', 0], ['right', 1]]);
  expect(guard.map((s) => s.side)).toEqual(['left', 'right']);
  expect([left, right]).toEqual([1, 2]);
});
it('who guards at home keeps its side while another goes out to block', () => {
  const four = { stays: stays(0, 1, 2, 3), out: [], all: 4 }, attack = { stays: [], out: [0], all: 1 };
  const before = standAside(attack, four, 1).guard, after = standAside(attack, { stays: stays(0, 2, 3), out: [1], all: 4 }, 1).guard;
  expect(after.map((s) => s.side)).toEqual([before[0], before[2], before[3]].map((s) => s.side));
});
it('a crowd stands in two lines beside the lanes', () => {
  expect(standAside({ stays: stays(1, 2, 3, 4), out: [0], all: 5 }, { stays: [], out: [], all: 0 }, 2)).toMatchObject({ left: 0, right: 2 });
});
