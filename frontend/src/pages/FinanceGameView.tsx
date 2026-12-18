/**
 * FinanceGameView Page
 *
 * Dedicated view for Finance TCG games. Uses useFinanceGame for
 * Finance-specific action types and state derivations. Once the game is
 * over, the kit's EndScreen names the winner and the cause (from the
 * server's `finance_end`), shows both seats' final Capital Reserve, and
 * offers Rematch (the same match, from `match_config`) and Back to Draft.
 * "← Lab" concedes after the layout's one question, and the end shows "You
 * conceded" as soon as the server takes it (the coordinator, 2026-12-15).
 */

import { useEffect, useCallback } from 'react';
import { flushSync } from 'react-dom';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useFinanceGame } from '../hooks/useFinanceGame';
import { useGameStore } from '../stores/gameStore';
import { FinanceGameBoard, phaseLabel } from '../games/finance';
import { SettingsPopover } from '../games/finance/SettingsPopover';
import { FinanceChoicePanel, choiceCards } from '../games/finance/ChoicePanel';
import { financeModeState, type FinanceEnd } from '../games/finance/faces';
import { matchAPI } from '../services/api';
import { ChoiceModal } from '../components/actions/ChoiceModal';
import { usePendingChoice } from '../hooks/usePendingChoice';
import { GameViewLayout, getMode } from '../components/brand';
import { CONCEDED_CAUSE, EndScreen, useConcede, type Outcome } from '../components/draft';
import { useDiscoveryStore } from '../stores/discoveryStore';
import { DRAFT } from '../routes';
import type { GameState } from '../types';

/** How the game ended, in words, from the viewer's seat. */
export function endCause(end: FinanceEnd | undefined, playerId: string, opponentName: string): string | null {
  if (!end?.cause) return null;
  const loserIsMe = end.winner !== null && end.winner !== playerId;
  const loser = loserIsMe ? 'You' : opponentName;
  switch (end.cause) {
    case 'bankruptcy':
      return end.winner === null ? 'Both firms went bankrupt' : `${loser} went bankrupt`;
    case 'monopoly_position':
      return 'Monopoly Position won it';
    case 'fatigue':
      return loserIsMe ? 'Your deck ran out' : `${opponentName}'s deck ran out`;
    case 'conceded':
      return `${loser} conceded`;
    default:
      return null;
  }
}

function outcomeOf(gameState: GameState, playerId: string): Outcome {
  const winner = financeModeState(gameState).finance_end?.winner ?? gameState.winner;
  if (!winner) return 'none';
  return winner === playerId ? 'win' : 'loss';
}

