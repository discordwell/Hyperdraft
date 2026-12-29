/**
 * The wiki over a page of a game's: over a match, over a draft. The page steps back and lies still under it, and stands
 * again as it was when the wiki is shut. The page itself knows only this file; the wiki comes when it is asked for.
 *
 * The owner, 2026-12-24: "Every game should have a wiki button and help so figure out a good consistent interface for that:
 * every game wiki. […] Probably next to the menu, just have a wiki button."
 */
import { Component, Suspense, createContext, lazy, useContext, useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from 'react';
import { late } from '../anew';
import type { GameModule } from '../table/module';
import { loadEntries } from './load';
import './wiki.css';
import { useStepBack } from './stepBack';
import { useWalk } from './trail';

/** Something on the page under the wiki that has an entry of its own. */
export interface Pointed {
  /** Null: it lies there and is not drawn, one of two alike in the hand. */
  el: HTMLElement | null;
  /** Which card it is: one that is drawn twice is one. */
  id: string;
  /** Its place in the wiki, as a card says it (`About.wiki`). */
  wiki: string;
  name: string;
  /** A card is read by itself. What lies on the table has its name written under it. */
  kind: 'card' | 'thing';
  /** Whether you hold it. */
  hand: boolean;
  /** The words it stands under where the page is read as a list: "Yours", "Their graveyard". Null: it is nobody's. */
  under: string | null;
}

/** What the page under the wiki tells it. */
export interface OnPage {
  /** What the turn it stands at is called: "Turn 4", "Day 3" (`turnIn`). */
  turn: string;
  things: Pointed[];
  /** What lies there and is not drawn, under the words of its place: the cards of a pile, each by its place in the wiki. */
  heaps: { name: string; cards: string[] }[];
  /** Why something cannot be done there now, by the question of every game that it answers (`questions.json`). `of`: the one card it is so of; null: whatever is meant. */
  whys: { asks: 'cannot' | 'pay'; of: { name: string; wiki: string | undefined } | null; says: string }[];
}
const NOTHING: OnPage = { turn: '', things: [], heaps: [], whys: [] };

export interface WikiHere {
  /** Whether the wiki lies over this page now. */
  over: boolean;
  /** Opens it: at the entry of something (`About.wiki`), else at this page itself, with what lies there to be pointed at. */
  open: (wiki?: string) => void;
  /** Fetched before it is asked for. */
  ready: () => void;
  /** The page says what on it has an entry. */
  page: { current: () => OnPage };
}

const nowhere: WikiHere = { over: false, open: () => {}, ready: () => {}, page: { current: () => NOTHING } };
const Here = createContext<WikiHere>(nowhere);
export const useWikiHere = (): WikiHere => useContext(Here);

const fetchOver = () => import('./Over');
const Over = lazy(late(fetchOver));

/** The page of a game (`.t-table`, in its theme), and over it its wiki when that is open. */
export function WithWiki({ game, page: name, children }: { game: GameModule; page: string; children: ReactNode }) {
  const { trail, on, back, out } = useWalk();
  const page = useRef<() => OnPage>(() => NOTHING), table = useRef<HTMLDivElement>(null);
  const dress = game.theme as CSSProperties;
  const over = !!game.wiki && trail !== null;
  const here = useMemo((): WikiHere => ({
    over,
    open: (wiki) => on(wiki ? `#${wiki}` : page.current().things.length ? null : '/how'),
    ready: () => void Promise.all([fetchOver(), loadEntries(game.id)]).catch(() => undefined),
    page,
  }), [over, on, game.id]);
  useStepBack(table, !over ? 'home' : trail.at(-1) === null ? 'table' : 'rail');
  const walk = useMemo(() => ({ on, back, out }), [on, back, out]);
  return (
    <Here.Provider value={here}>
      {over && <div className="t-wiki-ground" style={dress} />}
      <div ref={table} className="t-table" data-game={game.id} data-page={name} style={dress}>{children}</div>
      {over && (
        <Shut onFail={out}>
          <Suspense fallback={null}><Over game={game} trail={trail} walk={walk} table={table} page={page} /></Suspense>
        </Shut>
      )}
    </Here.Provider>
  );
}

/** A wiki that trips is shut again, and the match goes on; the picture of a door that trips in it is left out, and the wiki stands. */
export class Shut extends Component<{ onFail: () => void; children: ReactNode }, { tripped: boolean }> {
  state = { tripped: false };
  static getDerivedStateFromError = () => ({ tripped: true });
  componentDidCatch(why: unknown) {
    console.error('the wiki tripped', why);
    this.props.onFail();
  }
  render = () => (this.state.tripped ? null : this.props.children);
}

/** Fetched a while after the page stands, so that the first press of the button finds it. */
export function useWikiSoon(ms = 25_000): void { // 0.3 MB that few open: after what the match itself fetches as it begins (2026-12-29); the book fetches it at once when it is pressed
  const { ready } = useWikiHere();
  useEffect(() => {
    const timer = setTimeout(ready, ms);
    return () => clearTimeout(timer);
  }, [ready, ms]);
}
