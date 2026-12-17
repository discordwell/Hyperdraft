/**
 * useHSGame Hook
 *
 * The Hearthstone match the store holds: the viewer's seats, its moves as the server offers them
 * (`readHSMoves`: what can be played, attacked and targeted, each card's cost, each disabled
 * control's reason) and `send`, which posts an offer's request as the server wrote it. The hook
 * copies no rule: a move the server does not offer is not a move.
 */

import { useCallback, useMemo } from 'react';
import { useGameStore } from '../stores/gameStore';
import { useSocket } from './useSocket';
import { matchAPI } from '../services/api';
import type { PlayerActionRequest, PlayerData } from '../types';
import type { SubmitAnswer } from '../components/draft';
import { readHSMoves, type HSMoves, type HSOffer } from '../components/game/HSModeState';

export function useHSGame() {
  const store = useGameStore();
  const {
    matchId,
    playerId,
    gameState,
    setGameState,
    setError,
  } = store;

  // Initialize socket connection
  const { isConnected } = useSocket({
    matchId: matchId || undefined,
    playerId: playerId || undefined,
    isSpectator: false,
    onError: (msg) => setError(msg),
  });

  const moves = useMemo((): HSMoves => readHSMoves(gameState), [gameState]);

  /** Posts `offer.request` with the player id, unchanged, and answers the server's `{ ok, reason }`. */
  const send = useCallback(async (offer: HSOffer): Promise<SubmitAnswer> => {
    if (!playerId || !matchId) return { ok: false, reason: null };
    try {
      const request = { ...offer.request, player_id: playerId } as unknown as PlayerActionRequest;
      const result = await matchAPI.submitAction(matchId, request);
      if (result.success && result.new_state) setGameState(result.new_state);
      return { ok: result.success, reason: result.success ? null : result.message };
    } catch (err) {
      return { ok: false, reason: err instanceof Error ? err.message : null };
    }
  }, [playerId, matchId, setGameState]);

  // Check if it's my turn. Nobody's turn once the game is over, so nothing
  // behind the end overlay stays live.
  const isMyTurn = useCallback((): boolean => {
    if (!gameState || !playerId || gameState.is_game_over) return false;
    return gameState.active_player === playerId;
  }, [gameState, playerId]);

  // Get my player data
  const myPlayer = useMemo((): PlayerData | null => {
    if (!gameState || !playerId) return null;
    return gameState.players[playerId] || null;
  }, [gameState, playerId]);

  return {
    // State
    gameState,
    matchId,
    playerId,
    isConnected,
    myPlayer,

    // The viewer's moves, and the one way to make one
    moves,
    send,

    // Queries
    isMyTurn,

    // UI
    setError,
    error: store.ui.error,
  };
}
