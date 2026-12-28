/**
 * The site's top-level places. `/` is the shelf: the roguelikes, then the card games. DRAFT is the card games alone.
 * Every way out of a card game goes back to DRAFT; the HYPERDRAFT wordmark goes to DOOR. ROGUELIKE is an old address
 * whose links still land: it opens DOOR, and the roguelikes' own way back (`/roguelike/`) arrives there.
 */
export const DOOR = '/';
export const DRAFT = '/draft';
export const ROGUELIKE = '/roguelike';
/** A card game's own door, where its decks are picked, and a match of it (`src/table/`). */
export const doorOf = (game: string): string => `${DRAFT}/${game}`;
/** The same with its ready decks open, where a game has a way in of its own before them. */
export const decksOf = (game: string): string => `${doorOf(game)}?decks`;
/** A card game's wiki, a page of its own (`src/wiki/Page.tsx`). */
export const wikiOf = (game: string): string => `${DRAFT}/${game}/wiki`;
export const playOf = (match: string): string => `/play/${match}`;
