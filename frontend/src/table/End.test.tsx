/**
 * The last page of every game, at the end of a match of its own that the server played (`recorded/ends.json`): the words, why, and the
 * ways on. A game places them itself (`GameModule.Ending`) or has them on the frame's sheet; whichever it is, they are there and work.
 */
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import MatchPage from './Match';
import { countMatch } from './record';
import { markIntro } from './memory';
import type { Page, Step } from './types';
import recorded from './recorded/ends.json';

// Without its board, which has its own tests and paints for long: what is looked at here lies over it.
vi.mock('./module', async (load) => {
  const real = await load<typeof import('./module')>();
  return { ...real, gameHere: () => undefined, loadGame: async (id: string) => ({ ...(await real.loadGame(id))!, Board: () => null }) };
});

type Kept = Omit<Page, 'steps'> & { steps: Omit<Step, 'board'>[]; board: Step['board'] };
const games = Object.entries(recorded as unknown as Record<string, Kept>);
const pageOf = ({ board, steps, ...page }: Kept, more: Partial<Page> = {}): Page => ({ ...page, steps: steps.map((s) => ({ ...s, board })), ...more });

let now: Page, answers: number, asked: string[];
let still: number | undefined; // the page's clock, stopped: on a busy machine the press "at once" came late enough to count (2026-12-24)
beforeEach(() => {
  const runs = performance.now.bind(performance);
  vi.spyOn(performance, 'now').mockImplementation(() => still ?? runs());
  localStorage.clear();
  asked = [];
  answers = 200;
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (init?.method !== 'POST') return new Response(JSON.stringify(now));
    asked.push(url);
    return answers === 200 ? new Response(JSON.stringify({ ...now, id: 'next', over: null })) : new Response('{}', { status: answers });
  });
});
afterEach(() => { still = undefined; vi.restoreAllMocks(); vi.unstubAllGlobals(); });

async function end(page: Page) {
  now = page;
  markIntro(page.game);
  countMatch(page);
  render(<MemoryRouter initialEntries={[`/play/${page.id}`]}><Routes><Route path="/play/:matchId" element={<MatchPage />} /><Route path="*" element={<p>elsewhere</p>} /></Routes></MemoryRouter>);
  return within(await screen.findByRole('dialog', { name: 'The match is over' }, { timeout: 9000 }));
}
/** What was pressed for the board as the end came does nothing, so it is pressed a moment later. */
const later = () => act(() => new Promise<void>((then) => { setTimeout(then, 650); }));

it.each(games)('%s: won, it says so and why, and Again deals the match again', async (_, kept) => {
  still = performance.now();
  const it_is = await end(pageOf(kept));
  expect(it_is.getByRole('heading', { name: 'You won' })).toBeInTheDocument();
  const again = it_is.getByRole('button', { name: 'Again on Regular' });
  await waitFor(() => expect(again).toHaveFocus());
  fireEvent.click(again);
  expect(asked).toEqual([]);
  still = undefined;
  await later();
  expect(it_is.getByRole('button', { name: 'Other decks' })).toBeInTheDocument();
  expect(it_is.queryByLabelText(/^Your last/)).toBeNull(); // the first match: it would only say its own result again
  answers = 500;
  fireEvent.click(again);
  expect(await screen.findByText('The server did not answer. Try again.')).toBeInTheDocument();
  answers = 200;
  fireEvent.click(again);
  await waitFor(() => expect(asked).toEqual([1, 2].map(() => `/api/table/${kept.id}/again`)));
}, 15_000);

it.each(games)('%s: given up, it says so; one looks back at the match and comes to the end again', async (_, kept) => {
  // Who gives up leaves a board on which the match goes on: Cats counts the points only where they have decided it.
  const board = (kept.board as { phase?: string }).phase === 'over' ? { ...(kept.board as object), phase: 'lead' } as Kept['board'] : kept.board;
  const it_is = await end(pageOf({ ...kept, board }, { over: { ...kept.over!, won: false, cause: 'conceded' } }));
  expect(it_is.getByRole('heading', { name: 'You lost' })).toBeInTheDocument();
  expect(it_is.getByText('You gave up')).toBeInTheDocument();
  await later();
  fireEvent.click(it_is.getByRole('button', { name: 'Look back' }));
  expect(await screen.findByRole('dialog', { name: 'What happened' })).toBeInTheDocument();
  expect(screen.queryByRole('dialog', { name: 'The match is over' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'The end' }));
  expect(await screen.findByRole('heading', { name: 'You lost' })).toBeInTheDocument();
}, 15_000);
