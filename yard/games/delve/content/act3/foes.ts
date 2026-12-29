// Act 3's foes, the King's Country (key `hall`), rough at draft numbers (stage A4, the acts; the author of act three). Each
// is written at its size in the King's Country, the place's resize already in it (foes.ts `RESIZE.hall`: health 1.25 and
// hits 1.2 of the simulation's), so the numbers here are the numbers a player meets. Every number is a draft's, sized
// against a bold build of the third act (A6 tunes them).
//
// The four the pack had keep their keys and names (`household`, `tender`, `tender2`, `hungry`); the King is
// rebuilt and six are new: the Stone Hound, the Toll-taker, the Horn-blower, the Lamp-thief, the Shield-bearer and the Hall Miner.
// Names are this world's (story section 12; LN48): none is on research.md's list "Belongs to one game".
//
// The King (asks T5-king-idles; LN45, LN54, LN74, B5.24-boss-acts). With the whole kit his opener and his call did
// nothing and his first hit was his fourth move. Now each of his turns does something, and Rise each cycle ramps him:
// - he starts at once, and his blows climb (2026-12-22, as asked: "He can give you time to get set up and then he just
//   starts ramping up the damage"): he calls the rows, rises and takes a card, and only his front Miner strikes; then one
//   blow in the dark, which the shield-bearer's shield takes ("his first blow lands on it", story 7.4), then two, then the
//   Great Blow. He struck twice on turn one and with the Great Blow on turn two, 54 and 58 of Wren's 70 health on Hard with
//   his Miner's, and 14 of the 23 decks he ended were dead by turn four with no row yet;
// - each turn he takes the card that hurt most and its block, and a Hall Miner carries them off (2026-12-22, the foes'
//   design; mechanics/course/foes/stowe.ts). One more comes when none has empty arms;
// - half of the Great Blow passes walls, so a wall laid on the first turn never holds him for good. It was one hit of 48
//   past them, 52 of Wren's 70 health on his second turn, in a dark that can hide it: a loss nobody could explain
//   (2026-12-22, a rule asked for: no hidden blow takes more than about half her health past walls; test/hard.test.ts);
// - each kit piece takes off one part of a turn, never a whole turn: the shield his first blow, the horn how many come
//   (only the rank he opened with stands by him), the bucket his mend, the sack the dark (the fight's `litWhen`);
// - his rank, the Hall Miners, stand in front of him and give him Guard while they stand, and each falls onto him when
//   he is felled (hallminer.ts), so the row cuts through them
//   or works round them (LN45 (1): "summon a bunch of dudes in front of him and force you to chomp through them"), and
//   they leave the moment he falls, so his fight ends with him (ask A3-arrivals-long: "the two boss fights ran on after
//   the boss fell"; the pack's rule for every boss, content `bossFallEnds`, A4 r1 integrator).
//
// The King's Country's noise wakes Stone Hounds (fights.ts `HALL_SENDS`), a light kind: an arrival grows with the fight's
// noise level (the noise module's `hpPerLevel` and `hitPerLevel`), so the kind it grows from sets what a long fight meets
// (ask A3-arrivals-long, Act 3's part). The King's fight wakes Hall Miners, who leave with him.

import type { ActionDef, Difficulty, EnemyDef, EnemyId, EnemySlot, HowDone, Op, PickOption } from "../../../../packages/core/src/index.ts";
import { actionId, enemyId } from "../../../../packages/core/src/index.ts";
import type { CourseFoeData } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import type { Piece } from "../kit.ts";
import type { Num } from "../hard.ts";
import { hardBase, onEither, rulesBlow } from "../hard.ts";
import { holds } from "../kit.ts";
import { RISE } from "../statuses.ts";
import type { TurnOne } from "../turn-one.ts";
import { slotOn } from "../turn-one.ts";

// ---- the parts of a move -------------------------------------------------------------------------------------------

/** The King's Country's foes, by key: `delve_<key>` is each one's content id. */
export type Act3Key = "household" | "tender" | "tender2" | "hungry" | "hound" | "hornblower" | "thief" | "bearer" | "hallminer" | "toll" | "delver2" | "stowe" | "kinghouse" | "kinggold";
/** A foe an act-three fight holds: one of the act's, or the Mason's hod-carrier, whom act two states (content/act2/foes.ts). */
export type InActThree = Act3Key | "hod";

