/**
 * FrontDoor — `/`, where every visitor starts.
 *
 * owner 2026-12-06: "I want you to update the UI for allowing them to play
 * draft or roguelike. At the beginning". One question, two doors: Draft
 * (the card games and their rack, `/draft`) and Roguelike (the YARD shelf,
 * `/roguelike`).
 *
 * A returning visitor sees the door they took last time marked, and the
 * Roguelike door says when a game on the shelf holds a run in progress.
 * The choice itself is never skipped. Design notes:
 * docs/design/front-door.notes.md.
 *
 * owner 2026-12-09 (docs/yard/BRIEF.md 5.21), on a page that stood before
 * the one game he could play: "a whole selection screen at the beginning
 * (fine with multiple games but I can't play block world yet)". So while the
 * shelf lists exactly one game, the Roguelike door opens that game; the
 * shelf page (`/roguelike`) is the door's target again once a second game
 * is listed.
 */

import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { LAB_ENGINES } from '../components/lab/engineMeta';
import { useShelf, type Roguelike } from '../roguelike/games';
import { lastDoor, rememberDoor, useRunsInProgress, type Door } from '../roguelike/visit';
import { DRAFT, ROGUELIKE } from '../routes';
import './door.css';

const NO_GAMES: readonly Roguelike[] = [];

/** The fan's five cards: the rack's five most finished games, the lead one in the middle. */
const FAN_ANGLES = [-22, -11, 0, 11, 22];

function CardFan() {
  const codes = useMemo(() => {
    const top = [...LAB_ENGINES].sort((a, b) => b.completeness - a.completeness).slice(0, FAN_ANGLES.length);
    // Lead engine in the middle, the rest out to the sides.
    const [lead, ...rest] = top;
    return [rest[2], rest[0], lead, rest[1], rest[3]].filter((e) => e !== undefined);
  }, []);
  return (
    <div className="door-fan" aria-hidden="true">
      {codes.map((e, i) => (
        <div
          key={e.id}
          className={`door-card${i === 2 ? ' lead' : ''}`}
          style={{ transform: `translateX(${(i - 2) * 46}%) rotate(${FAN_ANGLES[i]}deg)` }}
        >
          <span>{e.code}</span>
        </div>
      ))}
    </div>
  );
}

function DoorPlate({
  door,
  to,
  action,
  title,
  line,
  meta,
  picture,
  last,
  note,
  out = false,
}: {
  door: Door;
  to: string;
  /** `to` is another app on this site (a game's own page), not a route of this one. */
  out?: boolean;
  action: string;
  title: string;
  line: string;
  meta: string;
  picture: React.ReactNode;
  last: boolean;
  note?: string;
}) {
  return (
    <Link
      to={to}
      reloadDocument={out}
      className="door-plate"
      data-testid={`door-${door}`}
      onClick={() => rememberDoor(door)}
    >
      <div className="door-picture">{picture}</div>
      <div className="door-body">
        {(last || note) && (
          <div className="door-eyebrow">
            {last && (
              <span className="door-pill" data-testid={`door-${door}-last`}>
                Last visited
              </span>
            )}
            {note && (
              <span className="door-pill quiet" data-testid={`door-${door}-note`}>
                {note}
              </span>
            )}
          </div>
        )}
        <h2>{title}</h2>
        <p className="door-line">{line}</p>
        <div className="door-foot">
          <span>{meta}</span>
          <span className="door-cta">
            {action} →
          </span>
        </div>
      </div>
    </Link>
  );
}

export function FrontDoor() {
  // Read once per visit: the marks describe how the visitor arrived.
  const last = useMemo(() => lastDoor(), []);
  const shelf = useShelf();
  const games = shelf.state === 'ready' ? shelf.games : NO_GAMES;
  const runs = useRunsInProgress(games);
  const inProgress = games.find((g) => runs.has(g.id)) ?? null;
  // The list runs from the first released to the newest.
  const newest = games.length > 0 ? games[games.length - 1] : undefined;
  // One game on the shelf: nothing to choose there, so the door opens the game itself.
  const only = games.length === 1 ? games[0] : undefined;
  const gamesOnRack = LAB_ENGINES.length;

  return (
    <div className="door-page">
      <main className="door-main">
        <header className="door-mast">
          <span style={{ color: 'var(--ink)' }}>HYPERDRAFT</span>
        </header>

        <section className="door-hero">
          <h1>Choose a game mode</h1>
        </section>

        <nav className="door-grid" aria-label="Game modes">
          <DoorPlate
            door="draft"
            to={DRAFT}
            action="Choose game"
            title="Draft"
            line="Pick a deck and play a card game against a bot."
            meta={`${gamesOnRack} games`}
            picture={<CardFan />}
            last={last === 'draft'}
          />
          <DoorPlate
            door="roguelike"
            to={only?.href ?? ROGUELIKE}
            out={only !== undefined}
            action={only ? (inProgress ? 'Continue' : 'Play') : 'Browse games'}
            title="Roguelike"
            line="Build your deck as you progress through a solo run."
            meta={only?.title ?? (newest ? `${games.length} games · Latest: ${newest.title}` : '')}
            picture={newest?.cover ? <img src={newest.cover} alt={`${newest.title}: cover`} /> : <span className="shelf-plate">{newest?.title ?? 'Roguelike'}</span>}
            last={last === 'roguelike'}
            note={inProgress ? `${inProgress.title}: run in progress` : undefined}
          />
        </nav>

        <footer className="door-colophon">
          <span>Discordwell · MIT</span>
        </footer>
      </main>
    </div>
  );
}

export default FrontDoor;
