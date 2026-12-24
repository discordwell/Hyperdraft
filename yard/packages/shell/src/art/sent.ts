// How large the page is sent each of the game's pictures (ADDENDUM of 2026-12-22, his line of 60 to 90 KB a second: "No
// picture is sent larger than it is drawn"). A row names pictures by how their names in the art run begin (`card.`,
// `char.car_`, `logo.last_train`), the longest that fits, and says how many pixels such a picture is sent at: twice the
// widest it is drawn in the owner's window (1728 by 934), or a little more. The build reads it (node/pictures.ts) and
// makes no picture larger than its painting. Measure with `node gfx/drawn.ts --game <id>`.

/** `across`: the picture's own width in pixels. `tall`: how high the painted part of a figure's idle stands; its poses are sent at the same scale. */
export type Sent = { readonly across: number } | { readonly tall: number };

export type SentTable = Readonly<Record<string, Sent>>;

/** What a game sends that says nothing of its own (game.ts `GameClient.sent`): a card's painting and a trophy's; every other picture at its painting's size. */
export const SENT: SentTable = { "card.": { across: 640 }, "relic.": { across: 320 } };

/** The row a picture's name is under: the longest that begins it, or null for one sent at its own size. */
export function sentRow(table: SentTable, name: string): Sent | null {
  const key = Object.keys(table)
    .filter((k) => name.startsWith(k))
    .sort((a, b) => b.length - a.length)[0];
  return key === undefined ? null : table[key]!;
}

/**
 * A picture painted in code, as pixels: rows from the top, each pixel its red, green and blue, and with `clear` a fourth byte,
 * how much of it is there. Here, since the build and the wiki read it too (node/pictures.ts), and a project that compiles
 * no page cannot read coming.ts.
 */
export type Painted = { readonly w: number; readonly h: number; readonly rgb: Uint8Array; readonly clear?: true };
