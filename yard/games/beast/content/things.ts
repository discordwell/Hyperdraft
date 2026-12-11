// The probe pack's things (T4 unit pack): the simulation's eight kinds (docs/yard/beast/mechanic/synthesis.md 14.1;
// synthesis/sim.py `FOES`), at Act 1's size and the simulation's numbers. A thing's nerve is the enemy's `hp`; its
// strain and class are its `mech.pen` (types.ts `ThingData`). Its moves are the simulation's hits, in order, cycling.
//
// Two moves are this probe's additions to the simulation's fights, read by T5 on the pack as built: the Hall Monitor's
// heaviest move also shuts the door (story 7.1: "shutting doors on anyone it finds"), and the night guard's second
// also cuts 2 bars (synthesis 10.1: "a guard's Cut the Bars takes bars off the pen"). None of the eight hides, and none
// is the Porter: the story's hiders and the Porter are A4's.
//
// The Counting Man is T5's (r1, F3; LN74: the last boss threatens on his own turns, from the first, and never idles).
// The simulation's 8, 10, 6 twice and 24 sat under a turn's quiet Block, and a held pen caged him before his 24: in
// nine seat fights and seven of ten of the reference player's with a deck of seventeen he landed nothing. The story
// has him at the end of his count as the fight starts ("it's nearly done"), so he opens with Ready or Not. T5 r2 (L2;
// LN74, "he just starts ramping up the damage"): r1's 20, 10, 6 twice and 8 wound down once he was Shaken (20, then 7,
// then 4 twice), and decks of seventeen lost 3 to 8 to him. Round 2 made him count on after every move (Counted 3 each, a hit
// bonus that never wears off) on moves that rise, 18, 21, 12 twice and 16: a quarter softer from his second move, each
// lands no softer than the first, and decks of seventeen lose 7 to 17 to him at Act 1's size (10 dev seeds each; the
// starter alone no longer beats him).
//
// T5 r3 (looker-rules finding 2; LN74): round 2's moves were read at Act 1's size alone, and at the forks' Act 2 size no
// deck of seventeen beat him (0 of 20 plain, days and Hype), so Act 2 read no route by its boss. The theory, tested: his
// count adds its step to every hit after it, so what it adds over a fight grows with the square of the fight's length,
// and a fight at Act 2's size lasts about twice Act 1's turns. Lower moves with a count of 3 left Act 2 at 0 of 20 for
// plain and Hype decks; a count of 2 lifted them to 5 to 14 of 20 (boss-var.ts in the fixer's scratch). Now 14, 17, 8
// twice and 13, counting on 2 after each: he still starts at once and ramps for good, and each move of his first round
// lands no softer than his first once he is Shaken. Hard, the reference player as mended in T5 r3, 20 dev seeds: the
// starter and three plain finds beat him 19 times, losing 16.5 health; a deck of seventeen is hurt by him in 14; the
// starter alone beats him 8 times, losing 61; at Act 2's size plain 5, pot 14, days 16, Hype 14 of 20; at Act 3's every
// deck 10 to 12 of 12.
//
// Names are the story's (story 7.1, 12; bible/story.ts); keys are keys.ts's, with no word of the title (LN12).

import type { ActionDef, EnemyDef, HowDone, NonEmpty, Op } from "../../../packages/core/src/index.ts";
import { actionId } from "../../../packages/core/src/index.ts";
import type { PenEnemyEv, ThingClass, ThingData } from "../mechanics/types.ts";
import { PEN } from "../mechanics/types.ts";
import type { ThingKey } from "./keys.ts";
import { COUNTED, PREFIX, THING_KEYS, thingId } from "./keys.ts";

/**
 * One move: its name, how it hits, its hit and how many times, the pen's word it also says, if any, and what it counts
 * on after its hit (the Counting Man's count, `COUNTED` on himself), if anything.
 */
type Move = { readonly name: string; readonly how: HowDone; readonly hit: number; readonly times: number; readonly pen?: { readonly ev: PenEnemyEv; readonly n: number }; readonly count?: number };

/** A thing as the simulation writes it (`FoeDef`): nerve, strain, class and its hits in order. */
type Thing = { readonly name: string; readonly role: "regular" | "elite" | "boss"; readonly nerve: number; readonly strain: number; readonly cls: ThingClass; readonly moves: readonly Move[] };

