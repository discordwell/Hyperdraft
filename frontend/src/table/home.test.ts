/** What goes back to a hand has not died, in any game: it wears no skull, and the record does not call it gone. A card of
 * theirs is then nowhere to be seen, as a token is that has truly died. (A player, 23 December 2026: Finance showed a skull for
 * both; Magic, Yu-Gi-Oh! and Kindling said "gone" of both.) */
import { expect, it } from 'vitest';
import { insideOf } from './Log';
import { fatesOf } from './kit/compare';
import { loadGame } from './module';
import type { Board, Page, Step } from './types';

type Row = [game: string, zone: string, card: Record<string, unknown>, fate: 'dies' | 'leaves'];
const page = { decks: { you: { name: 'Yours' }, foe: { name: 'Theirs' } } } as unknown as Page;
const board = (foe: Record<string, unknown>, cards: Record<string, unknown> = {}) => ({ you: { exile: [] }, foe: { exile: [], ...foe }, cards }) as unknown as Board;
const step = (after: Board, ...beats: Record<string, unknown>[]) => ({ n: 1, by: 'you', kind: 'play', label: '', source: null, targets: [], placement: null, undoes: null, board: after, beats }) as unknown as Step;

it.each<Row>([
  ['finance', 'floor', { name: 'Magpie' }, 'leaves'], ['finance', 'floor', { name: 'Lemming', token: true }, 'dies'],
  ['mtg', 'creatures', { name: 'Llanowar Elves', token: false }, 'leaves'], ['mtg', 'creatures', { name: 'Monk', token: true }, 'dies'],
  ['draft', 'creatures', { name: 'Wall of Omens', token: false }, 'leaves'], ['draft', 'creatures', { name: 'Soldier', token: true }, 'dies'],
  ['yugioh', 'monsters', { name: 'Face-down monster', hidden: true, kind: 'monster' }, 'leaves'], ['yugioh', 'monsters', { name: 'Sheep Token', sub: 'token' }, 'dies'],
  ['kindling', 'front', { name: 'Jack of Knives', form: 'jack' }, 'leaves'], ['kindling', 'front', { name: 'Emberchick', form: 'emberchick' }, 'dies'],
])('%s, from their %s: %o %s', async (id, zone, card, fate) => {
  const game = (await loadGame(id))!, before = board({ [zone]: ['x'], hand: [] }, { x: card }), after = board({ [zone]: [], hand: [] });
  expect(fatesOf(before, after, game.dies).get('x')?.kind).toBe(fate);
  const own = game.saysGone?.(step(after), String(card.name)) ? game.tell!({ ...step(after), kind: 'resolve', label: 'Fire happens' }, before) : ''; // Magic's own sentence says who dies
  const said = [own, ...insideOf(step(after), before, game, page).map((l) => l.says)].join(' ');
  expect(said.includes(String(card.name)), said).toBe(fate === 'dies');
});

it('SCP: a hidden card that is taken out of its cell has not died, and a lie that was opened has', async () => {
  const game = (await loadGame('scp'))!;
  const fate = (card: Record<string, unknown>) => fatesOf({ ...board({}, { x: card }), cells: [{ card: 'x' }] } as Board, { ...board({}), cells: [{ card: null }] } as Board, game.dies).get('x')?.kind;
  expect([fate({ hidden: true }), fate({ name: 'The Press Conference', kind: 'lie' })]).toEqual(['leaves', 'dies']);
});

it('Yu-Gi-Oh!: a card sent back is told as sent back, to whose hand or deck', async () => {
  const game = (await loadGame('yugioh'))!;
  const half = (more: Record<string, unknown> = {}) => ({ monsters: [null], backs: [], hand: [], hand_size: 3, grave: [], banished: [], ...more });
  const before = { ...board(half({ monsters: ['down', 'flame'] }), { mine: { name: 'Kuriboh' }, down: { name: 'Face-down monster', hidden: true }, flame: { name: 'Flame Swordsman', sub: 'fusion' } }), you: half({ monsters: ['mine'] }) } as unknown as Board;
  const after = { ...board(half({ hand_size: 4 }), { mine: { name: 'Kuriboh' } }), you: half({ hand: ['mine'], hand_size: 4 }) } as unknown as Board;
  const told = (...beats: Record<string, unknown>[]) => insideOf(step(after, ...beats.map((b) => ({ what: 'bounce', ...b }))), before, game, page).map((l) => l.says);
  expect(told({ card: 'mine', who: 'you', to: 'hand' }, { card: 'down', who: 'foe', to: 'hand' }, { card: 'flame', who: 'foe', to: 'hand' }))
    .toEqual(['Kuriboh goes back to your hand; Face-down monster goes back to their hand; Flame Swordsman goes back to their extra deck']);
  expect(told({ card: 'down', who: 'foe', to: 'deck' })[0]).toBe('Face-down monster goes back on top of their deck');
});

it('Kindling: Jack of Knives goes back, and an Emberchick that falls comes back and leaves no ghost', async () => {
  const game = (await loadGame('kindling'))!;
  const half = (more: Record<string, unknown> = {}) => ({ front: null, bench: [], ghosts: [], hand_size: 3, ...more });
  const told = (name: string, form: string, kind: string) => {
    const before = { ...board(half({ front: 'x' }), { x: { kind: 'creature', name, form, health: 0 } }), you: half() } as unknown as Board;
    return insideOf(step({ ...board(half({ hand_size: 4 })), you: half() } as unknown as Board, { kind, id: 'x', who: 'foe' }), before, game, page).map((l) => l.says);
  };
  expect(told('Jack of Knives', 'jack', 'home')).toEqual(['Jack of Knives goes back to their hand']);
  expect(told('Emberchick', 'emberchick', 'fall')).toEqual(['Emberchick falls and comes back to their hand']);
});

it('Clankers: a robot that climbs onto another is its part now, and not gone', async () => {
  const game = (await loadGame('clankers'))!, before = board({ robots: ['x'] }, { x: { name: 'Scout Drone' } }), after = board({ robots: [] }, { x: { name: 'Scout Drone', kind: 'gadget' } });
  expect(insideOf({ ...step(after), kind: 'climb' }, before, game, page)).toEqual([]);
  expect(insideOf(step(after), before, game, page).map((l) => l.says)).toEqual(['Gone: Scout Drone']);
});
