/** The one line of the last page that says what decided it (a critic's first loss, 2026-12-24: the page only named the card that struck last). */
import { expect, it } from 'vitest';
import type { Step } from '../../types';
import type { Hearthstone } from './types';
import { byName, whyOf } from './why';

type Had = Partial<{ mana: number; life: number; hand: number; attack: number[] }>;
const board = (turn: number, active: 'you' | 'foe', you: Had, foe: Had, phase = 'main') => {
  const cards: Record<string, object> = {};
  const side = (who: string, { mana = 6, life = 20, hand = 4, attack = [] }: Had) => ({
    mana, life, armor: 0, hand_size: hand, minions: attack.map((n, i) => { cards[`${who}${i}`] = { attack: n }; return `${who}${i}`; }),
  });
  return { turn, active, phase, you: side('y', you), foe: side('f', foe), cards } as unknown as Hearthstone;
};
const steps = (...boards: Hearthstone[]) => boards.map((b, n) => ({ n, by: 'you', kind: 'play', undoes: null, board: b, beats: [] })) as unknown as Step<Hearthstone>[];
/** Your turn, then theirs, in which you fall. */
const lost = (you: Had, foe: Had, left: Had = {}) => steps(board(7, 'you', you, foe), board(7, 'foe', you, foe), board(7, 'foe', { ...you, life: 0 }, { ...foe, ...left }, 'over'));

it('says in what the winner was furthest ahead as the last turn began', () => {
  expect(whyOf(lost({ mana: 4, life: 5 }, { mana: 9 }), false)).toBe('They had 9 mana, you had 4.');
  expect(whyOf(lost({ mana: 2, life: 5, attack: [7] }, { mana: 7, attack: [10, 10, 11] }), false)).toBe('They had 7 mana, you had 2.');
  expect(whyOf(lost({ life: 5, attack: [2, 4] }, { attack: [9, 9, 10] }), false)).toBe('Their minions had 28 Attack, yours had 6.');
  expect(whyOf(lost({ life: 5 }, { attack: [4, 4] }), false)).toBe('Their minions had 8 Attack, you had no minion.');
  expect(whyOf(lost({ life: 18 }, {}), false)).toBe('They took your last 18 life in one turn.');
  expect(whyOf(lost({ life: 5, hand: 0 }, { hand: 7 }), false)).toBe('They had 7 cards in hand, you had none.');
});

it('says how close it was where nothing set them apart, or the winner was behind', () => {
  expect(whyOf(lost({ life: 5 }, { life: 17 }), false)).toBe('They still had 17 life.');
  expect(whyOf(lost({ life: 5, mana: 9, attack: [9, 9] }, { life: 2, mana: 5 }), false)).toBe('It was close: they had 2 life left.');
});

it('speaks of you when you won, by name in a watched match, and not at all when nobody won', () => {
  const won = steps(board(8, 'you', { mana: 10, life: 12 }, { mana: 6, life: 7 }), board(8, 'you', { mana: 0, life: 12 }, { mana: 6, life: 0 }, 'over'));
  expect(whyOf(steps(board(7, 'foe', {}, { mana: 5 }), ...won.map((s) => s.board)), true)).toBe('You had 10 mana, they had 5.');
  expect(whyOf(lost({ mana: 4, life: 5 }, { mana: 9 }), false, { you: byName('Mage'), foe: byName('Druid') })).toBe('Druid had 9 mana, Mage had 4.');
  expect(whyOf(lost({ mana: 4 }, { mana: 9 }), null)).toBeNull();
  expect(whyOf([], false)).toBeNull();
});

it('counts the mana a turn began with, not what is left of it, and nothing that was taken back', () => {
  const all = steps(board(7, 'you', { mana: 4 }, {}), board(7, 'you', { mana: 5 }, {}), board(7, 'you', { mana: 0 }, {}), board(7, 'foe', { life: 5 }, { mana: 8 }), board(7, 'foe', { life: 0 }, { mana: 1 }, 'over'));
  expect(whyOf(all, false)).toBe('They had 8 mana, you had 5.');
  all.splice(2, 1, { ...all[2], n: 2, undoes: 1, board: all[0].board } as Step<Hearthstone>); // the burn is undone
  expect(whyOf(all, false)).toBe('They had 8 mana, you had 4.');
});
