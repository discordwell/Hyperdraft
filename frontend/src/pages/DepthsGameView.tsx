/**
 * DepthsGameView Page
 *
 * Dedicated view for Depths: Submarine Fleet games.
 * Uses useDepthsGame for depths-specific action types and state derivations.
 * Mirrors FinanceGameView in structure. The game's end is the kit's EndScreen,
 * naming the winner and the cause from the server's `mode_state.depths_end`.
 * "← Lab" concedes after the layout's one question, and the end shows "You
 * conceded" as soon as the server takes it (the coordinator, 2026-12-15).
 */

import { useCallback, useEffect } from 'react';
import { flushSync } from 'react-dom';
import { useParams, useNavigate } from 'react-router-dom';
import { useDepthsGame } from '../hooks/useDepthsGame';
import { useGameStore } from '../stores/gameStore';
import { DepthsGameBoard, phaseWord } from '../games/depths';
import { matchAPI } from '../services/api';
import { GameViewLayout } from '../components/brand';
import { getMode } from '../components/brand/modes';
import { CONCEDED_CAUSE, EndScreen, useConcede, type EndNumber, type Outcome } from '../components/draft';
import { useDiscoveryStore } from '../stores/discoveryStore';
import { DRAFT } from '../routes';
import type { CardData, GameState, PlayerData } from '../types';

/** How the server says a Depths game ended (`depths_mode.end_of_game`). */
export interface DepthsEnd {
  winner: string | null;
  loser: string | null;
  cause: 'flagship_sunk' | 'fleet_wiped' | 'empty_deck' | 'conceded' | null;
}

function readEnd(state: GameState): DepthsEnd | null {
  const modeState = (state.mode_state ?? {}) as { depths_end?: DepthsEnd };
  return modeState.depths_end ?? null;
}

/** The cause in words, from the viewer's seat: "AI Opponent sank your Flagship". */
export function endCause(end: DepthsEnd | null, viewer: string, names: Record<string, string>): string | null {
  if (!end?.cause || !end.loser) return null;
  const viewerLost = end.loser === viewer;
  const loser = names[end.loser] ?? 'Your opponent';
  const winner = (end.winner && names[end.winner]) || 'Your opponent';
  switch (end.cause) {
    case 'flagship_sunk':
      return viewerLost ? `${winner} sank your Flagship` : `You sank ${loser}'s Flagship`;
    case 'fleet_wiped':
      return viewerLost ? 'You have no Vessels left' : `${loser} has no Vessels left`;
    case 'empty_deck':
      return viewerLost ? 'You drew from an empty deck' : `${loser} drew from an empty deck`;
    case 'conceded':
      return viewerLost ? CONCEDED_CAUSE : `${loser} conceded`;
    default:
      return null;
  }
}

function hullLeft(flagship: CardData | null): string {
  if (!flagship) return '0';
  const hull = flagship.hull ?? flagship.toughness ?? 25;
  return `${Math.max(0, hull - (flagship.damage ?? 0))}/${hull}`;
}

