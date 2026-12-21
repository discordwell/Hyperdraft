import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { flushSync } from 'react-dom';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { MCGameBoard } from '../components/game/MCGameBoard';
import { MCMulliganModal } from '../components/game/MCMulliganModal';
import { useMinecraftGame, type MinecraftModeState } from '../hooks/useMinecraftGame';
import { useGameStore } from '../stores/gameStore';
import { matchAPI } from '../services/api';
import { GameLog } from '../components/game/GameLog';
import { ChoiceModal } from '../components/actions/ChoiceModal';
import { usePendingChoice } from '../hooks/usePendingChoice';
import { GameViewLayout } from '../components/brand';
import { getMode } from '../components/brand/modes';
import { useDiscoveryStore } from '../stores/discoveryStore';
import { DRAFT } from '../routes';
import type { GameState, PlayerData } from '../types';

/**
 * Why a player lost, read from the final state. The engine ends a Minecraft
 * game three ways: an avatar at 0 HP with no Bed, oil counters at the count
 * that loses (both sent in `mode_state`), or a draw from an empty deck
 * (`src/engine/minecraft.py` handle_avatar_deaths, the empty-library draw in
 * `pipeline/handlers/draw.py`). Null when the state shows none of the three.
 */
function lossCause(who: string, loser: PlayerData, modeState: MinecraftModeState): string | null {
  if (loser.life <= 0) return `${who} dropped to 0 HP.`;
  const oil = modeState.oil[loser.id] ?? 0;
  if (modeState.oil_to_lose !== null && oil >= modeState.oil_to_lose) {
    return `${who} reached ${modeState.oil_to_lose} oil counters.`;
  }
  if (loser.library_size === 0) return `${who} had no card to draw.`;
  return null;
}

