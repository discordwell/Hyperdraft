/**
 * useMinecraftGame: once the game is over nothing on the board can act.
 * After the winning blow the board used to stay live, with End Turn and
 * every Attack button lit, because the hook still called it your turn.
 */
import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CardData, GameState, PlayerData } from '../types';

vi.mock('./useSocket', () => ({ useSocket: () => ({ isConnected: true }) }));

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
  useGameStore.setState({ matchId: null, playerId: null, gameState: null });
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
});
