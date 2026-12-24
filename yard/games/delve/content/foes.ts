// The pack's foes. The meadow's six kept kinds are here, at the probe pack's numbers (docs/yard/delve/mechanic/synthesis/
// sim.ts `FOES`) with the place resizes it applies (`foeScale`): draft-1 sized the meadow's foes for three blocks, so on
// its course of four the meadow's take 1.3 of their health and 1.25 of their hits, then their own size (`FELL_SIZE`). A
// hit is rounded as the simulation rounds it; Guard and Rise are not resized. A fork's arm that changes the lengths sets
// the foes' sizes for them beside the lengths (`sizeSets`), as the simulation's arms played them.
//
// Every act's other kinds are its own (A4, the acts rough, 2026-12-18): act one's new kinds in act1/foes.ts, act two's
// (the caves' six kept kinds with them) in act2/foes.ts, act three's (the Old Country's, the King among them) in
// act3/foes.ts. `ENEMIES` is every act's, the pack's one table. Act two's kinds are written at draft-1's size and resized
// for the caves' course here as the meadow's are; act three's are written at their size in the Old Country, and an arm
// that shortens its course plays them as written (A4 r1 integrator: they have no draft-1 size to fall back to).
//
// In the chassis's words (T4 architect, unit 4): a hit word is a flag on its `attack` (`batter`, `reach`, `stretch`;
// types.ts `HitFlag`), Guard is `gainBlock`, Rise is the pack's `rise` status, and a foe that picks at random has a
// `pick` pattern with the simulation's odds as whole weights. Each foe says on `mech.course` whether it is a night thing
// (2.11). Names are this world's (story section 12, "The foes, kind for kind"; T3 round 3, LN48, LN50). Keys keep the
// last story's words (`noonman`, `maren`, `household`, `tender`, `hungry`, `stowe`): no player reads a key (LN12).

import type { ActionDef, EnemyDef, EnemyId, Op, PickOption } from "../../../packages/core/src/index.ts";
import { actionId, enemyId } from "../../../packages/core/src/index.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";
import type { CourseFoeData, HitFlag, Place } from "../mechanics/types.ts";
import { placeIndex } from "../mechanics/types.ts";
import type { ActOneFoeKey } from "./act1/foes.ts";
import { ACT_ONE_ENEMIES, ACT_ONE_FOE_KEYS } from "./act1/foes.ts";
import type { ActTwoKey } from "./act2/foes.ts";
import { ACT_TWO_KEYS, sizedTwo } from "./act2/foes.ts";
import type { Act3Key } from "./act3/foes.ts";
import { ACT3_ENEMIES, ACT3_FOE_KEYS, act3FoeId } from "./act3/foes.ts";
import { onHard } from "./hard.ts";
import { RISE } from "./statuses.ts";

// ---- the parts of a move, at the simulation's numbers ----------------------------------------------------------------

type Part =
  | { readonly k: "hit"; readonly n: number; readonly times: number; readonly flags: readonly HitFlag[] }
  | { readonly k: "guard"; readonly n: number }
  | { readonly k: "rise"; readonly n: number };

const hit = (n: number, times = 1): Part => ({ k: "hit", n, times, flags: [] });
const batter = (n: number, times = 1): Part => ({ k: "hit", n, times, flags: ["batter"] });
/** One that passes her walls: only Guard meets it. */
const past = (n: number, times = 1): Part => ({ k: "hit", n, times, flags: ["reach"] });
const guard = (n: number): Part => ({ k: "guard", n });
const rise = (n: number): Part => ({ k: "rise", n });

type How = NonNullable<ActionDef["how"]>;
type Move = { readonly name: string; readonly parts: readonly Part[]; readonly how?: How };
const move = (name: string, how: How | null, ...parts: Part[]): Move => (how === null ? { name, parts } : { name, parts, how });

