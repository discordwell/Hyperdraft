/** That its notes go together is asked of every game's music in `audio/pieces.test.ts`. */
import { expect, it } from 'vitest';
import { written } from '../../audio/written';
import piece, { type Scene } from './music';
import type { FinanceBoard } from './types';

const side = (capital: number, debt = 0, bill = debt) => ({ capital, debt, bill });
const at = (you: object, foe: object): Scene => piece.scene({ page: 'match', board: { you, foe } as unknown as FinanceBoard });

it('it follows the match, and you near the end is not them near the end', () => {
  expect(piece.scene({ page: 'door' })).toBe('door');
  expect([at(side(40), side(40, 1)), at(side(40), side(29)), at(side(12), side(20)), at(side(20), side(9)), at(side(9), side(9))]).toEqual(['whole', 'costs', 'you', 'them', 'both']);
});

it('the Rate and the Debt make it hurry: a bill, and much Debt on a day when money is free', () => {
  expect([at(side(40, 4), side(40)), at(side(40, 2, 6), side(40)), at(side(29, 7, 0), side(40, 7, 0)), at(side(40, 2, 0), side(40, 2, 0)), at(side(9, 6), side(40))]).toEqual(['hurry', 'hurry', 'hurry', 'whole', 'you']);
  /** The middle of the time from one step of the brushes to the next, s, once it has got there. */
  const step = (scene: Scene): number => {
    const from = written(piece, 1, 60, () => scene).flatMap((notes, bar) => (bar < 12 ? [] : notes.filter(({ on }) => on === 'sweep').map((n) => (bar * piece.beats + n.at) * piece.beat))).sort((a, b) => a - b);
    return from.slice(1).map((t, i) => t - from[i]).sort((a, b) => a - b)[from.length >> 1];
  };
  expect(step('whole')).toBeCloseTo(60 / 108, 2);
  expect(step('hurry')).toBeLessThan(step('whole') * 0.88);
});

it('near your end the street is empty: a tuba, and a drum that is a heart', () => {
  const alone = written(piece, 2, 60, (bar) => (bar < 40 ? 'whole' : 'you')).slice(41, 56).flat();
  expect([...new Set(alone.map(({ on }) => on))].sort()).toEqual(['drum', 'lone']);
  expect(new Set(written(piece, 2, 40, () => 'them').flat().map(({ on }) => on)).size).toBeGreaterThan(6);
});
