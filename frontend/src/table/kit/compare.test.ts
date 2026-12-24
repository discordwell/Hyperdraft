import { describe, expect, it } from 'vitest';
import type { Board } from '../types';
import { agreed, changeAt, dealsHand, fatesOf, valueAt, zoneOf, zonesOf } from './compare';

const board = (you: object, foe: object, cards: Record<string, object>, more: object = {}): Board =>
  ({ turn: 1, you, foe, cards: Object.fromEntries(Object.entries(cards).map(([id, c]) => [id, { name: id, ...c }])), ...more }) as Board;
const UNSURE = { unsure: true };

describe('what changes between two boards', () => {
  const before = board({ life: 20, hand: ['h1', 'h2'], minions: ['m1', 'm2'], graveyard: [], piles: { nap: [] } },
    { life: 11, minions: ['f1'], graveyard: [] }, { h1: { cost: 3 }, h2: {}, m1: { health: 4 }, m2: { health: 1 }, f1: { health: 2 } },
    { trick: { pounce: 'h9' } });
  const after = board({ life: 17, hand: ['h2'], minions: ['m1', 'new', 'm2'], graveyard: ['h1'], piles: { nap: ['h9'] } },
    { life: UNSURE, minions: [], graveyard: ['f1'] }, { h1: { cost: 3 }, h2: {}, m1: { health: 2 }, m2: { health: 1 }, f1: { health: 2 }, new: {} },
    { trick: { pounce: null } });

  it('reads a value by its path: a side\'s, a card\'s, a list as its length', () => {
    expect(valueAt(before, 'you.life')).toBe(20);
    expect(valueAt(before, 'm1.health')).toBe(4);
    expect(valueAt(before, 'you.hand')).toBe(2);
    expect(valueAt(after, 'you.piles.nap')).toBe(1);
    expect(valueAt(after, 'foe.life')).toBe('?');
    expect(valueAt(before, 'you.nothing.here')).toBeUndefined();
  });

  it('says by how much a number changed, and "?" where something hidden decides it', () => {
    expect(changeAt(before, after, 'you.life')).toMatchObject({ from: 20, to: 17, by: -3, unsure: false });
    expect(changeAt(before, after, 'foe.life')).toMatchObject({ to: '?', by: null, unsure: true });
    expect(changeAt(before, after, 'm2.health')).toBeNull();
  });

  it('knows a death from a card played, a move and an arrival', () => {
    const fates = fatesOf(before, after);
    expect(fates.get('f1')?.kind).toBe('dies');
    expect(fates.get('h1')).toMatchObject({ kind: 'moves', from: 'you.hand', to: 'you.graveyard' });
    expect(fates.get('new')).toMatchObject({ kind: 'comes', to: 'you.minions' });
    expect(fates.has('m1')).toBe(false);
  });

  it('calls a card that may be gone "perhaps", never dead', () => {
    const some = board({ minions: [UNSURE] }, { minions: UNSURE }, { m1: {} });
    const fates = fatesOf(board({ minions: ['m1', 'm2'] }, { minions: ['f1'] }, { m1: {}, m2: {}, f1: {} }), some);
    expect([...fates.values()].map((f) => f.kind)).toEqual(['perhaps', 'perhaps', 'perhaps']);
  });

  it('finds a card that stands alone or deep in the board', () => {
    expect(zonesOf(before).get('h9')).toBeUndefined(); // no such card is on show
    const deep = board({ hero: 'k' }, {}, { k: {}, u: {} }, { lanes: [{ unit: 'u' }] });
    expect([...zonesOf(deep)]).toEqual([['k', 'you.hero'], ['u', 'lanes.0.unit']]);
  });

  it('shows newcomers as ghosts where they would stand, and keeps what would leave', () => {
    expect(zoneOf(before, null, 'you.minions').map((c) => c.id)).toEqual(['m1', 'm2']);
    expect(zoneOf(before, after, 'you.minions')).toEqual([{ id: 'm1', ghost: false }, { id: 'new', ghost: true }, { id: 'm2', ghost: false }]);
    expect(zoneOf(before, after, 'foe.minions')).toEqual([{ id: 'f1', ghost: false }]);
  });

  it('shows an unknown card to come as one nobody knows', () => {
    const drew = { ...before, you: { ...before.you, hand: ['h1', 'h2', UNSURE] } } as unknown as Board;
    expect(zoneOf(before, drew, 'you.hand').map((c) => c.id)).toEqual(['h1', 'h2', '?you.hand.0']);
  });

  it('shows of two ways to make a move only what both come to', () => {
    const now = board({ hand: [], used: ['x', 'y'] }, { life: 9 }, { x: {}, y: {}, imp: { health: 5 } });
    const one = board({ hand: ['x'], used: ['y'] }, { life: 6 }, { x: {}, y: {}, imp: { health: 1 } });
    const two = board({ hand: ['y'], used: ['x'] }, { life: 6 }, { x: {}, y: {}, imp: { health: 1 } });
    expect(agreed(now, one, two)).toEqual({ ...now, foe: one.foe, cards: one.cards });
  });
});

it('knows a hand that is dealt before the first turn from cards that are drawn', () => {
  const holds = (turn: number, ...hand: string[]) => board({ hand }, {}, Object.fromEntries(hand.map((id) => [id, {}])), { turn });
  const start = holds(0), first = holds(0, 'a', 'b', 'c', 'd', 'e');
  expect(dealsHand(start, first, start)).toBe(true);
  expect(dealsHand(first, holds(0, 'v', 'w', 'x', 'y', 'a'), start)).toBe(true); // one of the old ones came again
  expect(dealsHand(first, holds(0, 'a', 'b', 'c', 'd', 'x'), start)).toBe(false); // one swapped
  expect(dealsHand(holds(1), holds(1, 'a', 'b', 'c'), start)).toBe(false); // in the middle of a match
});
