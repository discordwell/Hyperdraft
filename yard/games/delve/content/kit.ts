// The kit at the last fight (docs/yard/delve/mechanic/synthesis.md section 12; story 7.4, "The collectible: the King's
// keepers"): the keepers' things Wren carries to the King. His menders patch him, his horn calls his miners, his hall's
// dark hides what anyone will do, and he strikes one great first blow; each thing takes one of these off. A thin kit
// is a harder fight to the same ending.
//
// Each piece is a run flag. The King's moves read them (`if` in his pattern, foes.ts); the course reads the sack
// through the last fight's `litWhen` (fights.ts). Four of the King's Country's fights set one each as they close
// (fights.ts), so the kit is the keepers a run's way through the act's map met (map.ts).
//
// The pieces' keys and flags keep the last story's words (LN12: no player reads a key; T3 round 3's names table):
// dew is the menders' bucket, song the horn, colour the lamp-thief's sack, warmth the shield-bearer's shield. The
// bucket takes off the King's mend, the chassis's `mend` at each of his moves (foes.ts; X4c, ask T4-mend-enemy). The
// horn stops his call outright, as the pack's song did: story 7.4's "fewer come" is a change of rule it asks of A4.

import type { Condition, Effect, FlagDef, FlagId } from "../../../packages/core/src/index.ts";
import { flagId } from "../../../packages/core/src/index.ts";
import type { KingsWay } from "./act3/ways.ts";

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
  { id: KIT.song, name: "The horn", meaning: "You have the King's horn." },
  { id: KIT.colour, name: "The lamp-thief's sack", meaning: "You have the lamp-thief's sack, and its stolen light shows every foe in the King's fight." },
  { id: KIT.warmth, name: "The shield-bearer's shield", meaning: "You have the shield that takes the King's first blow." },
];

/**
 * What each piece does in the King's fight, in a sentence: what the screen says as it is taken and wherever it is held
 * (her belt, in every fight). 2026-12-19, LN470 (the owner: "if there are 4 items on the deep king's assistants, we
 * shouldn't have a counter; we should simply show the items when they're acquired as you can only practically get one or
 * two per run"), LN481: no count of the four anywhere; each thing shown as it is gained, by its name and what it does.
 * Each sentence is the King's moves' own rule (act3/foes.ts `mends`, his opener; mechanics/course/foes/stowe.ts, his call; act3/fights.ts `litWhen`).
 *
 * 2026-12-24, as asked: he comes one of three ways (act3/ways.ts), and a run knows which from its first step, so each
 * thing says what it does to him as he comes in that run, and nothing of the other two (mechanics/course/foes/kinghouse.ts,
 * kinggold.ts; the horn there keeps back who the noise would wake, act3/fights.ts `unless`).
 */
// A4 r3 fixer (2026-12-19; LN443): the horn's said "no miners come to his fight", and the rank he opens with
// (act3/foes.ts `KING.rankAtStart`) stands by him whatever the kit holds; the horn stops his call alone.
// 2026-12-24: it then said "no more miners join his fight", and one steps in at each notch and noise wakes one, horn or no horn.
export const KIT_DOES: Readonly<Record<Piece, Readonly<Record<KingsWay, string>>>> = {
  dew: {
    men: "His menders can't patch the King up in his fight.",
    house: "His menders can't patch the King's house up as it gets up.",
    gold: "His menders can't mend the King's gold: at each notch of his health his number stays as low as it is.",
  },
  song: {
    men: "The King calls no miners after his blows. They still step in at each notch of his health, and noise still wakes one.",
    house: "No noise wakes a miner in the King's fight.",
    gold: "No noise wakes a miner in the King's fight.",
  },
  // The house and he in gold are seen in the dark (`Foe.seen`), so what the light shows there is who steps in front of them.
  // It is one light lit (`lightsLit`) from the first turn on. The words as asked on 2026-12-24.
  colour: {
    men: "Its stolen light shows every foe in the King's fight, and what each will do.",
    house: "It burns in the King's fight as one light of yours, and shows what those who step in front of him will do.",
    gold: "It burns in the King's fight as one light of yours, and shows what those who step in front of him will do.",
  },
  warmth: {
    men: "It takes the King's first blow.",
    house: "It holds the first foot the King's house sets down, so the house falls over. The other foot still comes down.",
    gold: "It takes the King's first blow.",
  },
};

/** The piece a flag is, if it is one of the kit's. */
export const pieceOf = (flag: string): Piece | null => PIECES.find((p) => KIT[p] === flag) ?? null;

/** The kit holds this piece. */
export const holds = (piece: Piece): Condition => ({ cond: "flag", flag: KIT[piece], set: true });

/** `effect` unless the kit holds `piece`: what a piece takes off is written in the move it takes it off. */
export const unless = (piece: Piece, effect: Effect): Effect => [{ op: "if", cond: holds(piece), then: [], else: effect }];

/** The piece a case gives as it closes. */
export const gives = (piece: Piece): Effect => [{ op: "setFlag", flag: KIT[piece] }];
