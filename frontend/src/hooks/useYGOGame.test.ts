/**
 * useYGOGame: a state from another match is never this match's, and each move carries the
 * person's picks in `targets` (YGO-5's request shapes). The socket is stubbed; every REST call
 * goes to a mocked fetch.
 */
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameState } from '../types';

vi.mock('./useSocket', () => ({
  useSocket: () => ({ isConnected: true }),
}));

import { useGameStore } from '../stores/gameStore';
import { useYGOGame } from './useYGOGame';

function ygoState(matchId: string, me: string): GameState {
  return {
    match_id: matchId, turn_number: 12, phase: 'PRECOMBAT_MAIN', step: 'MAIN', active_player: me, priority_player: me,
    players: {
      [me]: { id: me, name: 'Ada', life: 8000, has_lost: false, hand_size: 5, library_size: 20 },
      'p-bot': { id: 'p-bot', name: 'AI Opponent', life: 8000, has_lost: false, hand_size: 5, library_size: 20 },
    },
    battlefield: [], stack: [], hand: [], graveyard: {}, legal_actions: [], combat: null,
    is_game_over: false, winner: null, game_mode: 'yugioh', game_log: [{ turn: 12, text: 'Turn 12', event_type: 'turn' }],
    ygo_phase: 'MAIN1',
    mode_state: { ygo_cards: { 'h-zaborg': { tributes: 1 } } },
  } as GameState;
}

let fetchMock: ReturnType<typeof vi.fn>;

function sentMoves(): Record<string, unknown>[] {
  return fetchMock.mock.calls
    .filter(([url]) => String(url).includes('/action'))
    .map(([, init]) => JSON.parse(String((init as RequestInit).body)));
}

beforeEach(() => {
  fetchMock = vi.fn(async () => new Response(
    JSON.stringify({ success: true, message: 'Action accepted', new_state: null, events: [] }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  ));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  useGameStore.getState().clearGame();
});

describe('useYGOGame', () => {
  it('gives no state when the store holds another match\'s, and clears it', async () => {
    useGameStore.setState({ matchId: 'm-1', playerId: 'p-old', gameState: ygoState('m-1', 'p-old') });
    // What the Draft page does when it opens the next match in the same tab (break 7).
    useGameStore.getState().setConnection('m-2', 'p-new');

    const { result } = renderHook(() => useYGOGame());

    expect(result.current.gameState).toBeNull();
    expect(result.current.gameLog).toEqual([]);
    expect(result.current.myMonsterZones).toEqual([null, null, null, null, null]);
    await waitFor(() => expect(useGameStore.getState().gameState).toBeNull());
  });

  it('keeps the state of the match it belongs to and reads its picks', () => {
    const state = ygoState('m-1', 'p-me');
    useGameStore.setState({ matchId: 'm-1', playerId: 'p-me', gameState: state });
    const { result } = renderHook(() => useYGOGame());
    expect(result.current.gameState).toBe(state);
    expect(result.current.ygoCards).toEqual({ 'h-zaborg': { tributes: 1 } });
  });

  it('sends a summon\'s tributes and an activation\'s picks in targets', async () => {
    useGameStore.setState({ matchId: 'm-1', playerId: 'p-me', gameState: ygoState('m-1', 'p-me') });
    const { result } = renderHook(() => useYGOGame());

    await act(async () => {
      result.current.normalSummon('h-zaborg', ['f-luster']);
      result.current.setMonster('h-golem', ['f-a', 'f-b']);
      result.current.activateCard('h-armed', ['h-discard', 'f-target']);
      result.current.activateCard('h-pot');
    });

    expect(sentMoves().map(({ action_type, card_id, targets }) => ({ action_type, card_id, targets }))).toEqual([
      { action_type: 'YGO_NORMAL_SUMMON', card_id: 'h-zaborg', targets: [['f-luster']] },
      { action_type: 'YGO_SET_MONSTER', card_id: 'h-golem', targets: [['f-a', 'f-b']] },
      { action_type: 'YGO_ACTIVATE', card_id: 'h-armed', targets: [['h-discard', 'f-target']] },
      { action_type: 'YGO_ACTIVATE', card_id: 'h-pot', targets: [] },
    ]);
  });
});
