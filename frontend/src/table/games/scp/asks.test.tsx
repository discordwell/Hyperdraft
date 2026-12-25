/** What a card asks is asked in one place, and what the other side's next turn begins with is on the table. */
import { render, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import type { Move, Page } from '../../types';
import type { Scp } from './types';

const recorded = import.meta.glob<Record<'won' | 'lost', Page<Scp>>>('../../recorded/last/scp.json', { import: 'default' });

beforeEach(() => localStorage.clear());
afterEach(() => vi.unstubAllGlobals());

async function stands(change: (board: Scp) => Scp, moves: (board: Scp) => Move[] = () => []): Promise<HTMLElement> {
  const page = (await recorded['../../recorded/last/scp.json']()).lost, board = change({ ...page.steps[0].board, active: 'you' });
  const now = { ...page, id: 'm1', last: 0, over: null, turn: 'you' as const, ask: 'main', moving: 'you' as const, moves: moves(board), steps: [{ ...page.steps[0], n: 0, by: null, kind: 'deal', beats: [], board }] };
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify(now)));
  markIntro('scp');
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  return waitFor(() => { const el = document.querySelector<HTMLElement>('.scp'); expect(el).not.toBeNull(); return el!; }, { timeout: 9000 });
}
const pick = (id: string): Move => ({ id: `pick:${id}`, kind: 'pick', label: `Take ${id}`, source: id, targets: [], placement: null, modes: [], x: null, why_not: null, chance: false, attackers: [], blocks: [] });

// The Archive Sprint stood there three times at once: the card, a plate with its picture, and the panel (2026-12-24).
it('shows a card that holds others out once: beside them, and not on a plate as well', async () => {
  const from = (board: Scp) => board.you.graveyard.slice(0, 3);
  const house = await stands((board) => { const [card, ...cards] = from(board); return { ...board, question: { who: 'you', kind: 'pick', card, cards } }; }, (board) => from(board).slice(1).map(pick));
  await waitFor(() => expect(house.querySelectorAll('.scp-take').length).toBeGreaterThan(0), { timeout: 4000 });
  expect(house.querySelector('.scp-asks')).toBeNull();
  expect(house.querySelectorAll('.scp-offers-by')).toHaveLength(1);
});

it('keeps the plate where what one picks stands on the board itself', async () => {
  const house = await stands((board) => ({ ...board, question: { who: 'you', kind: 'pick', card: board.you.graveyard[0], cards: board.you.hand.slice(0, 2) } }), (board) => board.you.hand.slice(0, 2).map(pick));
  await waitFor(() => expect(house.querySelector('.scp-asks')).not.toBeNull(), { timeout: 4000 });
});

// It asked with one button in a box over the hand, and to show the cell was hidden behind a press on it (2026-12-24).
it('asks The Press Conference with both answers side by side, and with nothing else', async () => {
  const answer = (id: string, label: string, placement: string | null): Move => ({ ...pick('x'), id, label, source: null, placement, chance: placement !== null });
  const house = await stands((board) => ({ ...board, question: { who: 'you', kind: 'press', card: board.you.graveyard[0], cards: [] } }), () => [answer('pick:0/1', 'Show them cell 1', 'cell/1'), answer('pick:1/1', 'Pay them 4 money', null)]);
  await waitFor(() => expect(house.querySelectorAll('.scp-answers button')).toHaveLength(2), { timeout: 4000 });
  expect(document.querySelector('.t-choice')).toBeNull();
});

// The Midnight Directive gave them seven actions, and their lamps said that none was left (2026-12-24).
it('says how many actions their next turn begins with, while it is yours', async () => {
  const house = await stands((board) => ({ ...board, foe: { ...board.foe, actions: 0, actions_next: 7 } }));
  const theirs = house.querySelector('.scp-bulbs, .scp-matches-left')!;
  expect(theirs).toHaveAttribute('data-say', 'Their actions next turn: 7.');
  expect(theirs.querySelectorAll('[data-waits]')).toHaveLength(7);
  expect(theirs.querySelectorAll('[data-on]')).toHaveLength(0);
});
