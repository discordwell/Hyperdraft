/**
 * YGOGameView on the real render path: a new match opens on itself, not on the last match's
 * state (play note break 7), and the End Phase discard YGO-5 opens is answered on screen. The
 * socket is stubbed; every REST call goes to a mocked fetch.
 */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CardData, GameState, PendingChoice } from '../types';

vi.mock('../hooks/useSocket', () => ({
  useSocket: () => ({ isConnected: true }),
}));

import { useGameStore } from '../stores/gameStore';
import { YGOGameView } from './YGOGameView';

const EMPTY = [null, null, null, null, null];

function ygo(id: string, name: string, controller: string): CardData {
  return {
    id, name, mana_cost: null, types: ['YGO_MONSTER'], subtypes: [], power: null, toughness: null, text: '',
    tapped: false, counters: {}, damage: 0, controller, owner: controller, level: 4, atk: 1800, def_val: 1000,
  } as CardData;
}

function ygoState(matchId: string, me: string, over: Partial<GameState> = {}): GameState {
  return {
    match_id: matchId, turn_number: 6, phase: 'PRECOMBAT_MAIN', step: 'MAIN', active_player: me, priority_player: me,
    players: {
      [me]: { id: me, name: 'Ada', life: 8000, lp: 8000, has_lost: false, hand_size: 0, library_size: 30 },
      'p-bot': { id: 'p-bot', name: 'AI Opponent', life: 8000, lp: 8000, has_lost: false, hand_size: 5, library_size: 30 },
    },
    battlefield: [], stack: [], hand: [], graveyard: { [me]: [], 'p-bot': [] }, legal_actions: [], combat: null,
    is_game_over: false, winner: null, game_mode: 'yugioh', game_log: [],
    monster_zones: { [me]: EMPTY, 'p-bot': EMPTY }, spell_trap_zones: { [me]: EMPTY, 'p-bot': EMPTY },
    field_spells: { [me]: null, 'p-bot': null }, banished: { [me]: [], 'p-bot': [] },
    ygo_phase: 'MAIN1', mode_state: { ygo_cards: {} },
    ...over,
  } as GameState;
}

let fetchMock: ReturnType<typeof vi.fn>;

function jsonResponse(body: unknown) {
  return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
}

function renderView(matchId: string) {
  return render(
    <MemoryRouter initialEntries={[`/game/${matchId}/ygo`]}>
      <Routes>
        <Route path="/game/:matchId/ygo" element={<YGOGameView />} />
        <Route path="/draft" element={<div>Draft page</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

const NEW_HAND = [ygo('m2-dm', 'Dark Magician', 'p-new'), ygo('m2-imp', 'Feral Imp', 'p-new')];

beforeEach(() => {
  fetchMock = vi.fn(async (url: string) => {
    if (url.includes('/match/m-2/state')) return jsonResponse(ygoState('m-2', 'p-new', { hand: NEW_HAND }));
    if (url.endsWith('/choice')) return jsonResponse({ success: true, message: 'Choice submitted', new_state: null, events: [] });
    return jsonResponse({ success: true, message: 'Action accepted', new_state: null, events: [] });
  });
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  useGameStore.getState().clearGame();
});

describe('YGOGameView', () => {
  it('opens a new match on its own state, not the last match\'s', async () => {
    const oldHand = [ygo('m1-cyl', 'Magic Cylinder', 'p-old'), ygo('m1-tiv', 'Tribe-Infecting Virus', 'p-old')];
    useGameStore.setState({ matchId: 'm-1', playerId: 'p-old', gameState: ygoState('m-1', 'p-old', { hand: oldHand }) });
    useGameStore.getState().setConnection('m-2', 'p-new');

    renderView('m-2');

    await waitFor(() => expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/match/m-2/state'))).toBe(true));
    await waitFor(() => expect(document.querySelector('[data-card-id="m2-dm"]')).not.toBeNull());
    expect(document.querySelector('[data-card-id="m1-cyl"]')).toBeNull();
  });

  it('shows the End Phase discard by its labels and sends the two picked ids', async () => {
    const hand = Array.from({ length: 8 }, (_, i) => ygo(`h-${i}`, `Card ${i}`, 'p-me'));
    const discard: PendingChoice = {
      id: 'c-discard', choice_type: 'discard', player: 'p-me', prompt: 'Discard 2 (hand limit 6)',
      options: hand.map((card) => ({ id: card.id, label: card.name })), source_id: '', min_choices: 2, max_choices: 2,
    };
    useGameStore.setState({ matchId: 'm-1', playerId: 'p-me', gameState: ygoState('m-1', 'p-me', { hand, ygo_phase: 'END', pending_choice: discard }) });

    renderView('m-1');

    for (const card of hand) expect(screen.getByRole('button', { name: card.name })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Card 3' }));
    fireEvent.click(screen.getByRole('button', { name: 'Card 6' }));
    fireEvent.click(screen.getByRole('button', { name: /confirm/i }));

    await waitFor(() => expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith('/match/m-1/choice'))).toBe(true));
    const [, init] = fetchMock.mock.calls.find(([url]) => String(url).endsWith('/match/m-1/choice'))!;
    expect(JSON.parse(String((init as RequestInit).body))).toMatchObject({ choice_id: 'c-discard', selected: ['h-3', 'h-6'] });
  });
});
