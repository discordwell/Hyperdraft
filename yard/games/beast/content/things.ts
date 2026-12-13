// The probe pack's things (T4 unit pack, round 2): the simulation's eight kinds (docs/yard/beast/mechanic/synthesis.md
// 16.1; synthesis/sim.py `FOES`, round 5) at Act 1's size. A thing's nerve is the enemy's `hp`; its push and class are
// its `mech.cage` (types.ts `ThingData`). Its push is the simulation's: its weight times `WMUL` (0.6), rounded, about a
// third of its nerve (2.1). Its moves are the simulation's hits, v0.5's less a fifth, in order, cycling.
//
// Two things say a word to the cage beside their hit. The night guard's second move cuts 2 bars (12.1: "a guard's Cut
// the Bars takes bars off the cage"), under section 9's line: no move cuts more bars a turn than the starter's three
// Put Up Bars put up. The Counting Man counts (12.4): his data's `counts` is 1, and the cage writes the count, at each
// turn's start, for every move of the turn before, a move a prize took included (LN249; types.ts `ThingData`). So no
// move of his carries a count operation, which core's `hesitate` would skip with the move.
//
// None of the eight hides by its own data: a room's hiders are its case's (content/fights.ts). None is the Porter or
// SCP-3125: those and their words (`open`, `forget`) are A4's. Round 1's pen numbers and the Counting Man's v0.5 ramp
// are under the tag beast-v0.5 (LN186).
//
// Names are the story's (story 7.1, 12; bible/story.ts); keys are keys.ts's, with no word of the title (LN12). Three
// moves are renamed from round 1: the Hall Monitor's heaviest is Detention (round 1's "Shut the Door" named the cage's
// own door, which no move of his touches now, beside the card Slam the Door), and the Office Chair's Swivel and the
// Counting Man's Here I Come replace "Ram" and "Ready or Not", which are SCP Wiki entry titles (`titles.py check` on
// docs/yard/beast/research; LN12 (2)).

import type { ActionDef, EnemyDef, HowDone, NonEmpty, Op } from "../../../packages/core/src/index.ts";
import { actionId } from "../../../packages/core/src/index.ts";
import type { CageEnemyEv, ThingClass, ThingData } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";
import type { ThingKey } from "./keys.ts";
import { PREFIX, THING_KEYS, thingId } from "./keys.ts";

/** One move: its name, how it hits, its hit and how many times, and the cage's word it also says, if any. */
type Move = { readonly name: string; readonly how: HowDone; readonly hit: number; readonly times: number; readonly cage?: { readonly ev: CageEnemyEv; readonly n: number } };

/** A thing as the simulation writes it (`Foe`): nerve, push, class, its hits in order, and the boss's count. */
export type Thing = {
  readonly name: string;
  readonly role: "regular" | "elite" | "boss";
  readonly nerve: number;
  readonly push: number;
  readonly cls: ThingClass;
  readonly moves: readonly Move[];
  readonly counts?: number;
};

const move = (name: string, how: HowDone, hit: number, times = 1, cage?: Move["cage"]): Move => (cage === undefined ? { name, how, hit, times } : { name, how, hit, times, cage });

/** sim.py `FOES`, round 5: nerve and push at Act 1's size, the hits in order (16.1). */
export const THINGS: Readonly<Record<ThingKey, Thing>> = {
  moth: { name: "Hall Moth", role: "regular", nerve: 8, push: 4, cls: "safe", moves: [move("Batter", "fist", 4), move("Dive at the Light", "fist", 6)] },
  chair: { name: "Office Chair", role: "regular", nerve: 8, push: 3, cls: "safe", moves: [move("Roll Into", "club", 5), move("Swivel", "club", 5)] },
  guard: { name: "Night Guard", role: "regular", nerve: 14, push: 5, cls: "euclid", moves: [move("Baton", "club", 6), move("Cut the Bars", "club", 9, 1, { ev: "cut", n: 2 })] },
  hands: { name: "Drain Hands", role: "regular", nerve: 10, push: 4, cls: "euclid", moves: [move("Grab", "reach", 3, 2), move("Pull Under", "reach", 7)] },
  rats: { name: "Rat Swarm", role: "regular", nerve: 19, push: 7, cls: "euclid", moves: [move("Swarm", "bite", 3, 3), move("Gnaw", "bite", 5)] },
  eyes: { name: "The Thing with a Thousand Eyes", role: "elite", nerve: 29, push: 11, cls: "keter", moves: [move("Stare", "reach", 8), move("Blink", "reach", 5), move("Glare", "reach", 11)] },
  monitor: { name: "The Hall Monitor", role: "elite", nerve: 34, push: 13, cls: "keter", moves: [move("Patrol", "fist", 11), move("Hall Pass", "fist", 6), move("Detention", "fist", 14)] },
  counting: {
    name: "The Counting Man",
    role: "boss",
    nerve: 68,
    push: 23,
    cls: "keter",
    moves: [move("Here I Come", "reach", 6), move("Seek", "reach", 8), move("Peek", "reach", 4, 2), move("One, Two", "reach", 14)],
    counts: 1,
  },
};

/** A move's operations: its hit, then the cage's word it says (an enemy's `mech` operation, 13.1 `enemyOp`). */
function effectOf(m: Move): Op[] {
  const hit: Op = { op: "attack", amount: m.hit, times: m.times };
  return m.cage === undefined ? [hit] : [hit, { op: "mech", id: CAGE, ev: m.cage.ev, n: m.cage.n } as Op];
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
  const data: ThingData = { push: t.push, cls: t.cls, ...(t.counts === undefined ? {} : { counts: t.counts }) };
  return {
    id: thingId(key),
    name: t.name,
    acts: [1],
    role: t.role,
    hp: t.nerve,
    pattern: { actions, opener: [], then: { kind: "cycle", order: nonEmpty(actions.map((a) => a.id), `${key}'s order`) }, swaps: [] },
    triggers: [],
    mech: { [CAGE]: data },
  };
}

/** The eight, in keys.ts's order. */
export const ENEMIES: readonly EnemyDef[] = THING_KEYS.map(thingDefOf);
