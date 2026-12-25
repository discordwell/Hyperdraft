/**
 * Main Application Component
 *
 * Sets up routing and global providers.
 * Uses React.lazy + Suspense for code-splitting heavy mode views.
 */

import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react';
import { BrowserRouter, Navigate, Routes, Route, useLocation, useNavigationType } from 'react-router-dom';
import { anewIfOld, late } from './anew';
import { CardShelfPage, ShelfPage } from './shelf/Shelf';
import { DOOR, DRAFT, ROGUELIKE, doorOf } from './routes';
import { bring, bringGames, gamesHere, onItsWay } from './table/ahead';
import { table } from './table/api';
import { dressed } from './table/dress';
import { firstPictures } from './table/first';
import { groundHere } from './table/ground';
import { ahead, isNewest, needs, useTurningLinks } from './turning';
import { loadEntries } from './wiki/load';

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
const CardGameWiki = lazy(late(() => import('./wiki/Page')));
const CardGameDoor = lazy(late(() => import('./table/Door')));
const CardGameMatch = lazy(late(() => import('./table/Match')));
const CardGameRun = lazy(late(() => import('./table/Run')));
const OldRooms = lazy(late(() => import('./OldRooms')));

/** While a part of the site is fetched: the ground of what is coming, and a wheel only where it takes long. */
function LoadingFallback() {
  const table = /^\/(play\/|draft\/[^/]+)/.test(location.pathname);
  return <div className="coming" data-arriving="" style={table ? { background: groundHere() } : undefined}><span aria-label="Loading" role="status" /></div>;
}

// What a page needs before it can stand; the page before it stands that long (turning.ts).
needs(/^\/(?:draft\/?)?$/, async () => undefined);
needs(/^\/draft\/([^/]+)\/?$/, async (id) => {
  const [game, games] = await Promise.all([dressed(id), gamesHere() ?? table.games().then(bringGames), import('./table/Door'), dressed(id).then((game) => game?.paints?.())]); // a list that is here is brought up to date by the door itself
  const served = game?.rehearses && location.pathname !== doorOf(id) && games.find((g) => g.id === id);
  if (served) void import('./table/rehearse').then(({ rehearse }) => rehearse(game, served)).catch(() => undefined); // whoever presses before it is done does not wait for it
});
needs(/^\/draft\/([^/]+)\/run\/[^/]+\/?$/, (id) => Promise.all([import('./table/Run'), dressed(id)]));
needs(/^\/draft\/([^/]+)\/wiki\/?$/, (id) => Promise.all([import('./wiki/Page'), dressed(id), loadEntries(id)]));
needs(/^\/play\/([^/]+)\/?$/, (id) => Promise.all([
  import('./table/Match'),
  Promise.resolve(onItsWay(id) ?? table.look(id, -1).then(bring)).then((page) => Promise.all([dressed(page.game).then((game) => game?.readies?.(page)), firstPictures(page)])),
]));

// Who comes to a door or a wiki by its address: the page, the game and the list of games are fetched side by side, not one after the other.
if (/^\/draft\/[^/]+(\/wiki)?\/?$/.test(location.pathname)) void ahead(location.pathname);

// On a slow line the shelf's pictures hold it for ten seconds: the list every door asks for goes before them.
if (/^\/(?:draft\/?)?$/.test(location.pathname)) void table.games().then(bringGames, () => undefined);

/** Every link and every Play turns the page; the parts all the games share are fetched when the shelf has nothing else to do. */
function Turns() {
  useTurningLinks();
  useEffect(() => {
    const timer = setTimeout(() => void Promise.all([import('./table/Door'), import('./table/Match')]).catch(() => undefined), 2500);
    return () => clearTimeout(timer);
  }, []);
  return null;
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
    if (!isNewest(pathname)) void anewIfOld();
  }, [pathname]);
  return null;
}

/** The shelf, a game's door, its wiki and a match on the table need none of it. */
function OldRoomsWhereNeeded() {
  const { pathname } = useLocation();
  const without = pathname === DOOR || pathname === DRAFT || pathname.startsWith('/play/') || /^\/draft\/[^/]+(\/run\/[^/]+|\/wiki)?\/?$/.test(pathname);
  return without ? null : <Suspense fallback={null}><OldRooms /></Suspense>;
}

export function App() {
  return (
    <BrowserRouter>
      <NewPageAtTop />
      <Turns />
      <NewestPage />
      <OldRoomsWhereNeeded />
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path={DOOR} element={<ShelfPage />} />
          <Route path={DRAFT} element={<CardShelfPage />} />
          <Route path={`${DRAFT}/:game/wiki`} element={<CardGameWiki />} />
          {/* The games without a new board were listed here. */}
          <Route path="/draft/older" element={<Navigate to={DRAFT} replace />} />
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
          <Route path="*" element={<Navigate to={DOOR} replace />} />{/* an address with nothing at it was an empty page */}
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
