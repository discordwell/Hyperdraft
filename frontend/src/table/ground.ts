/** The colour of every table that has been seen here, so that the page is that colour before its game has come. */
import { leftMatches, read, write } from './memory';

const KEY = 'hyperdraft:table:grounds';
const DARK = '#14181b';

export function keepGround(game: string, ground: string | undefined): void {
  const all = read<Record<string, string>>(KEY, {});
  if (ground && all[game] !== ground) write(KEY, { ...all, [game]: ground });
}

const shown = new Map<string, string>(); // a match that turns out to be over is forgotten while its page is still coming
/** Of the page at this address; for a game nobody has opened here, a dark that all of them come out of. */
export function groundHere(address = location.pathname): string {
  const [, place, id] = address.split('/'), game = place === 'play' ? Object.values(leftMatches()).find((m) => m.id === id)?.game : id;
  const ground = (game && read<Record<string, string>>(KEY, {})[game]) || shown.get(address);
  if (ground) shown.set(address, ground);
  return ground || DARK;
}
