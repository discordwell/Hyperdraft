/**
 * usePokemonGame and the shared game store: a new match id clears the last
 * match's state, so the second match in a tab never draws the first one's.
 */
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameState } from '../types';

vi.mock('./useSocket', () => ({
  useSocket: () => ({ isConnected: true }),
}));

import { useGameStore } from '../stores/gameStore';
import { usePokemonGame } from './usePokemonGame';

function finishedState(matchId: string): GameState {
  return {
    match_id: matchId, turn_number: 30, phase: 'PRECOMBAT_MAIN', step: 'MAIN',
    active_player: 'p-old', priority_player: 'p-old',
    players: {
      'p-old': { id: 'p-old', name: 'Ada', life: 0, has_lost: false, hand_size: 3, library_size: 10, prizes_remaining: 0 },
      'p-bot': { id: 'p-bot', name: 'AI Opponent', life: 0, has_lost: true, hand_size: 3, library_size: 10, prizes_remaining: 2 },
    },
    battlefield: [], stack: [], hand: [], graveyard: {}, legal_actions: [], combat: null,
    is_game_over: true, winner: 'p-old', game_mode: 'pokemon',
    game_log: [{ turn: 30, text: 'Turn 30 - Ada', event_type: 'turn' }],
  } as GameState;
}

/** happy-dom's `window.localStorage` has no methods; the store saves the
 *  connection there, so give it an in-memory Storage. */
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

beforeEach(() => {
  installLocalStorage();
});

afterEach(() => {
  cleanup();
  useGameStore.getState().clearGame();
});

describe('usePokemonGame', () => {
  it('clears the store when the match id is not the stored state\'s match', async () => {
    useGameStore.setState({ matchId: 'm-1', playerId: 'p-old', gameState: finishedState('m-1') });
    // What the Draft page does when it opens the next match in the same tab.
    useGameStore.getState().setConnection('m-2', 'p-new');

    const { result } = renderHook(() => usePokemonGame());

    expect(result.current.gameState).toBeNull();
    expect(result.current.isMyTurn).toBe(false);
    await waitFor(() => expect(useGameStore.getState().gameState).toBeNull());
  });

  it('keeps the state of the match it belongs to', () => {
    const state = finishedState('m-1');
    useGameStore.setState({ matchId: 'm-1', playerId: 'p-old', gameState: state });

    const { result } = renderHook(() => usePokemonGame());

    expect(result.current.gameState).toBe(state);
    expect(useGameStore.getState().gameState).toBe(state);
  });

  it('makes it nobody\'s turn once the game is over', () => {
    const over = finishedState('m-1');
    useGameStore.setState({ matchId: 'm-1', playerId: 'p-old', gameState: over });
    const { result } = renderHook(() => usePokemonGame());
    expect(result.current.isMyTurn).toBe(false);

    act(() => useGameStore.setState({ gameState: { ...over, is_game_over: false, winner: null } }));
    expect(result.current.isMyTurn).toBe(true);
  });

  it('sends an offered request as it is and resolves to the engine\'s answer', async () => {
    const live = { ...finishedState('m-1'), is_game_over: false, winner: null };
    useGameStore.setState({ matchId: 'm-1', playerId: 'p-old', gameState: live });
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({
      success: false, message: 'Choose the Energy to discard.', new_state: null, events: [],
    }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => usePokemonGame());

    let answer: unknown;
    await act(async () => {
      answer = await result.current.send({
        action_type: 'PKM_RETREAT', card_id: null, source_id: null, targets: [['b-1'], ['e-water']],
      });
    });

    expect(answer).toEqual({ ok: false, reason: 'Choose the Energy to discard.' });
    const body = JSON.parse(String((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body));
    expect(body).toMatchObject({ action_type: 'PKM_RETREAT', player_id: 'p-old', targets: [['b-1'], ['e-water']] });
    vi.unstubAllGlobals();
  });
});
