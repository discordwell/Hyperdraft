import { expect, it } from 'vitest';
import recorded from '../../recorded/finance-scenes.json';
import game from './index';
import { bellMove, endWord } from './words';
import type { FinanceBoard } from './types';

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
  expect(game.pickWord?.({ id: 'b', kind: 'block', label: 'Block Magpie with Groundhog' } as never, {} as never)).toBe('Step in');
});

// It said "Let it come" over two blocks, and one looked twice whether they counted (a critic, 2026-12-24).
it.each([['struck', 'Let it come'], ['one', 'Block'], ['two', 'Block with 2'], ['lined', 'Attack'], ['ready', 'End turn']] as const)('the button says what pressing it does: %s', (scene, word) => {
  const { board, moves } = recorded.turns[scene];
  expect(endWord(game.endMove!(moves as never)!, board as unknown as FinanceBoard)).toBe(word);
});

// "Take one" wanted a second click on the card, as often as it was asked (a critic, 2026-12-24).
it('one click takes a card that lies there to choose from; a finger sees first what cannot be taken back', () => {
  const pick = { kind: 'pick', chance: false } as never, turnsUp = { kind: 'pick', chance: true } as never, at = {} as never;
  expect([game.atOnce!(pick, at, false), game.atOnce!(pick, at, true), game.atOnce!(turnsUp, at, false), game.atOnce!(turnsUp, at, true)]).toEqual([true, true, true, false]);
  expect(game.atOnce!({ kind: 'play', chance: false } as never, at, false)).toBe(false);
});
