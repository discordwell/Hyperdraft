// Act 3's foes, the Old Country (key `hall`), rough at draft numbers (stage A4, the acts; the author of act three). Each
// is written at its size in the Old Country, the place's resize already in it (foes.ts `RESIZE.hall`: health 1.25 and
// hits 1.2 of the simulation's), so the numbers here are the numbers a player meets. Every number is a draft's, sized
// against a bold build of the third act (A6 tunes them).
//
// The four the pack had keep their keys, names and health (`household`, `tender`, `tender2`, `hungry`); the King is
// rebuilt and five are new: the Stone Hound, the Horn-blower, the Lamp-thief, the Shield-bearer and the Hall Miner.
// Names are this world's (story section 12; LN48): none is on research.md's list "Belongs to one game".
//
// The King (asks T5-king-idles; LN45, LN54, LN74, B5.24-boss-acts). With the whole kit his opener and his call did
// nothing and his first hit was his fourth move. Now every one of his turns hits or calls, and Rise each cycle ramps him:
// - he starts at once: the opener strikes twice, unless the shield-bearer's shield takes it ("his first blow lands on
//   it", story 7.4), calls a Hall Miner and puts Rise on him;
// - the Great Blow passes walls, so a wall laid on the first turn never holds him for good;
// - each kit piece takes off one part of a turn, never a whole turn: the shield his first blow, the horn how many come
//   his call (that turn still strikes, and only the rank he opened with stands by him), the bucket his mend, the sack
//   the dark (the fight's `litWhen`);
// - his rank, the Hall Miners, stand in front of him and give him Guard while they stand, so the row cuts through them
//   or works round them (LN45 (1): "summon a bunch of dudes in front of him and force you to chomp through them"), and
//   they leave the moment he falls, so his fight ends with him (ask A3-arrivals-long: "the two boss fights ran on after
//   the boss fell"). One call brings one (B5.13-summons).
//
// The Old Country's noise wakes Stone Hounds (fights.ts `HALL_SENDS`), a light kind: an arrival grows with the fight's
// noise level (the noise module's `hpPerLevel` and `hitPerLevel`), so the kind it grows from sets what a long fight meets
// (ask A3-arrivals-long, Act 3's part). The King's fight wakes Hall Miners, who leave with him.

import type { ActionDef, Condition, EnemyDef, EnemyId, HowDone, Op, PickOption, Trigger } from "../../../../packages/core/src/index.ts";
import { actionId, enemyId } from "../../../../packages/core/src/index.ts";
import type { CourseFoeData } from "../../mechanics/types.ts";
import type { Piece } from "../kit.ts";
import { holds } from "../kit.ts";
import { RISE } from "../statuses.ts";

// ---- the parts of a move -------------------------------------------------------------------------------------------

/** The Old Country's foes, by key: `delve_<key>` is each one's content id. */
export type Act3Key = "household" | "tender" | "tender2" | "hungry" | "hound" | "hornblower" | "thief" | "bearer" | "hallminer" | "stowe";

type Flag = "batter" | "reach";
type Part =
  | { readonly k: "hit"; readonly n: number; readonly times: number; readonly flag?: Flag }
  | { readonly k: "guard"; readonly n: number }
  /** Guard on every foe of a kind (core gainBlock `named`): the Hall Miners close ranks round the King. */
  | { readonly k: "guardFor"; readonly n: number; readonly foe: Act3Key }
  | { readonly k: "rise"; readonly n: number }
  /** One foe called in, up to `upTo` of its kind standing (core summon; B5.13-summons: one a call). */
  | { readonly k: "call"; readonly foe: Act3Key; readonly upTo: number }
  /** A part one way while the kit holds `piece`, the other way while it does not. */
  | { readonly k: "kit"; readonly piece: Piece; readonly held: readonly Part[]; readonly not: readonly Part[] };

