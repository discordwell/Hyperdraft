/**
 * Shelf — `/roguelike`, the roguelike shelf behind the front door's second
 * door. One row per game the server lists (roguelike/games.ts, read from
 * /roguelike/games.json, which the site's build writes from the games'
 * release pins); each game is its own app served at its `href`, so its
 * buttons are plain links out of this one.
 *
 * owner 2026-12-06: "I would like them to be able to play Our detective
 * game. We're going to make more games too by the way."
 */

import { Link } from 'react-router-dom';
import { difficultiesLine, useShelf, type Roguelike } from '../roguelike/games';
import { useRunsInProgress } from '../roguelike/visit';
import { DOOR } from '../routes';
import './door.css';

const NO_GAMES: readonly Roguelike[] = [];

function ShelfRow({ game, inProgress }: { game: Roguelike; inProgress: boolean }) {
  return (
    <article className="shelf-row" data-testid={`shelf-${game.id}`}>
      <a className="shelf-cover" href={game.href} tabIndex={-1} aria-hidden="true">
        {game.cover !== null ? <img src={game.cover} alt="" /> : <span className="shelf-plate">{game.title}</span>}
      </a>
      <div className="shelf-body">
        <div className="door-eyebrow" style={{ flexWrap: 'wrap' }}>
          <span data-testid={`shelf-${game.id}-difficulties`}>{difficultiesLine(game)}</span>
          {game.note !== null && <span className="door-pill quiet">{game.note}</span>}
        </div>
        <h2>{game.title}</h2>
        {game.hook !== null && (
          <p className="door-line">
            {game.hook.split(/(\*[^*]+\*)/g).map((part, index) =>
              index % 2 ? <em key={index}>{part.slice(1, -1)}</em> : part
            )}
          </p>
        )}
        <div className="shelf-actions">
          <a className="shelf-play" href={game.href} data-testid={`shelf-${game.id}-play`}>
            {inProgress ? 'Continue →' : 'Play →'}
          </a>
          {game.wiki && (
            <a className="shelf-link" href={`${game.href}wiki/index.html`} data-testid={`shelf-${game.id}-wiki`}>
              Rules wiki
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function Shelf() {
  const shelf = useShelf();
  const games = shelf.state === 'ready' ? shelf.games : NO_GAMES;
  const runs = useRunsInProgress(games);
  return (
    <div className="door-page">
      <main className="door-main">
        <header className="door-mast">
          <span>
            <Link to={DOOR} style={{ color: 'var(--ink)' }} aria-label="HYPERDRAFT home">
              HYPERDRAFT
            </Link>
          </span>
          <Link to={DOOR} className="crumb" data-testid="shelf-back">
            ← Game modes
          </Link>
        </header>

        <section className="door-hero">
          <h1>Roguelike deckbuilders</h1>
          <p>Choose a game to start or continue a solo run.</p>
        </section>

        <div className="shelf-list">
          {shelf.state === 'failed' && (
            <div className="shelf-next" data-testid="shelf-failed">
              Couldn’t load games. Reload the page to try again.
            </div>
          )}
          {shelf.state === 'ready' && games.length === 0 && (
            <div className="shelf-next" role="status">No games available.</div>
          )}
          {games.map((game) => (
            <ShelfRow key={game.id} game={game} inProgress={runs.has(game.id)} />
          ))}
        </div>

        <footer className="door-colophon">
          <span>Discordwell · MIT</span>
        </footer>
      </main>
    </div>
  );
}

export default Shelf;
