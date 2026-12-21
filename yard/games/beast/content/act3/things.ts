// Act 3's things (A4, the acts rough, the act-three author, 2026-12-19): every kind the Yard's story shows (story 7.3;
// bible/story.ts `act3`), its last boss among them (LN196, LN197). None of the probe's eight stands in the Yard: each
// room's things are its own, each a figure of its own for the art plan (`ACT_THREE_CAST` in act3/index.ts).
//
// Numbers are drafts (A6 tunes them), at Act 3's size (synthesis 12.5; players/sizes.ts `ACT_SIZES[3]`): a thing's nerve
// and push 1.7 times the Act 1 thing it is drawn from, its hits three tenths harder, rounded. Each line's comment names
// that Act 1 base (content/things.ts, the simulation's eight at Act 1's size). The boss grows as his rooms (1.7) and
// counts by two (12.5). Read as rooms against the reference's growth (enemies.reference-ratio; research
// reference-matched-figures 5), measured on the probe's Act 1 (2026-12-19): a plain room's whole nerve, its waves
// included, grows from a median 24 to 84 (3.5 times; the reference's plain fights 3.1), its first turn's hits from 12 to
// 22 (1.8 times) and one thing's heaviest hit from 7 to 12 (the reference's 2.8): the hits grow less than the
// reference's, as 12.5 has them, and the heads more. A Hard room's nerve grows 2.3 times (the reference's 2.9).
//
// Every move hits, so no turn of a thing is idle (content.boss-threatens), and each thing's first move is its lightest,
// so the opening hand's Block answers the first turn (fights.first-turn). Each moves in a fixed cycle the screen shows.
//
// - Kennel Dog: the Site's tracking dogs, up on their back legs, far too many teeth (the cold open, the kennels).
// - Shutter Crawler: flat things that come up under the loading dock's shutters.
// - Fence Walker: long thin stilt-legged things that step over the fence like a garden wall.
// - Floodlight Moth: moths as big as cars, battering the floodlights.
// - Storm Drain Arm: long grey arms up out of a storm drain as wide as a car.
// - Gatehouse Guard: the last guards, told the Beast is the worst thing in the yard; Cut the Bars as the Night Guard's.
// - The Extra Dog: the one too many when the kennels are counted back in; it sits in the yard and waits.
// - The Thing up the Flagpole: a hundred arms round the top of the pole, shaking (dread-6, afraid of him: LN19).
// - The Thing from the Bottom: the biggest and oldest thing in the Site, caught on the road (the bible's `runner`).
// - The Site Van: a van in the motor pool that started its own engine, pointed at the gate (Hard).
// - The Tall Thing: as tall as the floodlight poles, keeping very still (dread-5); it hides (synthesis 10) (Hard).
// - The Fog: a fog over the yard that the guards walked into (Hard; story 5.3, the one thing his cheer does not undo).
// - SCP-3125 (LN196): the last boss. It hides, and on a turn no card is aimed at it, it forgets him a little (12.4):
//   every move carries `forget`, never more than the starter lands on one thing in a turn (cage.check). It counts by two.
//
// Keys carry no word of the title and no cast member's name (LN12; test/story.test.ts). Enemy ids are `beast_a3_<key>`.

import type { ActionDef, EnemyDef, EnemyId, HowDone, NonEmpty, Op } from "../../../../packages/core/src/index.ts";
import { actionId, enemyId } from "../../../../packages/core/src/index.ts";
import type { CageEnemyEv, ThingClass, ThingData } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { PREFIX } from "../keys.ts";

/** Act 3's kinds, by key: the enemy id is `beast_a3_<key>`. */
export const ACT_THREE_THING_KEYS = [
  "kennel_dog", "crawler", "fence_walker", "big_moth", "storm_arm", "gate_guard", "extra_dog", "pole", "runner", "van", "tall", "fog", "scp_3125",
] as const;
export type ActThreeThingKey = (typeof ACT_THREE_THING_KEYS)[number];
export const actThreeThingId = (k: ActThreeThingKey): EnemyId => enemyId(`${PREFIX}a3_${k}`);

