/** The log says the sentence, and under it only what the sentence leaves out (a critic, 23 December 2026). */
import { expect, it } from 'vitest';
import { insideOf, toYou } from './Log';
import type { GameModule } from './module';
import type { Board, Page, Step } from './types';

const page = { decks: { you: { name: 'Yours' }, foe: { name: 'Storm' } } } as unknown as Page;
const game = { tell: (s: Step) => s.label, dies: () => false } as unknown as GameModule;
const was = { you: { feeds: 1, health: 9, ghosts: ['g'], bench: [] }, foe: { health: 10, ghosts: [] }, cards: { g: { name: 'Imp' }, w: { name: 'Wyrm', lights: ['sun'], health: 7 } } } as unknown as Board;
const under = (label: string, set: Record<string, unknown>, more: object = {}) => {
  const step = { n: 1, by: 'you', kind: 'play', label, source: null, targets: [], placement: null, undoes: null, beats: [{ kind: 'x', set, ...more }], board: was } as unknown as Step;
  return insideOf(step, was, game, page, true).map((l) => l.says);
};

it.each<[string, string, Record<string, unknown>, string[]]>([
  ['which card went where, and how many are left', 'feeds Imp to Wyrm (ember)', { 'you.ghosts': [], 'you.feeds': 0, 'w.lights': ['sun', 'ember'] }, []],
  ['a number, with what it counts', 'strikes you (your health 9 → 7)', { 'you.health': 7 }, []],
  ['but not a list of which something is not named', 'feeds Wyrm', { 'w.lights': ['sun', 'ember'] }, ['Wyrm: lights 1 → 2']],
  ['nor the same number of somebody else', 'heals 2 health', { 'foe.health': 12 }, ['Storm: health 10 → 12']],
  ['nor what is left of whom it struck', 'attacks Wyrm for 2', { 'w.health': 5 }, ['Wyrm: health 7 → 5']],
])('it does not repeat %s', (_, label, set, lines) => {
  expect(under(label, set)).toEqual(lines);
});

it('names that the sentence has are no line of their own', () => {
  expect(under('plays Imp on Wyrm', {}, { source: 'g', targets: ['w'] })).toEqual([]);
  expect(under('plays Imp', {}, { source: 'g', targets: ['w'] })).toEqual(['Imp, Wyrm']);
});

// The page fell over: "battle" is nobody's name (Yu-Gi-Oh!, 2026-12-23).
it('what a beat says of something that is no side is said as it is', () => {
  expect(under('ends the turn', {}, { says: 'Imp was destroyed', by: 'battle' })).toEqual(['Imp was destroyed']);
  expect(under('ends the turn', {}, { says: 'draws a card', by: 'foe' })).toEqual(['Storm draws a card']);
});

it('a line about you has every verb of yours turned, and no thing taken for one', () => {
  expect(toYou('attacks the empty front with Emberkin and puts out a candle')).toBe('attack the empty front with Emberkin and put out a candle'); // "You attack … and puts out" (Kindling, 2026-12-24)
  expect(toYou('plays Nest Ball and finds nothing')).toBe('play Nest Ball and find nothing');
  expect(toYou('discards two minions and spells')).toBe('discard two minions and spells');
});
