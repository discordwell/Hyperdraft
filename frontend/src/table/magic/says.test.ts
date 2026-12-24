import { expect, it } from 'vitest';
import type { Card, Combat, Lane, MagicBoard } from './shape';
import { answerSays, awayIn, countersSay, heldSays, keepsSays, lifeSays, speedSays, throughSays } from './says';

const lane = (more: Partial<Lane> = {}): Lane => ({ attacker: 'rat', at: 'p1', blockers: [], dies: false, kills: [], through: 2, ...more });
const board = (ask: string | null = null) => ({ you: { id: 'p1', life: 16 }, foe: { id: 'p2', life: 9 }, ask: ask && { kind: ask }, cards: { rat: { name: 'Rat' }, vivien: { name: 'Vivien Reid' } } }) as unknown as MagicBoard;
const fight = (by: 'you' | 'foe', ...lanes: Lane[]) => ({ by, stage: 'attacked', lanes, could: [], result: null }) as Combat;
const to = (n: number, most = n) => ({ least: n, most });

// The critic, 2026-12-23: three pages with a life and a red number beside it, and no answer.
it('a life says what it will be, and under what it will be that', () => {
  expect(lifeSays(board(), 'you', null, null)).toBe('16 life. At 0 you lose.');
  expect(lifeSays(board('block'), 'you', to(7), fight('foe', lane()))).toBe('16 life. After this attack 7, if you block nothing. At 0 you lose.');
  expect(lifeSays(board('block'), 'you', to(9), fight('foe', lane({ blockers: ['elf'] })))).toBe('16 life. After this attack 9, with your blocks as they stand. At 0 you lose.');
  expect(lifeSays(board('respond'), 'you', to(9), fight('foe', lane()))).toBe('16 life. After this attack 9. At 0 you lose.');
  expect(lifeSays(board(), 'foe', to(4), fight('you', lane()), true)).toBe('9 life. After this attack 4, if they block nothing. At 0 they lose.');
  expect(lifeSays(board(), 'foe', to(3, 6), fight('you', lane()))).toBe('9 life. After this attack 3 to 6: it depends on what is still to be chosen. At 0 they lose.');
  expect(lifeSays(board(), 'you', to(18), null)).toBe('16 life. After this 18. At 0 you lose.');
  expect(lifeSays(board(), 'foe', to(-2), fight('you', lane()))).toBe('9 life. After this attack 0. Then they lose.');
});

it('what gets through says how much, to whom, and for what', () => {
  expect(throughSays(board(), lane(), 'foe')).toBe('2 damage gets through to you here.');
  expect(throughSays(board(), lane({ at: 'p2', open: true }), 'you')).toBe('2 damage gets through to them here, if nobody blocks.');
  expect(throughSays(board(), lane({ at: 'p2', through: 1, most: 3, blockers: ['elf'] }), 'you')).toBe('1 to 3 damage gets through to them here, past who blocks.');
  expect(throughSays(board(), lane({ at: 'vivien' }), 'you')).toBe('2 damage gets through to Vivien Reid here.');
});

// The critic, 2026-12-23: "1/1 +1" was read as one more on top of it.
it('a counter says that it is in the numbers already', () => {
  expect(countersSay({ power: 1, toughness: 1, counters: { '+1/+1': 1 } } as unknown as Card)).toBe('One +1/+1 counter. It is in the 1/1.');
  expect(countersSay({ power: 8, toughness: 8, counters: { '+1/+1': 4 } } as unknown as Card)).toBe('4 +1/+1 counters. They are in the 8/8.');
});

it('speed says what it is for and how it goes on', () => {
  expect(speedSays(4, 'foe')).toBe('Speed 4, the most. What says “Max speed” works now.');
  expect(speedSays(2, 'foe')).toBe('Speed 2 of 4. It goes up once in each of their turns in which you lose life. At 4 what says “Max speed” on their cards works.');
});

it('an exiled card says whether it comes back, and when', () => {
  const then = (card: Partial<Card>) => ({ cards: { elf: { name: 'Elf', ...card } } }) as unknown as MagicBoard, out = { kind: 'dies', from: 'foe.creatures', to: 'foe.exile' } as const;
  expect(awayIn(then({ held_by: 'Seam Rip' }), 'elf', out)).toBe('It is gone for as long as Seam Rip is here.');
  expect(awayIn(then({ returns: 'end' }), 'elf', out)).toBe('It goes, and comes back when this turn ends.');
  expect(awayIn(then({}), 'elf', out)).toBe('It is exiled and does not come back.');
  expect(awayIn(then({}), 'elf', { ...out, to: 'foe.graveyard' })).toBeUndefined();
  expect(heldSays({ held_by: 'Deep-Cavern Bat' } as Card)).toBe('Held by Deep-Cavern Bat. It comes back when Deep-Cavern Bat leaves the table.');
  expect(heldSays({} as Card)).toBeUndefined();
});

it('who holds a card in exile says which, and one that only counts them there does not say that they come back', () => {
  const board = { cards: { a: { name: 'Shock', held_by: 'Deep-Cavern Bat' }, b: { name: 'Forest' }, c: { name: 'Opt' } } } as unknown as MagicBoard;
  expect(keepsSays({ name: 'Deep-Cavern Bat', held: ['a'] } as Card, board)).toBe('It holds Shock. It comes back when Deep-Cavern Bat leaves the table.');
  expect(keepsSays({ name: 'Keen-Eyed Curator', held: ['b', 'c'] } as Card, board)).toBe('Exiled with it: Forest and Opt.');
  expect(keepsSays({ name: 'Shock' } as Card, board)).toBeUndefined();
});

// critic-12b, 2026-12-24: 'the button "Scry 2" says nothing under the pointer'.
it.each([
  ['Charming Prince: Scry 2', 'Look at the top two cards of your library. Leave each there or put it on the bottom.'],
  ['Charming Prince: Gain 3 life', 'Your life goes from 16 to 19.'],
  ['Charming Prince: 3 Myr tapped', 'Three Myr are tapped. Charming Prince gets +3/+0 this turn and deals 3 damage to them at once.'],
  ['Charming Prince: 1 Myr tapped', 'One Myr is tapped. Charming Prince gets +1/+0 this turn and deals 1 damage to them at once.'],
  ['Charming Prince: Two +1/+1 counters', 'Charming Prince gets two +1/+1 counters. They stay on it.'],
  ['Charming Prince: no more', 'You choose nothing, and nothing happens.'],
  ['Charming Prince: pay 3', 'Pay 3.'],
])('an answer without a card says what it does: %s', (label, says) => {
  const asks = board('choice');
  asks.ask!.source = 'prince';
  asks.cards.prince = { name: 'Charming Prince' } as Card;
  expect(answerSays({ label }, asks)).toBe(says);
});
