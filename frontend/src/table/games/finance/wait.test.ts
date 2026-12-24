import { describe, expect, it } from 'vitest';
import { layoutOf, street } from './layout';
import type { Card, FinanceBoard } from './types';
import { waitOf } from './wait';

const board = (phase: string, active: 'you' | 'foe', attack: object | null, floor = ['goat']) => ({ phase, active, turn: 4, cards: {}, attack, foe: { floor } }) as unknown as FinanceBoard;
const table = (more: object = {}) => ({ coming: null, beats: [], lookingBack: false, over: null, ...more }) as unknown as Parameters<typeof waitOf>[1];
const attack = { line: ['bull', 'fox'], blocks: {}, may_block: { bull: ['goat', 'owl'], fox: ['owl'] } };

describe('the breath before the blow', () => {
  it('begins as Attack is pressed, goes on while they choose, and is over as the blow comes', () => {
    expect(waitOf(board('main', 'you', { ...attack, may_block: {} }), table(), true)).toMatchObject({ side: 'foe', mine: false, line: ['bull', 'fox'], decided: false });
    expect(waitOf(board('block', 'you', attack), table(), false)).toMatchObject({ may: ['goat', 'owl'], decided: false });
    expect(waitOf(board('block', 'you', attack), table({ coming: { kind: 'done' } }), false)?.decided).toBe(true);
    expect(waitOf(board('block', 'you', attack), table({ coming: { kind: 'done' }, beats: [{}] }), false)).toBeNull();
    expect(waitOf(board('main', 'you', attack), table(), false)).toBeNull();
    expect(waitOf(board('main', 'you', attack, []), table(), true)).toBeNull();
  });
  it('your own choice is not hurried, and nothing is held while you look back', () => {
    expect(waitOf(board('block', 'foe', attack), table(), false)?.mine).toBe(true);
    expect(waitOf(board('block', 'you', attack), table({ lookingBack: true }), false)).toBeNull();
  });
});

describe('the two who fight stand side by side', () => {
  const card = { draw: 'fox', cost: 3 } as Card;
  const floors = (you: string[], foe: string[]) => ({ you: you.map((id) => ({ id, card })), foe: foe.map((id) => ({ id, card })) });
  it.each([['desk', 1728, 894], ['phone', 390, 720]] as const)('on a %s: yours on the left, theirs next to it, and nobody else of theirs moves', (_, w, h) => {
    const lay = layoutOf(w, h), sides = floors(['a', 'b', 'c', 'd', 'e'], ['x', 'y', 'z']);
    const before = street(lay, sides, {}, 'you'), now = street(lay, sides, { y: 'c', z: 'a' }, 'you');
    for (const [theirs, yours] of [['y', 'c'], ['z', 'a']]) {
      expect(now.get(theirs)!.y).toBeCloseTo(now.get(yours)!.y, -2);
      expect(now.get(theirs)!.x - now.get(yours)!.x).toBeCloseTo(now.get(yours)!.room, 3);
    }
    expect(now.get('x')).toEqual(before.get('x'));
  });
  it('also when they attack', () => {
    const now = street(layoutOf(1728, 894), floors(['a', 'b'], ['x', 'y']), { a: 'y' }, 'foe');
    expect(now.get('y')!.x).toBeGreaterThan(now.get('a')!.x);
    expect(now.get('y')!.y).toBeCloseTo(now.get('a')!.y, -2);
  });
});
