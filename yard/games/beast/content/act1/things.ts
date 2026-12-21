// Act 1's own things (A4, the acts rough, the act-one author, 2026-12-19): the kinds the Deep Cells' story shows and the
// probe's eight do not (story 7.1; bible/story.ts). The eight stay in content/things.ts at the simulation's numbers
// (synthesis 16.1), and every measured fight keeps them (content/keys.ts `FIGHT_KEYS`).
//
// Each is a thing of its own for the art plan, at draft numbers in the eight's band (Act 1's size, synthesis 12.5): a
// small thing's nerve 8 to 19 and push about a third of it; a Hard room's thing about 30 of nerve a room. A thing alone in
// its room (the Thing in the Wall, the Thing in the Old Wing) has about a two-thing room's nerve: at a small thing's,
// the greedy player shut each in on his first turn and lost nothing (scratch join, 40 runs, A4 r1). Every number is a
// draft's; A6 tunes them. Each moves in a fixed cycle the screen shows, a hit or a hit of several, so a player reads
// what comes next from what came before (fights.first-turn: no first move is more than a cold open's).
//
// - The Third Chair: the angry one of the three, bigger than an Office Chair and slower to scare.
// - Left Shoes: forty of them, hopping, in the prize cupboard: many small kicks.
// - The Thing in the Wall: it taps in the padded cell's wall and wants that cell. It hides (synthesis 10): its move is a
//   question mark until a card is aimed at it, and the card that finds it is the answer the player holds (B5.23).
// - The Thing in Gold: the wish-granter of One Wish, Keter, and frightened of him (LN19); its grey hands are the drain's.
// - The Same Thing: one thing standing in two doorways, Side by Side's Hard room; two of it a room, each its own figure
//   of one kind.
// - The Thing in the Old Wing: older than the Site, long grey arms through its bars, Ten Thousand Years' Unknown room.
//
// Keys carry no word of the title and no cast member's name (LN12; test/story.test.ts).

import type { EnemyDef } from "../../../../packages/core/src/index.ts";
import { actionId, enemyId } from "../../../../packages/core/src/index.ts";
import type { ThingData } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { PREFIX } from "../keys.ts";
import type { Thing } from "../things.ts";

/** Act 1's own kinds, by key: the enemy id is `beast_<key>`. */
export const ACT_ONE_THING_KEYS = ["third_chair", "shoes", "tapper", "gold", "twin", "old_wing"] as const;
export type ActOneThingKey = (typeof ACT_ONE_THING_KEYS)[number];
export const actOneThingId = (k: ActOneThingKey) => enemyId(`${PREFIX}${k}`);

type Move = Thing["moves"][number];
const move = (name: string, how: Move["how"], hit: number, times = 1): Move => ({ name, how, hit, times });

/** Each thing as content/things.ts writes the eight: nerve, push, class, its moves in order. Draft numbers (A6). */
export const ACT_ONE_THINGS: Readonly<Record<ActOneThingKey, Thing & { readonly hides?: true }>> = {
  // Two quick wheels and then the big one: 8, 10, 8, 10 a turn alone.
  third_chair: { name: "The Third Chair", role: "regular", nerve: 16, push: 5, cls: "safe", moves: [move("Wheel Round", "club", 4, 2), move("Swivel and Charge", "club", 10)] },
  // Three little kicks, then a stamp: 6 a turn.
  shoes: { name: "Left Shoes", role: "regular", nerve: 9, push: 3, cls: "safe", moves: [move("Kick", "club", 2, 3), move("Stamp", "club", 6)] },
  // A tap, two taps, a knock. It hides, so the first card aimed at it shows which comes next. Alone in its room.
  tapper: { name: "The Thing in the Wall", role: "regular", nerve: 17, push: 5, cls: "euclid", hides: true, moves: [move("Tap", "reach", 3), move("Tap Tap", "reach", 3, 2), move("Knock", "reach", 8)] },
  // A grip, then three touches of gold: 5, 9.
  gold: { name: "The Thing in Gold", role: "regular", nerve: 16, push: 5, cls: "keter", moves: [move("Gilded Grip", "reach", 5), move("Golden Touch", "reach", 3, 3)] },
  // One of two: a step out, a reach from both doorways, a lean through. Two of them a room hit 14, 16 and 22.
  twin: { name: "The Same Thing", role: "elite", nerve: 18, push: 7, cls: "keter", moves: [move("Step Out", "reach", 7), move("Both Doorways", "reach", 4, 2), move("Lean Through", "reach", 11)] },
  // Long arms, then grey fingers: 6, 9. Alone in its room.
  old_wing: { name: "The Thing in the Old Wing", role: "regular", nerve: 24, push: 8, cls: "keter", moves: [move("Long Arms", "reach", 6), move("Grey Fingers", "reach", 3, 3)] },
};

/** The enemy a thing of Act 1 makes: `beast_<key>`, Act 1's, its moves cycling in order. */
export function actOneThingDef(key: ActOneThingKey): EnemyDef {
  const t = ACT_ONE_THINGS[key];
  const actions = t.moves.map((m, i) => ({ id: actionId(`${PREFIX}${key}_${i + 1}`), name: m.name, effect: [{ op: "attack" as const, amount: m.hit, times: m.times }], how: m.how }));
  const [first, ...rest] = actions;
  if (first === undefined) throw new Error(`content/act1/things.ts: ${key} has no move`);
  const data: ThingData = { push: t.push, cls: t.cls, ...(t.hides === true ? { hides: true as const } : {}) };
  return {
    id: actOneThingId(key),
    name: t.name,
    acts: [1],
    role: t.role,
    hp: t.nerve,
    pattern: { actions: [first, ...rest], opener: [], then: { kind: "cycle", order: [first.id, ...rest.map((a) => a.id)] }, swaps: [] },
    triggers: [],
    mech: { [CAGE]: data },
  };
}

/** Act 1's own kinds, in `ACT_ONE_THING_KEYS`' order. */
export const ACT_ONE_ENEMIES: readonly EnemyDef[] = ACT_ONE_THING_KEYS.map(actOneThingDef);
