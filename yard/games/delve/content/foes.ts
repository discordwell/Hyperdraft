// The probe pack's foes: the simulation's seventeen (docs/yard/delve/mechanic/synthesis/sim.ts `FOES`), at its draft
// numbers and with the place resizes it applies (`foeScale`): draft-1 sized the meadow's foes for three blocks, the
// caves' for four and the Old Country's for five, so on a longer course (four, five and six as decided) the meadow's
// take 1.3 of their health and 1.25 of their hits, and the caves' and the Old Country's 1.25 and 1.2. A hit is rounded
// as the simulation rounds it; Guard and Rise are not resized, as there. A fork's arm that changes the lengths sets the
// foes' sizes for them beside the lengths (`sizeSets`), as the simulation's arms played them.
//
// In the chassis's words (T4 architect, unit 4): a hit word is a flag on its `attack` (`batter`, `reach`, `rime:N`;
// types.ts `HitFlag`), Guard is `gainBlock`, Rise is the pack's `rise` status, a call is `summon`, and a foe that picks
// at random has a `pick` pattern with the simulation's odds as whole weights. Each foe says on `mech.course` whether
// it is a night thing (2.11). The King's moves read the kit (kit.ts). The simulation's `mends` (his menders patching
// him at each of his moves, unresized, unless the kit holds the menders' bucket) is the chassis's `mend` on himself
// (X4c).
//
// Names are this world's (story section 12, "The foes, kind for kind"; T3 round 3, LN48, LN50). Keys keep the last
// story's words (`noonman`, `maren`, `household`, `tender`, `hungry`, `stowe`): no player reads a key (LN12). A move is
// renamed only where it named a thing the story dropped (the household, the glare); the other move names are A3's.

import type { ActNo, ActionDef, EnemyDef, EnemyId, Op, PickOption } from "../../../packages/core/src/index.ts";
import { actionId, enemyId } from "../../../packages/core/src/index.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";
import type { CourseFoeData, HitFlag, Place } from "../mechanics/types.ts";
import { placeIndex } from "../mechanics/types.ts";
import { unless } from "./kit.ts";
import { RISE } from "./statuses.ts";

// ---- the parts of a move, at the simulation's numbers ----------------------------------------------------------------

type Part =
  | { readonly k: "hit"; readonly n: number; readonly times: number; readonly flags: readonly HitFlag[] }
  | { readonly k: "guard"; readonly n: number }
  | { readonly k: "rise"; readonly n: number }
  /** A foe it calls in (the simulation's `call`); a key of FOES below. */
  | { readonly k: "call"; readonly foe: Called }
  /** HP it mends itself (the simulation's `mends`; not resized, as Guard is not). */
  | { readonly k: "mend"; readonly n: number }
  /** A part the kit takes off: it happens unless the kit holds the piece. */
  | { readonly k: "unless"; readonly piece: "dew" | "song" | "warmth"; readonly parts: readonly Part[] };

const hit = (n: number, times = 1): Part => ({ k: "hit", n, times, flags: [] });
const batter = (n: number, times = 1): Part => ({ k: "hit", n, times, flags: ["batter"] });
const reach = (n: number, times = 1): Part => ({ k: "hit", n, times, flags: ["reach"] });
/** A hit that leaves rime on `blocks` of the course (the simulation's `rime` part, carried on the hit it came with). */
const rimed = (n: number, blocks: number): Part => ({ k: "hit", n, times: 1, flags: [`rime:${blocks}`] });
const guard = (n: number): Part => ({ k: "guard", n });
const rise = (n: number): Part => ({ k: "rise", n });
type Called = "watch" | "household";
const call = (foe: Called): Part => ({ k: "call", foe });

type How = NonNullable<ActionDef["how"]>;
type Move = { readonly name: string; readonly parts: readonly Part[]; readonly how?: How };
const move = (name: string, how: How | null, ...parts: Part[]): Move => (how === null ? { name, parts } : { name, parts, how });

type Foe = {
  readonly name: string;
  readonly place: Place;
  readonly hp: number;
  readonly night: boolean;
  /** It snaps back at Wren for this much at each hit a card lands on it while no wall stands (CourseFoeData `snaps`). */
  readonly snaps?: number;
  readonly role: "regular" | "elite" | "boss";
  readonly moves: readonly Move[];
  /** Odds for a foe that picks at random, one a move (the simulation's weights, as whole numbers); absent: it cycles. */
  readonly weights?: readonly number[];
  /** A move made once, before the cycle starts (the King's first blow, which the shield-bearer's shield takes off). */
  readonly opener?: Move;
  /** What it mends itself at each move, unless the kit holds the menders' bucket (sim.ts `mends`: the King's menders). */
  readonly mends?: number;
};