type Flag = "batter" | "reach";
type Part =
  | { readonly k: "hit"; readonly n: Num; readonly times: number; readonly flag?: Flag }
  | { readonly k: "guard"; readonly n: Num }
  /** Guard on every foe of a kind (core gainBlock `named`): the Hall Miners close ranks round the King. */
  | { readonly k: "guardFor"; readonly n: Num; readonly foe: Act3Key }
  | { readonly k: "rise"; readonly n: Num }
  /** What a foe's own rule does beside its move, for the move's words alone (the course's `enemyOp`). */
  | { readonly k: "own"; readonly ev: "eats" }
  /** The King's menders patch him, unless the kit holds their bucket (course/index.ts `enemyOp`). */
  | { readonly k: "mends"; readonly n: Num }
  /** One foe called in, right in front of its caller, up to `upTo` of its kind standing (core summon; B5.13-summons: one a call). */
  | { readonly k: "call"; readonly foe: Act3Key; readonly upTo: number }
  /** A part one way while the kit holds `piece`, the other way while it does not. */
  | { readonly k: "kit"; readonly piece: Piece; readonly held: readonly Part[]; readonly not: readonly Part[] };

const hit = (n: Num, times = 1): Part => ({ k: "hit", n, times });
const batter = (n: Num, times = 1): Part => ({ k: "hit", n, times, flag: "batter" });
const reach = (n: Num, times = 1): Part => ({ k: "hit", n, times, flag: "reach" });
const guard = (n: Num): Part => ({ k: "guard", n });
const rise = (n: Num): Part => ({ k: "rise", n });
const call = (foe: Act3Key, upTo: number): Part => ({ k: "call", foe, upTo });
/** `parts` unless the kit holds `piece`. */
const unless = (piece: Piece, ...parts: Part[]): Part => ({ k: "kit", piece, held: [], not: parts });

type Move = { readonly name: string; readonly how: HowDone | null; readonly parts: readonly Part[] };
const move = (name: string, how: HowDone | null, ...parts: Part[]): Move => ({ name, how, parts });

type Foe = {
  readonly name: string;
  /** As the player meets it, an elite's and a boss's on Hard too (hard.ts `hardBase`). */
  readonly hp: Num;
  readonly role: "regular" | "elite" | "boss";
  readonly moves: readonly Move[];
  /** Moves its own rule makes (mechanics/course/foes) or a fight opens it on (`turnOne`), never in its order. */
  readonly asides?: readonly Move[];
  /** Of its kind who come in together, each opens one move further on in its order. */
  readonly opensApart?: true;
  /** Odds for a foe that picks at random, one a move; absent: it cycles. */
  readonly weights?: readonly number[];
  /** Moves made once each, in order, before the cycle starts. */
  readonly opener?: readonly Move[];
  /** What it mends itself at each move, unless the kit holds the menders' bucket (story 7.4): the course does it (course/index.ts `enemyOp`), and its rule says so once. */
  readonly mends?: number;
  /** The acts it is met in, where it is not the King's Country alone. */
  readonly acts?: readonly (2 | 3)[];
};

// ---- the King's Country's foes ----------------------------------------------------------------------------------------

