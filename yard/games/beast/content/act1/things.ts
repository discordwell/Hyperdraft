// Act 1's own things (A4, the acts rough, the act-one author, 2026-12-19): the kinds the Deep Cells' story shows and the
// probe's eight do not (story 7.1; bible/story.ts). The eight stay in content/things.ts at the simulation's numbers
// (synthesis 16.1), and every measured fight keeps them (content/keys.ts `FIGHT_KEYS`).
//
// Each is a thing of its own for the art plan, at draft numbers in the eight's band (Act 1's size, synthesis 12.5): a
// small thing's nerve 8 to 19 and push about a third of it; a Hard room's thing about 30 of nerve a room. A thing alone in
// its room (SCP-650, SCP-4975) has about a two-thing room's nerve: at a small thing's,
// the greedy player shut each in on his first turn and lost nothing (scratch join, 40 runs, A4 r1). Every number is a
// draft's; A6 tunes them. Each moves in a fixed cycle the screen shows, a hit or a hit of several, so a player reads
// what comes next from what came before (fights.first-turn: no first move is more than a cold open's).
//
// - The Fox Breacher: the one of the three that stands and waits, bigger than an Researcher and slower to scare.
// - SCP-966: forty of them, hopping, in the prize cupboard: many small kicks.
// - SCP-650: it taps in the padded cell's wall and wants that cell, and walks in by itself after a turn
//   without a sound. It hid until 2026-12-22, when its question took that place.
// - SCP-738: the wish-granter of One Wish, Keter, and frightened of him (LN19); its grey hands are the drain's.
// - SCP-303: one thing standing in two doorways, Side by Side's Hard room; two of it a room, each its own figure
//   of one kind.
// - SCP-4975: older than the Site, long grey arms through its bars, Ten Thousand Years' Unknown room.
//
// The Hard rooms (A4 r3, the act-one author, 2026-12-21; LN703, the owner: "The elites really should be famous/popular
// SCPs! ... Obviously these should scale in power; you're probably not taking on 682 in Act 1!"): three entries of the
// SCP Wiki (credited in bible/story.ts `strings`), each with what it is known for as its rule in the fight, at about the
// nerve of the Hard rooms they replace (A Thousand Eyes, The Hall Monitor, Side by Side: 36 to 48 a room). SCP-173 is
// the one before the middle room (LN716: "SCP-173 early"; LN729, LN730), the smallest:
// - SCP-173: it moves only while nobody is looking at it (mechanics/cage/foes/scp_173.ts): the third card in a row that is not
//   aimed at it brings its one blow, at once (2026-12-25, the owner's rule). Euclid, as the wiki has it.
// - SCP-096: nobody may see its face. It sobs until a card is aimed at it, and then runs at him every turn
//   (mechanics/cage/foes/scp_096.ts), so noise is the way to frighten it. Euclid. Two Site Security with it.
// - SCP-1048, the bear that builds bears: it builds one, then another (calls, each once), and its bears are small, soft
//   and many. Keter. A bear it built is with it from the start.
// SCP-303 of Side by Side is a plain fight's thing now (no longer Hard). The eyes and the Hall Monitor stay in
// content/things.ts, in the probe's two Hard fights, which no map deals (content/act1/index.ts, kind `probe`).
//
// Keys carry no word of the title and no cast member's name (LN12; test/story.test.ts).

import type { ActionDef, EnemyDef, Op } from "../../../../packages/core/src/index.ts";
import { actionId, enemyId } from "../../../../packages/core/src/index.ts";
import { BLAST } from "../../mechanics/cage/foes/penguin.ts";
import { RUNS, SOBS } from "../../mechanics/cage/foes/scp_096.ts";
import { STANDS } from "../../mechanics/cage/foes/scp_173.ts";
import { EACH_LOUD } from "../../mechanics/cage/foes/scp_939.ts";
import type { ThingData } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { PREFIX } from "../keys.ts";
import type { Thing } from "../things.ts";
import { AT_THE_FIRST, windUpOf } from "../things.ts";

/** Act 1's own kinds, by key: the enemy id is `beast_<key>`. */
const ACT_ONE_THING_KEYS = ["third_chair", "shoes", "tapper", "gold", "twin", "old_wing", "scp_173", "scp_096", "scp_1048", "bear", "scp_939", "scp_2006", "captain", "balloons", "hut", "gorilla", "king", "pin", "lizard", "penguin", "scout", "squonk"] as const;
export type ActOneThingKey = (typeof ACT_ONE_THING_KEYS)[number];
export const actOneThingId = (k: ActOneThingKey) => enemyId(`${PREFIX}${k}`);

