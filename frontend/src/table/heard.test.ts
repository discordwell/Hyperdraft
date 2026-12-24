/** Which voice belongs to what has happened. */
import { expect, it } from 'vitest';
import { heardFirst, heardIn } from './heard';
import type { Beat, Board, Step } from './types';

const board = (you: object = {}, foe: object = {}, imp: object | null = { health: 5 }): Board => ({
  turn: 1, you: { hand: ['bolt'], life: 20, ...you }, foe: { units: imp ? ['imp'] : [], life: 20, hand_size: 3, ...foe },
  cards: { bolt: { name: 'Bolt' }, ...(imp && { imp: { name: 'Imp', ...imp } }) },
});
const step = (kind: string, more: Partial<Step> = {}): Step => ({
  n: 1, by: 'you', kind, label: '', source: null, targets: [], placement: null, board: board(), beats: [], undoes: null, ...more,
});
const heard = (before: Board, after: Board, kind = 'play', beat: Beat | null = null) => heardIn(before, after, step(kind), beat, false).map((h) => h.voice);

const begins = (move: Step) => heardFirst(move, board()).map((h) => h.voice);
it('a move begins with the sound of what it is', () => {
  expect(begins(step('play', { source: 'bolt', board: board({ hand: [] }) }))).toEqual(['play']);
  expect(begins(step('play', { source: 'theirs', by: 'foe' }))).toEqual(['play']);
  expect(begins(step('lay', { by: 'foe', board: board({}, { hand_size: 2 }) }))).toEqual(['play']);
  expect(begins(step('attack', { source: 'imp' }))).toEqual([]);
  expect(begins(step('end_turn'))).toEqual(['end']);
  expect(begins(step('end_turn', { by: 'foe', board: { ...board(), active: 'you' } }))).toEqual([]); // your turn is heard then
  expect(begins(step('pass'))).toEqual([]);
  expect(begins(step('pass', { board: { ...board(), turn: 2 } }))).toEqual(['end']);
  expect(begins(step('block', { source: 'imp' }))).toEqual(['block']);
});

it('the numbers say the rest: a hit, a blow stopped, a guard put up, a fall, a card drawn', () => {
  expect(heard(board(), board({}, { life: 17 }))).toEqual(['hit']);
  expect(heard(board(), board({}, { life: 25 }))).toEqual(['heal']);
  expect(heard(board({ armor: 4 }), board({ armor: 1 }))).toEqual(['blocked']);
  expect(heard(board({ armor: 4 }), board({ armor: 0, life: 18 }))).toEqual(['hurt']);
  expect(heard(board({}, {}, { words: ['Shield'] }), board({}, {}, { words: [] }))).toEqual(['blocked']);
  expect(heard(board({ armor: 0 }), board({ armor: 5 }))).toEqual(['block']);
  expect(heard(board(), board({}, {}, null), 'attack')).toEqual(['hit', 'fall']);
  expect(heard(board(), board({}, {}, null))).toEqual(['fall']);
  expect(heard(board(), board({}, { hand_size: 4 }))).toEqual(['draw']);
  expect(heard(board(), board(), 'fight')).toEqual(['hit']);
});

it('a blow is as heavy as what it takes of a whole life, and one on the person is another thing', () => {
  expect(heard(board(), board({}, { life: 19 }))).toEqual(['graze']);
  expect(heard(board(), board({}, { life: 14 }))).toEqual(['slam']);
  expect(heard(board(), board({ life: 14 }))).toEqual(['hurt']);
  const late = heardIn(board({}, { life: 4 }), board({}, { life: 3 }), step('play'), null, false, undefined, board());
  expect(late.map((h) => h.voice)).toEqual(['graze']); // against the life they began with
});

it('a small thing\'s life is weighed against things, not against three candles', () => {
  const lit = (candles: number, health: number) => board({ life: 0 }, { life: 0, candles }, { health });
  expect(heard(lit(3, 9), lit(3, 7))).toEqual(['hit']);
  expect(heard(lit(3, 9), lit(2, 9))).toEqual(['slam']);
});

it('their turn is heard to begin, whatever ended yours', () => {
  expect(heard({ ...board(), active: 'you' }, { ...board({}, { life: 17 }), active: 'foe' }, 'attack')).toEqual(['hit', 'theirs']);
});

it('one blow is one hit, though a beat for the clash and one for the hurt both show it', () => {
  const beats = [{ what: 'clash' }, { what: 'hurt' }] as unknown as Beat[];
  const seen = (after: Board, beat: Beat) => heardIn(board(), after, step('attack', { beats }), beat, false).map((h) => h.voice);
  expect([...seen(board(), { kind: 'clash' }), ...seen(board({}, { life: 17 }), { kind: 'hurt' })]).toEqual(['hit']);
});

it('a beat may name its own sound, or none', () => {
  const hurts = board({}, { life: 17 });
  expect(heard(board(), hurts, 'play', { kind: 'x', sound: 'win' })).toEqual(['win']);
  expect(heard(board(), hurts, 'play', { kind: 'x', sound: null })).toEqual([]);
  expect(heard(board(), board(), 'play', { kind: 'x', words: 'Countered' })).toEqual(['blocked']);
});