/** The King's numbers, named so his tests read them. */
export const KING = {
  // 2026-12-22, the critic's start for a King who always takes, 640 and 850; and on top of it what the two Miners he
  // opens with bring down on him as they fall (hallminer.ts), so that a kill on turn one asks as much as it did: 800 and
  // 1005. A little over a fifth more since, so that he lasts: on 105 decks of the test players on Hard he ends 34 in 100
  // of them where he ended 29, and 48 in 100 of the wins over him cost nothing where 56 did.
  hp: [980, 1230],
  /**
   * The parts his health bar is cut in: at each notch between two a Hall Miner steps in front of him (as asked, 2026-12-22).
   * Two notches for a day, as with a man on her course at each of three he ended 53 of the 103 who came to him; three
   * again (as asked, 2026-12-23), since of the strongest test player's 29 who then came to him he ended none.
   */
  parts: 4,
  /**
   * What he strikes back for at each notch (answers.ts). 2026-12-28 (next.md, point 2), in place of the Guard his men gave him there, 120 and
   * 300, which made him last longer and asked nothing. On 20 packs that had come to a King on Hard, twice each: he ended 12 of 40 and
   * whoever beat him lost 10; now 8 of 40, and 19.
   */
  answers: [4, 15],
  /** One Hall Miner comes when none has empty arms, while fewer than this many stand, unless the kit holds the horn (story 7.4). */
  rankCap: 3,
  /** The Hall Miners standing in front of him as his fight opens. */
  rankAtStart: 2,
  /** What he mends at each of his moves, unless the kit holds the menders' bucket. */
  mends: 20,
  /** What he rises each time he calls the rows, from turn five on. */
  rises: [4, 12],
  /**
   * What his staff's blow gains each time he has set it since the first, and what anything that stands there holds off of
   * it; a wall holds off its health where that is more (2026-12-23, as asked: he takes 16 to 20 off the strongest's
   * runs and ends about one in five to one in four of those that reach him, "by things one can see coming and
   * answer"; "he may give time to set up, then he ramps").
   */
  deeper: [2, 12],
  held: 10,
} as const;

/**
 * The King in his walking house (mechanics/course/foes/kinghouse.ts), Regular and Hard: what a foot strikes for in its first
 * turn of steps, and how many times as much with every turn from then on; how much more health than that a piece has which falls on her
 * blocks, one at each notch of its health bar, which is cut in `parts`; and what his menders patch as it gets up.
 * 2026-12-24, as asked: 60 on Hard in place of 45. With 45, and a kick in the turn it lies, 1 of the strongest test
 * player's 21 packs ended here and 14 paid nothing.
 * `nears`: what its left foot strikes for as it comes near, on turn one, on one block; 0 for none (2026-12-24, as asked: "on
 * Hard one foot comes down on turn one, for 30, on a marked block"), the turn nobody had been asked about. Over 47 packs that
 * had reached a King on Hard, same starts, 21 health a meeting without it and 24 with it, 11 ended and 13, 26 unhurt and 21;
 * of the 17 that had met this one, 12 and 18.
 * `falls`: what a piece strikes her for as it falls onto the card that knocked it off (2026-12-28, next.md, point 2). Till then its steps got
 * twice as hard each turn, and that was all: of 40 meetings of 20 packs on Hard it ended 11, and 23 of the 29 who beat it lost nothing. Now it
 * ends 9 of 40, and whoever beats it loses 18.
 */
export const HOUSE: { readonly [k in "hp" | "step" | "piece" | "patch" | "nears" | "falls"]: readonly [number, number] } & { readonly grows: number; readonly parts: number } = { hp: [1100, 3600], step: [36, 60], grows: 1.5, piece: [10, 20], patch: [30, 40], nears: [0, 30], falls: [8, 20], parts: 4 };
/** What a foot of it strikes for so many turns after its first step. */
export const stepOf = (hard: boolean, turn: number): number => Math.round(HOUSE.step[hard ? 1 : 0] * HOUSE.grows ** turn);
/** The moves of the house its rule names. */
export const HOUSE_MOVES = { nears: "Come Nearer", step: "Step", kicks: "Kick" } as const;
/**
 * The King in gold (mechanics/course/foes/kinggold.ts): his number as he comes in, what he hangs on after his first
 * move, how many times as much after each one since, and in how many `parts` his health bar is cut. Regular and Hard. So
 * with nothing taken off it his number on Hard is 8, 24, 52, 101, 187. `answers`: the part of his number he strikes back with at a
 * notch, one in so many, Regular and Hard.
 *
 * 2026-12-28 (next.md, point 2: the last boss cost nothing). Until then it grew threefold each time on Hard (8, 24, 72, 216) and
 * twofold on Regular, and that clock was all he had. Twenty packs that had come to a King on Hard, twice each: he ended 12 of 40, 17
 * of the 28 who beat him lost nothing, and after the sixth turn 1 of 12 beat him. As it is now he ends 9 of 40, and whoever beats him
 * loses 22 health, on the third turn as on the sixth. With his whole number for an answer, those done by the fourth turn paid 38.
 */
export const GOLD: { readonly [k in "hp" | "starts" | "each" | "grows" | "answers"]: readonly [number, number] } & { readonly parts: number } = { hp: [1200, 2000], starts: [5, 8], each: [5, 16], grows: [1.5, 1.75], answers: [4, 2], parts: 8 };