export function FinanceGameView() {
  useEffect(() => useDiscoveryStore.getState().markPlayed('finance'), []);
  const { matchId } = useParams<{ matchId: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    gameState,
    playerId,
    isConnected,
    myPlayer,
    opponentId,
    opponentPlayer,
    myHand,
    myTraders,
    myAssets,
    myStructures,
    myDerivDesk,
    oppTraders,
    oppAssets,
    currentPhase,
    myLiquidity,
    myLiquidityMax,
    darkPoolActive,
    isMyTurn,
    canPlayCard,
    canAttack,
    canBlock,
    playCard,
    declareAttackers,
    declareBlockers,
    activateAbility,
    endTurn,
    playResponse,
    passResponse,
    setError,
    error,
  } = useFinanceGame();

  const storeMatchId = useGameStore((state) => state.matchId);
  const storePlayerId = useGameStore((state) => state.playerId);
  const setGameState = useGameStore((state) => state.setGameState);
  const setConnection = useGameStore((state) => state.setConnection);

  const {
    pendingChoice,
    handleChoiceSubmit,
    isLoading: isSubmittingChoice,
  } = usePendingChoice();

  useEffect(() => {
    if (!matchId) return;
    if (!storeMatchId || storeMatchId !== matchId) {
      // Allow joining a finance match by URL alone — useful for sharing
      // links and for headless rendering. Falls back to home if the URL
      // has no player_id and the store is empty.
      const queryPlayerId = new URLSearchParams(location.search).get('player_id');
      if (!queryPlayerId) {
        navigate(DRAFT);
        return;
      }
      setConnection(matchId, queryPlayerId, false);
      return;
    }
    if (!gameState && storePlayerId) {
      matchAPI.getState(matchId, storePlayerId)
        .then(setGameState)
        .catch((err) => setError(err instanceof Error ? err.message : 'Failed to fetch state'));
    }
  }, [matchId, storeMatchId, storePlayerId, gameState, location.search, navigate, setConnection, setGameState, setError]);

  // A failed concede shows in the page's error line, below.
  const concede = useConcede(matchId, () => matchAPI.concede(matchId!, playerId!));

  // The same match again, opened in place: the state's match_config is the
  // request this match was made from (MCGameView's rematch).
  const matchConfig = gameState?.match_config;
  const handleRematch = useCallback(async () => {
    const created = await matchAPI.create(matchConfig ?? {
      mode: 'human_vs_bot',
      game_mode: 'finance',
      player_name: myPlayer?.name,
    });
    await matchAPI.start(created.match_id);
    const next = await matchAPI.getState(created.match_id, created.player_id);
    // One render for the store and the URL, or the guard above sees two
    // match ids and leaves for the Draft.
    flushSync(() => {
      setConnection(created.match_id, created.player_id, false);
      setGameState(next);
      navigate(`/game/${created.match_id}${getMode('finance')?.gameViewSuffix ?? ''}`);
    });
  }, [matchConfig, myPlayer?.name, setConnection, setGameState, navigate]);

  if (!gameState || !playerId) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#03080f' }}>
        <div className="w-16 h-16 border-4 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#00FF88', borderTopColor: 'transparent' }} />
      </div>
    );
  }

  const opponentName = opponentPlayer?.name || 'Opponent';
  // A target or discard among cards you can see is drawn as those cards.
  const choiceOptions = pendingChoice ? choiceCards(pendingChoice, gameState.battlefield, gameState.hand) : null;
  // A concede the server took ends the game here, before its final state arrives.
  const over = gameState.is_game_over || concede.conceded;
  const shownError = concede.error ?? error;

  return (
    <GameViewLayout
      mode="finance"
      matchId={matchId}
      turn={gameState.turn_number}
      phase={over ? undefined : phaseLabel(currentPhase)}
      opponentName={opponentName}
      playerName={myPlayer?.name}
      onConcede={concede.concede}
      live={!over}
    >
    <div className="min-h-[calc(100vh-3.5rem)]" style={{ background: '#03080f' }}>

      {shownError && (
        <div role="alert" className="px-4 py-1 text-xs font-mono text-amber-300 bg-red-900/20 border-b border-red-800">
          {shownError}
        </div>
      )}

      <FinanceGameBoard
        gameState={gameState}
        playerId={playerId}
        opponentId={opponentId}
        myPlayer={myPlayer}
        opponentPlayer={opponentPlayer}
        myTraders={myTraders}
        myAssets={myAssets}
        myStructures={myStructures}
        myHand={myHand}
        myDerivDesk={myDerivDesk}
        oppTraders={oppTraders}
        oppAssets={oppAssets}
        currentPhase={currentPhase}
        myLiquidity={myLiquidity}
        myLiquidityMax={myLiquidityMax}
        darkPoolActive={darkPoolActive}
        isMyTurn={isMyTurn()}
        canPlayCard={canPlayCard}
        canAttack={canAttack}
        canBlock={canBlock}
        onPlayCard={playCard}
        onDeclareAttackers={declareAttackers}
        onDeclareBlockers={declareBlockers}
        onActivateAbility={activateAbility}
        onEndTurn={endTurn}
        onPlayResponse={playResponse}
        onPassResponse={passResponse}
        toolbar={(
          <span className="flex items-center gap-2">
            <span
              role="img"
              aria-label={isConnected ? 'Connected' : 'Disconnected'}
              title={isConnected ? 'Connected' : 'Disconnected'}
              className={`h-2 w-2 rounded-full ${isConnected ? 'bg-emerald-400' : 'bg-red-500'}`}
            />
            <SettingsPopover />
          </span>
        )}
      />
      {!over && pendingChoice && choiceOptions && (
        <FinanceChoicePanel
          key={pendingChoice.id}
          choice={pendingChoice}
          options={choiceOptions}
          viewerId={playerId}
          onSubmit={handleChoiceSubmit}
          isLoading={isSubmittingChoice}
        />
      )}
      {!over && pendingChoice && !choiceOptions && (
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
      {over && (
        <EndScreen
          outcome={concede.conceded ? 'loss' : outcomeOf(gameState, playerId)}
          cause={concede.conceded ? CONCEDED_CAUSE : endCause(financeModeState(gameState).finance_end, playerId, opponentName)}
          numbers={[
            { label: 'Your Capital', value: myPlayer?.life ?? 0 },
            { label: `${opponentName}'s Capital`, value: opponentPlayer?.life ?? 0 },
            { label: 'Turn', value: gameState.turn_number },
          ]}
          onRematch={handleRematch}
          onBack={() => navigate(DRAFT)}
        />
      )}
    </div>
    </GameViewLayout>
  );
}
