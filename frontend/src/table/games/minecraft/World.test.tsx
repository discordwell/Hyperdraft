/** The world's board in the page, on the day a match is opened in the person's own turn. */
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';
import type { Move, Page } from '../../types';
import type { Ground, McBoard, Side } from './board';
import minecraft from './index';

vi.mock('../../module', async (real) => ({ ...(await real<object>()), loadGame: vi.fn() }));
afterEach(() => vi.unstubAllGlobals());

const ground = (): Ground => ({ depth: 1, gives: { wood: 2 }, gives_deeper: { wood: 3 }, mined: false, mobs: [] });
const side = (id: string, bed: string): Side => ({
  id, health: 20, max_health: 20, oil: 0, oil_limit: 8, materials: { wood: 5, stone: 5, iron: 5, redstone: 0, diamond: 0 }, hand: [], hand_size: 0, library: 9,
  graveyard: [], gear: { weapon: null, armor: null, tool: null }, strike: 1, armor: 0, acted: false, stands: 'home', bed,
  base: Array.from({ length: 9 }, (_, q) => ({ piece: q === 7 ? bed : null, lit: true })), crafts: { torch: { wood: 1 }, wall: { stone: 2 }, sword: { wood: 1, iron: 2 } },
});
const rest = { name: 'Bed', kind: 'building' as const, health: 6, max_health: 6, lit: true, square: 7, keywords: ['Bed'], says: '', text: '' };
const world: McBoard = {
  turn: 1, active: 'you', clock: { now: 'day', next: 'night', turns_until_next: 4, coming: ['day', 'day', 'day', 'day', 'night', 'night', 'night', 'night'], fog: false, fog_lifts_in: 0, blood_moon: false },
  lanes: ['forest', 'hills', 'cave'].map((name) => ({ name, lit: name !== 'cave', torch: false, you: ground(), foe: ground() })),
  you: side('p1', 't1'), foe: side('p2', 't2'), asked: null, cards: { t1: { ...rest, side: 'you' }, t2: { ...rest, side: 'foe' } },
};
const move = (id: string, more: Partial<Move>): Move => ({
  id, label: id, kind: 'craft', source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [], ...more,
});
const page: Page = {
  id: 'm1', game: 'minecraft', level: 'hard', decks: { you: { id: 'builder', name: 'Builder' }, foe: { id: 'raider', name: 'Raider' } }, last: 0,
  steps: [{ n: 0, by: null, kind: 'deal', label: '', source: null, targets: [], placement: null, board: world, beats: [], undoes: null }],
  turn: 'you', ask: 'main', undo: { can: false, why: 'Nothing to undo' }, over: null, watch: false, moving: 'you', guest: null,
  moves: [
    ...[0, 1, 2].map((n) => move(`mine${n}`, { kind: 'mine', source: 'p1', placement: `ground${n}` })),
    ...[0, 1, 2].map((n) => move(`hit${n}`, { kind: 'hit', source: 'p1', placement: `base${n}` })),
    ...['lane0', 'lane1', 'lane2', 'sq0', 'sq8'].map((to) => move(`torch-${to}`, { source: 'torch', placement: to })),
    move('sword', { source: 'sword' }), move('end', { kind: 'end_turn' }),
  ],
};

it('everything that can be touched is there when a match opens in your own turn: no list of moves lies over the world', async () => {
  vi.mocked(loadGame).mockResolvedValue(minecraft as never);
  markIntro('minecraft');
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify(page)));
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  await screen.findByLabelText('Craft: Torch');
  await waitFor(() => expect(document.querySelector('[data-thing="torch"]')?.getAttribute('data-can')).toBe('use'));
  expect(screen.queryByText('Choose one')).toBeNull();
});
