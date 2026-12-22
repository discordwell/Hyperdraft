/**
 * The site's top-level places. `/` is the front door: the roguelikes first,
 * then one link to Draft, the card games' rack (owner, 2026-12-19: "show the
 * roguelikes first and foremost because they're new, and then at the end
 * there's a link to the traditional deckbuilders!").
 *
 * Every way out of a card game goes back to DRAFT (the rack the visitor came
 * from); the HYPERDRAFT wordmark goes to DOOR. ROGUELIKE is the shelf's old
 * page, kept so its links still land: it opens DOOR, and the games' own way
 * back (`/roguelike/`, scripts/roguelike/build-yard.sh) arrives there.
 */
export const DOOR = '/';
export const DRAFT = '/draft';
export const ROGUELIKE = '/roguelike';
/** A card game's own door, where its decks are picked, and a match of it (`src/table/`). */
export const doorOf = (game: string): string => `${DRAFT}/${game}`;
export const playOf = (match: string): string => `/play/${match}`;
