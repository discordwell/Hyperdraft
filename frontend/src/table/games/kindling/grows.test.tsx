/**
 * Whoever can grow is seen without a pointer. A Rattle stood in front with all it needed, and the wall told of the other one, who had been fed last;
 * Coinfang on the bench could become Count Hush, and behind the vast one in front the wall was bare (2026-12-24). So these are positions out of played
 * matches in which somebody can grow, yours and theirs (`recorded/kindling-grows.json`, written by `scripts/table/kindling_grows.py`), as the page draws
 * them at rest.
 */
import { cleanup, render, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';
import type { Who } from '../../types';
import recorded from '../../recorded/kindling-grows.json';
import type { KinBoard } from './types';

const positions = Object.entries(recorded as unknown as Record<string, { board: KinBoard; beats: object[]; can: Record<Who, string[]> }>);

beforeAll(async () => { await loadGame('kindling'); }, 30_000);
beforeEach(() => markIntro('kindling'));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('has somebody in front who can grow, somebody on the bench, and somebody else fed last', () => {
  for (const kind of [/yours: front/, /yours: bench/, /theirs: front/, /theirs: .*bench/, /another fed last/, /vast in front/]) expect(positions.some(([name]) => kind.test(name))).toBe(true);
});

it.each(positions)('%s', async (_, { board, beats, can }) => {
  const step = { n: 0, by: null, kind: 'deal', label: '', source: null, targets: [], placement: null, board, beats, undoes: null };
  const page = {
    id: 'm1', game: 'kindling', level: 'hard', decks: { you: { id: 'orchard', name: 'A' }, foe: { id: 'storm', name: 'B' } }, last: 0, steps: [step], turn: 'you', ask: 'main',
    moves: [{ id: 'end', label: 'End turn', kind: 'end_turn', source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [] }],
    undo: { can: false, why: '' }, over: null, watch: false, moving: 'you', guest: null,
  };
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify(page)));
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  await waitFor(() => expect(document.querySelector('.kin-being')).toBeTruthy());
  for (const who of ['you', 'foe'] as const) {
    const open = (id: string) => board.cards[id].can_become!.filter((b) => b.ready).map((b) => b.look ?? b.form);
    const wall = [...document.querySelectorAll<HTMLElement>(`.kin-form[data-who=${who}][data-open]`)].map((e) => e.dataset.look), front = board[who].front!;
    // One of them has the wall, whoever is in front before all others, and each on the bench has its shadow behind it.
    const has = can[who].includes(front) ? [front] : can[who];
    if (has.length) expect(has.map(open)).toContainEqual(wall);
    else expect(wall).toEqual([]);
    const looms = [...document.querySelectorAll<HTMLElement>(`.kin-being[data-who=${who}]`)].filter((e) => e.querySelector('.kin-looms')).map((e) => e.dataset.thing);
    expect(looms.sort()).toEqual(can[who].filter((id) => id !== front).sort());
  }
});
