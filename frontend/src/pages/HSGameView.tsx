/**
 * HSGameView Page
 *
 * Dedicated game view for Hearthstone-engine games (vanilla HS, Stormrift, etc).
 * The board plays the moves the useHSGame hook reads from the server's offers.
 * Concede asks the layout's one question, and a conceded game ends on the kit's
 * EndScreen, "You conceded" (the coordinator, 2026-12-15).
 */

import { useEffect, useCallback, useState, useMemo, useRef } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { flushSync } from 'react-dom';
import { useParams, useNavigate } from 'react-router-dom';
import { useHSGame } from '../hooks/useHSGame';
import { useGameStore } from '../stores/gameStore';
import { HSGameBoard } from '../components/game/HSGameBoard';
import { DragHintOverlay } from '../components/game/DragHintOverlay';
import { HSGameLog } from '../components/game/HSGameLog';
import { AnimationsToggle } from '../components/game/shared/AnimationsToggle';
import { matchAPI } from '../services/api';
import { ChoiceModal } from '../components/actions/ChoiceModal';
import { usePendingChoice } from '../hooks/usePendingChoice';
import { GameViewLayout } from '../components/brand';
import { LeaveMatchDialog } from '../components/brand/GameViewLayout';
import { CONCEDED_CAUSE, EndScreen, useConcede } from '../components/draft';
import { useDiscoveryStore } from '../stores/discoveryStore';
import { getMode } from '../components/brand/modes';
import { DRAFT } from '../routes';

/**
 * Victory or Defeat, above everything: the header strip (z-30) and a pinned
 * card panel (z-[60]). Focus stays on its two buttons; Escape leaves to the
 * Draft page.
 */
