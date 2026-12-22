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
// The Hard rooms (A4 r3, the act-one author, 2026-12-21; LN703, the owner: "The elites really should be famous/popular
// SCPs! ... Obviously these should scale in power; you're probably not taking on 682 in Act 1!"): three entries of the
// SCP Wiki (credited in bible/story.ts `strings`), each with what it is known for as its rule in the fight, at about the
// nerve of the Hard rooms they replace (A Thousand Eyes, The Hall Monitor, Side by Side: 36 to 48 a room). SCP-173 is
// the one before the middle room (LN716: "SCP-173 early"; LN729, LN730), the smallest:
// - SCP-173: it moves only while nobody is looking at it. A card aimed at it takes its next move (`still`), as a prize
//   does; a turn it is not looked at, it closes in and snaps. Euclid, as the wiki has it. Two Hall Moths with it.
// - SCP-096: nobody may see its face. Each card aimed at it makes every hit after it 2 harder (`shy`, its count), so
//   noise is the way to frighten it; Lose Count answers it as it answers the boss. Euclid. A night guard with it.
// - SCP-1048, the bear that builds bears: it builds one, then another (calls, each once), and its bears are small, soft
//   and many. Keter. A bear it built is with it from the start.
// The Same Thing of Side by Side is a plain fight's thing now (no longer Hard). The eyes and the Hall Monitor stay in
// content/things.ts, in the probe's two Hard fights, which no map deals (content/act1/index.ts, kind `probe`).
//
// Keys carry no word of the title and no cast member's name (LN12; test/story.test.ts).

import type { ActionDef, EnemyDef, Op, TraitDef } from "../../../../packages/core/src/index.ts";
import { actionId, enemyId } from "../../../../packages/core/src/index.ts";
import type { ThingData } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { PREFIX } from "../keys.ts";
import type { Thing } from "../things.ts";

/** Act 1's own kinds, by key: the enemy id is `beast_<key>`. */
export const ACT_ONE_THING_KEYS = ["third_chair", "shoes", "tapper", "gold", "twin", "old_wing", "scp_173", "scp_096", "scp_1048", "bear"] as const;
export type ActOneThingKey = (typeof ACT_ONE_THING_KEYS)[number];
export const actOneThingId = (k: ActOneThingKey) => enemyId(`${PREFIX}${k}`);

type Move = Thing["moves"][number];
const move = (name: string, how: Move["how"], hit: number, times = 1): Move => ({ name, how, hit, times });
/** A move that brings the case's nth call in (`mech.cage.calls`, each once) and hits nothing. */
const builds = (name: string, nth: number): Move => ({ name, how: "fist", hit: 0, times: 1, cage: { ev: "call", n: nth } });

/** A thing of Act 1: content/things.ts's shape, with an opener run once before the cycle and the SCPs' rules. */
type ActOneThing = Thing & { readonly hides?: true; readonly opener?: readonly Move[]; readonly still?: true; readonly shy?: number };

/** Each thing as content/things.ts writes the eight: nerve, push, class, its moves in order. Draft numbers (A6). */
export const ACT_ONE_THINGS: Readonly<Record<ActOneThingKey, ActOneThing>> = {
  // Two quick wheels and then the big one: 8, 10, 8, 10 a turn alone.
  third_chair: { name: "The Third Chair", role: "regular", nerve: 16, push: 5, cls: "safe", moves: [move("Wheel Round", "club", 4, 2), move("Swivel and Charge", "club", 10)] },
  // Three little kicks, then a stamp: 6 a turn. What it asks is in mechanics/cage/foes/shoes.ts (2026-12-22).
  shoes: { name: "Left Shoes", role: "regular", nerve: 9, push: 3, cls: "safe", moves: [move("Kick", "club", 2, 3), move("Stamp", "club", 6)] },
  // A tap, two taps, a knock. It hides, so the first card aimed at it shows which comes next. Alone in its room.
  tapper: { name: "The Thing in the Wall", role: "regular", nerve: 17, push: 5, cls: "euclid", hides: true, moves: [move("Tap", "reach", 3), move("Tap Tap", "reach", 3, 2), move("Knock", "reach", 8)] },
  // A grip, then two touches of gold: 5, 6, and more for each wish he spends (mechanics/cage/foes/gold.ts, 2026-12-22).
  gold: { name: "The Thing in Gold", role: "regular", nerve: 16, push: 5, cls: "keter", moves: [move("Gilded Grip", "reach", 5), move("Golden Touch", "reach", 3, 2)] },
  // One of two: a step out, a reach from both doorways, a lean through. Two of them a room hit 14, 16 and 22. A plain
  // fight's since A4 r3, as the Barricade's three guards are (42 of nerve, 18 to 27 a turn).
  twin: { name: "The Same Thing", role: "regular", nerve: 18, push: 7, cls: "keter", moves: [move("Step Out", "reach", 7), move("Both Doorways", "reach", 4, 2), move("Lean Through", "reach", 11)] },
  // Long arms, then grey fingers: 6, 9. Alone in its room.
  old_wing: { name: "The Thing in the Old Wing", role: "regular", nerve: 24, push: 8, cls: "keter", moves: [move("Long Arms", "reach", 6), move("Grey Fingers", "reach", 3, 3)] },
  // SCP-173 (LN703, LN716): a scrape closer, then the snap. 6, 14; a card aimed at it each turn keeps it still. Measured
  // (A4 r3, dev seeds, from full health): the reference player loses about 7 with the starter (A Thousand Eyes, 6), a
  // player who never aims about 11 (the eyes, 9).
  scp_173: { name: "SCP-173", role: "elite", nerve: 26, push: 10, cls: "euclid", still: true, moves: [move("Scrape Closer", "reach", 6), move("Snap", "reach", 14)] },
  // SCP-096 (LN703): it sobs into its hands, wails, then runs at whoever looked. 4, 7, 12, each 2 more for every look.
  scp_096: { name: "SCP-096", role: "elite", nerve: 34, push: 13, cls: "euclid", shy: 2, moves: [move("Sob", "reach", 4), move("Wail", "reach", 7), move("Run at You", "reach", 12)] },
  // SCP-1048 (LN703): it builds a bear, hugs, builds another, then waves and hugs round and round. 0, 8, 0, then 3x2, 8.
  // Measured as SCP-173 is: the reference player loses about 11 with the starter, 13 with the plain-cover deck.
  scp_1048: {
    name: "SCP-1048", role: "elite", nerve: 30, push: 11, cls: "keter",
    opener: [builds("Build a Bear", 0), move("Big Hug", "fist", 8), builds("Build Another", 1)],
    moves: [move("Wave Hello", "fist", 3, 2), move("Big Hug", "fist", 8)],
  },
  // A bear SCP-1048 built: a small soft thing, a squeeze, then a hug. 3, 5.
  bear: { name: "Little Bear", role: "regular", nerve: 8, push: 3, cls: "safe", moves: [move("Squeeze", "fist", 3), move("Hug", "fist", 5)] },
};

