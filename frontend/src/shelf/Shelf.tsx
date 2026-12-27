/**
 * The shelf: every game is a box with a picture of its fight, one sentence, and Play. `/` holds all of them, `/draft`
 * the card games alone (every way out of a card game leads there).
 *
 * owner 2026-12-19: "okay well when I go to hyperdraft.discordwell.com let's have it show the roguelikes first and
 * foremost because they're new, and then at the end there's a link to the traditional deckbuilders!" So the roguelikes
 * come first and largest, the best of them first (order.ts), and the heading over the card games is that link.
 *
 * owner 2026-12-09 (docs/yard/BRIEF.md 5.21): "a whole selection screen at the beginning (fine with multiple games but
 * I can't play block world yet)". Every Play starts its game; no screen stands between.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useShelf, type Roguelike } from '../roguelike/games';
import { useRunsInProgress } from '../roguelike/visit';
import { DOOR, DRAFT, doorOf } from '../routes';
import { listen } from '../table/audio';
import { NOT_OPENED, useOpening } from '../table/opening';
import { YourRecord } from '../table/YourRecord';
import { boxes } from './cards';
import { begin, useLeft } from './matches';
import { arrived, isNewcomer, opened, unseen, type News } from './news';
import { ranked } from './order';
import { Picture } from './Picture';
import { useReturns } from './returns';
import './shelf.css';

export function ShelfPage() {
  return (
    <Page>
      <Roguelikes />
      <CardGames linked />
    </Page>
  );
}

export function CardShelfPage() {
  return <Page><CardGames /></Page>;
}

const LETTERS = ['400 40px "Instrument Serif"', '400 16px Geist', '600 16px Geist'];
const LETTERS_MS = 600;
/** Whether the shelf's own letters are here: it comes with them, and does not change its lines under the eye. */
function useLetters(): boolean {
  const [here, set] = useState(() => !document.fonts?.check || LETTERS.every((l) => document.fonts.check(l)));
  useLayoutEffect(() => {
    if (here) return;
    const timer = setTimeout(set, LETTERS_MS, true);
    void Promise.allSettled(LETTERS.map((l) => document.fonts.load(l))).then(() => set(true));
    return () => clearTimeout(timer);
  }, [here]);
  return here;
}

function Page({ children, back = false }: { children: ReactNode; back?: boolean }) {
  const letters = useLetters();
  useEffect(listen, []);
  useState(arrived); // before the boxes ask what is new
  return (
    <div className="shelf" data-arriving={letters ? undefined : ''}>
      <header className="shelf-mast">
        {/* owner 2026-12-26: "on the main site, we can say HYPERDRAFT: Infinite Deckbuilding Adventures" */}
        <h1><Link to={DOOR}>HYPERDRAFT{!back && <>: <span>Infinite Deckbuilding Adventures</span></>}</Link></h1>
        {back && <p><Link to={DRAFT}>All card games</Link></p>}
      </header>
      <main>{children}</main>
    </div>
  );
}

/** One line of what is new, under the picture, until the game is opened. */
function Fresh({ id, news }: { id: string; news: News | null | undefined }) {
  const said = unseen(id, news);
  return said && <p className="shelf-new"><b>New</b> {said}</p>;
}

/* ─── The roguelikes ─── */

const NONE: readonly Roguelike[] = [];

/** How the boxes lie. The first stands large with two beside it, so that somebody who comes for the first time sees at
 * once which to press; of the others the first few are half the page wide, so that the rest fill whole rows of three. */
function rows(games: number): { lead: boolean; halves: number } {
  const lead = games === 3 || games > 4;
  return { lead, halves: [0, 4, 2][(lead ? games - 3 : games) % 3] };
}
const placeOf = (i: number, { lead, halves }: ReturnType<typeof rows>): string => (lead && i < 3 ? (i ? 'shelf-beside' : 'shelf-lead') : i < (lead ? 3 : 0) + halves ? 'shelf-half' : '');

function Roguelikes() {
  const shelf = useShelf();
  const games = shelf.state === 'ready' ? shelf.games : NONE;
  const running = useRunsInProgress(games);
  const { large, small } = ranked(games);
  const lie = rows(large.length);
  const [newcomer] = useState(isNewcomer);
  useReturns(); // back from a game, what was new in it has been seen
  const box = (g: Roguelike, i: number, where: string) => (
    <article key={g.id} className={`shelf-box ${where}`} data-testid={`shelf-${g.id}`}>
      <a className="shelf-picture" href={g.href} tabIndex={-1} aria-hidden="true" onClick={() => opened(g.id)}><Picture id={g.id} name={g.title} cover={g.cover} kind="roguelike" first={i < 3} /></a>
      <Fresh id={g.id} news={g.news} />
      <div className="shelf-words">
        <h3>{g.title}</h3>
        {g.hook !== null && <p>{emphasised(g.hook)}</p>}
      </div>
      <div className="shelf-ways">
        <a className="shelf-play" href={g.href} onClick={() => opened(g.id)} data-again={running.has(g.id) || undefined} data-first={(newcomer && lie.lead && i === 0) || undefined} aria-label={`${running.has(g.id) ? 'Continue' : 'Play'} ${g.title}`}>{running.has(g.id) ? 'Continue' : 'Play'}</a>
        {g.wiki && <a className="shelf-wiki" href={`${g.href}wiki/index.html`} aria-label={`${g.title} wiki`}>Wiki</a>}
      </div>
    </article>
  );
  return (
    <section aria-labelledby="roguelikes">
      <div className="shelf-head"><h2 id="roguelikes">Roguelike deckbuilders</h2></div>
      {shelf.state === 'failed' && <p className="shelf-none" role="alert">The games did not load. Reload the page to try again.</p>}
      <div className="shelf-big" aria-busy={shelf.state === 'loading'}>{large.map((g, i) => box(g, i, placeOf(i, lie)))}</div>
      {small.length > 0 && <div className="shelf-small shelf-tail" style={tail(small.length)}>{small.map((g, i) => box(g, large.length + i, ''))}</div>}
    </section>
  );
}