function HSEndOverlay({
  won,
  rematchPending,
  rematchError,
  onRematch,
  onLeave,
}: {
  won: boolean;
  rematchPending: boolean;
  rematchError: string | null;
  onRematch: () => void;
  onLeave: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onLeaveRef = useRef(onLeave);
  onLeaveRef.current = onLeave;

  useEffect(() => {
    dialogRef.current?.querySelector('button')?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onLeaveRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Tab cycles between the overlay's buttons instead of reaching the board.
  const keepFocusInside = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab' || !dialogRef.current) return;
    const buttons = Array.from(dialogRef.current.querySelectorAll('button'));
    if (buttons.length === 0) return;
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = e.shiftKey
      ? (at <= 0 ? buttons.length - 1 : at - 1)
      : (at === buttons.length - 1 ? 0 : at + 1);
    e.preventDefault();
    buttons[next].focus();
  };

  const title = won ? 'Victory!' : 'Defeat';
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[70]">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="hs-end-title"
        onKeyDown={keepFocusInside}
        className="bg-gray-800 border border-gray-600 rounded-xl p-8 text-center"
      >
        <h2 id="hs-end-title" className="text-3xl font-bold mb-6 text-white">{title}</h2>
        <div className="flex gap-3 justify-center">
          <button
            type="button"
            onClick={onRematch}
            disabled={rematchPending}
            className="px-4 py-2 rounded-lg font-bold text-sm bg-yellow-600 text-white hover:bg-yellow-500 disabled:opacity-50"
          >
            Rematch
          </button>
          <button
            type="button"
            onClick={onLeave}
            className="px-4 py-2 rounded-lg font-bold text-sm bg-gray-700 text-gray-200 hover:bg-gray-600"
          >
            Back to Draft
          </button>
        </div>
        {rematchError && <p className="mt-4 text-sm text-red-300">{rematchError}</p>}
      </div>
    </div>
  );
}

export function HSGameView() {
  useEffect(() => useDiscoveryStore.getState().markPlayed('hearthstone'), []);
  const { matchId } = useParams<{ matchId: string }>();
  const navigate = useNavigate();
  const [sidebarTab, setSidebarTab] = useState<'info' | 'log'>('info');

  const {
    gameState,
    playerId,
    isConnected,
    myPlayer,
    isMyTurn,
    moves,
    send,
    setError,
    error,
  } = useHSGame();

  const storeMatchId = useGameStore((state) => state.matchId);
  const storePlayerId = useGameStore((state) => state.playerId);
  const setGameState = useGameStore((state) => state.setGameState);
  const setConnection = useGameStore((state) => state.setConnection);
  const [rematchPending, setRematchPending] = useState(false);
  const [rematchError, setRematchError] = useState<string | null>(null);

  const {
    pendingChoice,
    handleChoiceSubmit,
    isLoading: isSubmittingChoice,
  } = usePendingChoice();

  // Derived: game log + player name lookup (used by the sidebar log tab)
  const hsGameLog = useMemo(() => gameState?.game_log || [], [gameState?.game_log]);
  const playerNames = useMemo<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    if (gameState) {
      for (const [id, p] of Object.entries(gameState.players)) {
        map[id] = p.name;
      }
    }
    return map;
  }, [gameState]);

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

  // A failed concede shows with the sidebar's errors.
  const concede = useConcede(matchId, () => matchAPI.concede(matchId!, playerId!), setError);
  const [askingConcede, setAskingConcede] = useState(false);

  const leaveToDraft = useCallback(() => navigate(DRAFT), [navigate]);

  // A new match from the request this one was made from (`match_config`):
  // the same variant, hero class, difficulty and decks, opened in place. A
  // deck or class that request left to the server is dealt again at random.
  // A state from before `match_config` replays the variant only. It rejects on
  // a failure, which the kit's EndScreen shows; HSEndOverlay's Rematch catches it.
  const startRematch = useCallback(async () => {
    if (!gameState || !playerId) return;
    const created = await matchAPI.create(gameState.match_config ?? {
      mode: 'human_vs_bot',
      game_mode: 'hearthstone',
      variant: gameState.variant ?? undefined,
      player_name: gameState.players[playerId]?.name,
    });
    await matchAPI.start(created.match_id);
    const state = await matchAPI.getState(created.match_id, created.player_id);
    // One render for the store and the URL: the store's update would
    // otherwise land first, and the URL guard above would see two match
    // ids and leave for the Draft page.
    flushSync(() => {
      setConnection(created.match_id, created.player_id, false);
      setGameState(state);
      navigate(`/game/${created.match_id}${getMode('hearthstone')?.gameViewSuffix ?? ''}`);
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
          <div className="w-16 h-16 border-4 border-brand-ember border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="brand-eyebrow text-brand-chalk">Loading match</p>
        </div>
      </div>
    );
  }

  const opponentEntry =
    gameState?.players &&
    Object.entries(gameState.players).find(([id]) => id !== playerId);
  const opponentName = opponentEntry
    ? (opponentEntry[1] as { name?: string }).name
    : undefined;
  const me = gameState?.players?.[playerId] as { name?: string } | undefined;
  // A concede the server took ends the game here, before its final state arrives.
  const over = gameState.is_game_over || concede.conceded;

  return (
    <GameViewLayout
      mode="hearthstone"
      matchId={matchId}
      turn={gameState.turn_number}
      phase={gameState.is_game_over ? 'game over' : isMyTurn() ? 'your turn' : 'opponent'}
      opponentName={opponentName}
      playerName={me?.name}
      live={!over}
    >
    <div className="min-h-[calc(100vh-3.5rem)] bg-brand-ink flex">
      {/* Main Game Area */}
      <div className="flex-1 relative">
        <DragHintOverlay />
        <HSGameBoard
          gameState={gameState}
          playerId={playerId}
          isMyTurn={isMyTurn()}
          moves={moves}
          send={send}
        />
      </div>

      {/* Sidebar */}
      <div className="w-64 bg-game-surface border-l border-gray-700 flex flex-col">
        {/* Connection Status */}
        <div className="p-3 border-b border-gray-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-sm text-gray-400">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
          <button
            onClick={() => setAskingConcede(true)}
            className="text-xs text-red-400 hover:text-red-300"
          >
            Concede
          </button>
        </div>

        {/* Sidebar tabs */}
        <div className="flex border-b border-gray-700">
          <button
            onClick={() => setSidebarTab('info')}
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
              sidebarTab === 'info' ? 'text-orange-300 border-b-2 border-orange-400' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            Info
          </button>
          <button
            onClick={() => setSidebarTab('log')}
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
              sidebarTab === 'log' ? 'text-orange-300 border-b-2 border-orange-400' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            Log
            {hsGameLog.length > 0 && (
              <span className="ml-1 text-[9px] bg-gray-700 text-gray-400 px-1 rounded">{hsGameLog.length}</span>
            )}
          </button>
        </div>

        {/* Tab content */}
        <div className="flex-1 p-4 overflow-y-auto">
          {sidebarTab === 'info' ? (
            <>
              {/* Variant info */}
              {gameState.variant && (
                <div className="mb-3 p-2 bg-purple-900/30 border border-purple-700 rounded text-purple-300 text-xs font-semibold uppercase">
                  {gameState.variant}
                </div>
              )}

              {/* Turn info */}
              <div className="mb-3">
                <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Status</div>
                <div className={`text-sm font-bold ${isMyTurn() ? 'text-green-400' : 'text-gray-500'}`}>
                  {gameState.is_game_over ? 'Game over' : isMyTurn() ? 'Your Turn' : 'Waiting for opponent...'}
                </div>
              </div>

              {/* Mana */}
              {myPlayer && (
                <div className="mb-3">
                  <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Mana</div>
                  <div className="text-blue-300 font-bold">
                    {myPlayer.mana_crystals_available} / {myPlayer.mana_crystals}
                  </div>
                </div>
              )}

              {myPlayer?.variant_resources && gameState.variant === 'frierenrift' && (
                <div className="mb-3">
                  <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Aether Shards</div>
                  <div className="text-sm text-cyan-300 font-semibold">
                    Azure: {myPlayer.variant_resources.azure || 0}
                  </div>
                  <div className="text-sm text-orange-300 font-semibold">
                    Ember: {myPlayer.variant_resources.ember || 0}
                  </div>
                  <div className="text-sm text-emerald-300 font-semibold">
                    Verdant: {myPlayer.variant_resources.verdant || 0}
                  </div>
                  <div className="text-xs text-yellow-300 mt-1">
                    Attunes left this turn: {myPlayer.variant_resources.attunes_left || 0}
                  </div>
                </div>
              )}

              {/* Animations preference */}
              <div className="mb-3 pt-3 border-t border-gray-700">
                <AnimationsToggle />
              </div>

              {/* Error Display */}
              {error && (
                <div className="mt-4 p-3 bg-red-900/50 border border-red-500 rounded text-red-200 text-sm">
                  {error}
                </div>
              )}
            </>
          ) : (
            <HSGameLog entries={hsGameLog} playerNames={playerNames} />
          )}
        </div>

      </div>
      {pendingChoice && gameState && (
        <ChoiceModal
          pendingChoice={pendingChoice}
          battlefield={[]}
          hand={[]}
          graveyard={{}}
          players={gameState.players}
          onSubmit={handleChoiceSubmit}
          isLoading={isSubmittingChoice}
        />
      )}
      {askingConcede && (
        <LeaveMatchDialog
          onLeave={() => {
            setAskingConcede(false);
            void concede.concede();
          }}
          onStay={() => setAskingConcede(false)}
        />
      )}
      {concede.conceded ? (
        <EndScreen
          outcome="loss"
          cause={CONCEDED_CAUSE}
          numbers={[
            { label: 'Your Health', value: gameState.players[playerId]?.life ?? 0 },
            { label: `${opponentName ?? 'Opponent'}'s Health`, value: opponentEntry ? opponentEntry[1].life : 0 },
            { label: 'Turn', value: gameState.turn_number },
          ]}
          onRematch={startRematch}
          onBack={leaveToDraft}
        />
      ) : gameState.is_game_over && (
        <HSEndOverlay
          won={gameState.winner === playerId}
          rematchPending={rematchPending}
          rematchError={rematchError}
          onRematch={handleRematch}
          onLeave={leaveToDraft}
        />
      )}
    </div>
    </GameViewLayout>
  );
}

export default HSGameView;
