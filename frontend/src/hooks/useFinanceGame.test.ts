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
