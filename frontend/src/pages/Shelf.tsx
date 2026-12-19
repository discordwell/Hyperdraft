/**
 * The roguelike shelf: one row per game the server lists (roguelike/games.ts,
 * read from /roguelike/games.json, which the site's build writes from the
 * games' release pins), drawn first on the front door (FrontDoor.tsx). Each
 * game is its own app served at its `href`, so its buttons are plain links out
 * of this one.
 *
 * owner 2026-12-06: "I would like them to be able to play Our detective
 * game. We're going to make more games too by the way."
 *
 * The shelf had its own page at `/roguelike` until 2026-12-19; that address
 * now opens the front door (App.tsx).
 */

import { difficultiesLine, useShelf, type Roguelike } from '../roguelike/games';
import { gameDoor, rememberDoor, useRunsInProgress, type Door } from '../roguelike/visit';
import './door.css';

const NO_GAMES: readonly Roguelike[] = [];

function ShelfRow({ game, inProgress, last }: { game: Roguelike; inProgress: boolean; last: boolean }) {
  const remember = () => rememberDoor(gameDoor(game));
  return (
    <article className="shelf-row" data-testid={`shelf-${game.id}`}>
      <a className="shelf-cover" href={game.href} tabIndex={-1} aria-hidden="true" onClick={remember}>
        {game.cover !== null ? <img src={game.cover} alt="" /> : <span className="shelf-plate">{game.title}</span>}
      </a>
      <div className="shelf-body">
        <div className="door-eyebrow" style={{ flexWrap: 'wrap' }}>
          {last && (
            <span className="door-pill" data-testid={`shelf-${game.id}-last`}>
              Last visited
            </span>
          )}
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
          <a className="shelf-play" href={game.href} data-testid={`shelf-${game.id}-play`} onClick={remember}>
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

/**
 * Every game on the shelf, in the server's order (the first released first), or a line saying why there are none.
 * `last` is where the visitor went from the front door last time: that game's row is marked.
 */
export function ShelfList({ last }: { last: Door | null }) {
  const shelf = useShelf();
  const games = shelf.state === 'ready' ? shelf.games : NO_GAMES;
  const runs = useRunsInProgress(games);
  return (
    <div className="shelf-list" aria-busy={shelf.state === 'loading'}>
      {shelf.state === 'failed' && (
        <div className="shelf-next" data-testid="shelf-failed">
          Couldn’t load games. Reload the page to try again.
        </div>
      )}
      {shelf.state === 'ready' && games.length === 0 && (
        <div className="shelf-next" role="status">No games available.</div>
      )}
      {games.map((game) => (
        <ShelfRow key={game.id} game={game} inProgress={runs.has(game.id)} last={last === gameDoor(game)} />
      ))}
    </div>
  );
}
