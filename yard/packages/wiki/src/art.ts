// The game's pictures and glyphs as the wiki asks for them. The wiki names a
// picture by the game's art key; the game's client fills in the file. A YARD
// game gives one `GameArt`; the wiki's code is the same for every game.

import type { CardId, EnemyId, RelicId } from "@yard/core";
import type { ChipPart } from "./intents.ts";

export type GameArt = {
  /** Glyph drawings by name: SVG markup on a 24 by 24 grid, filled with `currentColor`. */
  readonly glyphs: Readonly<Record<string, string>>;
  /** The glyph that draws an intent's part. */
  readonly partGlyph: (p: ChipPart) => string;
  readonly card: (id: CardId) => string;
  readonly relic: (id: RelicId) => string;
  readonly enemy: (id: EnemyId) => string;
  /** A case's picture: the place it is played in. */
  readonly place: (caseId: string) => string;
  /** A person's portrait, or null for one without. */
  readonly bust: (person: string) => string | null;
  /** The portrait a name cast over an enemy shows (rule 146), or null. */
  readonly castBust: (name: string) => string | null;
};
