/** What has been fetched before the page that needs it stands (`turning.ts`): it is taken from here, and then kept up to date as ever. */
import type { Board, GameOnTable, Page } from './types';

let match: Page | null = null;
let games: GameOnTable[] | null = null;

/** A match as the server just told it, for the page that is about to open it. */
export function bring(page: Page): Page {
  match = page;
  return page;
}
/** One that has been brought and that no page has taken yet; it stays here. */
export const onItsWay = (id: string): Page | null => (match?.id === id ? match : null);
/** It, once: an hour later it is no longer how the match stands. */
export function brought<B extends Board>(id: string): Page<B> | null {
  if (match?.id !== id) return null;
  const page = match as Page<B>;
  match = null;
  return page;
}

export const bringGames = (all: GameOnTable[]): GameOnTable[] => (games = all);
export const gamesHere = (): GameOnTable[] | null => games;