/** One row of small ones, never wider than a quarter of the page each; on a narrow window two a row. */
const tail = (games: number) => ({ '--columns': Math.max(4, Math.min(games, 6)), '--fewer': 2 }) as CSSProperties;

/** A hook's own emphasis: *somebody*. */
const emphasised = (text: string): ReactNode[] => text.split(/\*([^*]+)\*/g).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));

/* ─── The card games ─── */

/** Columns that keep every number of games up to twelve on one screen of 1728 by 934, in two rows at most; and how many
 * a narrower window has. */
const columns = (games: number) => ({ '--columns': games < 6 ? Math.max(3, games) : Math.max(4, Math.ceil(games / 2)), '--fewer': games > 4 ? 3 : 2 }) as CSSProperties;

/** The Mac session for the owner, 2026-12-23: "when there are more than four, the row begins to move." */
const STANDS = 4;
let left = 0; // how far the row was pushed: back from a game it stands as it was left

/** A row that is pushed along, by a finger, a trackpad or its two arrows; a part of the next game says that there are more. */
function useRow(moves: boolean) {
  const row = useRef<HTMLDivElement>(null), [ends, setEnds] = useState({ first: true, last: false });
  const look = () => {
    const el = row.current;
    if (!el) return;
    left = el.scrollLeft;
    setEnds({ first: left < 8, last: left > el.scrollWidth - el.clientWidth - 8 });
  };
  useLayoutEffect(() => {
    if (!moves || !row.current) return;
    row.current.scrollLeft = left;
    look();
  }, [moves]);
  const push = (way: -1 | 1) => row.current?.scrollBy({ left: way * row.current.clientWidth * 0.75, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const arrows = moves && (
    <span className="shelf-arrows">
      <button type="button" aria-label="Back along the row" disabled={ends.first} onClick={() => push(-1)}>←</button>
      <button type="button" aria-label="Further along the row" disabled={ends.last} onClick={() => push(1)}>→</button>
    </span>
  );
  return { row, arrows, look };
}

function CardGames({ linked = false }: { linked?: boolean }) {
  const games = boxes(), moves = linked && games.length > STANDS;
  const { row, arrows, look } = useRow(moves);
  const unfinished = useLeft();
  const { busy, failed, open } = useOpening();
  // owner 2026-12-22: "I do want it to be something where people can hook up their own AI and it will actually play them
  // well." The button leads to a card game's door with that choice made. It stands in the place an odd number of
  // games leaves empty in the last row, or else beside the heading. Nine Fires is the one it was measured in most.
  const room = !moves && games.length % 2 === 1;
  const guest = <p className={room ? 'shelf-box shelf-guest' : 'shelf-guest'}><span>Hook up your own AI and it will actually play them well.</span> <Link to={`${doorOf('hearthstone')}?guest=foe`}>Hook it up</Link></p>;
  return (
    <section aria-labelledby="card-games" className="shelf-cards">
      <div className="shelf-head">
        <h2 id="card-games">{linked ? <Link to={DRAFT} data-testid="door-draft">Traditional deckbuilders</Link> : 'Traditional deckbuilders'}</h2>
        {!room && guest}
        {arrows}
      </div>
      <div ref={row} className={moves ? 'shelf-small shelf-row' : 'shelf-small'} style={moves ? undefined : columns(games.length)} onScroll={moves ? look : undefined}>
        {games.map((g) => (
          <article key={g.id} className="shelf-box" data-game={g.id} data-testid={`shelf-${g.id}`}>
            <Link className="shelf-picture" to={doorOf(g.id)} aria-label={`${g.name}: decks and rules`}><Picture id={g.id} name={g.name} faces={g.faces} /><YourRecord game={g.id} few /></Link>
            <Fresh id={g.id} news={g.news} />
            <div className="shelf-words">
              <h3>{g.name}</h3>
              <p>{failed === g.id ? <span role="alert">{NOT_OPENED}</span> : g.line}</p>
            </div>
            <div className="shelf-ways">
              {unfinished[g.id]
                ? <Link className="shelf-play" data-again to={unfinished[g.id]} onClick={() => opened(g.id)} aria-label={`Continue ${g.name}`}>Continue</Link>
                : <button type="button" className="shelf-play" disabled={busy === g.id} aria-busy={busy === g.id} aria-label={`Play ${g.name}`} onClick={() => {
                  opened(g.id);
                  open(g.id, () => begin(g.id));
                }}>Play</button>}
            </div>
          </article>
        ))}
        {room && guest}
      </div>
    </section>
  );
}