export function DepthsGameView() {
  useEffect(() => useDiscoveryStore.getState().markPlayed('depths'), []);
  const { matchId } = useParams<{ matchId: string }>();
  const navigate = useNavigate();

  const {
    gameState,
    playerId,
    isConnected,
    myPlayer,
    opponentId,
    opponentPlayer,
    myFlagship,
    opponentFlagship,
    myVessels,
    opponentVessels,
    myMines,
    opponentMines,
    isMyTurn,
    canPlayCard,
    canUseVessel,
    playCard,
    dive,
    surface,
    layMine,
    declareAttackers,
    detect,
    declareInterceptors,
    activateAbility,
    endTurn,
    setError,
    error,
  } = useDepthsGame();

  const storeMatchId = useGameStore((state) => state.matchId);
  const storePlayerId = useGameStore((state) => state.playerId);
  const setGameState = useGameStore((state) => state.setGameState);
  const setConnection = useGameStore((state) => state.setConnection);

  useEffect(() => {
    if (!matchId) return;
    if (!storeMatchId || storeMatchId !== matchId) {
      navigate(DRAFT);
      return;
    }
    if (!gameState && storePlayerId) {
      matchAPI.getState(matchId, storePlayerId)
        .then(setGameState)
        .catch((err) => setError(err instanceof Error ? err.message : 'Failed to fetch state'));
    }
  }, [matchId, storeMatchId, storePlayerId, gameState, navigate, setGameState, setError]);

  const concede = useConcede(matchId, () => matchAPI.concede(matchId!, playerId!), setError);

  const leaveToDraft = useCallback(() => navigate(DRAFT), [navigate]);

  // The same match again, opened in place: the state's match_config is the
  // request this match was made from (MCGameView's way). The end screen shows
  // a failure's message.
  const matchConfig = gameState?.match_config;
  const handleRematch = useCallback(async () => {
    if (!matchConfig) return;
    const created = await matchAPI.create(matchConfig);
    await matchAPI.start(created.match_id);
    const next = await matchAPI.getState(created.match_id, created.player_id);
    // One render for the store and the URL, or the guard above sees two
    // match ids and leaves for the Draft.
    flushSync(() => {
      setConnection(created.match_id, created.player_id, false);
      setGameState(next);
      navigate(`/game/${created.match_id}${getMode('depths')?.gameViewSuffix ?? ''}`);
    });
  }, [matchConfig, setConnection, setGameState, navigate]);

  if (!gameState || !playerId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div
          className="w-16 h-16 border-4 border-t-transparent rounded-full animate-spin"
          style={{ borderColor: '#22d3ee', borderTopColor: 'transparent' }}
        />
      </div>
    );
  }

  const names: Record<string, string> = {};
  Object.values(gameState.players).forEach((p: PlayerData) => { names[p.id] = p.name; });
  const opponentName = opponentPlayer?.name;
  const phase = phaseWord(gameState.depths_phase);

  // A concede the server took ends the game here, before its final state arrives.
  const over = gameState.is_game_over || concede.conceded;
  let ending = null;
  if (over) {
    const end = readEnd(gameState);
    const winner = end?.winner ?? gameState.winner;
    const outcome: Outcome = concede.conceded ? 'loss' : !winner ? 'none' : winner === playerId ? 'win' : 'loss';
    const numbers: EndNumber[] = [
      { label: 'Your hull', value: hullLeft(myFlagship) },
      { label: `${opponentName ?? 'Opponent'}'s hull`, value: hullLeft(opponentFlagship) },
      { label: 'Turn', value: gameState.turn_number },
    ];
    ending = (
      <EndScreen
        outcome={outcome}
        cause={concede.conceded ? CONCEDED_CAUSE : endCause(end, playerId, names)}
        numbers={numbers}
        onRematch={matchConfig ? handleRematch : null}
        onBack={leaveToDraft}
      />
    );
  }

  return (
    <GameViewLayout
      mode="depths"
      matchId={matchId}
      turn={gameState.turn_number}
      phase={isConnected ? phase ?? undefined : 'offline'}
      opponentName={opponentName}
      playerName={myPlayer?.name}
      onConcede={concede.concede}
      live={!over}
    >
      <div className="h-[calc(100vh-3.5rem)] bg-slate-950">
        <DepthsGameBoard
          gameState={gameState}
          playerId={playerId}
          opponentId={opponentId}
          myPlayer={myPlayer}
          opponentPlayer={opponentPlayer}
          myFlagship={myFlagship}
          opponentFlagship={opponentFlagship}
          myVessels={myVessels}
          opponentVessels={opponentVessels}
          myMines={myMines}
          opponentMines={opponentMines}
          isMyTurn={isMyTurn}
          canPlayCard={canPlayCard}
          canUseVessel={canUseVessel}
          onPlayCard={playCard}
          onDive={dive}
          onSurface={surface}
          onLayMine={layMine}
          onDeclareAttackers={declareAttackers}
          onDetect={detect}
          onDeclareInterceptors={declareInterceptors}
          onActivateAbility={activateAbility}
          onEndTurn={endTurn}
          refusal={error}
        />
      </div>
      {ending}
    </GameViewLayout>
  );
}

export default DepthsGameView;
