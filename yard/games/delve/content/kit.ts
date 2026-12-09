// The kit at the last fight (docs/yard/delve/mechanic/synthesis.md section 12; story 7.4): the pieces of the morning
// Wren carries to Aldous Stowe. Stowe mends from his tenders, calls his household, stands in the glare, and strikes one
// great blow in four; each piece takes one of these off. A thin kit is a harder fight to the same ending.
//
// Each piece is a run flag. Stowe's moves read them (`if` in his pattern, foes.ts); the course reads colour through
// the last fight's `litWhen` (fights.ts). The run layer that finds the pieces is not built (T4 architect, open 2):
// until it is, four of the Noon Hall's fights set one each as they close (fights.ts), on the chassis's board.
//
// Dew has no rule to take off yet: no chassis operation mends an enemy (core's `heal` heals the player), so Stowe's
// pattern holds no mend and the dew example waits (test/kit.test.ts). Core is not changed for it here.

import type { Condition, Effect, FlagDef, FlagId } from "../../../packages/core/src/index.ts";
import { flagId } from "../../../packages/core/src/index.ts";

export type Piece = "dew" | "song" | "colour" | "warmth";
export const PIECES: readonly Piece[] = ["dew", "song", "colour", "warmth"];

/** Each piece's run flag: `delve_<piece>`. */
export const KIT: Readonly<Record<Piece, FlagId>> = {
  dew: flagId("delve_dew"),
  song: flagId("delve_song"),
  colour: flagId("delve_colour"),
  warmth: flagId("delve_warmth"),
};

/**
 * What each piece takes off Stowe's side (section 12), and its name on the screen: the pieces printed as flag ids,
 * "Flag set: *delve_warmth*" (T5 r3, LN32 (3)).
 */
export const KIT_FLAGS: readonly FlagDef[] = [
  { id: KIT.dew, name: "Dew, a piece of the morning", meaning: "The kit holds dew: Stowe's tenders stop mending him." },
  { id: KIT.song, name: "Song, a piece of the morning", meaning: "The kit holds song: Stowe's call brings no one." },
  { id: KIT.colour, name: "Colour, a piece of the morning", meaning: "The kit holds colour: every foe of the last fight is lit, as if a lampstone stood, and it takes no block." },
  { id: KIT.warmth, name: "Warmth, a piece of the morning", meaning: "The kit holds warmth: Stowe's first blow does nothing." },
];

/** The kit holds this piece. */
export const holds = (piece: Piece): Condition => ({ cond: "flag", flag: KIT[piece], set: true });

/** `effect` unless the kit holds `piece`: what a piece takes off is written in the move it takes it off. */
export const unless = (piece: Piece, effect: Effect): Effect => [{ op: "if", cond: holds(piece), then: [], else: effect }];

/** The piece a case gives as it closes. */
export const gives = (piece: Piece): Effect => [{ op: "setFlag", flag: KIT[piece] }];