const move = (name: string, how: HowDone, hit: number, times = 1, pen?: Move["pen"]): Move => (pen === undefined ? { name, how, hit, times } : { name, how, hit, times, pen });
/** A move of the Counting Man's: its hit, then he counts on by `count`, if he counts on it. */
const counts = (name: string, hit: number, times: number, count = 0): Move => (count > 0 ? { name, how: "reach", hit, times, count } : { name, how: "reach", hit, times });

/** sim.py `FOES`, round 3: nerve and strain at Act 1's size, the hits as round 2 wrote them. */
export const THINGS: Readonly<Record<ThingKey, Thing>> = {
  moth: { name: "Hall Moth", role: "regular", nerve: 8, strain: 6, cls: "safe", moves: [move("Batter", "fist", 5), move("Dive at the Light", "fist", 7)] },
  chair: { name: "Office Chair", role: "regular", nerve: 8, strain: 5, cls: "safe", moves: [move("Roll Into", "club", 6), move("Ram", "club", 6)] },
  guard: { name: "Night Guard", role: "regular", nerve: 14, strain: 8, cls: "euclid", moves: [move("Baton", "club", 8), move("Cut the Bars", "club", 11, 1, { ev: "cut", n: 2 })] },
  hands: { name: "Drain Hands", role: "regular", nerve: 10, strain: 7, cls: "euclid", moves: [move("Grab", "reach", 3, 2), move("Pull Under", "reach", 9)] },
  rats: { name: "Rat Swarm", role: "regular", nerve: 19, strain: 11, cls: "euclid", moves: [move("Swarm", "bite", 4, 3), move("Gnaw", "bite", 6)] },
  eyes: { name: "The Thing with a Thousand Eyes", role: "elite", nerve: 29, strain: 18, cls: "keter", moves: [move("Stare", "reach", 10), move("Blink", "reach", 6), move("Glare", "reach", 14)] },
  monitor: { name: "The Hall Monitor", role: "elite", nerve: 34, strain: 21, cls: "keter", moves: [move("Patrol", "fist", 14), move("Hall Pass", "fist", 8), move("Shut the Door", "fist", 18, 1, { ev: "shut", n: 0 })] },
  counting: { name: "The Counting Man", role: "boss", nerve: 68, strain: 38, cls: "keter", moves: [counts("Ready or Not", 14, 1, 2), counts("Seek", 17, 1, 2), counts("Peek", 8, 2, 2), counts("One, Two", 13, 1, 2)] },
};

/** A move's operations: its hit, then the pen's word it says (an enemy's `mech` operation, 11.1 `enemyOp`), then its count. */
function effectOf(m: Move): Op[] {
  const hit: Op = { op: "attack", amount: m.hit, times: m.times };
  const pen: Op[] = m.pen === undefined ? [] : [{ op: "mech", id: PEN, ev: m.pen.ev, n: m.pen.n }];
  const count: Op[] = m.count === undefined ? [] : [{ op: "applyStatus", status: COUNTED, stacks: m.count, target: { sel: "self" } }];
  return [hit, ...pen, ...count];
}

/** A list the table above never leaves empty, as the pattern's type wants it. */
function nonEmpty<T>(xs: readonly T[], what: string): NonEmpty<T> {
  if (xs.length === 0) throw new Error(`${what} is empty`);
  return xs as NonEmpty<T>;
}

/** The enemy definition a thing makes: `beast_<key>`, Act 1's, its moves cycling in the simulation's order. */
export function thingDefOf(key: ThingKey): EnemyDef {
  const t = THINGS[key];
  const actions = nonEmpty(
    t.moves.map((m, i): ActionDef => ({ id: actionId(`${PREFIX}${key}_${i + 1}`), name: m.name, effect: effectOf(m), how: m.how })),
    `${key}'s moves`,
  );
  const data: ThingData = { strain: t.strain, cls: t.cls };
  return {
    id: thingId(key),
    name: t.name,
    acts: [1],
    role: t.role,
    hp: t.nerve,
    pattern: { actions, opener: [], then: { kind: "cycle", order: nonEmpty(actions.map((a) => a.id), `${key}'s order`) }, swaps: [] },
    triggers: [],
    mech: { [PEN]: data },
  };
}

/** The eight, in keys.ts's order. */
export const ENEMIES: readonly EnemyDef[] = THING_KEYS.map(thingDefOf);