/** A move's operations: its hit, if any, then the cage's word it says (a build is a call and hits nothing). */
function effectOf(m: Move): Op[] {
  const out: Op[] = m.hit > 0 ? [{ op: "attack", amount: m.hit, times: m.times }] : [];
  if (m.cage !== undefined) out.push({ op: "mech", id: CAGE, ev: m.cage.ev, n: m.cage.n } as Op);
  return out;
}

/** The enemy a thing of Act 1 makes: `beast_<key>`, Act 1's, its opener once and its moves cycling in order. */
export function actOneThingDef(key: ActOneThingKey): EnemyDef {
  const t = ACT_ONE_THINGS[key];
  const all = [...(t.opener ?? []), ...t.moves];
  const actions = all.map((m, i): ActionDef => ({ id: actionId(`${PREFIX}${key}_${i + 1}`), name: m.name, effect: effectOf(m), ...(m.hit > 0 ? { how: m.how } : {}) }));
  const [first, ...rest] = actions;
  if (first === undefined) throw new Error(`content/act1/things.ts: ${key} has no move`);
  const opened = t.opener?.length ?? 0;
  const [head, ...tail] = actions.slice(opened);
  if (head === undefined) throw new Error(`content/act1/things.ts: ${key} has no move after its opener`);
  const data: ThingData = {
    push: t.push,
    cls: t.cls,
    ...(t.hides === true ? { hides: true as const } : {}),
    ...(t.still === true ? { still: true as const } : {}),
    ...(t.shy === undefined ? {} : { shy: t.shy }),
  };
  // What each famous SCP is known for, in its own hover (mechanics/cage/words.ts `cage.still`, `cage.shy`). Regression
  // (the first player's order, 2026-12-22): its hover told its moves and not the rule that stops or changes them.
  const traits: TraitDef[] = [
    ...(t.still === true ? [{ id: `${PREFIX}${key}_still`, name: "Keep looking", says: "It can't move while you look at it. Aim a card at it, and it loses its next move. A card's Loud alone is not a look." }] : []),
    ...(t.shy === undefined ? [] : [{ id: `${PREFIX}${key}_shy`, name: "Don't look", says: `Each card you aim at it makes every hit it makes after that ${t.shy} harder. A card's Loud alone is not a look.` }]),
  ];
  return {
    id: actOneThingId(key),
    name: t.name,
    acts: [1],
    role: t.role,
    ...(traits.length === 0 ? {} : { traits }),
    hp: t.nerve,
    pattern: { actions: [first, ...rest], opener: actions.slice(0, opened).map((a) => a.id), then: { kind: "cycle", order: [head.id, ...tail.map((a) => a.id)] }, swaps: [] },
    triggers: [],
    mech: { [CAGE]: data },
  };
}

/** Act 1's own kinds, in `ACT_ONE_THING_KEYS`' order. */
export const ACT_ONE_ENEMIES: readonly EnemyDef[] = ACT_ONE_THING_KEYS.map(actOneThingDef);
