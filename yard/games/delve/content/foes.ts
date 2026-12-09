// The probe pack's foes: the simulation's seventeen (docs/yard/delve/mechanic/synthesis/sim.ts `FOES`), at its draft
// numbers and with the place resizes it applies (`foeScale`): draft-1 sized the Fell's foes for three blocks, the
// Salt's for four and the Hall's for five, so on four, five and six blocks the Fell's take 1.3 of their health and 1.25
// of their hits, and the Salt's and the Hall's 1.25 and 1.2. A hit is rounded as the simulation rounds it; Guard and
// Rise are not resized, as there.
//
// In the chassis's words (T4 architect, unit 4): a hit word is a flag on its `attack` (`batter`, `reach`, `rime:N`;
// types.ts `HitFlag`), Guard is `gainBlock`, Rise is the pack's `rise` status, a call is `summon`, and a foe that picks
// at random has a `pick` pattern with the simulation's odds as whole weights. Each foe says on `mech.course` whether
// it is a night thing (2.11). Stowe's moves read the kit (kit.ts). The simulation's `mends` (the tenders mending Stowe)
// has no chassis operation and is left out: kit.ts says so, and the dew example waits on it.

import type { ActNo, ActionDef, EnemyDef, EnemyId, Op, PickOption } from "../../../packages/core/src/index.ts";
import { actionId, enemyId } from "../../../packages/core/src/index.ts";
import type { CourseFoeData, HitFlag, Place } from "../mechanics/types.ts";
import type { WithMech } from "../mechanics/x4b.ts";
import { unless } from "./kit.ts";
import { RISE } from "./statuses.ts";

// ---- the parts of a move, at the simulation's numbers ----------------------------------------------------------------

type Part =
  | { readonly k: "hit"; readonly n: number; readonly times: number; readonly flags: readonly HitFlag[] }
  | { readonly k: "guard"; readonly n: number }
  | { readonly k: "rise"; readonly n: number }
  /** A foe it calls in (the simulation's `call`); a key of FOES below. */
  | { readonly k: "call"; readonly foe: Called }
  /** A part the kit takes off: it happens unless the kit holds the piece. */
  | { readonly k: "unless"; readonly piece: "song" | "warmth"; readonly parts: readonly Part[] };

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
  readonly role: "regular" | "elite" | "boss";
  readonly moves: readonly Move[];
  /** Odds for a foe that picks at random, one a move (the simulation's weights, as whole numbers); absent: it cycles. */
  readonly weights?: readonly number[];
  /** A move made once, before the cycle starts (Stowe's first blow, which warmth takes off). */
  readonly opener?: Move;
};

// ---- the seventeen -------------------------------------------------------------------------------------------------

const FOES = {
  // The Fell
  wolf: { name: "Starving Wolf", place: "fell", hp: 12, night: true, role: "regular", moves: [move("Bite", "bite", hit(6)), move("Snap", "bite", hit(3, 2)), move("Howl", null, rise(2))], weights: [5, 3, 2] },
  stone: { name: "Risen Stone", place: "fell", hp: 28, night: true, role: "regular", moves: [move("Crush", "earth", hit(11)), move("Frost Grind", "earth", rimed(6, 1)), move("Settle", null, guard(8), rise(2))], weights: [9, 6, 5] },
  noonman: { name: "Noonman", place: "fell", hp: 18, night: false, role: "regular", moves: [move("Strike", "fist", hit(7)), move("Two Blows", "fist", hit(4, 2)), move("Stand Firm", null, guard(6), rise(1))] },
  bear: { name: "Woken Bear", place: "fell", hp: 36, night: true, role: "regular", moves: [move("Maul", "bite", hit(12)), move("Swipe", "bite", hit(6, 2)), move("Roar", null, rise(3))] },
  thaw: { name: "Ice-Cave Thing", place: "fell", hp: 60, night: true, role: "elite", moves: [move("Breath of Rime", "water", rimed(5, 2)), move("Crush", "earth", hit(16)), move("Shards", "water", hit(5, 3))], weights: [3, 4, 3] },
  tor: { name: "The Great Tor", place: "fell", hp: 100, night: true, role: "boss", moves: [move("Slam", "earth", hit(14)), move("Gather", null, guard(10), rise(2)), move("Batter", "earth", batter(9)), move("Hail", "earth", hit(7, 2))] },
  // The Salt
  eel: { name: "Salt-Eel", place: "salt", hp: 40, night: true, role: "regular", moves: [move("Bite", "bite", hit(10)), move("Coil", null, guard(10), rise(2)), move("Lash", "water", hit(5, 2))], weights: [2, 1, 1] },
  shell: { name: "Coiled Shell-Beast", place: "salt", hp: 80, night: true, role: "regular", moves: [move("Close Up", null, guard(16)), move("Snap", "bite", hit(17)), move("Spines", "bite", hit(6, 3))] },
  crawler: { name: "Road-Crawler", place: "salt", hp: 30, night: true, role: "regular", moves: [move("Bite", "bite", hit(8)), move("Skitter", "bite", hit(4, 3))], weights: [3, 2] },
  watch: { name: "Stair Watch", place: "salt", hp: 52, night: false, role: "regular", moves: [move("Strike", "club", hit(12)), move("Thrust", "reach", reach(7, 2)), move("Hold the Stair", null, guard(12))] },
  serpent: { name: "Sea Serpent", place: "salt", hp: 180, night: true, role: "elite", moves: [move("Coil", null, guard(12), rise(3)), move("Strike", "bite", hit(24)), move("Thrash", "water", batter(10, 2)), move("Lunge", "reach", reach(13))] },
  maren: { name: "Maren", place: "salt", hp: 300, night: false, role: "boss", moves: [move("Spear", "reach", reach(12, 2)), move("Call the Watch", null, call("watch")), move("Stand", null, guard(24), rise(3)), move("Break", "club", batter(26))] },
  // The Noon Hall
  household: { name: "Household", place: "hall", hp: 75, night: false, role: "regular", moves: [move("Strike", "fist", hit(12)), move("Two Blows", "fist", hit(7, 2)), move("Close Ranks", null, guard(12))] },
  tender: { name: "Cage-Tender", place: "hall", hp: 200, night: false, role: "regular", moves: [move("Hammer", "club", batter(16)), move("Tend", null, guard(20), rise(3)), move("Tongs", "hook", hit(9, 3))] },
  tender2: { name: "Cage-Tender", place: "hall", hp: 230, night: false, role: "elite", moves: [move("Hammer", "club", batter(16)), move("Tend", null, guard(20), rise(3)), move("Tongs", "hook", hit(9, 3))] },
  hungry: { name: "Heat-Hungry", place: "hall", hp: 110, night: false, role: "regular", moves: [move("Reach", "reach", reach(17)), move("Grasp", "reach", reach(8, 2)), move("Feed", null, rise(4))], weights: [5, 3, 2] },
  // Stowe: his cycle starts on his double blow (the simulation's), so the first is an opener that warmth takes off.
  stowe: {
    name: "Aldous Stowe", place: "hall", hp: 600, night: false, role: "boss",
    opener: move("Blow", "fist", { k: "unless", piece: "warmth", parts: [hit(16, 2)] }),
    moves: [move("Call the Household", null, { k: "unless", piece: "song", parts: [call("household")] }), move("Stand in the Glare", null, guard(35), rise(4)), move("The Great Blow", "reach", reach(40)), move("Blow", "fist", hit(16, 2))],
  },
} as const satisfies Record<string, Foe>;

