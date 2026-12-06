/**
 * Shelf — `/roguelike`, the roguelike shelf behind the front door's second
 * door. One row per entry in roguelike/shelf.ts; each game is its own app
 * served at its `href`, so its buttons are plain links out of this one.
 *
 * owner 2026-12-06: "I would like them to be able to play Our detective
 * game. We're going to make more games too by the way."
 */

import { Link } from 'react-router-dom';
import { SHELF, type Roguelike } from '../roguelike/shelf';
import { useRunsInProgress } from '../roguelike/visit';
import { DOOR } from '../routes';
import './door.css';

function ShelfRow({ game, num, inProgress }: { game: Roguelike; num: number; inProgress: boolean }) {
  return (
    <article className="shelf-row" data-testid={`shelf-${game.id}`}>
      <a className="shelf-cover" href={game.href} tabIndex={-1} aria-hidden="true">
        <img src={game.cover} alt="" />
      </a>
      <div className="shelf-body">
        <div className="door-eyebrow" style={{ flexWrap: 'wrap' }}>
          <span>No. {String(num).padStart(2, '0')}</span>
          <span className="door-pill quiet">{game.state}</span>
        </div>
        <h2>{game.title}</h2>
        <p className="door-line">{game.line}</p>
        <div className="shelf-actions">
          <a className="shelf-play" href={game.href} data-testid={`shelf-${game.id}-play`}>
            {inProgress ? 'Continue the run →' : 'Play →'}
          </a>
          <a className="shelf-link" href={`${game.href}wiki/index.html`}>
            Rules wiki
          </a>
        </div>
        <span className="door-eyebrow">Plays in your browser · saves on this device</span>
        <span className="door-eyebrow" data-testid={`shelf-${game.id}-screen`} style={{ color: 'var(--ink-2)' }}>
          {game.screen}
        </span>
      </div>
    </article>
  );
}

export function Shelf() {
  const runs = useRunsInProgress(SHELF);
  return (
    <div className="door-page">
      <main className="door-main">
        <header className="door-mast">
          <span>
            <Link to={DOOR} style={{ color: 'var(--ink)' }} aria-label="HYPERDRAFT front door">
              HYPERDRAFT
            </Link>
            <span className="crumb"> / Roguelike</span>
          </span>
          <Link to={DOOR} className="crumb" data-testid="shelf-back">
            ← Front door
          </Link>
        </header>

        <section className="door-hero">
          <h1>
            One run <em>at a time</em>.
          </h1>
          <p>Deckbuilders made here, played alone. Each run starts with a handful of cards and ends when your luck does. Lose, learn, go again.</p>
        </section>

        <div className="shelf-list">
          {SHELF.map((game, i) => (
            <ShelfRow key={game.id} game={game} num={i + 1} inProgress={runs.has(game.id)} />
          ))}
          <div className="shelf-next">More are on the workbench. They land here when they can be played.</div>
        </div>

        <footer className="door-colophon">
          <span>HYPERDRAFT — first-time play, on demand</span>
          <span>Discordwell · MIT</span>
        </footer>
      </main>
    </div>
  );
}

export default Shelf;
