/**
 * useMinecraftGame: once the game is over nothing on the board can act.
 * After the winning blow the board used to stay live, with End Turn and
 * every Attack button lit, because the hook still called it your turn.
 *
 * A refused move: its reason went to the sidebar's error box, which is hidden
 * below the large breakpoint, so on a narrow screen a refused move looked
 * taken. The hook now keeps the reason for the board to show by its control.
 */
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CardData, GameState, PlayerData } from '../types';

vi.mock('./useSocket', () => ({ useSocket: () => ({ isConnected: true }) }));

const api = vi.hoisted(() => ({ submitAction: vi.fn() }));
vi.mock('../services/api', () => ({ matchAPI: api }));

import { useMinecraftGame } from './useMinecraftGame';
import { useGameStore } from '../stores/gameStore';

function player(id: string): PlayerData {
  return {
    id,
    name: id,
    life: 20,
    has_lost: false,
    hand_size: 1,
    library_size: 20,
    mc_materials: { wood: 3, stone: 3, iron: 3, redstone: 3, diamond: 3 },
    mc_avatar_gear: {},
    mc_avatar_action_used: false,
  };
}

const mob = {
  id: 'mob',
  name: 'Zombie',
  types: ['MC_MOB'],
  subtypes: ['Hostile'],
  power: 2,
  toughness: 2,
  text: '',
  tapped: false,
  counters: {},
  damage: 0,
  controller: 'alice',
  owner: 'alice',
  mc_cost: { wood: 1 },
} as unknown as CardData;

function state(isGameOver: boolean): GameState {
  return {
    match_id: 'm1',
    turn_number: 9,
    phase: 'PRECOMBAT_MAIN',
    step: 'MAIN',
    active_player: 'alice',
    priority_player: 'alice',
    players: { alice: player('alice'), bob: { ...player('bob'), has_lost: isGameOver, life: isGameOver ? 0 : 20 } },
    battlefield: [mob],
    stack: [],
    pending_triggers: [],
    hand: [{ ...mob, id: 'in-hand' }],
    graveyard: {},
    legal_actions: [],
    is_game_over: isGameOver,
    winner: isGameOver ? 'alice' : null,
    game_mode: 'minecraft',
    minecraft_day_phase: 'day',
  } as unknown as GameState;
}

afterEach(() => {
  act(() => {
    useGameStore.setState({ matchId: null, playerId: null, gameState: null });
    useGameStore.getState().setError(null);
  });
  vi.clearAllMocks();
});

describe('useMinecraftGame', () => {
  it('lets the active player act while the game is live', () => {
    useGameStore.setState({ matchId: 'm1', playerId: 'alice', gameState: state(false) });
    const { result } = renderHook(() => useMinecraftGame());

    expect(result.current.isMyTurn()).toBe(true);
    expect(result.current.canUseMob(mob)).toBe(true);
    expect(result.current.canPlayCard(state(false).hand[0])).toBe(true);
  });

  it('lets nobody act once the game is over', () => {
    useGameStore.setState({ matchId: 'm1', playerId: 'alice', gameState: state(true) });
    const { result } = renderHook(() => useMinecraftGame());

    expect(result.current.isMyTurn()).toBe(false);
    expect(result.current.canUseMob(mob)).toBe(false);
    expect(result.current.canPlayCard(state(true).hand[0])).toBe(false);
  });

  it('reads mode_state, with empty maps for the keys a state lacks', () => {
    const sent = { oil: { alice: 0, bob: 3 }, oil_to_lose: 5, attack: { mob: 3 } };
    useGameStore.setState({ matchId: 'm1', playerId: 'alice', gameState: { ...state(false), mode_state: sent } });
    const { result } = renderHook(() => useMinecraftGame());

    expect(result.current.modeState).toEqual({ ...sent, avatar: {}, targets: {} });
  });

  it('sends a play with its target and no column', async () => {
    useGameStore.setState({ matchId: 'm1', playerId: 'alice', gameState: state(false) });
    api.submitAction.mockResolvedValue({ success: true, message: 'Action resolved' });
    const { result } = renderHook(() => useMinecraftGame());

    await act(async () => { result.current.playCard('c', undefined, 't'); });

    expect(api.submitAction).toHaveBeenCalledTimes(1);
    const [, body] = api.submitAction.mock.calls[0];
    expect(body.action_type).toBe('MC_PLAY_CARD');
    expect(body.card_id).toBe('c');
    expect(body.targets).toEqual([['t']]);
    expect(body.target_column).toBeUndefined();
  });

  it("keeps a refused move's reason, not the store's error, and clears it when the next move starts", async () => {
    useGameStore.setState({ matchId: 'm1', playerId: 'alice', gameState: state(false) });
    api.submitAction.mockResolvedValueOnce({ success: false, message: 'Worker is not ready' });
    const { result } = renderHook(() => useMinecraftGame());

    act(() => result.current.mineWithWorker('mob', 0));
    await waitFor(() => expect(result.current.refusal).toBe('Worker is not ready'));
    expect(useGameStore.getState().ui.error).toBeNull();

    let answer: (value: unknown) => void = () => undefined;
    api.submitAction.mockReturnValueOnce(new Promise((resolve) => { answer = resolve; }));
    act(() => { void result.current.endTurn(); });
    expect(result.current.refusal).toBeNull();
    await act(async () => answer({ success: true, message: 'Action processed' }));
    expect(result.current.refusal).toBeNull();
  });

  it('shows a failed request the same way and does not reject', async () => {
    useGameStore.setState({ matchId: 'm1', playerId: 'alice', gameState: state(false) });
    api.submitAction.mockRejectedValueOnce(new Error('Network down'));
    const { result } = renderHook(() => useMinecraftGame());

    await act(async () => { await expect(result.current.endTurn()).resolves.toBeUndefined(); });
    expect(result.current.refusal).toBe('Network down');
    expect(useGameStore.getState().ui.error).toBeNull();
  });

  it('sends every attacker in one declaration, in the order given', async () => {
    useGameStore.setState({ matchId: 'm1', playerId: 'alice', gameState: state(false) });
    api.submitAction.mockResolvedValue({ success: true, message: 'Combat resolved' });
    const { result } = renderHook(() => useMinecraftGame());

    await act(async () => {
      result.current.attack([{ attacker_id: 'a', target_column: 1 }, { attacker_id: 'b', target_column: 2 }]);
    });

    expect(api.submitAction).toHaveBeenCalledTimes(1);
    const [, body] = api.submitAction.mock.calls[0];
    expect(body.action_type).toBe('MC_DECLARE_ATTACKERS');
    expect(body.attackers).toEqual([
      { attacker_id: 'a', target_column: 1 },
      { attacker_id: 'b', target_column: 2 },
    ]);
  });
});
