/**
 * FrontDoor — `/`, where every visitor starts.
 *
 * owner 2026-12-06: "I want you to update the UI for allowing them to play
 * draft or roguelike. At the beginning". Both are on this first page.
 *
 * owner 2026-12-19: "okay well when I go to hyperdraft.discordwell.com let's
 * have it show the roguelikes first and foremost because they're new, and
 * then at the end there's a link to the traditional deckbuilders!" So the
 * page is the roguelike shelf (Shelf.tsx), each game with its own Play, and
 * after the last game one link to the card games' rack (`/draft`). The old
 * shelf address (`/roguelike`) opens this page.
 *
 * owner 2026-12-09 (docs/yard/BRIEF.md 5.21): "a whole selection screen at
 * the beginning (fine with multiple games but I can't play block world
 * yet)". Every game's Play is on this page, so no screen stands between the
 * visitor and a game.
 *
 * A returning visitor sees where they went last time marked "Last visited":
 * the Draft link or the game they played. A game whose saved run its build
 * will continue says Continue. Design notes: docs/design/front-door.notes.md
 * and front-door-look.md.
 */

import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { LAB_ENGINES } from '../components/lab/engineMeta';
import { lastDoor, rememberDoor } from '../roguelike/visit';
import { DRAFT } from '../routes';
import { ShelfList } from './Shelf';
import './door.css';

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

/**
 * The one link to the Draft rack. Its words take the owner's name for the card games, "the traditional
 * deckbuilders" (2026-12-19), beside the shelf's "Roguelike deckbuilders"; the line says what they are.
 */
function DraftLink({ last }: { last: boolean }) {
  return (
    <Link to={DRAFT} className="door-plate door-after" data-testid="door-draft" onClick={() => rememberDoor('draft')}>
      <div className="door-picture">
        <CardFan />
      </div>
      <div className="door-body">
        {last && (
          <div className="door-eyebrow">
            <span className="door-pill" data-testid="door-draft-last">
              Last visited
            </span>
          </div>
        )}
        <h2>Traditional deckbuilders</h2>
        <p className="door-line" data-testid="door-pitch">Pick a deck and play a card game against a bot. Every game has a Rules button.</p>
        <div className="door-foot">
          <span>Draft · {LAB_ENGINES.length} games</span>
          <span className="door-cta">Choose game →</span>
        </div>
      </div>
    </Link>
  );
}

export function FrontDoor() {
  // Read once per visit: the marks describe how the visitor arrived.
  const last = useMemo(() => lastDoor(), []);

  return (
    <div className="door-page">
      <main className="door-main">
        <header className="door-mast">
          <span style={{ color: 'var(--ink)' }}>HYPERDRAFT</span>
        </header>

        {/* owner 2026-12-19, who asked for this placement and this order: "show the roguelikes first and foremost
            because they're new, and then at the end there's a link to the traditional deckbuilders!" The roguelikes
            come first and largest, every game on the shelf; the one link to the Draft rack comes after the last of
            them, at the end of the page. */}
        <section className="door-hero">
          <h1>Roguelike deckbuilders</h1>
          <p>Choose a game to start or continue a solo run.</p>
        </section>

        <ShelfList last={last} />

        <DraftLink last={last === 'draft'} />

        <footer className="door-colophon">
          <span>Discordwell · MIT</span>
        </footer>
      </main>
    </div>
  );
}

export default FrontDoor;