const CALL_THE_ROWS = "Call the Rows";
/** His one move of two unlike hits: the first of them reaches past her walls. */
export const GREAT_BLOW = "The Great Blow";
const STANDS_IN_THE_DARK = move("Stand in the Dark", "reach", unless("warmth", reach([10, 14])), guard(30));

/** The Lamp-thief's sack: the lights in it as he comes in, what his Snatch strikes for each, how many blows at most, what one card must take from him to shake one loose, and what each light shaken loose adds to that. */
export const THIEF = { opens: [3, 5], snatch: rulesBlow(8, 12), most: [4, 3], shakes: [30, 40], step: [0, 40] } as const;

/** The pick the King's Miner lays on the course: what it strikes for, more a tier, and the most it can be (mechanics/course/foes/household.ts). */
export const MINERS_PICK = { from: rulesBlow(12, 18), tier: rulesBlow(4, 6), most: [30, 30] } as const satisfies Record<string, Num>;

// The King's Miner, the Menders, the Lamp-eater and the Stone Hound each ask one question of the row (2026-12-22, the
// foes' design; mechanics/course/foes/), and their health and hits are sized to it, Regular and Hard side by side. A
// foe's moves come in the order written.
const FOES = {
  // The King's Miner and the Horn-blower come up the stair into act two as well (content/act2/foes.ts `KingsFolk`):
  // one figure each for both acts, stated here.
  household: {
    name: "King's Miner", hp: [90, 100], role: "regular", acts: [2, 3],
    moves: [move("Strike", "fist", hit([14, 20])), move("Two Blows", "fist", hit([8, 12], 2)), move("Close Ranks", null, guard(12), rise([0, 2]))],
    asides: [move("Pick", "fist", hit(MINERS_PICK.from))],
    opensApart: true,
  },
  tender: {
    name: "Mender", hp: [180, 200], role: "regular",
    moves: [move("Tend", null, guard(20), rise(3)), move("Hammer", "club", batter([17, 25])), move("Tongs", "hook", hit([8, 12], 3))],
  },
  // The Mender who stands beside the Shield-bearer: his elite, at the elite's size. An elite's every turn asks something
  // of the player (B5.24-boss-acts), so as he tends himself he still swings his tongs.
  tender2: {
    name: "Mender", hp: [200, 242], role: "elite",
    moves: [move("Hammer", "club", batter([19, 28])), move("Tend", "hook", hit([8, 12]), guard(20), rise(3)), move("Tongs", "hook", hit([9, 13], 3))],
  },
  hungry: {
    name: "Lamp-eater", hp: [138, 155], role: "regular",
    moves: [move("Reach", "reach", reach([22, 28])), move("Grasp", "reach", reach([11, 14], 2))],
    asides: [move("Feed", "reach", reach([11, 14]), { k: "own", ev: "eats" }), move("Creep In", null)],
  },
  // New. The King's kennels (story a3.hounds), and what the King's Country's noise wakes: a light kind, so a long fight's
  // arrivals grow from a small one. Its bay raises it and still bites.
  hound: {
    name: "Stone Hound", hp: [48, 54], role: "regular",
    moves: [move("Bite", "bite", hit([11, 16])), move("Worry", "bite", hit([6, 8], 2)), move("Bay", "bite", hit([6, 8]), rise(2))],
    asides: [move("Growl", null, rise(2))],
  },
  // New (2026-12-22, the foes' critic: nobody asked about the hand). He takes the best card she leaves in it each turn
  // (mechanics/course/foes/toll.ts), so he strikes hard enough at every move to be felled first or feared.
  toll: {
    name: "Toll-taker", hp: [135, 150], role: "regular",
    moves: [move("Cudgel", "club", hit([17, 24])), move("Two Knocks", "club", hit([9, 13], 2)), move("Boot", "fist", hit([14, 20]))],
    asides: [move("Raise the Cudgel", null, guard(12))],
  },
  // New. A weak caller who brings a strong foe (B5.13-weak-caller): he sounds the King's call and a King's Miner comes,
  // one a call, while fewer than two stand; otherwise he jabs. Struck down, the calling stops.
  hornblower: {
    // 2026-12-22 (the foes' round): the noise of her Work says which of the two he makes (mechanics/course/foes/hornblower.ts).
    // His health is the Hod-carrier's, not the design's 70 / 78: behind a Watch and a Miner of 100, a deck of stone and
    // bluesilver won 2 of 8 on the stair with 78 and 4 of 8 with 50, where it won 6 of 6 at the Ravine and the Scaffold.
    name: "Horn-blower", hp: [50, 57], role: "regular", acts: [2, 3],
    moves: [move("Sound the Horn", null, call("household", 2))], asides: [move("Jab", "club", hit([8, 12]))],
  },
  // An elite (story a3.thief): he takes her lights, and his Snatch strikes past walls once for each in his sack
  // (2026-12-22, the foes' design; mechanics/course/foes/thief.ts, which counts the blows: three as he comes in, on Hard too, where his sack holds five).
  thief: {
    name: "Lamp-thief", hp: [570, 750], role: "elite",
    moves: [move("Snatch", "reach", reach(THIEF.snatch, THIEF.opens[0])), move("Cosh", "club", batter([22, 36])), move("Slip Away", "fist", hit([8, 14]), guard(30))],
    asides: [move("Slip In", "fist", hit([8, 14]))],
  },
  // An elite (story a3.bearer): his shield covers half the course (2026-12-22, the foes' design; mechanics/course/foes/bearer.ts).
  bearer: {
    name: "Shield-bearer", hp: [215, 264], role: "elite",
    moves: [move("Set the Shield", "club", hit([10, 15])), move("Bash", "club", batter([20, 30])), move("Shove", "fist", hit([12, 17], 2))],
  },
  // The King's rank (2026-12-22, the foes' design; mechanics/course/foes/hallminer.ts). They stand in front of him, carry
  // what he takes, and leave the moment he falls.
  hallminer: {
    name: "Hall Miner", hp: [80, 90], role: "regular",
    moves: [move("Strike", "fist", hit([14, 20])), move("Close Ranks", null, { k: "guardFor", n: 15, foe: "stowe" })],
  },
  // The King's own digger (2026-12-23, as asked, for a second fight in the act's middle): Act 1's Great Digger at the Old
  // Country's size, with his two moves and a rule of his own (mechanics/course/foes/delver.ts `kingsDelver`): he comes up
  // in her Work, under her biggest pile. 600 health and 28 on Hard, as asked the same day: at 300 and 16, coming up after
  // the Work through block 2, he cost the strongest decks 2 to 4 health a meeting.
  delver2: {
    name: "Great Digger", hp: [300, 600], role: "regular",
    moves: [move("Heave", "fist", hit([16, 22])), move("Break Ground", "earth", reach([19, 28]))],
  },
  // The King. 2026-12-18, A4 (asks T5-king-idles; LN45, LN54, LN74): every turn of his strikes; see the header. What he
  // takes, and who comes to carry it, is his rule's and no move's (mechanics/course/foes/stowe.ts).
  stowe: {
    name: "The King", hp: KING.hp, role: "boss", mends: KING.mends,
    // 2026-12-22, as asked: never a blow of his on turn one; turn two is a warning, turn four hurts, turn six is a blow
    // only a prepared course survives. So he rises only as he calls the rows, from turn five on, and all at once: with a
    // Rise of 5 and of 4 on turns one and two, the decks that deal 200 to 500 a turn fell to 56 and 66 on turns three and four.
    opener: [move(CALL_THE_ROWS, null), STANDS_IN_THE_DARK],
    moves: [
      move("Blow", "fist", batter([11, 19], 2)),
      move(GREAT_BLOW, "reach", reach([16, 20]), hit([16, 28])),
      move(CALL_THE_ROWS, "fist", hit([10, 17], 2), rise(KING.rises)),
    ],
    // In his order until 2026-12-22: a fight saved then may be on it.
    asides: [STANDS_IN_THE_DARK],
  },
  // The King in his walking house (2026-12-24). On turn one it strikes nobody, or on Hard with one foot; from then on it steps, or kicks while it lies.
  kinghouse: {
    name: "The King", hp: HOUSE.hp, role: "boss",
    opener: [move(HOUSE_MOVES.nears, "club", hit(HOUSE.nears))],
    moves: [move(HOUSE_MOVES.step, "club", hit(HOUSE.step, 2))],
    // While it lies, and then it gets up (2026-12-24, as asked; till then it lost that turn, and only got up).
    asides: [move(HOUSE_MOVES.kicks, "club", hit(HOUSE.step), { k: "mends", n: HOUSE.patch })],
  },
  // The King in gold (2026-12-24). Every blow of his is as hard as the number on his breastplate, whatever is written here:
  // no blow on turn one, and the shield she carries takes the first one.
  kinggold: {
    name: "The King", hp: GOLD.hp, role: "boss",
    opener: [move("Put On the Gold", null), move("First Blow", "fist", unless("warmth", hit(GOLD.starts)))],
    moves: [move(GREAT_BLOW, "reach", reach(GOLD.starts)), move("Two Blows", "fist", hit(GOLD.starts, 2))],
  },
} as const satisfies Record<Act3Key, Foe>;
export const ACT3_FOE_KEYS = Object.keys(FOES) as Act3Key[];

