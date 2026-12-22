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

describe('useFinanceGame reads what the server says', () => {
  const inHand = (id: string, cost: string): CardData => ({
    id, name: id, mana_cost: cost, types: ['FIN_TRADER'], subtypes: [], power: 1, toughness: 1,
    text: '', tapped: false, counters: {}, damage: 0, controller: 'p1', owner: 'p1',
  });
  const withState = (modeState: Record<string, unknown>) => useGameStore.setState({
    gameState: {
      match_id: 'm-1', turn_number: 3, phase: 'PRECOMBAT_MAIN', step: 'MAIN', active_player: 'p1',
      priority_player: 'p1', battlefield: [], stack: [], hand: [], graveyard: {}, legal_actions: [],
      combat: null, is_game_over: false, winner: null, game_mode: 'finance', mode_state: modeState,
      players: {
        p1: { id: 'p1', name: 'You', life: 30, has_lost: false, hand_size: 0, library_size: 30, mana_crystals: 3, mana_crystals_available: 1 },
        p2: { id: 'p2', name: 'Bot', life: 30, has_lost: false, hand_size: 0, library_size: 30 },
      },
    } as GameState,
  });

  afterEach(() => {
    useGameStore.setState({ gameState: null });
  });

  it('plays a card exactly when finance_hand gives no reason, whatever its printed cost', () => {
    // Printed {2} with 1 Liquidity: a reduction makes it 1.
    withState({ finance_hand: { cheap: { cost: 1, reason: null }, dear: { cost: 3, reason: 'Need 3 Liquidity, you have 1' } } });
    const { result } = renderHook(() => useFinanceGame());
    expect(result.current.canPlayCard(inHand('cheap', '{2}'))).toBe(true);
    expect(result.current.canPlayCard(inHand('dear', '{1}'))).toBe(false);
    expect(result.current.canPlayCard(inHand('unpriced', '{0}'))).toBe(false);
  });

  it('attacks with a Trader exactly when finance_attackers gives no reason', () => {
    withState({ finance_attackers: { ready: null, fresh: 'fresh entered this turn' } });
    const { result } = renderHook(() => useFinanceGame());
    expect(result.current.canAttack(inHand('ready', '{1}'))).toBe(true);
    expect(result.current.canAttack(inHand('fresh', '{1}'))).toBe(false);
  });

  it('sends an ability by its index and its target, and no ability_id', async () => {
    const { result } = renderHook(() => useFinanceGame());
    api.submitAction.mockResolvedValueOnce({ success: true, message: '' });
    await act(async () => {
      await result.current.activateAbility('skimmer', 0, ['p2']);
    });
    const sent = api.submitAction.mock.calls[api.submitAction.mock.calls.length - 1][1];
    expect(sent).toMatchObject({ action_type: 'FIN_ACTIVATE_ABILITY', source_id: 'skimmer', ability_index: 0, targets: [['p2']] });
    expect(sent).not.toHaveProperty('ability_id');
  });
});
