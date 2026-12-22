// The game's pictures and glyphs as the wiki asks for them. The wiki names a
// picture by the game's art key; the game's client fills in the file. A YARD
// game gives one `GameArt`; the wiki's code is the same for every game.

import type { CardId, EnemyId, RelicId } from "@yard/core";
import type { ChipPart, HitGlyph, MechChips } from "./intents.ts";

/** How the game draws an enemy in a fight. */
export type EnemyLook = {
  /** The picture the wiki shows for it. */
  readonly art: string;
  /** Every figure it may wear in a fight, each with whom it shows; empty for an enemy with one figure. */
  readonly figures: readonly { readonly art: string; readonly label: string }[];
  /** The enemy whose figure it is drawn with, or null for its own. */
  readonly sharesWith: EnemyId | null;
  /** The colour every pixel of its figure is drawn toward and how far (0 to 1), or null. */
  readonly shade: { readonly color: string; readonly k: number } | null;
};

/** A person's picture and what it is: a head-and-shoulders portrait, a full figure, or the place they are painted into. */
export type PersonPicture = { readonly art: string; readonly kind: "portrait" | "figure" | "place"; readonly focus?: readonly [number, number] };

export type GameArt = {
  /** Glyph drawings by name: SVG markup on a 24 by 24 grid, filled with `currentColor`. */
  readonly glyphs: Readonly<Record<string, string>>;
  /** The glyph that draws an intent's part. */
  readonly partGlyph: (p: ChipPart) => string;
  /** The chips the fight screen draws for an enemy's operation of the game's own mechanic; absent, none. */
  readonly mechChips?: MechChips;
  /** The glyph the fight screen draws a hit with by the hit's flags; absent, every hit draws the plain hit's. */
  readonly hitGlyph?: HitGlyph;
  /** What a glyph on an intent means, in the game's words, any number written N; null for one it does not name. */
  readonly glyphWords: (glyph: string) => { readonly name: string; readonly line: string } | null;
  readonly card: (id: CardId) => string;
  readonly relic: (id: RelicId) => string;
  readonly enemy: (id: EnemyId) => EnemyLook;
  /** A case's picture: the place it is played in. */
  readonly place: (caseId: string) => string;
  /** A person's picture: their portrait, else their full figure; null for one the game draws only inside a place. */
  readonly person: (person: string) => PersonPicture | null;
  /** People painted into their case's picture rather than drawn on their own, each with where they stand in it (x and y, percent). */
  readonly paintedIn: Readonly<Record<string, readonly [number, number]>>;
  /** The portrait a name cast over an enemy shows (rule 146), or null. */
  readonly castBust: (name: string) => string | null;
};
