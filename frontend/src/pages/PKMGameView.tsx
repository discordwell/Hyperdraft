/**
 * PKMGameView: a Pokémon match. `PKMScreen` draws one state as the person sees it (the header, the board, the
 * Concede button and, once the game is over, the end box); `PKMGameView` feeds it from the store and the socket.
 * Concede asks the layout's one question, and a conceded game ends on the kit's EndScreen, "You conceded" (the
 * coordinator, 2026-12-15).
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
import { LeaveMatchDialog } from '../components/brand/GameViewLayout';
import { getMode } from '../components/brand/modes';
import { useDiscoveryStore } from '../stores/discoveryStore';
import { DRAFT } from '../routes';
import { CONCEDED_CAUSE, EndScreen, RefusalNote, useConcede, type SubmitAnswer } from '../components/draft';
import type { GameState } from '../types';

export interface PKMScreenProps {
  gameState: GameState;
  playerId: string;
  matchId?: string;
  send: (request: PKMRequest) => Promise<SubmitAnswer>;
  submitChoice: (choiceId: string, selected: string[]) => Promise<SubmitAnswer>;
  /** Concedes, once the person answered Leave to "Leave the match?". */
  onConcede: () => void;
  /** The server took the person's concede: the kit's EndScreen, in place of the end box. */
  conceded?: boolean;
  /** Why the last concede failed, shown under Concede. */
  concedeError?: string | null;
  /** The conceded end's Rematch; it rejects on a failure, which the EndScreen shows. */
  startRematch?: (() => Promise<unknown>) | null;
  rematchPending: boolean;
  rematchError: string | null;
  onRematch: () => void;
  onLeave: () => void;
}

export function PKMScreen({
  gameState, playerId, matchId, send, submitChoice, onConcede, conceded = false, concedeError = null, startRematch = null,
  rematchPending, rematchError, onRematch, onLeave,
}: PKMScreenProps) {
  const [askingConcede, setAskingConcede] = useState(false);
  const opponent = Object.entries(gameState.players).find(([id]) => id !== playerId)?.[1];
  const opponentName = opponent?.name;
  const myTurn = !gameState.is_game_over && gameState.active_player === playerId;
  // A concede the server took ends the game here, before its final state arrives.
  const over = gameState.is_game_over || conceded;
  return (
    <GameViewLayout
      mode="pokemon"
      matchId={matchId}
      turn={gameState.turn_number}
      phase={gameState.is_game_over ? 'game over' : myTurn ? 'your turn' : 'opponent'}
      opponentName={opponentName}
      playerName={gameState.players[playerId]?.name}
      live={!over}
    >
      <div className="relative min-h-[calc(100vh-3.5rem)] bg-emerald-950">
        <div className="absolute right-2 top-1 z-10 flex flex-col items-end">
          <button
            onClick={() => setAskingConcede(true)}
            className="text-xs text-red-400 hover:text-red-300"
          >
            Concede
          </button>
          <RefusalNote reason={concedeError} />
        </div>
        <PKMGameBoard gameState={gameState} playerId={playerId} send={send} submitChoice={submitChoice} />
        {askingConcede && (
          <LeaveMatchDialog
            onLeave={() => {
              setAskingConcede(false);
              onConcede();
            }}
            onStay={() => setAskingConcede(false)}
          />
        )}
        {conceded ? (
          <EndScreen
            outcome="loss"
            cause={CONCEDED_CAUSE}
            numbers={[
              { label: 'Your Prizes left', value: gameState.players[playerId]?.prizes_remaining ?? 0 },
              { label: `${opponentName ?? 'Opponent'}'s Prizes left`, value: opponent?.prizes_remaining ?? 0 },
              { label: 'Turn', value: gameState.turn_number },
            ]}
            onRematch={startRematch}
            onBack={onLeave}
          />
        ) : gameState.is_game_over && (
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

  // The concede's failure shows under Concede: this view shows no store error.
  const concede = useConcede(matchId, () => matchAPI.concede(matchId!, playerId!));

  const leaveToDraft = useCallback(() => navigate(DRAFT), [navigate]);

  // A new Pokémon match from the request this one was made from (`match_config`: the decks and the difficulty),
  // opened in place. A state from before `match_config` makes a default match. It rejects on a failure, which the
  // kit's EndScreen shows; the end box's Rematch catches it.
  const startRematch = useCallback(async () => {
    if (!gameState || !playerId) return;
    const created = await matchAPI.create(gameState.match_config ?? {
      mode: 'human_vs_bot',
      game_mode: 'pokemon',
      player_name: gameState.players[playerId]?.name,
    });
    await matchAPI.start(created.match_id);
    const next = await matchAPI.getState(created.match_id, created.player_id);
    // One render for the store and the URL: the store's update alone would
    // meet the old URL in the guard above and leave for the Draft page.
    flushSync(() => {
      setConnection(created.match_id, created.player_id, false);
      setGameState(next);
      navigate(`/game/${created.match_id}${getMode('pokemon')?.gameViewSuffix ?? ''}`);
    });
  }, [gameState, playerId, setConnection, setGameState, navigate]);

  const handleRematch = useCallback(async () => {
    setRematchPending(true);
    setRematchError(null);
    try {
      await startRematch();
    } catch (err) {
      setRematchError(err instanceof Error ? err.message : 'Could not start a rematch');
    } finally {
      setRematchPending(false);
    }
  }, [startRematch]);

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
      onConcede={() => void concede.concede()}
      conceded={concede.conceded}
      concedeError={concede.error}
      startRematch={startRematch}
      rematchPending={rematchPending}
      rematchError={rematchError}
      onRematch={handleRematch}
      onLeave={leaveToDraft}
    />
  );
}

export default PKMGameView;
