/**
 * useFinanceGame: a refused move shows the engine's reason, and the next
 * accepted move clears it, so a stale reason does not stay on screen.
 */
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({ submitAction: vi.fn() }));

vi.mock('./useSocket', () => ({
  useSocket: () => ({ isConnected: true }),
}));
vi.mock('../services/api', () => ({
  matchAPI: { submitAction: api.submitAction },
}));

import { useGameStore } from '../stores/gameStore';
import { useFinanceGame } from './useFinanceGame';
import type { CardData, GameState } from '../types';

beforeEach(() => {
  useGameStore.setState({ matchId: 'm-1', playerId: 'p1' });
  useGameStore.getState().setError(null);
});

afterEach(() => {
  cleanup();
  api.submitAction.mockReset();
});

describe('useFinanceGame', () => {
  it('shows a refusal and clears it once a move is accepted', async () => {
    const { result } = renderHook(() => useFinanceGame());

    api.submitAction.mockResolvedValueOnce({ success: false, message: 'Need 3 Liquidity, you have 1' });
    await act(async () => {
      await result.current.playCard('dear');
    });
    expect(result.current.error).toBe('Need 3 Liquidity, you have 1');
    expect(api.submitAction).toHaveBeenLastCalledWith('m-1', expect.objectContaining({
      action_type: 'FIN_PLAY_CARD', player_id: 'p1', card_id: 'dear',
    }));

    api.submitAction.mockResolvedValueOnce({ success: true, message: '' });
    await act(async () => {
      await result.current.playCard('cheap');
    });
    expect(result.current.error).toBeNull();
  });
});

describe('useFinanceGame canPlayCard', () => {
  const inHand = (id: string, cost: string): CardData => ({
    id, name: id, mana_cost: cost, types: ['FIN_TRADER'], subtypes: [], power: 1, toughness: 1,
    text: '', tapped: false, counters: {}, damage: 0, controller: 'p1', owner: 'p1',
  });
  const withState = (active: string, liquidity: number) => useGameStore.setState({
    gameState: {
      match_id: 'm-1', turn_number: 3, phase: 'PRECOMBAT_MAIN', step: 'MAIN', active_player: active,
      priority_player: active, battlefield: [], stack: [], hand: [], graveyard: {}, legal_actions: [],
      combat: null, is_game_over: false, winner: null, game_mode: 'finance',
      players: {
        p1: { id: 'p1', name: 'You', life: 30, has_lost: false, hand_size: 0, library_size: 30, mana_crystals: 3, mana_crystals_available: liquidity },
        p2: { id: 'p2', name: 'Bot', life: 30, has_lost: false, hand_size: 0, library_size: 30 },
      },
    } as GameState,
  });

  afterEach(() => {
    useGameStore.setState({ gameState: null });
  });

  it('allows a card you can pay for on your turn, and nothing on the bot\'s turn', () => {
    withState('p1', 1);
    const { result } = renderHook(() => useFinanceGame());
    expect(result.current.canPlayCard(inHand('cheap', '{1}'))).toBe(true);
    expect(result.current.canPlayCard(inHand('dear', '{2}'))).toBe(false);

    act(() => withState('p2', 3));
    expect(result.current.canPlayCard(inHand('cheap', '{1}'))).toBe(false);
  });
});
