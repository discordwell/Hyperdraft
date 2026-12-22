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
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useShelf, type Roguelike } from '../roguelike/games';
import { useRunsInProgress } from '../roguelike/visit';
import { DOOR, DRAFT, doorOf, playOf } from '../routes';
import { table, TableError } from '../table/api';
import { forget, leftMatches, type Left } from '../table/memory';
import { countMatch } from '../table/record';
import { YourRecord } from '../table/YourRecord';
import { CARD_GAMES, COMING, type CardGame } from './cards';
import { gamesOnTable } from './onTable';
import { Picture } from './Picture';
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

function Page({ children }: { children: ReactNode }) {
  return (
    <div className="shelf">
      <header className="shelf-mast"><Link to={DOOR}>HYPERDRAFT</Link></header>
      <main>{children}</main>
    </div>
  );
}

/* ─── The roguelikes ─── */

const NONE: readonly Roguelike[] = [];

/** How many of the first boxes are half the page wide, so that the rest fill whole rows of three. */
export const halves = (games: number): number => (games === 3 ? 0 : [6, 4, 2][games % 3]);

function Roguelikes() {
  const shelf = useShelf();
  const games = shelf.state === 'ready' ? shelf.games : NONE;
  const running = useRunsInProgress(games);
  const large = halves(games.length);
  return (
    <section aria-labelledby="roguelikes">
      <div className="shelf-head"><h1 id="roguelikes">Roguelike deckbuilders</h1></div>
      {shelf.state === 'failed' && <p className="shelf-none" role="alert">The games did not load. Reload the page to try again.</p>}
      <div className="shelf-big" aria-busy={shelf.state === 'loading'}>
        {games.map((g, i) => (
          <article key={g.id} className={i < large ? 'shelf-box shelf-half' : 'shelf-box'} data-testid={`shelf-${g.id}`}>
            <a className="shelf-picture" href={g.href} tabIndex={-1} aria-hidden="true"><Picture id={g.id} name={g.title} cover={g.cover} first={i < 2} /></a>
            <div className="shelf-words">
              <h2>{g.title}</h2>
              {g.hook !== null && <p>{emphasised(g.hook)}</p>}
            </div>
            <div className="shelf-ways">
              <a className="shelf-play" href={g.href} data-again={running.has(g.id) || undefined} aria-label={`${running.has(g.id) ? 'Continue' : 'Play'} ${g.title}`}>{running.has(g.id) ? 'Continue' : 'Play'}</a>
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

/** The list, and after it whatever else the server has on the table. */
function useCardGames(): readonly CardGame[] {
  const [games, setGames] = useState(CARD_GAMES);
  useEffect(() => {
    let here = true;
    gamesOnTable().then((served) => {
      const more = served.filter((g) => !CARD_GAMES.some((c) => c.id === g.id));
      if (here && more.length) setGames([...CARD_GAMES, ...more.map((g) => COMING.find((c) => c.id === g.id) ?? { id: g.id, name: g.name, line: '' })]);
    }, () => {});
    return () => {
      here = false;
    };
  }, []);
  return games;
}

/** The matches this browser left standing. One the server no longer has is forgotten, and its box says Play again. */
function useLeft(): Readonly<Record<string, Left>> {
  const [left, setLeft] = useState(leftMatches);
  useEffect(() => {
    let here = true;
    for (const { id } of Object.values(left)) {
      table.look(id, Number.MAX_SAFE_INTEGER).then((page) => {
        countMatch(page); // it ended after you had gone
        return page.over !== null;
      }, (e) => e instanceof TableError && (e.status === 404 || e.status === 410)).then((gone) => {
        if (!gone) return;
        forget(id);
        if (here) setLeft(leftMatches());
      });
    }
    return () => {
      here = false;
    };
    // Once a visit: what was left when the page opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return left;
}

function CardGames({ linked = false }: { linked?: boolean }) {
  const go = useNavigate();
  const games = useCardGames();
  const left = useLeft();
  const [opening, setOpening] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const play = async (id: string) => {
    setOpening(id);
    setFailed(null);
    try {
      go(await (await import('./openMatch')).openFirstMatch(id));
    } catch {
      setFailed(id);
      setOpening(null);
    }
  };
  const Heading = linked ? 'h2' : 'h1';
  return (
    <section aria-labelledby="card-games" className="shelf-cards">
      <div className="shelf-head">
        <Heading id="card-games">{linked ? <Link to={DRAFT} data-testid="door-draft">Traditional deckbuilders</Link> : 'Traditional deckbuilders'}</Heading>
        {/* owner 2026-12-22: "I do want it to be something where people can hook up their own AI and it will actually
            play them well." The button leads to the first card game's door with that choice made. */}
        <p className="shelf-guest">Hook up your own AI and it will actually play them well. <Link to={`${doorOf(CARD_GAMES[0].id)}?guest=foe`}>Hook it up</Link></p>
      </div>
      <div className="shelf-small" data-many={games.length > 10 || undefined}>
        {games.map((g) => (
          <article key={g.id} className="shelf-box" data-testid={`shelf-${g.id}`}>
            <Link className="shelf-picture" to={doorOf(g.id)} aria-label={`${g.name}: decks and rules`}><Picture id={g.id} name={g.name} faces={g.faces} /><YourRecord game={g.id} few /></Link>
            <div className="shelf-words">
              <h3>{g.name}</h3>
              <p>{failed === g.id ? <span role="alert">The match did not open. Try again.</span> : g.line}</p>
            </div>
            <div className="shelf-ways">
              {left[g.id]
                ? <Link className="shelf-play" data-again to={playOf(left[g.id].id)} aria-label={`Continue ${g.name}`}>Continue</Link>
                : <button type="button" className="shelf-play" disabled={opening !== null} aria-busy={opening === g.id} aria-label={`Play ${g.name}`} onClick={() => void play(g.id)}>Play</button>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
