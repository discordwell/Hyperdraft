import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Here, type Play } from '../../here';
import type { Board } from '../../types';
import { layoutOf } from './layout';
import { Capital, Tape } from './Street';

const side = (capital: number, rate: number) => ({ capital, debt: 1, rate, bill: rate });
const day = (n: number, rate: number) => ({ day: n, rate, your_rate: rate, their_rate: null });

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
