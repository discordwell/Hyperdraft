/** Why something cannot be done now, as the wiki over the table has said it since 24 December 2026: only what is so, from the moves the server refuses. */
import { expect, it } from 'vitest';
import type { GameModule } from './module';
import type { Board, Move } from './types';
import { whyNot } from './why';

const game = {} as GameModule;
const cards = { bear: { name: 'Grizzly Bears' }, angel: { name: 'Serra Angel' }, bear2: { name: 'Grizzly Bears' }, wall: { name: 'Fog Bank' }, bolt: { name: 'Shock' }, land: { name: 'Island' } };
const board = { turn: 3, active: 'you', you: { hand: ['bolt', 'land'], creatures: ['bear', 'angel', 'bear2', 'wall'] }, foe: {}, cards } as unknown as Board;
const move = (kind: string, source: string | null, why_not: string | null, more: Partial<Move> = {}): Move =>
  ({ id: `${kind}:${source}:${more.label ?? ''}`, label: '', kind, source, targets: [], modes: [], placement: null, x: null, why_not, chance: false, attackers: [], blocks: [], ...more });
const table = (moves: Move[], more = {}) => ({ yours: true, over: null, lookingBack: false, moves, ...more });
const said = (moves: Move[], more = {}) => whyNot(game, table(moves, more), board).map(({ asks, card, says }) => `${asks} ${card ?? '*'}: ${says}`);

it('gives each card its own reason, and all of them one where it is the same', () => {
  expect(said([move('send', 'bear', 'It came this turn'), move('send', 'angel', 'It is tapped'), move('send', 'wall', null)])).toEqual([
    'cannot bear: Grizzly Bears came this turn.', 'cannot angel: Serra Angel is tapped.', 'cannot *: Grizzly Bears came this turn. Serra Angel is tapped.']);
  expect(said([move('send', 'bear', 'It came this turn'), move('send', 'angel', 'It came this turn')]).at(-1)).toBe('cannot *: It came this turn.');
});

it('says nothing that is not so: of one what holds only for another called alike, of a thing that can still do it one way, over a board looked back at', () => {
  expect(said([move('send', 'bear', 'It came this turn'), move('send', 'bear2', null)])).toEqual([]);
  expect(said([move('fire', 'bear', 'Too far'), move('fire', 'bear', null, { label: 'near' })])).toEqual([]);
  expect(said([move('send', 'angel', 'It is tapped')], { lookingBack: true })).toEqual([]);
});

it('says whose turn it is, and that it is over', () => {
  expect(new Set(whyNot(game, table([], { yours: false }), { ...board, active: 'foe' }).map((w) => w.says))).toEqual(new Set(['It is their turn.']));
  expect(said([], { over: { won: true } })[0]).toBe('cannot *: The match is over.');
});
