/**
 * DepthsGameView with the real useDepthsGame: what a person's Play and an
 * ability send, and a refusal on screen.
 *
 * The socket hook is mocked so the view renders from a fixture state; the
 * match API is mocked so each request can be read and answered.
 */
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CardData, GameState, PlayerData } from '../types';

vi.mock('../hooks/useSocket', () => ({ useSocket: () => ({ isConnected: true }) }));

const api = vi.hoisted(() => ({ submitAction: vi.fn(), getState: vi.fn(), concede: vi.fn() }));
vi.mock('../services/api', () => ({ matchAPI: api }));

import { DepthsGameView } from './DepthsGameView';
import { useGameStore } from '../stores/gameStore';
import { useCardInspectorStore } from '../hooks/useCardInspector';

function player(id: string, extra: Partial<PlayerData> = {}): PlayerData {
  return {
    id, name: id, life: 25, has_lost: false, hand_size: 1, library_size: 20,
    tc: 3, sc: 3, tc_max: 5, sc_max: 5, flagship_id: null, ...extra,
  };
}

function card(id: string, name: string, types: string[], extra: Partial<CardData> = {}): CardData {
  return {
    id, name, domain: null, mana_cost: null, types, subtypes: [], power: null, toughness: null, text: '',
    tapped: false, counters: {}, damage: 0, controller: 'alice', owner: 'alice', depth_band: 'PERISCOPE', ...extra,
  } as CardData;
}

const reroute = card('d1', 'Battery Reroute', ['ENCHANTMENT']);
const raider = card('h1', 'Coastal Raider', ['DEPTHS_VESSEL'], { depths_cost: { tc: 2, sc: 0 } });

function state(me: Partial<PlayerData> = {}): GameState {
  return {
    match_id: 'm1', turn_number: 5, phase: 'PRECOMBAT_MAIN', step: 'MAIN', active_player: 'alice',
    priority_player: 'alice', players: { alice: player('alice', me), bob: player('bob') }, battlefield: [reroute],
    stack: [], hand: [raider], graveyard: { alice: [], bob: [] }, legal_actions: [], combat: null,
    is_game_over: false, winner: null, game_mode: 'depths', depths_phase: 'PRECOMBAT_MAIN',
    mode_state: {
      depths_cards: {
        h1: { play: 'deploy', default_band: 'SURFACE', target: null },
        d1: { abilities: [{ index: 1, cost: { sc: 2 }, text: '{2S}: gain 1 TC', targets: 0, used: false }] },
      },
    },
  } as unknown as GameState;
}

function renderView(gameState: GameState) {
  act(() => {
    useGameStore.setState({ matchId: 'm1', playerId: 'alice', gameState });
  });
  return render(
    <MemoryRouter initialEntries={['/game/m1/depths']}>
      <Routes>
        <Route path="/game/:matchId/depths" element={<DepthsGameView />} />
      </Routes>
    </MemoryRouter>,
  );
}

// happy-dom's `window.localStorage` has no methods, and the store saves the
// connection there, so each test gets an in-memory Storage.
function installLocalStorage() {
  const items = new Map<string, string>();
  const storage: Storage = {
    get length() { return items.size; },
    clear: () => items.clear(),
    getItem: (key) => items.get(key) ?? null,
    key: (i) => Array.from(items.keys())[i] ?? null,
    removeItem: (key) => { items.delete(key); },
    setItem: (key, value) => { items.set(key, String(value)); },
  };
  Object.defineProperty(window, 'localStorage', { value: storage, configurable: true, writable: true });
}

beforeEach(installLocalStorage);

afterEach(() => {
  act(() => {
    useGameStore.setState({ matchId: null, playerId: null, gameState: null });
    useGameStore.getState().setError(null);
    useCardInspectorStore.getState().close();
  });
  vi.clearAllMocks();
});

const sent = () => api.submitAction.mock.calls.map(([, request]) => request);

describe('DepthsGameView', () => {
  it("shows the engine's reason when it refuses a Play, and clears it on the next move taken", async () => {
    api.submitAction.mockResolvedValueOnce({ success: false, message: 'Needs 2T 1S, you have 3T 0S' });
    renderView(state({ sc: 0 }));

    fireEvent.click(screen.getByText('Coastal Raider', { selector: 'div' }));
    await act(async () => {
      useCardInspectorStore.getState().actions[0].onClick();
    });

    expect(sent()[0]).toMatchObject({ action_type: 'DEPTHS_PLAY_CARD', card_id: 'h1', targets: [] });
    expect(useGameStore.getState().ui.error).toBe('Needs 2T 1S, you have 3T 0S');
    expect(screen.getByText('Needs 2T 1S, you have 3T 0S')).toBeTruthy();

    api.submitAction.mockResolvedValueOnce({ success: true, message: 'Turn ended' });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Surface (End)' }));
    });
    await waitFor(() => expect(screen.queryByText('Needs 2T 1S, you have 3T 0S')).toBeNull());
  });

  it('marks a card you cannot pay for as not playable', () => {
    renderView(state({ tc: 1 }));

    expect(screen.getByText('Coastal Raider', { selector: 'div' }).closest('button')!.className).toContain('opacity-50');
  });

  it("sends a Doctrine's ability by source and index", async () => {
    api.submitAction.mockResolvedValueOnce({ success: true, message: 'Ability activated' });
    renderView(state());

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '2S gain 1 TC' }));
    });

    expect(sent()[0]).toMatchObject({
      action_type: 'DEPTHS_ACTIVATE_ABILITY', source_id: 'd1', ability_index: 1, targets: [],
    });
    expect(sent()[0]).not.toHaveProperty('ability_id');
  });
});