function MCEndScreen({
  gameState,
  playerId,
  modeState,
  rematchPending,
  rematchError,
  onRematch,
  onLeave,
}: {
  gameState: GameState;
  playerId: string;
  modeState: MinecraftModeState;
  rematchPending: boolean;
  rematchError: string | null;
  onRematch: () => void;
  onLeave: () => void;
}) {
  const dialog = useRef<HTMLDivElement>(null);
  const firstButton = useRef<HTMLButtonElement>(null);
  const onLeaveRef = useRef(onLeave);
  onLeaveRef.current = onLeave;

  useEffect(() => {
    firstButton.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      onLeaveRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Tab cycles between the box's buttons instead of reaching the board.
  const keepFocusInside = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab' || !dialog.current) return;
    const buttons = Array.from(dialog.current.querySelectorAll('button'));
    if (!buttons.length) return;
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = (at + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length;
    e.preventDefault();
    buttons[next].focus();
  };

  const players = Object.values(gameState.players);
  const nameOf = (p: PlayerData) => (p.id === playerId ? 'You' : p.name);
  const winner = players.find((p) => p.id === gameState.winner);
  const title = !winner ? 'No winner' : winner.id === playerId ? 'You win' : `${winner.name} wins`;
  // You first, then the opponent.
  const ordered = [...players].sort((a, b) => Number(b.id === playerId) - Number(a.id === playerId));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mc-end-title"
        onKeyDown={keepFocusInside}
        className="min-w-[18rem] border-2 border-emerald-400 bg-slate-950 p-6 text-center text-slate-100"
      >
        <h2 id="mc-end-title" className="text-3xl font-black">{title}</h2>
        {players.filter((p) => p.has_lost).map((p) => {
          const cause = lossCause(nameOf(p), p, modeState);
          return cause && <p key={p.id} className="mt-2 text-sm text-slate-300">{cause}</p>;
        })}
        <div className="mt-3 flex justify-center gap-4 text-sm font-bold">
          {ordered.map((p) => (
            <span key={p.id}>{nameOf(p)} {Math.max(0, p.life)} HP</span>
          ))}
        </div>
        <div className="mt-5 flex justify-center gap-3">
          <button
            ref={firstButton}
            type="button"
            onClick={onRematch}
            disabled={rematchPending}
            className="bg-emerald-700 px-4 py-2 text-sm font-black text-white hover:bg-emerald-600 disabled:opacity-50"
          >
            Rematch
          </button>
          <button
            type="button"
            onClick={onLeave}
            className="bg-slate-800 px-4 py-2 text-sm font-black text-white hover:bg-slate-700"
          >
            Back to Draft
          </button>
        </div>
        {rematchError && <p className="mt-3 text-sm text-red-300">{rematchError}</p>}
      </div>
    </div>
  );
}

export function MCGameView() {
  useEffect(() => useDiscoveryStore.getState().markPlayed('minecraft'), []);
  const { matchId } = useParams<{ matchId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebar, setSidebar] = useState<'state' | 'log'>('state');
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [rematchPending, setRematchPending] = useState(false);
  const [rematchError, setRematchError] = useState<string | null>(null);
  const {
    gameState,
    playerId,
    isConnected,
    myPlayer,
    opponentId,
    opponentPlayer,
    myMobs,
    opponentMobs,
    isMyTurn,
    canPlayCard,
    canUseMob,
    canBlockMob,
    playCard,
    mineWithWorker,
    avatarMine,
    avatarExplore,
    avatarAttack,
    attack,
    declareBlockers,
    endTurn,
    sendMulliganDecision,
    modeState,
    refusal,
    setError,
    error,
  } = useMinecraftGame();

  const storeMatchId = useGameStore((s) => s.matchId);
  const storePlayerId = useGameStore((s) => s.playerId);
  const setGameState = useGameStore((s) => s.setGameState);
  const setConnection = useGameStore((s) => s.setConnection);

  const {
    pendingChoice,
    handleChoiceSubmit,
    isLoading: isSubmittingChoice,
  } = usePendingChoice();

  useEffect(() => {
    if (!matchId) return;
    if (!storeMatchId || storeMatchId !== matchId) {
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
        .catch((err) => setError(err instanceof Error ? err.message : 'Failed to fetch game state'));
    }
  }, [matchId, storeMatchId, storePlayerId, gameState, location.search, navigate, setConnection, setGameState, setError]);

  const playerNames = useMemo(() => {
    const names: Record<string, string> = {};
    if (gameState) {
      Object.entries(gameState.players).forEach(([id, player]) => { names[id] = player.name; });
    }
    return names;
  }, [gameState]);

  const leaveToDraft = useCallback(() => navigate(DRAFT), [navigate]);

  // The same match again, opened in place: the state's match_config is the
  // request this match was made from.
  const matchConfig = gameState?.match_config;
  const handleRematch = useCallback(async () => {
    setRematchPending(true);
    setRematchError(null);
    try {
      const created = await matchAPI.create(matchConfig ?? {
        mode: 'human_vs_bot',
        game_mode: 'minecraft',
        player_name: myPlayer?.name,
      });
      await matchAPI.start(created.match_id);
      const next = await matchAPI.getState(created.match_id, created.player_id);
      // One render for the store and the URL, or the guard above sees two
      // match ids and leaves for the Draft.
      flushSync(() => {
        setConnection(created.match_id, created.player_id, false);
        setGameState(next);
        navigate(`/game/${created.match_id}${getMode('minecraft')?.gameViewSuffix ?? ''}`);
      });
    } catch (err) {
      setRematchError(err instanceof Error ? err.message : 'Could not start a rematch');
    } finally {
      setRematchPending(false);
    }
  }, [matchConfig, myPlayer?.name, setConnection, setGameState, navigate]);

  if (!gameState || !playerId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <div className="h-12 w-12 animate-spin border-4 border-slate-700 border-t-emerald-300" />
      </div>
    );
  }

  const isOver = gameState.is_game_over;
  const mulliganPrompt = isOver ? undefined : gameState.minecraft_mulligan_pending?.[playerId];

  return (
    <GameViewLayout
      mode="minecraft"
      matchId={matchId}
      turn={gameState.turn_number}
      phase={String(gameState.minecraft_day_phase ?? '').toLowerCase()}
      opponentName={opponentPlayer?.name}
      playerName={myPlayer?.name}
    >
    <div className="flex min-h-[calc(100vh-3.5rem)] bg-slate-950">
      {mulliganPrompt && (
        <MCMulliganModal
          prompt={mulliganPrompt}
          hand={gameState.hand || []}
          onKeep={() => sendMulliganDecision(true)}
          onMulligan={() => sendMulliganDecision(false)}
        />
      )}
      <div className="min-w-0 flex-1">
        <MCGameBoard
          key={matchId}
          gameState={gameState}
          playerId={playerId}
          opponentId={opponentId}
          myPlayer={myPlayer}
          opponentPlayer={opponentPlayer}
          myMobs={myMobs}
          opponentMobs={opponentMobs}
          isMyTurn={isMyTurn()}
          refusal={refusal}
          canPlayCard={canPlayCard}
          canUseMob={canUseMob}
          canBlockMob={canBlockMob}
          onPlayCard={playCard}
          onMineWorker={mineWithWorker}
          onAvatarMine={avatarMine}
          onAvatarExplore={avatarExplore}
          onAvatarAttack={avatarAttack}
          onAttack={attack}
          onDeclareBlockers={declareBlockers}
          onEndTurn={endTurn}
        />
      </div>
      <aside className="hidden w-72 border-l border-slate-800 bg-slate-950/95 text-slate-100 lg:flex lg:flex-col">
        <div className="flex items-center justify-between border-b border-slate-800 p-3">
          <div className="flex items-center gap-2 text-sm">
            <span className={`h-2 w-2 ${isConnected ? 'bg-emerald-400' : 'bg-red-400'}`} />
            {isConnected ? 'Connected' : 'Disconnected'}
          </div>
          <button onClick={() => setConfirmLeave(true)} className="text-xs text-slate-400 hover:text-white">Menu</button>
        </div>
        {confirmLeave && (
          <div role="alertdialog" aria-labelledby="mc-leave-title" className="border-b border-slate-800 bg-slate-900 p-3 text-sm">
            <p id="mc-leave-title" className="font-bold">Leave the match?</p>
            <div className="mt-2 flex gap-2">
              <button onClick={leaveToDraft} className="bg-red-700 px-3 py-1 text-xs font-black text-white">Leave</button>
              <button onClick={() => setConfirmLeave(false)} className="bg-slate-700 px-3 py-1 text-xs font-black text-white">Stay</button>
            </div>
          </div>
        )}
        <div className="grid grid-cols-2 border-b border-slate-800">
          <button onClick={() => setSidebar('state')} className={`py-2 text-xs font-bold ${sidebar === 'state' ? 'bg-slate-800 text-white' : 'text-slate-500'}`}>State</button>
          <button onClick={() => setSidebar('log')} className={`py-2 text-xs font-bold ${sidebar === 'log' ? 'bg-slate-800 text-white' : 'text-slate-500'}`}>Log</button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {sidebar === 'state' ? (
            <div className="space-y-3 text-sm">
              <div>
                <div className="text-xs uppercase tracking-wide text-slate-500">Cycle</div>
                <div className="font-black">{gameState.minecraft_day_phase}</div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wide text-slate-500">Bed Rule</div>
                <p className="text-slate-300">Avatar death respawns at 20 if you control a Bed. Respawn discards all Avatar gear.</p>
              </div>
              {error && <div className="border border-red-800 bg-red-950 p-2 text-red-200">{error}</div>}
            </div>
          ) : (
            <GameLog entries={gameState.game_log || []} playerNames={playerNames} />
          )}
        </div>
      </aside>
      {pendingChoice && !isOver && (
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
      {isOver && (
        <MCEndScreen
          gameState={gameState}
          playerId={playerId}
          modeState={modeState}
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

export default MCGameView;