/** An Act 3 foe's content id: `delve_<key>`, as foes.ts names every foe. */
export const act3FoeId = (key: InActThree): EnemyId => enemyId(`delve_${key}`);

/** The King, by the ways he fights at the end: whom his Hall Miners stand in front of and fall on. */
export const KINGS: readonly EnemyId[] = ACT3_FOE_KEYS.filter((k) => FOES[k].name === FOES.stowe.name).map(act3FoeId);

/** The foes of one wave, front first, each on the move it opens on. */
export function act3Slots(keys: readonly InActThree[], turnOne: TurnOne = {}): readonly EnemySlot[] {
  return keys.map((key, i) => {
    const f: Foe | null = key === "hod" ? null : FOES[key];
    const nth = f === null ? 0 : keys.slice(0, i).filter((k) => k === key).length % f.moves.length;
    return { enemy: act3FoeId(key), cast: null, ownStep: null, ...(f?.opensApart !== true || nth === 0 ? {} : { opensOn: actionId(`${key}_${nth + 1}`) }), ...slotOn(turnOne[i]) };
  });
}

function ops(parts: readonly Part[], on: Difficulty): Op[] {
  return parts.flatMap((p): Op[] => {
    switch (p.k) {
      case "hit":
        // A hit for nothing is no part: the King's house comes near with a foot down on Hard alone.
        return onEither(p.n, on) === 0 ? [] : [p.flag === undefined ? { op: "attack", amount: onEither(p.n, on), times: p.times } : { op: "attack", amount: onEither(p.n, on), times: p.times, flags: [p.flag] }];
      case "guard":
        return [{ op: "gainBlock", amount: onEither(p.n, on), target: { sel: "self" } }];
      case "guardFor":
        return [{ op: "gainBlock", amount: onEither(p.n, on), target: { sel: "named", enemy: act3FoeId(p.foe) } }];
      case "rise":
        // A Rise of nothing is no part: the Miner's Close Ranks raises him on Hard alone.
        return onEither(p.n, on) === 0 ? [] : [{ op: "applyStatus", status: RISE, stacks: onEither(p.n, on), target: { sel: "self" } }];
      case "own":
        return [{ op: "mech", id: COURSE, ev: p.ev, n: 1 }];
      case "mends":
        return [{ op: "mech", id: COURSE, ev: "mends", n: onEither(p.n, on) }];
      case "call":
        return [{ op: "summon", enemy: act3FoeId(p.foe), count: 1, upTo: p.upTo, before: true }];
      case "kit":
        return [{ op: "if", cond: holds(p.piece), then: ops(p.held, on), else: ops(p.not, on) }];
    }
  });
}

