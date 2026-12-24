/** What ends a match arrives as what ends a match, for both games of Magic (the critic, 2026-12-24: the Craterhoof came in behind a cub while eight numbers jumped at once). */
import { expect, it } from 'vitest';
import { loadGame } from '../module';
import { PACE_MS } from '../pace';
import type { Step } from '../types';
import type { Card, MagicBoard, Side } from './index';
import { doer, great, reachedAt, risen } from './rises';

const side = (id: string, creatures: string[]): Side => ({ id, life: 20, hand: [], hand_size: 0, library: 30, top: [], creatures, lands: [], others: [], graveyard: [], exile: [], mana: { total: 0 }, land_drop: false });
const creature = (power: number, more: Partial<Card> = {}): Card => ({ name: 'One', line: 'Creature', text: '', types: ['CREATURE', 'Creature'], art: '', face: '', power, toughness: power, base: [power, power], ...more }) as Card;
const board = (cards: Record<string, Card>): MagicBoard => ({ turn: 6, active: 'foe', step: 'main1', you: side('p1', []), foe: side('p2', Object.keys(cards)), stack: [], combat: null, ask: null, stops: null, cards });
const step = (now: MagicBoard, more: Partial<Step<MagicBoard>> = {}): Step<MagicBoard> => ({ n: 2, by: 'foe', kind: 'resolve', label: '', source: null, targets: [], placement: null, board: now, beats: [], undoes: null, ...more });

const elves = { a: creature(1), b: creature(1), c: creature(2) }, up = (by: number) => Object.fromEntries(Object.entries(elves).map(([id, { power }]) => [id, creature(power! + by)]));
const hoof = creature(5, { value: 8 });

it('a row that grows is reached one after the other, all of it within a second', () => {
  const now = board({ ...up(9), hoof }), { ids, much } = risen(step(now), board(elves), now), at = reachedAt(ids.length, much);
  expect([ids, much]).toEqual([['a', 'b', 'c'], 9]);
  expect(at.every((ms, i) => !i || ms > at[i - 1])).toBe(true);
  expect(Math.max(...reachedAt(20, 9))).toBeLessThan(1000);
  const one = board({ ...elves, a: creature(3) });
  expect(risen(step(one), board(elves), one).ids).toEqual([]); // one alone says it itself
});

it('it runs from whoever does it: the creature, or who came with the spell', () => {
  const now = board({ ...up(9), hoof });
  expect(doer('hoof', [], now)).toBe('hoof');
  expect(doer("nature's rhythm", ['hoof'], now)).toBe('hoof');
  expect(doer('overrun', [], now)).toBe('overrun');
});

it('great is what it costs and how large it is, and no token', () => {
  expect([hoof, creature(7, { value: 4 }), creature(2, { value: 2 }), creature(8, { token: true }), { ...hoof, types: ['Sorcery'] } as Card].map(great)).toEqual([true, true, false, false, false]);
});

it.each(['mtg', 'draft'])('%s: a great creature stands, and a row has risen, before anything else is done', async (id) => {
  const { leaves } = (await loadGame(id))!, waits = (before: MagicBoard, now: MagicBoard) => leaves!(step(now), before, step(now, { n: 3, kind: 'attack' })) * PACE_MS;
  expect(waits(board(elves), board({ ...elves, hoof }))).toBeGreaterThan(700);
  expect(waits(board(elves), board({ ...elves, cub: creature(2) }))).toBeLessThan(400);
  expect(waits(board(elves), board(up(9)))).toBeGreaterThanOrEqual(reachedAt(3, 9)[2]);
});

// The critic, 2026-12-24: 0.3 s after Ada had brought back Keiga the next card lay over the dragon.
it('the draft: who was brought back out of a graveyard stands before the next card comes, however small', async () => {
  const { leaves } = (await loadGame('draft'))!, before = board({ ...elves, cub: creature(2) }), now = board({ ...elves, cub: creature(2) });
  before.foe = { ...before.foe, creatures: ['a', 'b', 'c'], graveyard: ['cub'] };
  expect(leaves!(step(now), before, step(now, { n: 3, kind: 'cast' })) * PACE_MS).toBeGreaterThanOrEqual(600);
});
