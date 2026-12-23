import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Here, type Play } from '../../here';
import type { Board } from '../../types';
import { layoutOf } from './layout';
import { Capital, Tape } from './Street';

const side = (capital: number, rate: number, debt = 1) => ({ capital, debt, rate, bill: rate * debt, capital_after_bill: capital - rate * debt });
const day = (n: number, rate: number, debt = 1) => ({ day: n, rate, your_rate: rate, their_rate: null, your_bill: rate * debt, their_bill: null });

it('shows today’s bill while End turn is pointed at, not the bill of the day after', () => {
  const board = { you: side(24, 2), foe: side(35, 0), tape: [day(6, 2), day(7, 1)], cards: {} } as unknown as Board;
  const after = { ...board, you: side(22, 1), tape: [day(7, 1), day(8, 1)] };
  const play = (kind: string) => ({
    board, table: { moves: [], beats: [], beat: null, yours: true }, bind: () => () => {}, el: () => null, preview: { move: { id: kind, kind }, board: after, sure: true, change: () => null },
  }) as unknown as Play;
  const street = (kind: string) => <Here.Provider value={play(kind)}><Tape /><Capital who="you" lay={layoutOf(1728, 894)} /></Here.Provider>;
  const { rerender } = render(street('end'));
  expect(screen.getByTitle('Today: each Debt costs 2 Capital')).toBeTruthy();
  expect(screen.getByTitle(/The next bill takes 2\./)).toBeTruthy();
  rerender(street('play'));
  expect(screen.getByTitle(/The next bill takes 1\./)).toBeTruthy();
});

it('counts the bill of a fight as the fight leaves it, without the Debt of who dies in it', () => {
  const end = { you: side(24, 3, 2), foe: side(28, 0), tape: [day(6, 3, 2)], die: ['roach'] };
  const board = { you: side(28, 3, 3), foe: side(28, 0), tape: [day(6, 3, 3)], cards: {}, attack: { line: ['swan'], blocks: { roach: 'swan' }, as_it_stands: end } } as unknown as Board;
  const play = { board, table: { moves: [], beats: [], beat: null, yours: true }, bind: () => () => {}, el: () => null, preview: null } as unknown as Play;
  render(<Here.Provider value={play}><Tape /><Capital who="you" lay={layoutOf(1728, 894)} /></Here.Provider>);
  expect(document.querySelector('.fi-banner .fi-left')!.textContent).toBe('18');
  expect(document.querySelector('.fi-banner .fi-red')!.textContent).toBe('−6');
  expect(screen.getByTitle('You pay 6')).toBeTruthy();
});