function actionOf(key: Act3Key, m: Move, i: number): ActionDef {
  // A foe that mends does so after its move's own parts.
  const f: Foe = FOES[key];
  const mend: Op[] = f.mends === undefined ? [] : [{ op: "mech", id: COURSE, ev: "mends", n: f.mends }];
  const [effect, hardEffect] = (["regular", "hard"] as const).map((on) => [...ops(m.parts, on), ...mend]) as [Op[], Op[]];
  const base = { id: actionId(`${key}_${i}`), name: m.name, effect, ...(JSON.stringify(hardEffect) === JSON.stringify(effect) ? {} : { hardEffect }) };
  return m.how === null ? base : { ...base, how: m.how };
}

function defOf(key: Act3Key): EnemyDef {
  const f: Foe = FOES[key];
  const actions = f.moves.map((m, i) => actionOf(key, m, i + 1));
  const asides = (f.asides ?? []).map((m, i) => actionOf(key, m, f.moves.length + i + 1));
  // The first is `<key>_0`, as when there was one; the rest are numbered after everything else.
  const opener = (f.opener ?? []).map((m, i) => actionOf(key, m, i === 0 ? 0 : actions.length + asides.length + i));
  const order = actions.map((a) => a.id) as [ActionDef["id"], ...ActionDef["id"][]];
  const then =
    f.weights === undefined
      ? { kind: "cycle" as const, order }
      : { kind: "pick" as const, options: actions.map((a, i): PickOption => ({ action: a.id, weight: f.weights![i]!, notTwice: false })) as [PickOption, ...PickOption[]] };
  // The King's people are not night things (2.11): nothing in the King's Country is.
  const course: CourseFoeData = { night: false };
  return {
    id: act3FoeId(key),
    name: f.name,
    acts: f.acts ?? [3],
    role: f.role,
    hp: onEither(f.hp, "regular"),
    ...(typeof f.hp === "number" ? {} : { hardBaseHp: hardBase(f.role, f.hp[1]) }),
    pattern: { actions: [...opener, ...actions, ...asides] as [ActionDef, ...ActionDef[]], opener: opener.map((a) => a.id), then, swaps: [] },
    triggers: [],
    mech: { course },
  };
}

