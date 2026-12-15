/**
 * The live Cats page (`/game/:matchId/cats`): the board (`CatsBoardInner`, games/cats.tsx) inside
 * `GameViewLayout`, whose exits ask "Leave the match?" while the game is on, with a Rules button
 * that opens the Cats rules sheet (the `?` key opens it too).
 *
 * `CatsScreen` draws a view and nothing else, so a test can render it from a recorded state;
 * `CatsGameView` feeds it from the store (`useCatsGame`), fetches the first state, and starts a
 * rematch from the state's `match_config`.
 */
import { useCallback, useEffect } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import { GameViewLayout } from '../components/brand';
import { openRulesSheet, usePageRulesSheet } from '../components/lab/RulesSheet';
import type { SubmitAnswer } from '../components/draft';
import { CatsBoardInner } from '../games/cats';
import { useCatsGame, type CatsAction, type CatsView } from '../hooks/useCatsGame';
import { matchAPI } from '../services/api';
import { useDiscoveryStore } from '../stores/discoveryStore';
import { useGameStore } from '../stores/gameStore';
import { DRAFT } from '../routes';

export interface CatsScreenProps {
  view: CatsView;
  matchId?: string;
  submit?: (action: CatsAction) => Promise<SubmitAnswer>;
  onRematch?: (() => Promise<unknown>) | null;
  onBack: () => void;
}

/** The page as the person sees it: the header strip, the Rules button and the board. */
export function CatsScreen({ view, matchId, submit, onRematch, onBack }: CatsScreenProps) {
  return (
    <GameViewLayout
      mode="cats"
      matchId={matchId}
      turn={Math.min(view.cats.round_number, 9)}
      opponentName={view.names.opponent}
      playerName={view.names.me}
      live={!view.cats.game_over}
    >
      {/* CATS-9 mounts the introduction (IntroScreens, before the first match) here, above the board. */}
      <div className="relative">
        <button
          type="button"
          onClick={openRulesSheet}
          className="absolute right-3 top-1 z-10 rounded border border-[#e7b35a] bg-[#3e2c1c] px-2 py-0.5 text-xs font-semibold text-[#fdf6e3] hover:bg-[#5a4228]"
        >
          Rules
        </button>
        <CatsBoardInner view={view} submit={submit} onRematch={onRematch} onBack={onBack} />
      </div>
    </GameViewLayout>
  );
}

export function CatsGameView() {
  useEffect(() => useDiscoveryStore.getState().markPlayed('cats'), []);
  usePageRulesSheet('cats');
  const { matchId } = useParams<{ matchId: string }>();
  const navigate = useNavigate();
  const { view, submit } = useCatsGame();
  const storeMatchId = useGameStore((s) => s.matchId);
  const storePlayerId = useGameStore((s) => s.playerId);
  const setGameState = useGameStore((s) => s.setGameState);
  const setConnection = useGameStore((s) => s.setConnection);
  const setError = useGameStore((s) => s.setError);

  // The first state: this match's, for this browser's seat; another match's seat goes back to Draft.
  useEffect(() => {
    if (!matchId) return;
    if (storeMatchId !== matchId || !storePlayerId) {
      navigate(DRAFT);
      return;
    }
    if (view) return;
    matchAPI
      .getState(matchId, storePlayerId)
      .then(setGameState)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to fetch game state'));
  }, [matchId, storeMatchId, storePlayerId, view, navigate, setGameState, setError]);

  const back = useCallback(() => navigate(DRAFT), [navigate]);

  // A new match from the request this one was made from, opened in place. The store and the URL
  // change in one render, so the guard above never sees two match ids.
  const rematch = useCallback(async () => {
    const config = view?.matchConfig ?? { mode: 'human_vs_bot', game_mode: 'cats', player_name: view?.names.me };
    const created = await matchAPI.create(config);
    await matchAPI.start(created.match_id);
    const state = await matchAPI.getState(created.match_id, created.player_id);
    flushSync(() => {
      setConnection(created.match_id, created.player_id, false);
      setGameState(state);
      navigate(`/game/${created.match_id}/cats`);
    });
  }, [view, setConnection, setGameState, navigate]);

  if (!view) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fdf6e3] font-serif text-[#3e2c1c]">
        Loading the match…
      </div>
    );
  }
  return <CatsScreen view={view} matchId={matchId} submit={submit} onRematch={rematch} onBack={back} />;
}

export default CatsGameView;