export type FoeKey = keyof typeof FOES;
export const FOE_KEYS = Object.keys(FOES) as FoeKey[];

/** A foe's content id: `delve_<key>`. */
export const foeId = (key: FoeKey): EnemyId => enemyId(`delve_${key}`);

const ACT: Readonly<Record<Place, ActNo>> = { fell: 1, salt: 2, hall: 3 };

/** The simulation's resize by the place a foe is fought in (sim.ts `foeScale`, with round 2's courses of 4, 5 and 6). */
export const RESIZE: Readonly<Record<Place, { readonly hp: number; readonly hit: number }>> = {
  fell: { hp: 1.3, hit: 1.25 },
  salt: { hp: 1.25, hit: 1.2 },
  hall: { hp: 1.25, hit: 1.2 },
};

function ops(parts: readonly Part[], place: Place): Op[] {
  return parts.flatMap((p): Op[] => {
    switch (p.k) {
      case "hit": {
        const amount = Math.round(p.n * RESIZE[place].hit);
        return [p.flags.length === 0 ? { op: "attack", amount, times: p.times } : { op: "attack", amount, times: p.times, flags: p.flags }];
      }
      case "guard":
        return [{ op: "gainBlock", amount: p.n, target: { sel: "self" } }];
      case "rise":
        return [{ op: "applyStatus", status: RISE, stacks: p.n, target: { sel: "self" } }];
      case "call":
        return [{ op: "summon", enemy: foeId(p.foe), count: 1, upTo: null }];
      case "unless":
        return [...unless(p.piece, ops(p.parts, place))];
    }
  });
}

function actionOf(key: FoeKey, m: Move, i: number, place: Place): ActionDef {
  const base = { id: actionId(`${key}_${i}`), name: m.name, effect: ops(m.parts, place) };
  return m.how === undefined ? base : { ...base, how: m.how };
}

function defOf(key: FoeKey): WithMech<EnemyDef> {
  const f: Foe = FOES[key];
  const actions = f.moves.map((m, i) => actionOf(key, m, i + 1, f.place));
  const opener = f.opener === undefined ? [] : [actionOf(key, f.opener, 0, f.place)];
  const order = actions.map((a) => a.id) as [ActionDef["id"], ...ActionDef["id"][]];
  const then =
    f.weights === undefined
      ? { kind: "cycle" as const, order }
      : { kind: "pick" as const, options: actions.map((a, i): PickOption => ({ action: a.id, weight: f.weights![i]!, notTwice: false })) as [PickOption, ...PickOption[]] };
  const course: CourseFoeData = { night: f.night };
  return {
    id: foeId(key),
    name: f.name,
    acts: [ACT[f.place]],
    role: f.role,
    hp: Math.round(f.hp * RESIZE[f.place].hp),
    pattern: { actions: [...opener, ...actions] as [ActionDef, ...ActionDef[]], opener: opener.map((a) => a.id), then, swaps: [] },
    triggers: [],
    mech: { course },
  };
}

/** The seventeen foes' definitions, in the simulation's order. */
export const ENEMIES: readonly WithMech<EnemyDef>[] = FOE_KEYS.map(defOf);

/** The place a foe is fought in. */
export const placeOf = (key: FoeKey): Place => FOES[key].place;
