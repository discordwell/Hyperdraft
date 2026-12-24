/** The last points are stolen: what the page does from the moment the match is over until the last page comes. */
import { act, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import type { Page, Step } from '../../types';
import { goneAt, robbedOf } from './Fallen';
import { lifted, type Rect } from './plan';
import { STOLEN } from './tempo';
import type { Scp } from './types';

const recorded = import.meta.glob<Record<'won' | 'lost', Page<Scp>>>('../../recorded/last/scp.json', { import: 'default' });

beforeEach(() => localStorage.clear());
afterEach(() => vi.unstubAllGlobals());

/** The recorded end, and the break-in before it: the last monster still hangs in cell 2, and the thieves have 8 of 9. */
async function lastMove(): Promise<Page<Scp>> {
  const page = (await recorded['../../recorded/last/scp.json']()).lost, over = page.steps[0], after = over.board, last = 'k19';
  const before: Scp = { ...after, foe: { ...after.foe, actions: 1, score: 8, won: after.foe.won.filter((id) => id !== last) }, cells: after.cells.map((c, i) => (i === 1 ? { ...c, card: last } : c)) };
  const beats = [{ kind: 'reveal', place: 'cell/2', card: last, outcome: 'stolen', n: 3, shows: last, burned: [], burns: 0, pays: 0, had: 0, brings: [] }] as never;
  const step = (n: number, board: Scp, more: Partial<Step<Scp>>): Step<Scp> => ({ ...over, n, board, beats: [], by: 'foe', kind: 'gain', label: 'Take 1 money', ...more });
  return { ...page, id: 'm1', last: 2, steps: [step(0, before, { by: null, kind: 'deal' }), step(1, after, { kind: 'run', label: 'Break into cell 2', placement: 'cell/2', beats }), step(2, after, { by: null, kind: 'over', label: 'stolen' })] };
}

it('asks nothing and counts nothing once the box is shut, and has the number that ended it on the lid', async () => {
  const page = await lastMove();
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify(page)));
  markIntro('scp');
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  const house = await waitFor(() => { const el = document.querySelector<HTMLElement>('.scp[data-won=thieves]'); expect(el).not.toBeNull(); return el!; }, { timeout: 9000 });
  expect(house.querySelector('.scp-lid')).toHaveTextContent('11/9');
  await act(() => new Promise<void>((then) => { setTimeout(then, STOLEN.shuts); }));
  const stands = () => [...house.querySelectorAll('.t-stat')].map((el) => el.textContent), shut = stands();
  expect(shut.length).toBeGreaterThan(5);
  while (!screen.queryByRole('dialog', { name: 'The match is over' })) {
    expect(stands()).toEqual(shut);
    expect(house.querySelector('.scp-controls')).toHaveAttribute('data-waits'); // out of sight: Undo and what ends a turn
    expect(house.querySelector('[data-move], .scp-asks')).toBeNull();
    await act(() => new Promise<void>((then) => { setTimeout(then, 60); }));
  }
}, 20_000);

it('goes black behind them from the place they robbed outwards, and is over before the last page', () => {
  const order = (from: number | null) => goneAt(from).map((ms, place) => [ms, place]).sort(([a], [b]) => a - b).map(([, place]) => place);
  expect(order(2)).toEqual([2, 3, 1, 4, 0]);
  expect(order(4)).toEqual([4, 3, 2, 1, 0]);
  expect(order(null)).toEqual([0, 1, 2, 3, 4]);
  expect(Math.min(...goneAt(3))).toBe(STOLEN.runs); // until then nothing moves
  expect(STOLEN.runs + STOLEN.takes).toBeLessThan(1900);
});

it('knows which place it was: a cell, or the office', () => {
  const board = (score: number, card: string | null, office = false) => ({ board: { you: { side: 'thieves', score, target: 9 }, foe: { side: 'guards' }, cells: [{ card: null }, { card }], run: office ? { office } : null } }) as unknown as Step<Scp>;
  expect([robbedOf([board(7, 'k1'), board(9, null), board(9, null)]), robbedOf([board(7, 'k1', true), board(9, 'k1')]), robbedOf([board(7, 'k1')])]).toEqual([2, 0, null]);
});

it('is carried over the heads of the first two, who step apart when they stand too close to be told from one another', () => {
  const two: Rect[] = [[176, 670, 304, 876], [226, 682, 354, 876]], { x, y, apart } = lifted({ phone: false }, two);
  expect(apart).toBe(58);
  expect([30 + 59 + x, 638 + 118 + y]).toEqual([(240 + 290 + 58) / 2, 683]); // its middle over theirs, its foot on the taller head
  expect(lifted({ phone: false }, two.slice(0, 1)).x + 89).toBe(240);
});