// ---- the seventeen -------------------------------------------------------------------------------------------------

const FOES = {
  // The meadow (`fell`)
  // T5 r2 (LN27): the meadow's first foes ask for an order. A wolf struck in the open snaps back, so a wall laid to the
  // left of the hits turns every snap; the measures are in the run's results/T5/r2/p0/fixer.md.
  // Its double bite is "Tear", not "Snap": "snaps" is the course's word for the hit back (T5 r3 looker-screen S20).
  wolf: { name: "Starving Wolf", place: "fell", hp: 12, night: true, snaps: 6, role: "regular", moves: [move("Bite", "bite", hit(6)), move("Tear", "bite", hit(3, 2)), move("Howl", null, rise(2))], weights: [5, 3, 2] },
  stone: { name: "Risen Stone", place: "fell", hp: 28, night: true, role: "regular", moves: [move("Crush", "earth", hit(11)), move("Frost Grind", "earth", rimed(6, 1)), move("Settle", null, guard(8), rise(2))], weights: [9, 6, 5] },
  noonman: { name: "Digger", place: "fell", hp: 18, night: false, role: "regular", moves: [move("Strike", "fist", hit(7)), move("Two Blows", "fist", hit(4, 2)), move("Stand Firm", null, guard(6), rise(1))] },
  bear: { name: "Woken Bear", place: "fell", hp: 36, night: true, role: "regular", moves: [move("Maul", "bite", hit(12)), move("Swipe", "bite", hit(6, 2)), move("Roar", null, rise(3))] },
  // Its name read as a stand-in ("Ice-Cave Thing"; T5 r4 looker-first-timer); the story says only that it thaws.
  thaw: { name: "The Thaw", place: "fell", hp: 60, night: true, role: "elite", moves: [move("Breath of Rime", "water", rimed(5, 2)), move("Crush", "earth", hit(16)), move("Shards", "water", hit(5, 3))], weights: [3, 4, 3] },
  // T5 r3 (LN32 (1)): the meadow's boss snaps too, so it asks for the first fight's order again and a careless row
  // loses it.
  tor: { name: "The Great Tor", place: "fell", hp: 100, night: true, snaps: 6, role: "boss", moves: [move("Slam", "earth", hit(14)), move("Gather", null, guard(10), rise(2)), move("Batter", "earth", batter(9)), move("Hail", "earth", hit(7, 2))] },
  // The caves (`salt`)
  eel: { name: "Lake Eel", place: "salt", hp: 40, night: true, role: "regular", moves: [move("Bite", "bite", hit(10)), move("Coil", null, guard(10), rise(2)), move("Lash", "water", hit(5, 2))], weights: [2, 1, 1] },
  shell: { name: "Coiled Shell-Beast", place: "salt", hp: 80, night: true, role: "regular", moves: [move("Close Up", null, guard(16)), move("Snap", "bite", hit(17)), move("Spines", "bite", hit(6, 3))] },
  crawler: { name: "Crawler", place: "salt", hp: 30, night: true, role: "regular", moves: [move("Bite", "bite", hit(8)), move("Skitter", "bite", hit(4, 3))], weights: [3, 2] },
  watch: { name: "Stair Watch", place: "salt", hp: 52, night: false, role: "regular", moves: [move("Strike", "club", hit(12)), move("Thrust", "reach", reach(7, 2)), move("Hold the Stair", null, guard(12))] },
  serpent: { name: "Lake Serpent", place: "salt", hp: 180, night: true, role: "elite", moves: [move("Coil", null, guard(12), rise(3)), move("Strike", "bite", hit(24)), move("Thrash", "water", batter(10, 2)), move("Lunge", "reach", reach(13))] },
  // The Mason: he calls his watch, and a mason knows where a wall gives (Break batters walls).
  maren: { name: "The Mason", place: "salt", hp: 300, night: false, role: "boss", moves: [move("Spear", "reach", reach(12, 2)), move("Call the Watch", null, call("watch")), move("Stand", null, guard(24), rise(3)), move("Break", "club", batter(26))] },
  // The Old Country (`hall`)
  // "Close Ranks" is their rows (story 12).
  household: { name: "King's Folk", place: "hall", hp: 75, night: false, role: "regular", moves: [move("Strike", "fist", hit(12)), move("Two Blows", "fist", hit(7, 2)), move("Close Ranks", null, guard(12))] },
  tender: { name: "Mender", place: "hall", hp: 200, night: false, role: "regular", moves: [move("Hammer", "club", batter(16)), move("Tend", null, guard(20), rise(3)), move("Tongs", "hook", hit(9, 3))] },
  // The elite pair: where A4 builds the Shield-bearer (story 12).
  tender2: { name: "Mender", place: "hall", hp: 230, night: false, role: "elite", moves: [move("Hammer", "club", batter(16)), move("Tend", null, guard(20), rise(3)), move("Tongs", "hook", hit(9, 3))] },
  hungry: { name: "Lamp-eater", place: "hall", hp: 110, night: false, role: "regular", moves: [move("Reach", "reach", reach(17)), move("Grasp", "reach", reach(8, 2)), move("Feed", null, rise(4))], weights: [5, 3, 2] },
  // The King: his cycle starts on his double blow (the simulation's), so the first is an opener that the shield takes
  // off. His call brings his folk unless the kit holds the horn; his own moves stay live on every run (story 7.4).
  stowe: {
    name: "The King", place: "hall", hp: 600, night: false, role: "boss", mends: 12,
    opener: move("Blow", "fist", { k: "unless", piece: "warmth", parts: [hit(16, 2)] }),
    moves: [move("Call Up His Folk", null, { k: "unless", piece: "song", parts: [call("household")] }), move("Stand in the Dark", null, guard(35), rise(4)), move("The Great Blow", "reach", reach(40)), move("Blow", "fist", hit(16, 2))],
  },
} as const satisfies Record<string, Foe>;

