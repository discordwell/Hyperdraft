/**
 * The live Cats page (`/game/:matchId/cats`): the board (`CatsBoardInner`, games/cats.tsx) inside
 * `GameViewLayout`, whose exits ask "Leave the match?" while the game is on, with a Rules button
 * that opens the Cats wiki in the rules slide-over (the `?` key opens it too).
 *
 * The first Cats match in a browser opens the two-screen introduction (`CATS_INTRO`, draft/cats.ts)
 * over the board; Escape or Close shuts it, and the Basics button beside Rules opens it again.
 *
 * `CatsScreen` draws a view and nothing else, so a test can render it from a recorded state;
 * `CatsGameView` feeds it from the store (`useCatsGame`), fetches the first state, starts a
 * rematch from the state's `match_config`, and holds the introduction's flag (`useFirstMatchIntro`).
 */
import { useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import { GameViewLayout } from '../components/brand';
import { openRulesSheet, usePageRulesSheet } from '../components/lab/RulesSheet';
import { IntroScreens, useFirstMatchIntro, type IntroContent, type SubmitAnswer } from '../components/draft';
import { CATS_INTRO } from '../draft/cats';
import { CatsBoardInner, CatsCardFace } from '../games/cats';
import { useCatsGame, type CatsAction, type CatsView } from '../hooks/useCatsGame';
import { matchAPI } from '../services/api';
import { useDiscoveryStore } from '../stores/discoveryStore';
import { useGameStore } from '../stores/gameStore';
import { DRAFT } from '../routes';

/** The introduction's state, as `useFirstMatchIntro('cats')` gives it. */
export interface CatsIntroState {
  open: boolean;
  show: () => void;
  close: () => void;
}

export interface CatsScreenProps {
  view: CatsView;
  matchId?: string;
  submit?: (action: CatsAction) => Promise<SubmitAnswer>;
  onRematch?: (() => Promise<unknown>) | null;
  onBack: () => void;
  /** Without it, no introduction shows and the Basics button does nothing. */
  intro?: CatsIntroState;
}

/**
 * The introduction for this view: screen 1 holds two cards of the person's hand, by name, drawn with
 * the board's own face from this state, so no number of a card is copied into the client.
 */
export function catsIntro(view: CatsView): { content: IntroContent; renderFace: (name: string) => ReactNode } {
  const hand = view.cats.player.hand;
  const names = [...new Set(hand.map((card) => card.name))].slice(0, 2);
  const [first, second] = CATS_INTRO.screens;
  return {
    content: { ...CATS_INTRO, screens: [{ ...first, cards: names }, second] },
    renderFace: (name) => {
      const card = hand.find((c) => c.name === name);
      return card ? <CatsCardFace card={card} /> : name;
    },
  };
}

const HEADER_BUTTON =
  'rounded border border-[#e7b35a] bg-[#3e2c1c] px-2 py-0.5 text-xs font-semibold text-[#fdf6e3] hover:bg-[#5a4228]';

/** The page as the person sees it: the header strip, the Basics and Rules buttons, the board and, while open, the introduction. */
export function CatsScreen({ view, matchId, submit, onRematch, onBack, intro }: CatsScreenProps) {
  // Never over the end screen; while it is open, nothing behind it is live.
  const introOpen = !!intro?.open && !view.cats.game_over;
  const behind = useRef<HTMLDivElement>(null);
  useEffect(() => {
    behind.current?.toggleAttribute('inert', introOpen);
  }, [introOpen]);
  const shown = useMemo(() => (introOpen ? catsIntro(view) : null), [introOpen, view]);

  return (
    <GameViewLayout
      mode="cats"
      matchId={matchId}
      turn={Math.min(view.cats.round_number, 9)}
      opponentName={view.names.opponent}
      playerName={view.names.me}
      live={!view.cats.game_over}
    >
      {shown && intro && <IntroScreens content={shown.content} onClose={intro.close} renderFace={shown.renderFace} />}
      <div ref={behind} className="relative" aria-hidden={introOpen ? 'true' : undefined}>
        <div className="absolute right-3 top-1 z-10 flex gap-1">
          <button type="button" data-intro-open="" onClick={intro?.show} className={HEADER_BUTTON}>
            Basics
          </button>
          <button type="button" onClick={openRulesSheet} className={HEADER_BUTTON}>
            Rules
          </button>
        </div>
        <CatsBoardInner view={view} submit={submit} onRematch={onRematch} onBack={onBack} />
      </div>
    </GameViewLayout>
  );
}

export function CatsGameView() {
  useEffect(() => useDiscoveryStore.getState().markPlayed('cats'), []);
  usePageRulesSheet('cats');
  const intro = useFirstMatchIntro('cats');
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
  return <CatsScreen view={view} matchId={matchId} submit={submit} onRematch={rematch} onBack={back} intro={intro} />;
}

export default CatsGameView;