const hit = (n: number, times = 1): Part => ({ k: "hit", n, times });
const batter = (n: number, times = 1): Part => ({ k: "hit", n, times, flag: "batter" });
const reach = (n: number, times = 1): Part => ({ k: "hit", n, times, flag: "reach" });
const guard = (n: number): Part => ({ k: "guard", n });
const rise = (n: number): Part => ({ k: "rise", n });
const call = (foe: Act3Key, upTo: number): Part => ({ k: "call", foe, upTo });
/** `parts` unless the kit holds `piece`. */
const unless = (piece: Piece, ...parts: Part[]): Part => ({ k: "kit", piece, held: [], not: parts });

type Move = { readonly name: string; readonly how: HowDone | null; readonly parts: readonly Part[] };
const move = (name: string, how: HowDone | null, ...parts: Part[]): Move => ({ name, how, parts });

type Foe = {
  readonly name: string;
  readonly hp: number;
  readonly role: "regular" | "elite" | "boss";
  readonly moves: readonly Move[];
  /** Odds for a foe that picks at random, one a move; absent: it cycles. */
  readonly weights?: readonly number[];
  /** A move made once, before the cycle starts. */
  readonly opener?: Move;
  /** What it mends itself at each move, unless the kit holds the menders' bucket (story 7.4). */
  readonly mends?: number;
  /** It leaves the fight the moment the King is down (his rank). */
  readonly leavesWithKing?: true;
  /** The acts it is met in, where it is not the Old Country alone. */
  readonly acts?: readonly (2 | 3)[];
};

// ---- the Old Country's foes ----------------------------------------------------------------------------------------

/** The King's numbers, named so his tests read them. */
export const KING = {
  hp: 750,
  /** Each call brings one Hall Miner while fewer than this many stand, unless the kit holds the horn (story 7.4). */
  rankCap: 4,
  /** The Hall Miners standing in front of him as his fight opens. */
  rankAtStart: 2,
  /** What he mends at each of his moves, unless the kit holds the menders' bucket. */
  mends: 20,
} as const;

/** The King's call: one Hall Miner, while fewer than his cap stand, unless the kit holds the horn (story 7.4). */
const kingsCall = (): Part => unless("song", call("hallminer", KING.rankCap));

