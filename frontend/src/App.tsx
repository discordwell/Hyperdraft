/**
 * Main Application Component
 *
 * Sets up routing and global providers.
 * Uses React.lazy + Suspense for code-splitting heavy mode views.
 */

import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react';
import { BrowserRouter, Navigate, Routes, Route, useLocation, useNavigationType } from 'react-router-dom';
import { anewIfOld, late } from './anew';
import { CardShelfPage, OlderBoardsPage, ShelfPage } from './shelf/Shelf';
import { DOOR, DRAFT, OLDER, ROGUELIKE, doorOf } from './routes';

// Code-split: mode views + heavyweight pages are loaded on-demand
const GameView = lazy(late(() => import('./pages/GameView')));
const PKMGameView = lazy(late(() => import('./pages/PKMGameView')));
const MCGameView = lazy(late(() => import('./pages/MCGameView')));
const SpectatorView = lazy(late(() => import('./pages/SpectatorView')));
const WatchLive = lazy(late(() => import('./pages/WatchLive')));
const AdminTraining = lazy(late(() => import('./pages/AdminTraining')));
const Replays = lazy(late(() => import('./pages/Replays')));
const ReplayView = lazy(late(() => import('./pages/ReplayView')));
const Deckbuilder = lazy(late(() => import('./pages/Deckbuilder')));
const PokemonGatherer = lazy(late(() => import('./pages/PokemonGatherer')));
const SCPCardViewer = lazy(late(() => import('./pages/SCPCardViewer')));
const PublicMatch = lazy(late(() => import('./pages/PublicMatch')));
const RulesDiff = lazy(late(() => import('./pages/RulesDiff')));
const DraftWiki = lazy(late(() => import('./pages/DraftWiki')));
const CardGameDoor = lazy(late(() => import('./table/Door')));
const CardGameMatch = lazy(late(() => import('./table/Match')));
const CardGameRun = lazy(late(() => import('./table/Run')));
const OldRooms = lazy(late(() => import('./OldRooms')));

function LoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-900">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-slate-600 border-t-blue-400 rounded-full animate-spin" />
        <span className="text-slate-400 text-sm font-medium uppercase tracking-widest">Loading...</span>
      </div>
    </div>
  );
}

/**
 * A page opened by a link starts at its top. The router keeps the window's scroll from page to page, so without this
 * a link far down one page (the shelf's link to the card games, after every roguelike) opens the next page as far down. Back
 * and Forward are left to the browser, which returns the visitor to where they were. A change of query alone (a
 * filter) is not a new page and keeps its place.
 */
function NewPageAtTop() {
  const { pathname } = useLocation();
  const navigation = useNavigationType();
  const shown = useRef(pathname);
  useLayoutEffect(() => {
    if (shown.current === pathname) return;
    shown.current = pathname;
    if (navigation !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigation]);
  return null;
}

/** Whoever comes to another page after the site was put up anew gets it as it is now. */
function NewestPage() {
  const { pathname } = useLocation();
  const shown = useRef(pathname);
  useEffect(() => {
    if (shown.current === pathname) return;
    shown.current = pathname;
    void anewIfOld();
  }, [pathname]);
  return null;
}

/** The shelf, a game's door and a match on the table need none of it. */
function OldRoomsWhereNeeded() {
  const { pathname } = useLocation();
  const without = pathname === DOOR || pathname === DRAFT || pathname.startsWith('/play/') || /^\/draft\/[^/]+(\/run\/[^/]+)?\/?$/.test(pathname);
  return without ? null : <Suspense fallback={null}><OldRooms /></Suspense>;
}

export function App() {
  return (
    <BrowserRouter>
      <NewPageAtTop />
      <NewestPage />
      <OldRoomsWhereNeeded />
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path={DOOR} element={<ShelfPage />} />
          <Route path={DRAFT} element={<CardShelfPage />} />
          <Route path={OLDER} element={<OlderBoardsPage />} />
          <Route path={`${DRAFT}/:game/wiki`} element={<DraftWiki />} />
          <Route path={`${DRAFT}/:game`} element={<CardGameDoor />} />
          <Route path={`${DRAFT}/:game/run/:runId`} element={<CardGameRun />} />
          <Route path="/play/:matchId" element={<CardGameMatch />} />
          {/* An old address of the roguelikes. */}
          <Route path={ROGUELIKE} element={<Navigate to={DOOR} replace />} />
          <Route path="/game/:matchId" element={<GameView />} />
          <Route path="/game/:matchId/pkm" element={<PKMGameView />} />
          <Route path="/game/:matchId/mc" element={<MCGameView />} />
          <Route path="/spectate/:gameId" element={<SpectatorView />} />
          <Route path="/watch/live" element={<WatchLive />} />
          <Route path="/admin/training" element={<AdminTraining />} />
          <Route path="/replays" element={<Replays />} />
          <Route path="/replay/match/:matchId" element={<ReplayView />} />
          <Route path="/replay/:gameId" element={<ReplayView />} />
          <Route path="/watch/:matchId" element={<GameView />} />
          {/* /watch/:matchId reuses GameView; bot_vs_bot ultra renders both AI seats. */}
          <Route path="/deckbuilder" element={<Deckbuilder />} />
          <Route path="/deckbuilder/:game" element={<Deckbuilder />} />
          {/* The old browser of the Magic sets. */}
          <Route path="/gatherer" element={<Navigate to={doorOf('mtg')} replace />} />
          <Route path="/pokemon-gatherer" element={<PokemonGatherer />} />
          <Route path="/scp-cards" element={<SCPCardViewer />} />
          <Route path="/cards/scp" element={<SCPCardViewer />} />
          <Route path="/m/:gameId" element={<PublicMatch />} />
          <Route path="/rules-diff" element={<RulesDiff />} />
          <Route path="/cats" element={<Navigate to="/draft/cats" replace />} />
          <Route path="/clankers" element={<Navigate to="/draft/clankers" replace />} />
          <Route path="/scp" element={<Navigate to="/draft/scp" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
