/** The last seconds of a match (a critic, 2026-12-24): with nobody left to fly off nothing happened for more than a second before the last page, and the dotted line of
 *  whoever had flown stayed, one end of it in the sky. */
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import recorded from '../../recorded/last/finance.json';
import type { Beat, Page, Step } from '../../types';
import { BREATH, blowOf } from './blow';
import finance from './index';
import type { FinanceBoard } from './types';

afterEach(() => vi.unstubAllGlobals());

const over = (foe: string[], label = 'out of Capital', by: 'you' | null = null) => finance.ends!([{ n: 0, by, label, board: { you: { capital: 9, floor: ['a'] }, foe: { capital: label === 'conceded' ? 12 : 0, floor: foe } } }] as unknown as Step<FinanceBoard>[]);

it('waits for the last page as long as there is something to see', () => {
  expect([over([]), over(['b']), over(['b', 'c', 'd']), over([...'bcdefghijklmnop'])]).toEqual([1500, 1800, 1980, 2700]);
  expect(over(['b'], 'conceded', 'you')).toBe(1500);
});

it('holds whoever struck the last blow in the banner until it falls, at any pace', () => {
  for (const ms of [240, 390, 546]) {
    const at = (ends: boolean) => blowOf({ kind: 'blow', struck: 'foe', dealt: 5, ends } as unknown as Beat, ms)!;
    expect(at(true).holds - at(true).lands).toBeCloseTo(BREATH);
    expect(at(false).holds - at(false).lands).toBeLessThan(BREATH / 2);
  }
});

it('draws no line to a Trader that has flown off', async () => {
  const page = structuredClone(recorded.won) as unknown as Page, { you, foe, cards } = page.steps[0].board as FinanceBoard;
  cards[foe.floor[0]].bet_against = cards[you.floor[0]].called ??= 'Fox 1';
  cards[you.floor[1]].bet_against = cards[you.floor[0]].called;
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify(page)));
  markIntro(page.game);
  render(<MemoryRouter initialEntries={[`/play/${page.id}`]}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  await screen.findByRole('dialog', { name: 'The match is over' }, { timeout: 9000 });
  expect(document.querySelectorAll('.fi-lines path[data-kind=bet]')).toHaveLength(1);
}, 15_000);