export type FoeKey = keyof typeof FOES;
export const FOE_KEYS = Object.keys(FOES) as FoeKey[];

/** A foe's content id: `delve_<key>`. */
export const foeId = (key: FoeKey): EnemyId => enemyId(`delve_${key}`);

const ACT: Readonly<Record<Place, ActNo>> = { fell: 1, salt: 2, hall: 3 };

/** A foe's size against draft-1's: its health and its hits times these. */
type Scale = { readonly hp: number; readonly hit: number };

/** The simulation's resize by the place a foe is fought in (sim.ts `foeScale`, with round 2's courses of 4, 5 and 6). */
export const RESIZE: Readonly<Record<Place, Scale>> = {
  fell: { hp: 1.3, hit: 1.25 },
  salt: { hp: 1.25, hit: 1.2 },
  hall: { hp: 1.25, hit: 1.2 },
};

/** Draft-1's size: what sim.ts `foeScale` gives a foe whose course is no longer than draft-1 sized it for. */
const DRAFT_ONE: Scale = { hp: 1, hit: 1 };

/** The blocks draft-1 sized each place's foes for: on a longer course sim.ts `foeScale` resizes them. */
const DRAFT_ONE_BLOCKS: Readonly<Record<Place, number>> = { fell: 3, salt: 4, hall: 5 };

/**
 * The meadow's foes sized on the real module, on top of the place's resize. 2026-12-10, T3 round 4 (synthesis 16.1
 * item 7; `synthesis/r4/fell.py 1.0 1.15 0.95 1.25`): sized with Drive Home's new count so that Act 1's curve stays as
 * built. Every meadow foe but the boss is at its place's health (T5 round 3's 1.3 taken off); the risen stone, the
 * Diggers, the bear and the Thaw strike 1.15 as hard; the wolves' bite stays the first fight's; the Great Tor has 0.95
 * of its health and strikes 1.25 as hard, and snaps. Its measures are in synthesis 13.13. T5 round 3's sizes were 1.3
 * health and 1.2 hits, the Tor whole at 1.5 (the run's results/T5/r3/p0/fixer.md).
 *
 * 2026-12-10, T5 round 6 (LN65; the T3 round 4 referee's finding 4): the Thaw at 0.9 of its health (70), its hits as
 * round 4 set them. Round 4 left the strong player losing three times as many runs at the Ice Cave as before it, on
 * seeds it was not sized on. Sized on dev seeds 0 to 5999 (the Ice Cave's losses 45 to 23 of 6,000, Act 1 98.1% to
 * 98.8%) and confirmed on confirm seeds 1500 to 5499, which no round has used (26 to 15 of 4,000, Act 1 98.1% to 98.7%;
 * 30 seeds gained, 5 lost). The run's results/T5/r6/p1/fixer.md.
 */
export const FELL_SIZE: Readonly<Partial<Record<FoeKey, Scale>>> = {
  wolf: { hp: 1, hit: 1 },
  stone: { hp: 1, hit: 1.15 },
  noonman: { hp: 1, hit: 1.15 },
  bear: { hp: 1, hit: 1.15 },
  thaw: { hp: 0.9, hit: 1.15 },
  tor: { hp: 0.95, hit: 1.25 },
};

