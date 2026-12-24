/**
 * The end of a match with its board, in every game, won and lost: both matches were played out by the server (`recorded/last/<game>.json`,
 * written by `scripts/table/ends.py`). `End.test.tsx` looks at the last page alone, without the board under it, and so nobody saw that
 * Finance's board broke as soon as somebody was out of Capital: a lost match ended in a black page (2026-12-24).
 */
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import MatchPage from './Match';
import { countMatch } from './record';
import { markIntro } from './memory';
import type { Page } from './types';

// Its sea is painted on a canvas, which a test has not.
vi.mock('./games/depths/scene/stage', () => ({ Stage: class { start() {} stop() {} set() {} follow() {} settle() {} raise() {} carry() {} lands() {} darkIn() { return 0; } foresee() {} berth() { return null; } where() { return null; } no() {} tipAt() { return null; } } }));

const recorded = import.meta.glob<Record<'won' | 'lost', Page>>('./recorded/last/*.json', { import: 'default' });
const ends = Object.entries(recorded).flatMap(([path, load]) => (['won', 'lost'] as const).map((how) => [path.replace(/.*\/|\.json/g, ''), how, load] as const));

beforeEach(() => localStorage.clear());
afterEach(() => vi.unstubAllGlobals());

it('has every game', () => expect(ends).toHaveLength(24));

it.each(ends)('%s, %s: the board stands and the last page lies over it', async (_, how, load) => {
  const page = (await load())[how];
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify(page)));
  markIntro(page.game);
  countMatch(page);
  render(<MemoryRouter initialEntries={[`/play/${page.id}`]}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  await screen.findByRole('dialog', { name: 'The match is over' }, { timeout: 9000 });
  expect(screen.getByRole('heading', { name: how === 'won' ? 'You won' : 'You lost' })).toBeInTheDocument();
  expect(screen.queryByText(/The table tripped/)).toBeNull();
}, 15_000);