// The four the pack had keep their health. The Miner's and the Mender's hits are raised by about a fifth
// (enemies.reference-ratio, the reference game's growth by act): as the pack had them the Old Country's plain foes hit no
// harder than the caves' (a median single hit of 14 against 12, where their health is 2.4 times as much), and the
// reference player lost no health to three King's Miners in 4 fights of 4 (dev seeds, Hard). Before: the Miner's Strike
// 14 and Two Blows 8 twice, the Mender's Hammer 19. The Lamp-eater keeps its hits: its reach passes every wall, and
// raised to 22 and 11 twice it took 43 health a fight from the reference player as a cold open (37.5 as it is; 100 Hard
// runs), where one ordinary fight should not end a healthy run (L7).
const FOES = {
  // The King's Miner and the Horn-blower come up the stair into act two as well (content/act2/foes.ts `KingsFolk`):
  // one figure each for both acts, stated here.
  household: {
    name: "King's Miner", hp: 94, role: "regular", acts: [2, 3],
    moves: [move("Strike", "fist", hit(17)), move("Two Blows", "fist", hit(10, 2)), move("Close Ranks", null, guard(12))],
  },
  tender: {
    name: "Mender", hp: 250, role: "regular",
    moves: [move("Hammer", "club", batter(22)), move("Tend", null, guard(20), rise(3)), move("Tongs", "hook", hit(11, 3))],
  },
  // The Mender who stands beside the Shield-bearer: his elite, at the elite's size. An elite's every turn asks something
  // of the player (B5.24-boss-acts), so as he tends himself he still swings his tongs.
  tender2: {
    name: "Mender", hp: 288, role: "elite",
    moves: [move("Hammer", "club", batter(22)), move("Tend", "hook", hit(8), guard(20), rise(3)), move("Tongs", "hook", hit(11, 3))],
  },
  hungry: {
    name: "Lamp-eater", hp: 138, role: "regular",
    moves: [move("Reach", "reach", reach(20)), move("Grasp", "reach", reach(10, 2)), move("Feed", null, rise(4))], weights: [5, 3, 2],
  },
  // New. The King's kennels (story a3.hounds), and what the Old Country's noise wakes: light, quick and many-bited, so a
  // long fight's arrivals grow from a small kind. Its bay raises it and still bites.
  hound: {
    name: "Stone Hound", hp: 48, role: "regular",
    moves: [move("Bite", "bite", hit(12)), move("Worry", "bite", hit(6, 2)), move("Bay", "bite", hit(6), rise(2))], weights: [5, 3, 2],
  },
  // New. A weak caller who brings a strong foe (B5.13-weak-caller): he sounds the King's call and a King's Miner comes,
  // one a call, while fewer than two stand; otherwise he jabs. Struck down, the calling stops.
  hornblower: {
    name: "Horn-blower", hp: 70, role: "regular", acts: [2, 3],
    moves: [move("Sound the Horn", null, call("household", 2)), move("Jab", "club", hit(9))],
  },
  // New, an elite (story a3.thief). It steals past walls: its Snatch reaches through them three times, its Cosh breaks
  // them, and as it slips behind its own Guard it still strikes.
  thief: {
    name: "Lamp-thief", hp: 420, role: "elite",
    moves: [move("Snatch", "reach", reach(9, 3)), move("Cosh", "club", batter(22)), move("Slip Away", "fist", hit(8), guard(30), rise(3))],
  },
  // New, an elite (story a3.bearer): the King's shield-bearer. His Shield Wall covers him and every Mender beside him,
  // and strikes with its rim; his Shield Bash breaks walls; his Shove pushes twice.
  bearer: {
    name: "Shield-bearer", hp: 240, role: "elite",
    moves: [move("Shield Bash", "club", batter(24)), move("Shield Wall", "club", hit(10), guard(40), { k: "guardFor", n: 20, foe: "tender2" }), move("Shove", "fist", hit(14, 2))],
  },
  // New: the King's rank. They stand in front of him, close ranks round him (Guard on the King) and strike; they leave
  // the moment he falls.
  hallminer: {
    name: "Hall Miner", hp: 80, role: "regular", leavesWithKing: true,
    moves: [move("Strike", "fist", hit(17)), move("Close Ranks", null, { k: "guardFor", n: 15, foe: "stowe" })],
  },
  // The King. 2026-12-18, A4 (asks T5-king-idles; LN45, LN54, LN74): every turn hits or calls; see the header.
  stowe: {
    name: "The King", hp: KING.hp, role: "boss", mends: KING.mends,
    opener: move("Call the Rows", "fist", unless("warmth", hit(19, 2)), kingsCall(), rise(4)),
    moves: [
      move("The Great Blow", "reach", reach(48)),
      // A first read (the boss reading on the pack with act three laid over it, 24 Hard runs): as a guard, a raise and a
      // blow at the walls, his third turn was taken whole by walls laid long before (15 of 51 turns only raised, 4 did
      // nothing), so he strikes past them from the dark, and his double blow breaks walls.
      move("Stand in the Dark", "reach", reach(12), guard(35), rise(4)),
      move("Blow", "fist", batter(16, 2)),
      move("Call a Miner", "reach", kingsCall(), reach(14)),
    ],
  },
} as const satisfies Record<Act3Key, Foe>;
export const ACT3_FOE_KEYS = Object.keys(FOES) as Act3Key[];

/** An Act 3 foe's content id: `delve_<key>`, as foes.ts names every foe. */
export const act3FoeId = (key: Act3Key): EnemyId => enemyId(`delve_${key}`);

/** The King is down: no King stands in the fight. */
const kingGone: Condition = { cond: "compare", of: { count: "enemiesNamed", enemy: act3FoeId("stowe") }, atMost: 0 };

/** The rank leaves with the King: as any foe falls on Wren's turn, and as a turn starts (his Cracks may fell him on his). */
const LEAVE_WITH_KING: readonly Trigger[] = [
  { on: "enemyDefeated", when: kingGone, effect: [{ op: "flee", target: { sel: "self" } }] },
  { on: "turnStart", when: kingGone, effect: [{ op: "flee", target: { sel: "self" } }] },
];