type Foe = {
  readonly name: string;
  readonly hp: number;
  readonly night: boolean;
  /** It snaps back at Wren for this much at each hit a card lands on it while no wall stands (CourseFoeData `snaps`). */
  readonly snaps?: number;
  readonly role: "regular" | "elite" | "boss";
  readonly moves: readonly Move[];
  /** Odds for a foe that picks at random, one a move (the simulation's weights, as whole numbers); absent: it cycles. */
  readonly weights?: readonly number[];
};

// ---- the meadow's six kept kinds ------------------------------------------------------------------------------------

const FOES = {
  // T5 r2 (LN27): the meadow's first foes ask for an order. A wolf struck in the open snaps back, so a wall laid to the
  // left of the hits turns every snap; the measures are in the run's results/T5/r2/p0/fixer.md.
  // Its double bite is "Tear", not "Snap": "snaps" is the course's word for the hit back (T5 r3 looker-screen S20).
  wolf: { name: "Starving Wolf", hp: 12, night: true, snaps: 6, role: "regular", moves: [move("Bite", "bite", hit(6)), move("Tear", "bite", hit(3, 2)), move("Howl", null, rise(2))], weights: [5, 3, 2] },
  // T5 r3 (LN32 (1)): the meadow's boss snaps too, so it asks for the first fight's order again and a careless row
  // loses it.
  // 2026-12-23, as asked: "his Hail falls past walls, with the arc the page has for it ... It is his answer to a row that
  // stands, so nothing else of his gets stronger." Its rocks come down on her and on the whole course.
  // 2026-12-24: 8 twice, where it was 11, and as asked no lower. Measured on the same 30 starts of Act 1 on Hard, the
  // player with habits (packages/sim habits.ts): with the Hail on her walls, then past them at 11, 8 and 6 a rock, 28, 27,
  // 27 and 27 got through; they went on with 53.0, 44.9, 48.1 and 50.2 health; he took 3.6, 11.5, 8.5 and 6.5. On
  // Regular, on her walls and then past them at 8: 29 and 29 through, with 66.0 and 64.9. A boss is meant to be hard.
  tor: { name: "The Great Tor", hp: 100, night: true, snaps: 6, role: "boss", moves: [move("Slam", "earth", hit(14)), move("Gather", null, guard(10), rise(2)), move("Batter", "earth", batter(9)), move("Hail", "earth", past(5, 2))] },
} as const satisfies Record<string, Foe>;

/** The meadow's six kept kinds, as this file builds them. */
export type KeptKey = keyof typeof FOES;
export const KEPT_KEYS = Object.keys(FOES) as KeptKey[];

/** Every foe of the pack, by its key: the meadow's kept kinds and each act's own. */
export type FoeKey = KeptKey | ActOneFoeKey | ActTwoKey | Act3Key;

/** Every foe's key, act by act: the meadow's kept six and act one's new five, act two's, act three's. */
export const FOE_KEYS: readonly FoeKey[] = [...KEPT_KEYS, ...ACT_ONE_FOE_KEYS, ...ACT_TWO_KEYS, ...ACT3_FOE_KEYS];

/** A foe's content id: `delve_<key>`. */
export const foeId = (key: FoeKey): EnemyId => enemyId(`delve_${key}`);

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
export const FELL_SIZE: Readonly<Record<KeptKey, Scale>> = {
  wolf: { hp: 1, hit: 1 },
  tor: { hp: 0.95, hit: 1.25 },
};

function ops(parts: readonly Part[], scale: Scale): Op[] {
  return parts.map((p): Op => {
    switch (p.k) {
      case "hit": {
        const amount = Math.round(p.n * scale.hit);
        return p.flags.length === 0 ? { op: "attack", amount, times: p.times } : { op: "attack", amount, times: p.times, flags: p.flags };
      }
      case "guard":
        return { op: "gainBlock", amount: p.n, target: { sel: "self" } };
      case "rise":
        return { op: "applyStatus", status: RISE, stacks: p.n, target: { sel: "self" } };
    }
  });
}

function actionOf(key: KeptKey, m: Move, i: number, scale: Scale): ActionDef {
  const base = { id: actionId(`${key}_${i}`), name: m.name, effect: ops(m.parts, scale) };
  return m.how === undefined ? base : { ...base, how: m.how };
}