type Move = Thing["moves"][number];
const move = (name: string, how: Move["how"], hit: number, times = 1): Move => ({ name, how, hit, times });
/** A move that brings the case's nth call in (`mech.cage.calls`, each once) and hits nothing. */
const builds = (name: string, nth: number): Move => ({ name, how: "fist", hit: 0, times: 1, cage: { ev: "call", n: nth } });

/** A thing of Act 1: content/things.ts's shape, with an opener run once before the cycle, and `besides`, the moves only its own rule puts in (mechanics/cage/foes `puts`). */
type ActOneThing = Thing & { readonly hides?: true; readonly opener?: readonly Move[]; readonly besides?: readonly Move[]; /** Each of its moves hits once for each of these. */ readonly each?: typeof EACH_LOUD };

/** Each thing as content/things.ts writes the eight: nerve, push, class, its moves in order. Draft numbers (A6). */
export const ACT_ONE_THINGS: Readonly<Record<ActOneThingKey, ActOneThing>> = {
  // Two quick wheels and then the big one: 8, 10, 8, 10 a turn alone.
  third_chair: { name: "Fox Breacher", role: "regular", nerve: 16, push: 5, cls: "safe", moves: [move("Elbow, Elbow", "club", 4, 2), move("Swing the Ram", "club", 10)], winds: ["Take a Run-up", "Straight at You"], long: true },
  // Three little kicks, then a stamp: 6 a turn. What it asks is in mechanics/cage/foes/shoes.ts (2026-12-22).
  shoes: { name: "SCP-966", role: "regular", nerve: 9, push: 3, cls: "safe", moves: [move("Scratch", "club", 2, 3), move("Bite", "club", 6)], winds: ["Breathe on Your Neck", "Both Hands"], waits: true, long: true },
  // A tap, two taps, a knock. Alone in its room. More nerve than a shout gets through in two turns, for a turn without a
  // sound brings it in by itself (mechanics/cage/foes/tapper.ts). Beside another it stands a turn, and then hits for the first two.
  tapper: { name: "SCP-650", role: "regular", nerve: 36, push: 10, cls: "euclid", moves: [move("Lean Over You", "reach", 3), move("Turn Up Twice", "reach", 3, 2), move("An Inch from Your Nose", "reach", 8)], winds: ["Stand Quite Still", "Right Behind You"] },
  // A grip, then two touches of gold: 5, 6, and more for each wish he spends (mechanics/cage/foes/gold.ts, 2026-12-22).
  gold: { name: "SCP-738", role: "regular", nerve: 16, push: 5, cls: "keter", moves: [move("Small Print", "reach", 5), move("Sign Here, and Here", "reach", 3, 2)], winds: ["Fill In the Form", "Read You the Small Print"] },
  // One of two: a step out, a reach from both doorways, a lean through. Two of them a room hit 12, 12 and 18: a little
  // less than the 14, 16 and 22 of before their question (mechanics/cage/foes/twin.ts; 2026-12-22). A plain fight's since
  // A4 r3, as the Barricade's three guards were (42 of nerve, 18 to 27 a turn).
  twin: { name: "SCP-303", role: "regular", nerve: 18, push: 7, cls: "keter", moves: [move("Step Out", "reach", 6), move("Both Doorways", "reach", 3, 2), move("Lean Through", "reach", 9)], winds: ["Look Round the Door", "Out of Both Doorways"], long: true },
  // Long arms, then grey fingers: 6, 9. Alone in its room.
  old_wing: { name: "SCP-4975", role: "regular", nerve: 24, push: 8, cls: "keter", moves: [move("Long Arms", "reach", 6), move("Peck, Peck, Peck", "reach", 3, 3)], winds: ["Click, Click", "The Clicking Stops"], long: true },
  // SCP-173 (LN703, LN716): nothing on its own turn. Its one blow comes in the middle of his (mechanics/cage/foes/scp_173.ts, 2026-12-25).
  // Its nerve was 26: it broke in two turns, with the three D-Class behind it, before the bars for all of them could stand, and what
  // that cost was the room's whole price. Counted on Hard with decks of real runs, in health, for a quick player and for the strongest:
  // 16.5 and 15.1 at 26, 12.5 and 11.0 at 34, where SCP-096's room costs 13.4 and 15.1 and SCP-1048's 9.5 and 8.3.
  scp_173: { name: "SCP-173", role: "elite", nerve: 34, push: 10, cls: "euclid", moves: [move(STANDS, "reach", 0)] },
  // SCP-096 (LN703): it sobs into its hands, from turn two, and runs at whoever looked (mechanics/cage/foes/scp_096.ts;
  // 2026-12-22). 4, 7, 12 before, and 2 more for every look.
  scp_096: { name: "SCP-096", role: "elite", nerve: 34, push: 13, cls: "euclid", moves: [move("Sob", "reach", SOBS)], besides: [move(RUNS.move, "reach", RUNS.hit)], waits: "Hide Its Face", late: true },
  // SCP-1048 (LN703): it builds a bear, hugs, builds another, then waves and hugs round and round. 0, 8, 0, then 3x2, 8.
  // Measured as SCP-173 is: the reference player loses about 11 with the starter, 13 with the plain-cover deck.
  scp_1048: {
    name: "SCP-1048", role: "elite", nerve: 30, push: 11, cls: "keter",
    opener: [builds("Build a Bear", 0), move("Big Hug", "fist", 8), builds("Build Another", 1)],
    moves: [move("Wave Hello", "fist", 3, 2), move("Big Hug", "fist", 8)],
  },
  // A bear SCP-1048 built: a small soft thing, a squeeze, then a hug. 3, 5.
  bear: { name: "Little Bear", role: "regular", nerve: 8, push: 3, cls: "safe", moves: [move("Squeeze", "fist", 3), move("Hug", "fist", 5)], winds: ["Wave at You", "Hug Your Leg"], long: true },
  // SCP-939, the act's second boss (2026-12-24): as big as the Grey Man, and it bites once for each Loud card he plays in the
  // turn (mechanics/cage/foes/scp_939.ts), so what is written here is one bite.
  scp_939: { name: "SCP-939", role: "boss", nerve: 68, push: 23, cls: "keter", offAir: AT_THE_FIRST, moves: [move("Follow Your Voice", "bite", 10), move("Come Closer", "bite", 10), move("Bite Down", "bite", 12)], each: EACH_LOUD },
  // SCP-2006, the act's third boss (2026-12-24): a card it has seen before frightens it half as much (mechanics/cage/foes/
  // scp_2006.ts), so its fight is long enough for a deck to come round to the same cards: with less nerve than this it was over
  // before one did, and a thin deck paid no more than a wide one. It hits every turn, a little and then more, and both of them
  // harder each time round: 5, 9, 7, 13, 9, 17, then 11 and 21, so the turns a thin deck needs more are the dear ones.
  scp_2006: {
    name: "SCP-2006", role: "boss", nerve: 118, push: 23, cls: "keter",
    opener: [move("Say Boo", "reach", 5), move("Drop the Sheet", "reach", 9), move("Say Boo", "reach", 7), move("Drop the Sheet", "reach", 13), move("Say Boo", "reach", 9), move("Drop the Sheet", "reach", 17)],
    moves: [move("Say Boo", "reach", 11), move("Drop the Sheet", "reach", 21)],
  },
  // Fox Captain (2026-12-24): 5, 9. He pushes 2, and 2 more for each one in the cage with him (mechanics/cage/foes/captain.ts),
  // so a small number here is the point. Nerve and hits are Site Security's size.
  captain: { name: "Fox Captain", role: "regular", nerve: 14, push: 2, cls: "euclid", moves: [move("Sidearm", "gun", 5), move("Open Fire", "gun", 3, 3)], winds: ["Hand Up", "On My Mark"] },
  // The small fry (2026-12-24, as asked for: "I do want to have some fodder SCPs as well"): lesser-known numbers for the first
  // hallways, each with one odd fact of its page for a rule (mechanics/cage/foes, a file each). Their numbers were tried in
  // whole rooms on Hard beside the rooms that stood here: they cost 3 to 5 health there, the two gorillas none. Most of that is
  // what a door held costs, so nerve and push are the numbers that count.
  // SCP-4743: 3, 4. Four at once cost 11 health where three cost 3, so three is the most.
  balloons: { name: "SCP-4743", role: "regular", nerve: 7, push: 1, cls: "euclid", moves: [move("Static Shock", "reach", 3), move("Rub Your Hair", "reach", 2, 2)], winds: ["Drift Behind You", "Big Static Shock"], long: true },
  // SCP-3168: 4, 6. The push is small beside the bars it eats.
  hut: { name: "SCP-3168", role: "regular", nerve: 8, push: 3, cls: "safe", moves: [move("Kick", "club", 4), move("Slam the Door", "club", 3, 2)], winds: ["Scratch at the Floor", "Kick and Slam"], long: true },
  // SCP-3092: 4, 7, and it goes in by itself for the first of them that gets through.
  gorilla: { name: "SCP-3092", role: "regular", nerve: 14, push: 4, cls: "euclid", moves: [move("Slingshot", "gun", 4), move("Bucket on the Door", "club", 7)], winds: ["Set a Trap", "Glitter Bomb"], long: true },
  // SCP-6409 and one of its pins: 5, 8, and 2 a turn each. A pin breaks at 5: at 4 one Hello, Everybody! took all four of them
  // at once, for 16 prize money on turn one (2026-12-24).
  king: { name: "SCP-6409", role: "regular", nerve: 12, push: 4, cls: "euclid", moves: [move("Roll at You", "club", 5), move("Come Round Again", "club", 8)], winds: ["Roll Right Back", "Strike"], long: true },
  pin: { name: "Bowling Pin", role: "regular", nerve: 5, push: 1, cls: "euclid", moves: [move("Hop on Your Foot", "club", 2)], winds: ["Rattle", "Clatter"], long: true },
  // SCP-1779: 4, 6, and 2 more push for each meal.
  lizard: { name: "SCP-1779", role: "regular", nerve: 10, push: 2, cls: "euclid", moves: [move("Bite", "bite", 4), move("Snap, Snap", "bite", 3, 2)], winds: ["Count Its Change", "Go for Your Pocket"], long: true },
  // SCP-7598: 5 a turn, and 3 more for each turn it has waited.
  penguin: { name: "SCP-7598", role: "regular", nerve: 20, push: 2, cls: "keter", moves: [move("Explode", "flame", BLAST.hit)] },
  // SCP-3198: 5, 6, but at him only when nobody big stands in front of it.
  scout: { name: "SCP-3198", role: "regular", nerve: 8, push: 2, cls: "euclid", moves: [move("Open Fire", "gun", 1, 5), move("Everything They've Got", "gun", 3, 2)], winds: ["Take Cover", "Fire at Will"] },
  // More of the wiki in the rooms (2026-12-24, as asked for: "I would like more of the enemies to be SCPs"); acts 2 and 3 have the
  // other thirteen. SCP-9192: 4, 6, and 10 where it winds up. What it asks is in mechanics/cage/foes/squonk.ts.
  squonk: { name: "SCP-9192", role: "regular", nerve: 10, push: 5, cls: "euclid", moves: [move("Sob at You", "reach", 4), move("Slip in the Puddle", "reach", 3, 2)], winds: ["Well Up", "Burst into Tears"], long: true },
};