/** Act 3's foes, as the content's enemy table takes them. */
export const ACT3_ENEMIES: readonly EnemyDef[] = ACT3_FOE_KEYS.map(defOf);

/**
 * Each Act 3 foe for the art plan (G3; the brief: "each enemy and person is distinct, listed for the art plan"): its id,
 * its name and what it looks like, in a sentence. The four the pack had keep their pictures.
 */
export const ACT3_CAST: readonly { readonly id: string; readonly name: string; readonly looks: string; readonly isNew: boolean }[] = [
  { id: "delve_household", name: "King's Miner", looks: "One of the King's miners, pick on the shoulder, in the King's Country's dress.", isNew: false },
  { id: "delve_tender", name: "Mender", looks: "A broad mason of the King's with a hammer and tongs, mortar on the apron.", isNew: false },
  { id: "delve_tender2", name: "Mender", looks: "An older Mender, the Shield-bearer's partner, heavier and grey.", isNew: false },
  { id: "delve_hungry", name: "Lamp-eater", looks: "A long, thin thing that reaches for a lamp's light with long arms.", isNew: false },
  { id: "delve_hound", name: "Stone Hound", looks: "A lean hound cut from grey stone, cracks for eyes, from the King's kennels.", isNew: true },
  { id: "delve_toll", name: "Toll-taker", looks: "One of the King's folk who goes through your pockets at his gate: stout, a cudgel in his fist, an iron-bound box on his belt.", isNew: true },
  { id: "delve_hornblower", name: "Horn-blower", looks: "A small figure of the King's folk with a long curled horn as big as himself.", isNew: true },
  { id: "delve_thief", name: "Lamp-thief", looks: "A hunched thief with a sack on its back that glows through the cloth.", isNew: true },
  { id: "delve_bearer", name: "Shield-bearer", looks: "The King's shield-bearer behind a shield of stone as tall as a door.", isNew: true },
  { id: "delve_hallminer", name: "Hall Miner", looks: "A miner of the King's own hall, in his colours, a pick held across the chest.", isNew: true },
  { id: "delve_delver2", name: "Great Digger", looks: "The Great Digger of the meadow, bigger, with the King's cloth on a pole at his back.", isNew: true },
  { id: "delve_stowe", name: "The King", looks: "The King under the stone sky: tall, crowned, slow, and much bigger than his folk.", isNew: false },
  { id: "delve_kinghouse", name: "The King", looks: "Three stolen houses hung together on two long legs, a rose on the wall of one, and the King at its round window.", isNew: true },
  { id: "delve_kinggold", name: "The King", looks: "The King in gold from head to foot, plate over plate, with a small old man inside it.", isNew: true },
];
