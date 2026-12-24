import { expect, it } from 'vitest';
import game from './index';
import { bellMove } from './words';

type Told = Parameters<typeof bellMove>[0];
const END = { id: 'end', kind: 'end', why_not: null };
const told = (by: 'you' | 'foe', more: object = {}) => ({ yours: false, moves: [], page: { turn: 'you', moves: [END] }, steps: [{ n: 0, by: null }, { n: 1, by }], step: { n: 0 }, lookingBack: false, ...more }) as unknown as Told;

// The bell shrank to a small button for as long as a played card was shown: a press where it had stood fell beside it (2026-12-22).
it('keeps the bell while your own move is shown, and not while theirs is', () => {
  expect(bellMove(told('you'))).toBe(END);
  expect(bellMove(told('foe'))).toBeUndefined();
  expect(bellMove(told('you', { lookingBack: true }))).toBeUndefined();
});

// "Block with Groundhog" broke into three lines on a phone, on a button that had lost its yellow (a critic, 2026-12-23).
it('says one short word on the button for a block pointed out by a finger', () => {
  expect(game.pickWord?.({ id: 'b', kind: 'block', label: 'Block Magpie with Groundhog' } as never, {} as never)).toBe('Block');
});
