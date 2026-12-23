/**
 * The shelf: every game is a box with a picture of its fight, one sentence, and Play. `/` holds all of them, `/draft`
 * the card games alone (every way out of a card game leads there).
 *
 * owner 2026-12-19: "okay well when I go to hyperdraft.discordwell.com let's have it show the roguelikes first and
 * foremost because they're new, and then at the end there's a link to the traditional deckbuilders!" So the roguelikes
 * come first and largest, in the order the site lists them (the first released first), and the heading over the card
 * games is that link.
 *
 * owner 2026-12-09 (docs/yard/BRIEF.md 5.21): "a whole selection screen at the beginning (fine with multiple games but
 * I can't play block world yet)". Every Play starts its game; no screen stands between.
 */
import { useEffect, useLayoutEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useShelf, type Roguelike } from '../roguelike/games';
import { useRunsInProgress } from '../roguelike/visit';
import { DOOR, DRAFT, OLDER, doorOf } from '../routes';
import { listen } from '../table/audio';
import { NOT_OPENED, useOpening } from '../table/opening';
import { YourRecord } from '../table/YourRecord';
import { sorted } from './cards';
import { begin, useLeft } from './matches';
import { arrived, isNewcomer, opened, unseen, type News } from './news';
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
        <h1><Link to={DOOR}>HYPERDRAFT</Link></h1>
        <p>{back ? <Link to={DRAFT}>All card games</Link> : 'Card games, each with rules of its own. Pull one off the shelf.'}</p>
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
export function rows(games: number): { lead: boolean; halves: number } {
  const lead = games === 3 || games > 4;
  return { lead, halves: [0, 4, 2][(lead ? games - 3 : games) % 3] };
}
const placeOf = (i: number, { lead, halves }: ReturnType<typeof rows>): string => (lead && i < 3 ? (i ? 'shelf-beside' : 'shelf-lead') : i < (lead ? 3 : 0) + halves ? 'shelf-half' : '');

function Roguelikes() {
  const shelf = useShelf();
  const games = shelf.state === 'ready' ? shelf.games : NONE;
  const running = useRunsInProgress(games);
  const lie = rows(games.length);
  const [newcomer] = useState(isNewcomer);
  useReturns(); // back from a game, what was new in it has been seen
  return (
    <section aria-labelledby="roguelikes">
      <div className="shelf-head"><h2 id="roguelikes">Roguelike deckbuilders</h2></div>
      {shelf.state === 'failed' && <p className="shelf-none" role="alert">The games did not load. Reload the page to try again.</p>}
      <div className="shelf-big" aria-busy={shelf.state === 'loading'}>
        {games.map((g, i) => (
          <article key={g.id} className={`shelf-box ${placeOf(i, lie)}`} data-testid={`shelf-${g.id}`}>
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
        ))}
      </div>
    </section>
  );
}

/** A hook's own emphasis: *somebody*. */
const emphasised = (text: string): ReactNode[] => text.split(/\*([^*]+)\*/g).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));

/* ─── The card games ─── */

/** Columns that keep every number of games up to twelve on one screen of 1728 by 934, in two rows at most; and how many
 * a narrower window has. */
const columns = (games: number) => ({ '--columns': games < 6 ? Math.max(3, games) : Math.max(4, Math.ceil(games / 2)), '--fewer': games > 4 ? 3 : 2 }) as CSSProperties;

function CardGames({ linked = false }: { linked?: boolean }) {
  const { boxes, older } = sorted();
  const left = useLeft();
  const { busy, failed, open } = useOpening();
  // owner 2026-12-22: "I do want it to be something where people can hook up their own AI and it will actually play them
  // well." The button leads to the first card game's door with that choice made. It stands in the place an odd number of
  // games leaves empty in the last row, or else beside the heading.
  const room = boxes.length % 2 === 1;
  const guest = <p className={room ? 'shelf-box shelf-guest' : 'shelf-guest'}><span>Hook up your own AI and it will actually play them well.</span> <Link to={`${doorOf(boxes[0].id)}?guest=foe`}>Hook it up</Link></p>;
  return (
    <section aria-labelledby="card-games" className="shelf-cards">
      <div className="shelf-head">
        <h2 id="card-games">{linked ? <Link to={DRAFT} data-testid="door-draft">Traditional deckbuilders</Link> : 'Traditional deckbuilders'}</h2>
        {!room && guest}
      </div>
      <div className="shelf-small" style={columns(boxes.length)}>
        {boxes.map((g) => (
          <article key={g.id} className="shelf-box" data-testid={`shelf-${g.id}`}>
            <Link className="shelf-picture" to={doorOf(g.id)} aria-label={`${g.name}: decks and rules`}><Picture id={g.id} name={g.name} faces={g.faces} /><YourRecord game={g.id} few /></Link>
            <Fresh id={g.id} news={g.news} />
            <div className="shelf-words">
              <h3>{g.name}</h3>
              <p>{failed === g.id ? <span role="alert">{NOT_OPENED}</span> : g.line}</p>
            </div>
            <div className="shelf-ways">
              {left[g.id]
                ? <Link className="shelf-play" data-again to={left[g.id]} onClick={() => opened(g.id)} aria-label={`Continue ${g.name}`}>Continue</Link>
                : <button type="button" className="shelf-play" disabled={busy === g.id} aria-busy={busy === g.id} aria-label={`Play ${g.name}`} onClick={() => {
                  opened(g.id);
                  open(g.id, () => begin(g.id));
                }}>Play</button>}
            </div>
          </article>
        ))}
        {room && guest}
      </div>
      {older.length > 0 && <p className="shelf-older"><Link to={OLDER}>Older boards</Link></p>}
    </section>
  );
}

/** The card games that have no box: each at the door it had. */
export function OlderBoardsPage() {
  const { older } = sorted();
  if (!older.length) return <Navigate to={DRAFT} replace />;
  return (
    <Page back>
      <div className="shelf-head"><h2>Older boards</h2></div>
      <ul className="shelf-list">{older.map((g) => <li key={g.id}><Link to={doorOf(g.id)}>{g.name}</Link></li>)}</ul>
    </Page>
  );
}
