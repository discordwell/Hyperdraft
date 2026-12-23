import { fireEvent, render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Here, type Play } from '../../here';
import type { Move, Step } from '../../types';
import { layoutOf } from './layout';
import { Credit } from './Trader';
import type { Card } from './types';

/** A Trader with 4 Credit: which moves its places stand for, and what a click on each comes to. */
function slips(card: Partial<Card>, moves: Partial<Move>[], steps: Partial<Step>[] = []) {
  const make = vi.fn(), note = vi.fn();
  const board = { turn: 7, cards: {}, you: { floor: ['s1'] } };
  const table = { yours: true, moves: moves.map((m) => ({ id: `${m.kind}${m.x}`, label: '', source: 's1', why_not: null, ...m })), steps: steps.map((s, n) => ({ n, undoes: null, by: 'you', source: 's1', board, ...s })), step: { board } };
  const play = { board, table, preview: null, bind: () => () => {}, rest: () => {}, make, note, pointer: { current: { x: 0, y: 0 } }, pressedAt: { current: { x: -999, y: -999 } } } as unknown as Play;
  const { container } = render(<Here.Provider value={play}><Credit id="s1" card={{ credit: 4, ...card } as Card} debt={card.debt!} lay={layoutOf(1728, 894)} room={292} /></Here.Provider>);
  return [...container.querySelectorAll('.fi-credit > *')].map((place) => {
    make.mockClear();
    note.mockClear();
    fireEvent.click(place);
    return make.mock.calls[0]?.[0].id ?? note.mock.calls[0]?.[0] ?? null;
  });
}

// A player's second evening, 2026-12-23: the first of two slips paid back both, a second click on the spot borrowed again, and that Debt could not be paid back.
it('a slip pays back one Debt, and one taken this turn says why it cannot be', () => {
  const moves = [{ kind: 'borrow', x: 1 }, { kind: 'repay', x: 1 }, { kind: 'repay', x: 2 }, { kind: 'repay', x: 3, why_not: 'From the next turn' }];
  expect(slips({ debt: 3, debt_taken_this_turn: 1 }, moves)).toEqual(['repay1', 'repay1', 'From the next turn', 'borrow1']);
});

it('where a Debt has been paid back this turn no click borrows it again', () => {
  const moves = [1, 2, 3, 4].map((x) => ({ kind: 'borrow', x }));
  expect(slips({ debt: 0 }, moves)).toEqual(['borrow1', 'borrow2', 'borrow3', 'borrow4']);
  expect(slips({ debt: 0 }, moves, [{ kind: 'deal' }, { kind: 'repay' }])).toEqual([null, null, null, null]);
  expect(slips({ debt: 0 }, moves, [{ kind: 'deal' }, { kind: 'repay' }, { kind: 'undo', undoes: 1 }])).toEqual(['borrow1', 'borrow2', 'borrow3', 'borrow4']);
});