function ops(parts: readonly Part[]): Op[] {
  return parts.flatMap((p): Op[] => {
    switch (p.k) {
      case "hit":
        return [p.flag === undefined ? { op: "attack", amount: p.n, times: p.times } : { op: "attack", amount: p.n, times: p.times, flags: [p.flag] }];
      case "guard":
        return [{ op: "gainBlock", amount: p.n, target: { sel: "self" } }];
      case "guardFor":
        return [{ op: "gainBlock", amount: p.n, target: { sel: "named", enemy: act3FoeId(p.foe) } }];
      case "rise":
        return [{ op: "applyStatus", status: RISE, stacks: p.n, target: { sel: "self" } }];
      case "call":
        return [{ op: "summon", enemy: act3FoeId(p.foe), count: 1, upTo: p.upTo }];
      case "kit":
        return [{ op: "if", cond: holds(p.piece), then: ops(p.held), else: ops(p.not) }];
    }
  });
}

function actionOf(key: Act3Key, m: Move, i: number): ActionDef {
  // As foes.ts: a foe that mends does so after its move's own parts, unless the kit holds the menders' bucket.
  const f: Foe = FOES[key];
  const mend: Op[] = f.mends === undefined ? [] : [{ op: "if", cond: holds("dew"), then: [], else: [{ op: "mend", amount: f.mends, target: { sel: "self" } }] }];
  const effect = [...ops(m.parts), ...mend];
  const base = { id: actionId(`${key}_${i}`), name: m.name, effect };
  return m.how === null ? base : { ...base, how: m.how };
}

function defOf(key: Act3Key): EnemyDef {
  const f: Foe = FOES[key];
  const actions = f.moves.map((m, i) => actionOf(key, m, i + 1));
  const opener = f.opener === undefined ? [] : [actionOf(key, f.opener, 0)];
  const order = actions.map((a) => a.id) as [ActionDef["id"], ...ActionDef["id"][]];
  const then =
    f.weights === undefined
      ? { kind: "cycle" as const, order }
      : { kind: "pick" as const, options: actions.map((a, i): PickOption => ({ action: a.id, weight: f.weights![i]!, notTwice: false })) as [PickOption, ...PickOption[]] };
  // The King's people are not night things (2.11): nothing in the Old Country is.
  const course: CourseFoeData = { night: false };
  return {
    id: act3FoeId(key),
    name: f.name,
    acts: f.acts ?? [3],
    role: f.role,
    hp: f.hp,
    pattern: { actions: [...opener, ...actions] as [ActionDef, ...ActionDef[]], opener: opener.map((a) => a.id), then, swaps: [] },
    triggers: f.leavesWithKing === true ? LEAVE_WITH_KING : [],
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
  { id: "delve_household", name: "King's Miner", looks: "One of the King's miners, pick on the shoulder, in the Old Country's dress.", isNew: false },
  { id: "delve_tender", name: "Mender", looks: "A broad mason of the King's with a hammer and tongs, mortar on the apron.", isNew: false },
  { id: "delve_tender2", name: "Mender", looks: "An older Mender, the Shield-bearer's partner, heavier and grey.", isNew: false },
  { id: "delve_hungry", name: "Lamp-eater", looks: "A long, thin thing that reaches for a lamp's light with long arms.", isNew: false },
  { id: "delve_hound", name: "Stone Hound", looks: "A lean hound cut from grey stone, cracks for eyes, from the King's kennels.", isNew: true },
  { id: "delve_hornblower", name: "Horn-blower", looks: "A small figure of the King's folk with a long curled horn as big as himself.", isNew: true },
  { id: "delve_thief", name: "Lamp-thief", looks: "A hunched thief with a sack on its back that glows through the cloth.", isNew: true },
  { id: "delve_bearer", name: "Shield-bearer", looks: "The King's shield-bearer behind a shield of stone as tall as a door.", isNew: true },
  { id: "delve_hallminer", name: "Hall Miner", looks: "A miner of the King's own hall, in his colours, a pick held across the chest.", isNew: true },
  { id: "delve_stowe", name: "The King", looks: "The King under the stone sky: tall, crowned, slow, and much bigger than his folk.", isNew: false },
];
