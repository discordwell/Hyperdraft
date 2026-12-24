import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Board } from '../types';
import { turnOf } from '../module';
import { Turns } from './Turns';

let play: { table: Record<string, unknown>; game: Record<string, unknown> };
vi.mock('../here', () => ({ usePlay: () => play }));

const board = (more: Record<string, unknown> = {}) => ({ turn: 1, you: {}, foe: {}, cards: {}, ...more }) as unknown as Board;
const at = (b: Board, more: Record<string, unknown> = {}) => {
  play = { game: {}, table: { board: b, over: null, yours: false, thinking: false, lookingBack: false, ...more } };
  return <div><div className="t-board">{more.own ? <i data-own-light="" /> : null}</div><Turns /></div>;
};
const lit = () => document.querySelector<HTMLElement>('.t-turns')!.dataset.lit;

const goes = vi.fn();
beforeEach(() => {
  goes.mockReset();
  HTMLElement.prototype.animate = goes as never;
});
afterEach(cleanup);

describe('whose turn it is', () => {
  it('is what the board says, or the module where the board has other words for it', () => {
    expect(turnOf(board({ active: 'foe' }), {})).toBe('foe');
    expect(turnOf(board({ turn_of: 'you' }), { whose: (b) => (b as unknown as { turn_of: 'you' }).turn_of })).toBe('you');
    expect(turnOf(board({ active: 'foe', phase: 'mulligan' }), {})).toBeNull();
    expect(turnOf(board({ active: 'foe', ask: { kind: 'mulligan' } }), {})).toBeNull();
  });

  it('lights one edge, keeps theirs lit while you answer in it, and none once it is over', () => {
    const { rerender } = render(at(board({ active: 'you' }), { yours: true }));
    expect(lit()).toBe('you');
    rerender(at(board({ active: 'foe' }), { yours: true }));
    expect(lit()).toBe('foe');
    rerender(at(board({ active: 'foe' }), { over: { won: true } }));
    expect(lit()).toBeUndefined();
  });

  it('without a word from the board, is lit for who has to act, and stays so while a move is on its way', () => {
    const { rerender } = render(at(board(), { yours: true }));
    expect(lit()).toBe('you');
    rerender(at(board()));
    expect(lit()).toBe('you');
    rerender(at(board(), { thinking: true }));
    expect(lit()).toBe('foe');
  });

  it('goes over the table at the change, and not when the match opens, when somebody looks back, or on a board that does it itself', () => {
    const { rerender } = render(at(board({ active: 'you' })));
    expect(goes).not.toHaveBeenCalled();
    rerender(at(board({ active: 'foe' })));
    expect(goes).toHaveBeenCalledTimes(1);
    rerender(at(board({ active: 'you' }), { lookingBack: true }));
    rerender(at(board({ active: 'foe' }), { own: true }));
    expect(goes).toHaveBeenCalledTimes(1);
  });
});
