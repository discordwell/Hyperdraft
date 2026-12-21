/**
 * Auto-pass on the live Magic page (useGame): "Pass until end of turn" and "Stack empty" stop without
 * a write that wakes the effect again. They used to write to the store on every stop, which ran the
 * effect without end; React gave up (error 185) and the match page went blank.
 */
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { matchAPI } from '../services/api';
import { useGameStore } from '../stores/gameStore';
import type { GameState, LegalActionData } from '../types';
import { useGame } from './useGame';

vi.mock('./useSocket', () => ({ useSocket: () => ({ isConnected: true }) }));
vi.mock('../services/api', async (importOriginal) => {
  const real = await importOriginal<typeof import('../services/api')>();
  return { ...real, matchAPI: { ...real.matchAPI, submitAction: vi.fn() } };
});

const LAND = { type: 'PLAY_LAND', card_id: 'c1' } as unknown as LegalActionData;
const PASS = { type: 'PASS' } as unknown as LegalActionData;

function turn(turn_number: number): GameState {
  return { match_id: 'm1', turn_number, priority_player: 'p1', legal_actions: [PASS, LAND], stack: [], players: {}, battlefield: [], hand: [] } as unknown as GameState;
}

beforeEach(() => {
  vi.mocked(matchAPI.submitAction).mockReset();
  useGameStore.setState({ matchId: 'm1', playerId: 'p1', gameState: turn(3) });
  useGameStore.getState().setAutoPassMode('off');
});

describe('auto-pass', () => {
  it('ends "Pass until end of turn" when the next turn begins', () => {
    renderHook(() => useGame());
    act(() => useGameStore.getState().enablePassUntilEndOfTurn());
    expect(useGameStore.getState().ui.autoPassMode).toBe('end_of_turn');
    act(() => useGameStore.setState({ gameState: turn(4) }));
    expect(useGameStore.getState().ui.autoPassMode).toBe('no_actions');
  });

  it('rests in "Stack empty" while the person has something to do', () => {
    renderHook(() => useGame());
    act(() => useGameStore.getState().setAutoPassMode('stack_empty'));
    expect(useGameStore.getState().ui.autoPassMode).toBe('stack_empty');
    expect(matchAPI.submitAction).not.toHaveBeenCalled();
  });
});