function defOf(key: KeptKey, place: Scale): EnemyDef {
  const f: Foe = FOES[key];
  const own = FELL_SIZE[key];
  const scale: Scale = { hp: place.hp * own.hp, hit: place.hit * own.hit };
  const actions = f.moves.map((m, i) => actionOf(key, m, i + 1, scale));
  const order = actions.map((a) => a.id) as [ActionDef["id"], ...ActionDef["id"][]];
  const then =
    f.weights === undefined
      ? { kind: "cycle" as const, order }
      : { kind: "pick" as const, options: actions.map((a, i): PickOption => ({ action: a.id, weight: f.weights![i]!, notTwice: false })) as [PickOption, ...PickOption[]] };
  const course: CourseFoeData = f.snaps === undefined ? { night: f.night } : { night: f.night, snaps: f.snaps };
  return {
    id: foeId(key),
    name: f.name,
    acts: [1],
    role: f.role,
    hp: Math.round(f.hp * scale.hp),
    pattern: { actions: actions as [ActionDef, ...ActionDef[]], opener: [], then, swaps: [] },
    triggers: [],
    mech: { course },
  };
}

/** The kinds a course's length resizes, as sim.ts `foeScale` does: the meadow's kept six, and act two's. */
export type SizedKey = KeptKey | ActTwoKey;
export const SIZED_KEYS: readonly SizedKey[] = [...KEPT_KEYS, ...ACT_TWO_KEYS];

const isKept = (key: SizedKey): key is KeptKey => key in FOES;

/** The place's size on a course of `blocks`: resized where it is longer than draft-1 sized it for. */
const placeSize = (place: Place, lengths: readonly number[]): Scale => (lengths[placeIndex(place)]! > DRAFT_ONE_BLOCKS[place] ? RESIZE[place] : DRAFT_ONE);

/**
 * A foe as sim.ts `foeScale` sizes it for courses of `lengths` blocks (the meadow's, the caves', the Old Country's, as
 * the course's tuning lists them): resized where its place's course is longer than draft-1 sized it for.
 */
export function sizedFor(key: SizedKey, lengths: readonly number[]): EnemyDef {
  return onHard(key, isKept(key) ? defOf(key, placeSize("fell", lengths)) : sizedTwo(key, placeSize("salt", lengths)));
}

/** Every foe of the pack, act by act, sized for the courses as decided, each with what it gains on Hard (hard.ts). */
export const ENEMIES: readonly EnemyDef[] = [
  ...KEPT_KEYS.map((k) => sizedFor(k, COURSE_TUNING.lengths)),
  ...ACT_ONE_ENEMIES.map((e, i) => onHard(ACT_ONE_FOE_KEYS[i]!, e)),
  ...ACT_TWO_KEYS.map((k) => sizedFor(k, COURSE_TUNING.lengths)),
  ...ACT3_ENEMIES.map((e, i) => onHard(ACT3_FOE_KEYS[i]!, e)),
];

/**
 * The health each kind the noise wakes in Acts 2 and 3 comes in at on Hard, by its id (the noise's tuning `hardHp`): its
 * own there before Hard's growth (hard.ts `GROWS`). 2026-12-22, as asked: "What the noise wakes must not grow with the
 * growth." A longer fight digs more, so it wakes more; what it wakes made it longer again.
 */
export const WOKEN_ON_HARD: Readonly<Record<string, number>> = Object.fromEntries(
  [...(["eel", "crawler"] as const).map((k) => sizedTwo(k, placeSize("salt", COURSE_TUNING.lengths))), ...ACT3_ENEMIES.filter((e) => (["hound", "hallminer"] as const).some((k) => e.id === act3FoeId(k)))].map((e) => [e.id, e.hardBaseHp ?? e.hp]),
);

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
  for (const k of SIZED_KEYS) walk(sizedFor(k, COURSE_TUNING.lengths), sizedFor(k, lengths), `enemies.${foeId(k)}`);
  return out;
}
