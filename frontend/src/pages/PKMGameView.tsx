/**
 * PKMGameView Page
 *
 * Dedicated game view for Pokemon TCG engine games.
 * Uses the usePokemonGame hook for Pokemon-specific action types.
 */

import { useEffect, useCallback, useState } from 'react';
import { flushSync } from 'react-dom';
import { useParams, useNavigate } from 'react-router-dom';
import { usePokemonGame } from '../hooks/usePokemonGame';
import { useGameStore } from '../stores/gameStore';
import { PKMGameBoard } from '../components/game/PKMGameBoard';
import { PKMGameLog } from '../components/game/PKMGameLog';
import { PKMEndOverlay } from '../components/game/PKMEndOverlay';
import { AnimationsToggle } from '../components/game/shared/AnimationsToggle';
import { DragHintOverlay } from '../components/game/DragHintOverlay';
import { matchAPI } from '../services/api';
import { AnimatePresence, motion } from 'framer-motion';
import { GameViewLayout } from '../components/brand';
import { getMode } from '../components/brand/modes';
import { useDiscoveryStore } from '../stores/discoveryStore';
import { DRAFT } from '../routes';

export function PKMGameView() {
  useEffect(() => useDiscoveryStore.getState().markPlayed('pokemon'), []);
  const { matchId } = useParams<{ matchId: string }>();
  const navigate = useNavigate();
  const [sidebarTab, setSidebarTab] = useState<'info' | 'log'>('info');
  const [showDiscardModal, setShowDiscardModal] = useState(false);

  // Toast-style error auto-dismiss
  const [errorVisible, setErrorVisible] = useState(false);

  const {
    gameState,
    playerId,
    isConnected,
    myPlayer,
    opponentPlayer,
    isMyTurn,
    myActivePokemon,
    opponentActivePokemon,
    myBench,
    opponentBench,
    stadiumCard,
    myGraveyard,
    opponentGraveyard,
    gameLog,
    canPlayCard,
    canAttachEnergy,
    playCard,
    attachEnergy,
    attack,
    retreat,
    evolve,
    useAbility,
    endTurn,
    setError,
    error,
  } = usePokemonGame();

  const storeMatchId = useGameStore((state) => state.matchId);
  const storePlayerId = useGameStore((state) => state.playerId);
  const setGameState = useGameStore((state) => state.setGameState);
  const setConnection = useGameStore((state) => state.setConnection);
  const [rematchPending, setRematchPending] = useState(false);
  const [rematchError, setRematchError] = useState<string | null>(null);

  // Error auto-dismiss
  useEffect(() => {
    if (error) {
      setErrorVisible(true);
      const hideTimer = setTimeout(() => setErrorVisible(false), 4000);
      const clearTimer = setTimeout(() => setError(''), 4300);
      return () => { clearTimeout(hideTimer); clearTimeout(clearTimer); };
    }
  }, [error, setError]);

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

  // Choice submission handler: the reply carries the state after the choice.
  const handleSubmitChoice = useCallback(async (choiceId: string, selected: string[]) => {
    if (!matchId || !playerId) return;
    try {
      const result = await matchAPI.submitChoice(matchId, choiceId, playerId, selected);
      if (result.success && result.new_state) {
        setGameState(result.new_state);
      } else if (!result.success) {
        setError(result.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit choice');
    }
  }, [matchId, playerId, setGameState, setError]);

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

  const opponentEntry =
    gameState?.players && Object.entries(gameState.players).find(([id]) => id !== playerId);
  const opponentName = opponentEntry
    ? (opponentEntry[1] as { name?: string }).name
    : undefined;
  const me = gameState?.players?.[playerId] as { name?: string } | undefined;

  return (
    <GameViewLayout
      mode="pokemon"
      matchId={matchId}
      turn={gameState.turn_number}
      phase={gameState.is_game_over ? 'game over' : isMyTurn ? 'your turn' : 'opponent'}
      opponentName={opponentName}
      playerName={me?.name}
    >
    <div className="min-h-[calc(100vh-3.5rem)] bg-emerald-950 flex">
      {/* Main Game Area */}
      <div className="flex-1 relative">
        <DragHintOverlay />
        <PKMGameBoard
          gameState={gameState}
          playerId={playerId}
          isMyTurn={isMyTurn}
          myPlayer={myPlayer}
          opponentPlayer={opponentPlayer}
          myActivePokemon={myActivePokemon}
          opponentActivePokemon={opponentActivePokemon}
          myBench={myBench}
          opponentBench={opponentBench}
          stadiumCard={stadiumCard}
          hand={gameState.hand || []}
          myGraveyard={myGraveyard}
          opponentGraveyard={opponentGraveyard}
          canPlayCard={canPlayCard}
          canAttachEnergy={canAttachEnergy}
          onPlayCard={playCard}
          onAttachEnergy={attachEnergy}
          onAttack={attack}
          onRetreat={retreat}
          onEvolve={evolve}
          onUseAbility={useAbility}
          onEndTurn={endTurn}
          onSubmitChoice={handleSubmitChoice}
          showDiscardModal={showDiscardModal}
          onToggleDiscardModal={setShowDiscardModal}
        />

        {/* Toast-style error */}
        <AnimatePresence>
          {errorVisible && error && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 40 }}
              className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-red-900/90 border border-red-500 rounded-lg px-4 py-2 text-red-200 text-sm shadow-lg z-50 max-w-md"
              onClick={() => setErrorVisible(false)}
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Sidebar */}
      <div className="w-64 bg-gray-900 border-l border-green-800 flex flex-col">
        {/* Connection Status */}
        <div className="p-3 border-b border-green-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-sm text-gray-400">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
          <button
            onClick={handleConcede}
            className="text-xs text-red-400 hover:text-red-300"
          >
            Concede
          </button>
        </div>

        {/* Tab bar */}
        <div className="flex border-b border-green-800">
          <button
            onClick={() => setSidebarTab('info')}
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
              sidebarTab === 'info'
                ? 'text-emerald-400 border-b-2 border-emerald-400'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            Info
          </button>
          <button
            onClick={() => setSidebarTab('log')}
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
              sidebarTab === 'log'
                ? 'text-emerald-400 border-b-2 border-emerald-400'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            Log
            {gameLog.length > 0 && (
              <span className="ml-1 text-[9px] bg-gray-700 text-gray-400 px-1 rounded">
                {gameLog.length}
              </span>
            )}
          </button>
        </div>

        {/* Tab content */}
        <div className="flex-1 p-4 overflow-y-auto">
          {sidebarTab === 'info' ? (
            <>
              {/* Turn info */}
              <div className="mb-3">
                <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Status</div>
                <div className={`text-sm font-bold ${isMyTurn ? 'text-yellow-400' : 'text-gray-500'}`}>
                  {gameState.is_game_over ? 'Game over' : isMyTurn ? 'Your Turn' : 'Waiting for opponent...'}
                </div>
              </div>

              {/* Per-turn status */}
              {myPlayer && (
                <div className="mb-3 space-y-1">
                  <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Turn Actions</div>
                  <div className={`text-xs ${myPlayer.energy_attached_this_turn ? 'text-gray-500 line-through' : 'text-green-400'}`}>
                    Energy Attachment {myPlayer.energy_attached_this_turn ? '(used)' : '(available)'}
                  </div>
                  <div className={`text-xs ${myPlayer.supporter_played_this_turn ? 'text-gray-500 line-through' : 'text-green-400'}`}>
                    Supporter {myPlayer.supporter_played_this_turn ? '(played)' : '(available)'}
                  </div>
                </div>
              )}

              {/* Active Pokemon info */}
              {myActivePokemon && (
                <div className="mb-3">
                  <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Active Pokemon</div>
                  <div className="text-sm text-white font-bold">{myActivePokemon.name}</div>
                  <div className="text-xs text-gray-400">
                    HP: {Math.max(0, (myActivePokemon.hp || 0) - (myActivePokemon.damage_counters || 0) * 10)} / {myActivePokemon.hp}
                  </div>
                  {(myActivePokemon.attached_energy?.length || 0) > 0 && (
                    <div className="text-xs text-gray-400 mt-0.5">
                      Energy: {myActivePokemon.attached_energy?.length || 0}
                    </div>
                  )}
                </div>
              )}

              {/* Discard pile */}
              <div className="mb-3">
                <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Discard Pile</div>
                <button
                  onClick={() => setShowDiscardModal(true)}
                  className="text-xs text-emerald-400 hover:text-emerald-300 underline cursor-pointer"
                >
                  {myGraveyard.length} cards (click to view)
                </button>
              </div>

              {/* Animations preference */}
              <div className="mb-3 pt-3 border-t border-green-800">
                <AnimationsToggle />
              </div>
            </>
          ) : (
            <PKMGameLog
              entries={gameLog}
              playerNames={Object.fromEntries(Object.entries(gameState.players).map(([id, p]) => [id, p.name]))}
            />
          )}
        </div>

      </div>
      {gameState.is_game_over && (
        <PKMEndOverlay
          gameState={gameState}
          playerId={playerId}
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

export default PKMGameView;
