// The kit at the last fight (docs/yard/delve/mechanic/synthesis.md section 12; story 7.4, "The collectible: the King's
// keepers"): the keepers' things Wren carries to the King. His menders patch him, his horn calls his folk, his hall's
// dark hides what anyone will do, and he strikes one great first blow; each thing takes one of these off. A thin kit
// is a harder fight to the same ending.
//
// Each piece is a run flag. The King's moves read them (`if` in his pattern, foes.ts); the course reads the sack
// through the last fight's `litWhen` (fights.ts). The run layer that finds the pieces is not built (T4 architect, open
// 2): until it is, four of the Old Country's fights set one each as they close (fights.ts), on the chassis's board.
//
// The pieces' keys and flags keep the last story's words (LN12: no player reads a key; T3 round 3's names table):
// dew is the menders' bucket, song the horn, colour the lamp-thief's sack, warmth the shield-bearer's shield. The
// bucket takes off the King's mend, the chassis's `mend` at each of his moves (foes.ts; X4c, ask T4-mend-enemy). The
// horn stops his call outright, as the pack's song did: story 7.4's "fewer come" is a change of rule it asks of A4.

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
 * Each piece by its name on the screen (story 7.4; a piece printed as its flag id was T5 r3's LN32 (3)), and its
 * meaning, one sentence that says what the thing is to the King. A meaning his moves read is a clause after "unless"
 * (core render.ts `conditionText`): "and mends 12, unless you have the bucket the King's menders patch him with". As a
 * piece is given the narration says its name, then its meaning, so the meaning does not only repeat the name.
 */
export const KIT_FLAGS: readonly FlagDef[] = [
  { id: KIT.dew, name: "The menders' bucket", meaning: "You have the bucket the King's menders patch him with." },
  { id: KIT.song, name: "The horn", meaning: "You have the horn the King calls his folk with." },
  { id: KIT.colour, name: "The lamp-thief's sack", meaning: "You have the lamp-thief's sack, and its stolen light shows every foe in the King's fight." },
  { id: KIT.warmth, name: "The shield-bearer's shield", meaning: "You have the shield that takes the King's first blow." },
];

/** The kit holds this piece. */
export const holds = (piece: Piece): Condition => ({ cond: "flag", flag: KIT[piece], set: true });

/** `effect` unless the kit holds `piece`: what a piece takes off is written in the move it takes it off. */
export const unless = (piece: Piece, effect: Effect): Effect => [{ op: "if", cond: holds(piece), then: [], else: effect }];

/** The piece a case gives as it closes. */
export const gives = (piece: Piece): Effect => [{ op: "setFlag", flag: KIT[piece] }];