function ops(parts: readonly Part[], scale: Scale): Op[] {
  return parts.flatMap((p): Op[] => {
    switch (p.k) {
      case "hit": {
        const amount = Math.round(p.n * scale.hit);
        return [p.flags.length === 0 ? { op: "attack", amount, times: p.times } : { op: "attack", amount, times: p.times, flags: p.flags }];
      }
      case "guard":
        return [{ op: "gainBlock", amount: p.n, target: { sel: "self" } }];
      case "rise":
        return [{ op: "applyStatus", status: RISE, stacks: p.n, target: { sel: "self" } }];
      case "call":
        return [{ op: "summon", enemy: foeId(p.foe), count: 1, upTo: null }];
      case "mend":
        return [{ op: "mend", amount: p.n, target: { sel: "self" } }];
      case "unless":
        return [...unless(p.piece, ops(p.parts, scale))];
    }
  });
}

function actionOf(key: FoeKey, m: Move, i: number, scale: Scale): ActionDef {
  // The simulation mends a foe with `mends` as each of its moves is made, unless the kit holds dew. Written after the
  // move's own parts, which read nothing of its health, so a content path into them (a fork's arm) stays where it was.
  const mends: Foe["mends"] = (FOES[key] as Foe).mends;
  const parts: readonly Part[] = mends === undefined ? m.parts : [...m.parts, { k: "unless", piece: "dew", parts: [{ k: "mend", n: mends }] }];
  const base = { id: actionId(`${key}_${i}`), name: m.name, effect: ops(parts, scale) };
  return m.how === undefined ? base : { ...base, how: m.how };
}

function defOf(key: FoeKey, place: Scale): EnemyDef {
  const f: Foe = FOES[key];
  const own = FELL_SIZE[key];
  const scale: Scale = own === undefined ? place : { hp: place.hp * own.hp, hit: place.hit * own.hit };
  const actions = f.moves.map((m, i) => actionOf(key, m, i + 1, scale));
  const opener = f.opener === undefined ? [] : [actionOf(key, f.opener, 0, scale)];
  const order = actions.map((a) => a.id) as [ActionDef["id"], ...ActionDef["id"][]];
  const then =
    f.weights === undefined
      ? { kind: "cycle" as const, order }
      : { kind: "pick" as const, options: actions.map((a, i): PickOption => ({ action: a.id, weight: f.weights![i]!, notTwice: false })) as [PickOption, ...PickOption[]] };
  const course: CourseFoeData = f.snaps === undefined ? { night: f.night } : { night: f.night, snaps: f.snaps };
  return {
    id: foeId(key),
    name: f.name,
    acts: [ACT[f.place]],
    role: f.role,
    hp: Math.round(f.hp * scale.hp),
    pattern: { actions: [...opener, ...actions] as [ActionDef, ...ActionDef[]], opener: opener.map((a) => a.id), then, swaps: [] },
    triggers: [],
    mech: { course },
  };
}

/**
 * A foe as sim.ts `foeScale` sizes it for courses of `lengths` blocks (the meadow's, the caves', the Old Country's, as
 * the course's tuning lists them): resized where its place's course is longer than draft-1 sized it for.
 */
export function sizedFor(key: FoeKey, lengths: readonly number[]): EnemyDef {
  const place = FOES[key].place;
  return defOf(key, lengths[placeIndex(place)]! > DRAFT_ONE_BLOCKS[place] ? RESIZE[place] : DRAFT_ONE);
}

/** The seventeen foes' definitions, in the simulation's order, sized for the courses as decided. */
export const ENEMIES: readonly EnemyDef[] = FOE_KEYS.map((k) => sizedFor(k, COURSE_TUNING.lengths));

/** The place a foe is fought in. */
export const placeOf = (key: FoeKey): Place => FOES[key].place;

/**
 * The content paths, each with its value, that size the pack's foes for courses of `lengths` blocks: what a fork's arm
 * that changes the lengths sets beside them (bible/forks.json), so the arm plays the foes sim.ts plays on those
 * courses. Every number the size moves and nothing else; none for the lengths as decided.
 */
export function sizeSets(lengths: readonly number[]): Record<string, number> {
  const out: Record<string, number> = {};
  const walk = (now: unknown, then: unknown, path: string): void => {
    if (typeof now === "number" && typeof then === "number") {
      if (now !== then) out[path] = then;
      return;
    }
    if (now === null || then === null || typeof now !== "object" || typeof then !== "object") return;
    for (const k of Object.keys(now)) walk((now as Record<string, unknown>)[k], (then as Record<string, unknown>)[k], `${path}.${k}`);
  };
  FOE_KEYS.forEach((k, i) => walk(ENEMIES[i], sizedFor(k, lengths), `enemies.${foeId(k)}`));
  return out;
}
