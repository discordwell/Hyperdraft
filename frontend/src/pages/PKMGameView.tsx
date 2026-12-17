/**
 * PKMGameView: a Pokémon match. `PKMScreen` draws one state as the person sees it (the header, the board, the
 * Concede button and, once the game is over, the end box); `PKMGameView` feeds it from the store and the socket.
 */

import { useEffect, useCallback, useState } from 'react';
import { flushSync } from 'react-dom';
import { useParams, useNavigate } from 'react-router-dom';
import { usePokemonGame, type PKMRequest } from '../hooks/usePokemonGame';
import { useGameStore } from '../stores/gameStore';
import { PKMGameBoard } from '../components/game/PKMGameBoard';
import { PKMEndOverlay } from '../components/game/PKMEndOverlay';
import { matchAPI } from '../services/api';
import { GameViewLayout } from '../components/brand';
import { getMode } from '../components/brand/modes';
import { useDiscoveryStore } from '../stores/discoveryStore';
import { DRAFT } from '../routes';
import type { SubmitAnswer } from '../components/draft';
import type { GameState } from '../types';

export interface PKMScreenProps {
  gameState: GameState;
  playerId: string;
  matchId?: string;
  send: (request: PKMRequest) => Promise<SubmitAnswer>;
  submitChoice: (choiceId: string, selected: string[]) => Promise<SubmitAnswer>;
  onConcede: () => void;
  rematchPending: boolean;
  rematchError: string | null;
  onRematch: () => void;
  onLeave: () => void;
}

export function PKMScreen({
  gameState, playerId, matchId, send, submitChoice, onConcede, rematchPending, rematchError, onRematch, onLeave,
}: PKMScreenProps) {
  const opponentName = Object.entries(gameState.players).find(([id]) => id !== playerId)?.[1]?.name;
  const myTurn = !gameState.is_game_over && gameState.active_player === playerId;
  return (
    <GameViewLayout
      mode="pokemon"
      matchId={matchId}
      turn={gameState.turn_number}
      phase={gameState.is_game_over ? 'game over' : myTurn ? 'your turn' : 'opponent'}
      opponentName={opponentName}
      playerName={gameState.players[playerId]?.name}
    >
      <div className="relative min-h-[calc(100vh-3.5rem)] bg-emerald-950">
        <div className="absolute right-2 top-1 z-10">
          <button
            onClick={onConcede}
            className="text-xs text-red-400 hover:text-red-300"
          >
            Concede
          </button>
        </div>
        <PKMGameBoard gameState={gameState} playerId={playerId} send={send} submitChoice={submitChoice} />
        {gameState.is_game_over && (
          <PKMEndOverlay
            gameState={gameState}
            playerId={playerId}
            rematchPending={rematchPending}
            rematchError={rematchError}
            onRematch={onRematch}
            onLeave={onLeave}
          />
        )}
      </div>
    </GameViewLayout>
  );
}

export function PKMGameView() {
  useEffect(() => useDiscoveryStore.getState().markPlayed('pokemon'), []);
  const { matchId } = useParams<{ matchId: string }>();
  const navigate = useNavigate();
  const { gameState, playerId, send, submitChoice, setError } = usePokemonGame();

  const storeMatchId = useGameStore((state) => state.matchId);
  const storePlayerId = useGameStore((state) => state.playerId);
  const setGameState = useGameStore((state) => state.setGameState);
  const setConnection = useGameStore((state) => state.setConnection);
  const [rematchPending, setRematchPending] = useState(false);
  const [rematchError, setRematchError] = useState<string | null>(null);

  // Fetch initial state
  useEffect(() => {
    if (!matchId) return;

    if (!storeMatchId || storeMatchId !== matchId) {
      navigate(DRAFT);
      return;
    }

    const fetchState = async () => {
      try {
        const state = await matchAPI.getState(matchId, storePlayerId || undefined);
        setGameState(state);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch game state');
      }
    };

    if (!gameState && storePlayerId) {
      fetchState();
    }
  }, [matchId, storeMatchId, storePlayerId, gameState, navigate, setGameState, setError]);

  // Concede handler
  const handleConcede = useCallback(async () => {
    if (!matchId || !playerId) return;
    if (!confirm('Are you sure you want to concede?')) return;

    try {
      await matchAPI.concede(matchId, playerId);
      navigate(DRAFT);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to concede');
    }
  }, [matchId, playerId, navigate, setError]);

  const leaveToDraft = useCallback(() => navigate(DRAFT), [navigate]);

  // A new Pokémon match, opened in place. The client state carries no
  // difficulty, so the new match takes the default one.
  const handleRematch = useCallback(async () => {
    if (!gameState || !playerId) return;
    setRematchPending(true);
    setRematchError(null);
    try {
      const created = await matchAPI.create({
        mode: 'human_vs_bot',
        game_mode: 'pokemon',
        player_name: gameState.players[playerId]?.name,
      });
      await matchAPI.start(created.match_id);
      // One render for the store and the URL: the store's update alone would
      // meet the old URL in the guard above and leave for the Draft page.
      flushSync(() => {
        setConnection(created.match_id, created.player_id, false);
        navigate(`/game/${created.match_id}${getMode('pokemon')?.gameViewSuffix ?? ''}`);
      });
    } catch (err) {
      setRematchError(err instanceof Error ? err.message : 'Could not start a rematch');
    } finally {
      setRematchPending(false);
    }
  }, [gameState, playerId, setConnection, navigate]);

  // Loading state
  if (!gameState || !playerId) {
    return (
      <div className="min-h-screen bg-brand-ink flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-brand-sheen border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="brand-eyebrow text-brand-chalk">Loading Pokémon match</p>
        </div>
      </div>
    );
  }

  return (
    <PKMScreen
      gameState={gameState}
      playerId={playerId}
      matchId={matchId}
      send={send}
      submitChoice={submitChoice}
      onConcede={handleConcede}
      rematchPending={rematchPending}
      rematchError={rematchError}
      onRematch={handleRematch}
      onLeave={leaveToDraft}
    />
  );
}

export default PKMGameView;
