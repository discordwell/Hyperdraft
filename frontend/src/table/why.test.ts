/** Why something cannot be done now, as the wiki over the table says it: only what follows from the moves the server refuses. */
import { expect, it } from 'vitest';
import type { GameModule } from './module';
import type { Board, Move } from './types';
import { named, whyNot } from './why';

const game = {} as GameModule;
const cards = { bear: { name: 'Grizzly Bears' }, angel: { name: 'Serra Angel' }, bear2: { name: 'Grizzly Bears' }, wall: { name: 'Fog Bank' }, bolt: { name: 'Shock' }, land: { name: 'Island' } };
const board = { turn: 3, active: 'you', you: { hand: ['bolt', 'land'], creatures: ['bear', 'angel', 'bear2', 'wall'] }, foe: {}, cards } as unknown as Board;
const move = (kind: string, source: string | null, why_not: string | null, more: Partial<Move> = {}): Move =>
  ({ id: `${kind}:${source}:${more.label ?? ''}`, label: '', kind, source, targets: [], modes: [], placement: null, x: null, why_not, chance: false, attackers: [], blocks: [], ...more });
const table = (moves: Move[], more = {}) => ({ yours: true, over: null, lookingBack: false, moves, ...more });
const said = (moves: Move[], more = {}) => whyNot(game, table(moves, more), board).map(({ asks, card, says }) => `${asks} ${card ?? '*'}: ${says}`);

it('puts the reason of a card into a sentence with its name', () => {
  expect(named('Serra Angel', 'It is tapped')).toBe('Serra Angel is tapped.');
  expect(named('Night Hunter', 'Its torpedo is gone until your next turn')).toBe('Night Hunter’s torpedo is gone until your next turn.');
  expect(named('Downy', 'Downy is asleep')).toBe('Downy is asleep.');
  expect(named('Shock', 'Needs 1 more land')).toBe('Shock: Needs 1 more land.');
});

it('names at most two that cannot attack, and says one reason for all where it is the same', () => {
  expect(said([move('send', 'bear', 'It came this turn'), move('send', 'angel', 'It is tapped'), move('send', 'wall', null)])).toEqual([
    'cannot bear: Grizzly Bears came this turn.', 'cannot angel: Serra Angel is tapped.', 'cannot *: Grizzly Bears came this turn. Serra Angel is tapped.']);
  expect(said([move('send', 'bear', 'It came this turn'), move('send', 'angel', 'It came this turn'), move('send', 'wall', 'It came this turn')]).at(-1)).toBe('cannot *: It came this turn.');
  expect(said([move('send', 'bear', 'It came this turn'), move('send', 'angel', 'It is tapped'), move('send', 'wall', 'It has defender')]).filter((s) => s.includes('*'))).toEqual([]);
});

it('does not say of one what is only so of another that is called alike', () => {
  expect(said([move('send', 'bear', 'It came this turn'), move('send', 'bear2', null)])).toEqual([]);
  expect(said([move('send', 'bear', 'It came this turn'), move('send', 'bear2', 'It is tapped')])).toEqual([]);
});

it('says nothing of a thing that can still do it one way, or cannot for more reasons than can be told', () => {
  expect(said([move('fire', 'bear', 'Too far'), move('fire', 'bear', null, { label: 'near' })])).toEqual([]);
  expect(said([move('strike', 'bear', 'Too far', { label: 'a' }), move('strike', 'bear', 'It stands behind a wall', { label: 'b' })])).toEqual([]);
  expect(said([move('attack', 'bear', 'Needs 1 more Energy', { label: 'Bite: 10' }), move('attack', 'bear', 'Needs 2 more Energy', { label: 'Roar: 60' })])[0]).toBe('cannot bear: Bite: Needs 1 more Energy. Roar: Needs 2 more Energy.');
});

it('keeps apart why a card cannot be played, and what one can do with it beside that', () => {
  expect(said([move('cast', 'bolt', 'Needs 1 more red'), move('land', 'land', 'One land a turn'), move('burn', 'bolt', null)])).toEqual([
    'pay bolt: Shock: Needs 1 more red.', 'pay land: Island: One land a turn.', 'pay *: Shock: Needs 1 more red. Island: One land a turn.']);
});

it('a move that starts at nothing has its reason only when none can be made; the button that ends the attack is none', () => {
  const cell = (n: number, why: string | null) => move('run', null, why, { placement: `cell/${n}` });
  expect(said([cell(1, 'No actions left'), cell(2, 'No actions left')])).toEqual(['cannot *: No actions left.']);
  expect(said([cell(1, 'There is nothing in this cell'), cell(2, null)])).toEqual([]);
  expect(said([move('attack', null, null), move('send', 'angel', 'It is tapped')]).at(-1)).toBe('cannot *: Serra Angel is tapped.');
});

it('is silent over a board looked back at, and says whose turn it is and that it is over', () => {
  expect(said([move('send', 'angel', 'It is tapped')], { lookingBack: true })).toEqual([]);
  expect(said([], { over: { won: true } })).toEqual(['cannot *: The match is over.', 'pay *: The match is over.']);
  expect(whyNot(game, table([], { yours: false }), { ...board, active: 'foe' }).map((w) => w.says)).toEqual(['It is their turn.', 'It is their turn.']);
  expect(said([], { yours: false })).toEqual([]);
  const answer = [move('cast', 'bolt', 'Needs 1 more red'), move('block', 'angel', null)];
  expect(whyNot(game, table(answer), { ...board, active: 'foe' }).map((w) => `${w.asks}: ${w.says}`)).toEqual(['cannot: It is their turn.', 'pay: Shock: Needs 1 more red.', 'pay: Shock: Needs 1 more red.']);
});