/** One move: its name, how it hits, its hit and how many times, and the cage's word it also says, if any. */
type Move = { readonly name: string; readonly how: HowDone; readonly hit: number; readonly times: number; readonly cage?: { readonly ev: CageEnemyEv; readonly n: number } };

/** A thing as content/things.ts writes the eight: nerve, push, class, its moves in order, whether it hides, its count. */
export type ActThreeThing = {
  readonly name: string;
  readonly role: "regular" | "elite" | "boss";
  readonly nerve: number;
  readonly push: number;
  readonly cls: ThingClass;
  readonly moves: NonEmpty<Move>;
  readonly hides?: true;
  readonly counts?: number;
};

const move = (name: string, how: HowDone, hit: number, times = 1, cage?: Move["cage"]): Move => (cage === undefined ? { name, how, hit, times } : { name, how, hit, times, cage });

/** What SCP-3125 forgets of the Fright on it at a move no card was aimed at it before (12.4). Draft (A6). */
export const FORGETS = 8;

/** Each thing, with its Act 1 base: nerve and push times 1.7, hits times 1.3, rounded. Draft numbers (A6). */
export const ACT_THREE_THINGS: Readonly<Record<ActThreeThingKey, ActThreeThing>> = {
  // Drain Hands' build (10/4; 3x2, 7): 4 twice, then 9.
  kennel_dog: { name: "Kennel Dog", role: "regular", nerve: 17, push: 7, cls: "euclid", moves: [move("Snap", "bite", 4, 2), move("Lunge", "bite", 9)] },
  // Office Chair's (8/3; 5, 5), wider: 6, then a grab at each ankle.
  crawler: { name: "Shutter Crawler", role: "regular", nerve: 14, push: 5, cls: "safe", moves: [move("Squeeze Under", "reach", 6), move("Grab an Ankle", "reach", 4, 2)] },
  // Night Guard's (14/5; 6, 9) without the cut: a step over, then a stab down from the top of the fence.
  fence_walker: { name: "Fence Walker", role: "regular", nerve: 24, push: 9, cls: "euclid", moves: [move("Step Over", "club", 8), move("Stab Down", "club", 12)] },
  // Hall Moth's (8/4; 4, 6), a car's size (12/5): 5, then 9.
  big_moth: { name: "Floodlight Moth", role: "regular", nerve: 20, push: 9, cls: "safe", moves: [move("Batter", "fist", 5), move("Dive at the Light", "fist", 9)] },
  // Drain Hands' (12/4; 4, 3x3): one grab, then feeling about three times.
  storm_arm: { name: "Storm Drain Arm", role: "regular", nerve: 20, push: 7, cls: "euclid", moves: [move("Grab", "reach", 5), move("Feel About", "reach", 4, 3)] },
  // Night Guard's (14/5; 6, 9 and 2 bars cut): 8, then 12 and 3 bars off the cage (within the starter's 18, section 9).
  gate_guard: { name: "Gatehouse Guard", role: "regular", nerve: 24, push: 9, cls: "euclid", moves: [move("Baton", "club", 8), move("Cut the Bars", "club", 12, 1, { ev: "cut", n: 3 })] },
  // Rat Swarm's (19/7; 3x3, 5): it sits and stares, then fetches three times.
  extra_dog: { name: "The Extra Dog", role: "regular", nerve: 32, push: 12, cls: "euclid", moves: [move("Sit and Stare", "bite", 7), move("Fetch", "bite", 4, 3)] },
  // Rat Swarm's (19/7; 3x3, 5), shaking: three arms, then four.
  pole: { name: "The Thing up the Flagpole", role: "regular", nerve: 32, push: 12, cls: "keter", moves: [move("Shake the Pole", "reach", 4, 3), move("A Hundred Arms", "reach", 3, 4)] },
  // Between Rat Swarm and the Thing with a Thousand Eyes (26/10; 5, 3x3, 9): the biggest thing in the Site, on the road.
  runner: { name: "The Thing from the Bottom", role: "regular", nerve: 44, push: 17, cls: "keter", moves: [move("Squeeze Past", "reach", 6), move("Roll Over", "reach", 4, 3), move("Wall of Hide", "reach", 12)] },
  // The Hall Monitor's (34/13; 11, 6, 14), its raise last: it revs, flashes, and runs them down.
  van: { name: "The Site Van", role: "elite", nerve: 58, push: 22, cls: "euclid", moves: [move("Rev the Engine", "club", 7), move("Headlights", "club", 10), move("Run Them Down", "club", 18)] },
  // The Thing with a Thousand Eyes' (29/11; 8, 5, 11), and it hides: still, then a lean, then it falls on you.
  tall: { name: "The Tall Thing", role: "elite", nerve: 49, push: 19, cls: "keter", hides: true, moves: [move("Keep Very Still", "reach", 6), move("Lean Over", "reach", 10), move("Fall on You", "reach", 16)] },
  // The Hall Monitor's (34/13; 11, 6, 14): it rolls in, closes round, and swallows the light.
  fog: { name: "The Fog", role: "elite", nerve: 58, push: 22, cls: "keter", moves: [move("Roll In", "reach", 4, 3), move("Close Round", "reach", 10), move("Swallow the Light", "reach", 17)] },
  // The Counting Man's (68/23; 6, 8, 4x2, 14; counts 1), grown as his rooms (1.7) and counting by two (12.5). It hides,
  // and every move forgets (12.4). The move names are the story's: "You have not seen me." from every speaker.
  scp_3125: {
    name: "SCP-3125",
    role: "boss",
    nerve: 116,
    push: 39,
    cls: "keter",
    hides: true,
    counts: 2,
    moves: [
      move("It Comes", "reach", 8, 1, { ev: "forget", n: FORGETS }),
      move("Unseen", "reach", 10, 1, { ev: "forget", n: FORGETS }),
      move("Out of Mind", "reach", 5, 2, { ev: "forget", n: FORGETS }),
      move("Every Speaker", "reach", 18, 1, { ev: "forget", n: FORGETS }),
    ],
  },
};

