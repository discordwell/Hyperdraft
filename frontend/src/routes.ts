/**
 * The site's top-level places. `/` is the shelf: the roguelikes, then the card games. DRAFT is the card games alone.
 * Every way out of a card game goes back to DRAFT; the HYPERDRAFT wordmark goes to DOOR. ROGUELIKE is an old address
 * whose links still land: it opens DOOR, and the roguelikes' own way back (`/roguelike/`) arrives there.
 */
export const DOOR = '/';
export const DRAFT = '/draft';
/** The card games whose new board is not there yet, at their old doors. */
export const OLDER = '/draft/older';
export const ROGUELIKE = '/roguelike';
/** A card game's own door, where its decks are picked, and a match of it (`src/table/`). */
export const doorOf = (game: string): string => `${DRAFT}/${game}`;
export const playOf = (match: string): string => `/play/${match}`;