/** A move's operations: its hit, if any, then the cage's word it says (a build is a call and hits nothing). */
function effectOf(m: Move, each?: string): Op[] {
  const out: Op[] = m.hit > 0 ? [{ op: "attack", amount: m.hit, times: m.times, ...(each === undefined ? {} : { flags: [each] }) }] : [];
  if (m.cage !== undefined) out.push({ op: "mech", id: CAGE, ev: m.cage.ev, n: m.cage.n } as Op);
  return out;
}

/** The enemy a thing of Act 1 makes: `beast_<key>`, Act 1's, its opener once and its moves cycling in order. */
export function actOneThingDef(key: ActOneThingKey): EnemyDef {
  const t = ACT_ONE_THINGS[key];
  const all = [...(t.opener ?? []), ...t.moves, ...(t.besides ?? [])];
  const order = all.map((m, i): ActionDef => ({ id: actionId(`${PREFIX}${key}_${i + 1}`), name: m.name, effect: effectOf(m, t.each), ...(m.hit > 0 ? { how: m.how } : {}) }));
  const [first, ...rest] = [...order, ...windUpOf(key, t)];
  if (first === undefined) throw new Error(`content/act1/things.ts: ${key} has no move`);
  const opened = t.opener?.length ?? 0;
  const [head, ...tail] = order.slice(opened, opened + t.moves.length);
  if (head === undefined) throw new Error(`content/act1/things.ts: ${key} has no move after its opener`);
  const data: ThingData = {
    push: t.push,
    cls: t.cls,
    ...(t.hides === true ? { hides: true as const } : {}),
    ...(t.offAir === undefined ? {} : { offAir: t.offAir }),
  };
  return {
    id: actOneThingId(key),
    name: t.name,
    acts: [1],
    role: t.role,
    hp: t.nerve,
    pattern: { actions: [first, ...rest], opener: order.slice(0, opened).map((a) => a.id), then: { kind: "cycle", order: [head.id, ...tail.map((a) => a.id)] }, swaps: [] },
    triggers: [],
    mech: { [CAGE]: data },
  };
}

/** Act 1's own kinds, in `ACT_ONE_THING_KEYS`' order. */
export const ACT_ONE_ENEMIES: readonly EnemyDef[] = ACT_ONE_THING_KEYS.map(actOneThingDef);