/** A move's operations: its hit, then the cage's word it says (an enemy's `mech` operation, 13.1 `enemyOp`). */
function effectOf(m: Move): Op[] {
  const hit: Op = { op: "attack", amount: m.hit, times: m.times };
  return m.cage === undefined ? [hit] : [hit, { op: "mech", id: CAGE, ev: m.cage.ev, n: m.cage.n } as Op];
}

/** The enemy a thing of Act 3 makes: `beast_a3_<key>`, Act 3's, its moves cycling in order. */
export function actThreeThingDef(key: ActThreeThingKey): EnemyDef {
  const t = ACT_THREE_THINGS[key];
  const [first, ...rest] = t.moves.map((m, i): ActionDef => ({ id: actionId(`${PREFIX}a3_${key}_${i + 1}`), name: m.name, effect: effectOf(m), how: m.how }));
  const actions: NonEmpty<ActionDef> = [first!, ...rest];
  const data: ThingData = { push: t.push, cls: t.cls, ...(t.hides === true ? { hides: true as const } : {}), ...(t.counts === undefined ? {} : { counts: t.counts }) };
  return {
    id: actThreeThingId(key),
    name: t.name,
    acts: [3],
    role: t.role,
    hp: t.nerve,
    pattern: { actions, opener: [], then: { kind: "cycle", order: [actions[0].id, ...actions.slice(1).map((a) => a.id)] }, swaps: [] },
    triggers: [],
    mech: { [CAGE]: data },
  };
}

/** Act 3's kinds, in `ACT_THREE_THING_KEYS`' order. */
export const ACT_THREE_ENEMIES: readonly EnemyDef[] = ACT_THREE_THING_KEYS.map(actThreeThingDef);
