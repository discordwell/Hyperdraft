// Act one, the Deep Cells (A4, the acts rough, the act-one author, 2026-12-19): every encounter of the act, staged, with
// its things, its people, its words, its place on the Site's plan and its closing scene, written from the story's Act 1
// (bible/story.ts 7.1; docs/yard/beast/story/synthesis.md 7.1 and 12) on the probe pack's act (content/fights.ts and
// content/map.ts, which it replaces). The pack's shared files join it: `ACT_ONE.cases` are the act's cases,
// `ACT_ONE.enemies` its own kinds beside content/things.ts's eight, `ACT_ONE.people` the people its rooms and scenes
// show, `ACT_ONE.act` and `ACT_ONE.leads` its act, `ACT_ONE.flags` its Hard rooms' flags, and `ACT_ONE.scenes`,
// `ACT_ONE.caseRows` and `ACT_ONE.follows` its rows of the plan (content/map.ts `PLAN`), with each map kind's pool in
// `ACT_ONE.kinds`. Nothing here imports content/fights.ts or content/map.ts, so either may re-export it.
//
// The eight measured fights keep their ids (content/keys.ts `FIGHT_KEYS`; the forks unit and every fixture that plays one
// still plays it) and their things, but for the boss, the Grey Man in the Counting Man's place at his size (LN701,
// LN716), and The Drains. Every other piece keeps its id, so a save of the probe still finds its case.
//
// Casts (2026-12-22): each common thing asks a question of its own now (mechanics/cage/foes), so a room's cast is its
// question. The run's first fight is one where nothing breaks "a thing runs in at its nerve" before he has learnt it:
// D-Class and Fox Shield start on row 2, and so do Two Guards, for what they cost. SCP-610 stands in one room, the last guard post.
//
// The Hard rooms (A4 r3, the act-one author, 2026-12-21; LN703, LN729, LN730, LN738): SCP-173 before the middle room,
// its own row 3 (the bible's day 4), so the plan (content/map.ts `counts.hard.before`) stands it one or two rows before
// the middle room's row 5; SCP-096 and SCP-1048 after it, own row 6. The probe's two Hard fights, A Thousand Eyes and
// The Hall Monitor, stay cases of kind `probe` for the forks unit and the fixtures that play them, and no map deals
// them. Side by Side is a plain fight.
//
// Staging. A fight has no steps: it is won by caging the last thing (promise 11), so its stages are its waves, in order.
// The Beast stands at the left of every picture facing right, the open cage before him; the things stand at his right
// facing him, the first listed nearest, the rest behind in their order. "Together": every thing is on the board from the
// first turn. "In order": a second wave comes in by the way named once the first is shut in, never on a turn's number
// (promise 25). A bystander stands where `people` puts them, never in the fight: Ruth behind him, from the row she comes
// back on (story 7.1: "Ruth walks with him from here on, and she is in the shot"), the tenant at the back of his cell.
// Each picture is the case's own plate (`bg/case/<id>`), a room of the Deep Cells.
//
// Words. A fight says nothing (content/said.ts), and no scene stands between rooms (content/fights.ts `SCENES`).
// A Hard room's stop on the plan names what is in it (`marks`), so the flag set when it is walked past names a thing the
// player saw (ask T5-walked-hard).
//
// Numbers. The eight are the simulation's (synthesis 16.1); Act 1's own kinds are drafts in their band (act1/things.ts).
// Every number here is a draft's; A6 tunes it.

import type { ActDef, CaseDef, CaseId, CaseTier, EndingSlot, EnemyDef, EnemyId, EnemySlot, FlagDef, FlagId, LeadDef, LeadKind, Line, NonEmpty, Person, PersonDef, PersonId, RowScene, Speaker, Way } from "../../../../packages/core/src/index.ts";
import { HERO, caseId, flagId, leadId, personId, wayId } from "../../../../packages/core/src/index.ts";
import type { Line as StoryLine, Scene } from "../../../../packages/lint/src/story/types.ts";
import { wentPast } from "../act3/ways.ts";
import { story } from "../../bible/story.ts";
import { rowScene, saysOf, twoByTwo } from "../pages.ts";
import type { CaseData } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import type { ThingKey } from "../keys.ts";
import { PREFIX, THING_KEYS, thingId } from "../keys.ts";
import { THINGS, hitOf, waitIds, windUpIds } from "../things.ts";
import type { ActOneThingKey } from "./things.ts";
import { ACT_ONE_ENEMIES, ACT_ONE_THINGS, actOneThingId } from "./things.ts";
import { ACT_ONE_STEPS, cageStep } from "./steps.ts";
import type { OneHandRoom } from "../one-hand.ts";
import { oneHandData } from "../one-hand.ts";
import { saidIn } from "../said.ts";

// ---- the things ----------------------------------------------------------------------------------------------------

/** A thing of the act: one of the probe's eight (content/things.ts) or one of the act's own (act1/things.ts). */
export type Foe = ThingKey | ActOneThingKey;

const isKept = (k: Foe): k is ThingKey => (THING_KEYS as readonly string[]).includes(k);
export const foeId = (k: Foe): EnemyId => (isKept(k) ? thingId(k) : actOneThingId(k));
export const foeName = (k: Foe): string => (isKept(k) ? THINGS[k].name : ACT_ONE_THINGS[k].name);

// ---- the people ------------------------------------------------------------------------------------------------------

/** A person of the bible's cast as the content names them: `beast_<role>` (content/map.ts's keys, kept). */
const personOf = (role: string): PersonId => personId(`${PREFIX}${role.replace(/-/g, "_")}`);

/** The tenant of The Tenant (story 7.1): a man reading the paper in his cell, eleven years in. A bystander, never in the fight. */
const TENANT = personId(`${PREFIX}tenant`);
const RUTH = personOf("keeper");

/** The bible's speakers that are things of the pack: the Grey Man and the old things that answer him. */
const SPEAKING_THINGS: Readonly<Record<string, Foe>> = { "boss-1": "grey", "dread-1": "gold", "dread-2": "eyes", "dread-3": "old_wing" };

/** The bible's speaker as the content's: the Beast is the hero; a thing of the pack speaks as itself; the rest are people. */
function speakerOf(by: StoryLine["by"]): Speaker {
  if (by === "player") return HERO;
  if (by === "narrator") throw new Error("content/act1: no line of Act 1 is the narrator's (story 5.3)");
  const thing = SPEAKING_THINGS[by];
  return thing === undefined ? { by: "person", person: personOf(by) } : { by: "enemy", enemy: foeId(thing) };
}

const lineOf = (l: StoryLine): Line => ({ who: speakerOf(l.by), says: l.text });

// ---- the pieces ------------------------------------------------------------------------------------------------------

/**
 * A piece's kind on the plan (content/map.ts `PLAN.kinds`): a cold open, a Fight, an Unknown room, a Hard fight, the
 * middle room, the last guard post, or the act's boss (the plan's last stop). A `probe` piece is one of the probe's
 * measured Hard fights (content/keys.ts `FIGHT_KEYS`): a case of the pack that no map deals (A4 r3; LN703).
 */
export type PieceKind = "open" | "fight" | "odd" | "hard" | "middle" | "post" | "boss" | "probe";

export type Piece = {
  /** The case's key after the pack's prefix; a measured fight's is its keys.ts `FightKey`. */
  readonly key: string;
  /** The bible's scene it plays. */
  readonly scene: string;
  readonly kind: PieceKind;
  /** The first wave, front first: on the board from the first turn. */
  readonly things: NonEmpty<Foe>;
  /** The second wave, "in order": it comes in by `via` once the first is shut in. */
  readonly then?: { readonly things: NonEmpty<Foe>; readonly via: Way };
  /** The things that hide in it beside any that hide by their own data (synthesis 10). */
  readonly hides?: readonly Foe[];
  /** What winds up in it after the first strikes a turn after it, so that no two blows land at once (`slotsOf`). */
  readonly inTurn?: true;
  /** What winds up first takes two turns over it, not one. */
  readonly slow?: true;
  /** The things its things call in, in order (`mech.cage.calls`: a move says the nth, and each comes once). */
  readonly calls?: readonly Foe[];
  /** The room is one hand long, and which of them it is (content/one-hand.ts). */
  readonly oneHand?: OneHandRoom;
  /** The boss's one line as he comes in (2026-12-23, the coordinator: "and only his own"); content/said.ts. */
  readonly says?: string;
  /** Who stands in the picture and is never in the fight. */
  readonly people?: readonly Person[];
};

/** Ruth, behind him at the picture's left, from the row she comes back on (bible a1-shut-out, the plan's row 2). */
const RUTH_BEHIND: Person = { who: RUTH, at: 0.07 };
/** The tenant in his chair at the back of his cell, behind the moth. */
const TENANT_AT: Person = { who: TENANT, at: { x: 0.9, lift: 0.06 } };

/** The way the laundry's last moth comes out by: the row of dryers at the back of the room. */
const DRYERS: Way = { id: wayId("dryers"), at: { x: 0.95, lift: 0.1 } };

/** The door the second of the Captain's prisoners comes in by. */
const SHOWER_DOOR: Way = { id: wayId("shower_door"), at: 0.95 };
/** Where the guard at the drains has been asleep: the floor beside them. */
const DRAINS_FLOOR: Way = { id: wayId("drains_floor"), at: 0.8 };
/** The way the guard with the net comes by: the far end of the block. */
const BLOCK_END: Way = { id: wayId("block_end"), at: 0.95 };
/** The way the swarm comes in by: a hole in the back wall of Cell Nine. */
const CELL_WALL: Way = { id: wayId("cell_wall"), at: 0.9 };
/** The way the second Site Security comes in by: the door of the guard post. */
const POST_DOOR: Way = { id: wayId("post_door"), at: 0.95 };
/** The way the grey hands and the Site Security come in by: the far end of the old wing. */
const OLD_WING_END: Way = { id: wayId("old_wing_end"), at: 0.95 };
/** The way the guards' moth comes in by: the door at the back of the boiler room. */
const BOILER_DOOR: Way = { id: wayId("boiler_door"), at: 0.95 };

/** Act 1's pieces, in the bible's order. A piece's own row is the bible's day less one (`ACT_ONE.caseRows`). */
export const ACT_ONE_PIECES: readonly Piece[] = [
  // The cold opens, one a run: his own block, the first fight, before Ruth is back. A new player's first is the first
  // listed. Each comes at him with one thing, or two small ones, so that the first turn can be won without a scratch
  // (2026-12-22: the two guards together hit for 12 before he could do anything, and cost a careful player 9 health on
  // Hard with the starting deck; these cost 2 to 4).
  // In order: the moth, then the guard who came after it.
  { key: "catcher", scene: "a1-first-catcher", kind: "open", things: ["moth"], then: { things: ["guard"], via: BLOCK_END } },
  // In order: the chair he slept in, then the guard, who wakes up as it goes.
  { key: "drains", scene: "a1-first-drains", kind: "open", things: ["chair"], then: { things: ["guard"], via: DRAINS_FLOOR } },
  // Two chairs, side by side.
  { key: "wheels", scene: "a1-first-wheels", kind: "open", things: ["chair", "chair"] },
  // Two stuffed gorillas, side by side (2026-12-24, the small fry): one shoots, one sets a trap for the turn after. A hit that
  // gets through walks one of them in, so what goes wrong on a first turn is half made good.
  { key: "gorillas", scene: "a1-first-gorillas", kind: "open", things: ["gorilla", "gorilla"] },

  // Row 2 (the bible's day 2): before Ruth is back, so no one stands behind him.
  // 2026-12-24: in Two Guards, at the drain and in Two Chairs what wound up on turn one struck together on turn two, for
  // 30, 32 and 30 with the rest of the room, and one point short of catching both guards cost a new player 25 health. The
  // second strikes a turn later now, as in the Barricade: no plain room of the first four rows brings more than 26 at once.
  { key: "guards", scene: "a1-guards", kind: "fight", things: ["guard", "guard"], inTurn: true },
  { key: "moths", scene: "a1-moths", kind: "fight", things: ["moth", "moth", "moth"] },
  // The hands at the drain, the moth over them at the light.
  { key: "drain", scene: "a1-drain", kind: "fight", things: ["hands", "hands", "moth"], inTurn: true },
  // The moth in front of the tenant's chair, the tenant reading at the back of his cell.
  { key: "tenant", scene: "a1-tenant", kind: "odd", things: ["moth"], people: [TENANT_AT] },
  // One hand long (content/one-hand.ts): four asleep round their dinner.
  { key: "feeding", scene: "a1-feeding", kind: "odd", oneHand: "feeding", things: ["bear", "moth", "shoes", "guard"] },
  // One hand long (content/lift.ts): three asleep before the service lift's doors, and the cage is the lift.
  { key: "lift", scene: "a1-lift", kind: "odd", oneHand: "lift", things: ["chair", "moth", "guard"] },
  // The chair hides among its coats, the coats' moths in front of it (story 12).
  { key: "coat_rack", scene: "a1-coat-rack", kind: "fight", things: ["moth", "moth", "chair"], hides: ["chair"] },
  // In order: two moths, then the third out of the dryers.
  { key: "laundry", scene: "a1-laundry", kind: "fight", things: ["moth", "moth"], then: { things: ["moth"], via: DRYERS } },
  // The small fry's rooms (2026-12-24), beside the rooms that stood here. What each asks:
  // Party Leftovers, which one first: each that breaks frightens the rest, and what is in the cage already.
  { key: "balloons", scene: "a1-balloons", kind: "fight", things: ["balloons", "balloons", "balloons"] },
  // New Neighbours, whether the card that breaks them can be the last: every one after it costs a bar for each house in the cage.
  { key: "huts", scene: "a1-huts", kind: "fight", things: ["hut", "hut", "hut"] },

  // Row 3 on: Ruth is back, behind him.
  // The guard riding the front chair, the second chair beside it.
  { key: "chairs", scene: "a1-chairs", kind: "fight", things: ["chair", "chair", "guard"], inTurn: true, people: [RUTH_BEHIND] },
  // Loose Change, how long to leave them loose: each turn they double 2 prize money and are 2 harder to hold.
  { key: "change", scene: "a1-change", kind: "fight", things: ["lizard", "lizard", "lizard"], inTurn: true, people: [RUTH_BEHIND] },
  // League Night, the pins for the money or the ball to be done with it.
  { key: "league", scene: "a1-league", kind: "fight", things: ["pin", "pin", "pin", "pin", "king"], inTurn: true, people: [RUTH_BEHIND] },
  // Is Now a Good Time?, whether to let it go off: it frightens the other two for him, and hurts him. One of them winds up for
  // two turns, or both their blows would land with its second explosion.
  { key: "good_time", scene: "a1-good-time", kind: "fight", things: ["penguin", "chair", "moth"], inTurn: true, people: [RUTH_BEHIND] },
  // Two heaps of left shoes hopping out of the cupboard.
  { key: "prizes", scene: "a1-prizes", kind: "odd", things: ["shoes", "shoes"], people: [RUTH_BEHIND] },
  // One hand long: three asleep on what other people lost.
  { key: "lost", scene: "a1-lost", kind: "odd", oneHand: "lost", things: ["chair", "tapper", "rats"] },
  // The Fox Captain counts two D-class through (2026-12-24): the first is beside him, the second comes in by the door once
  // those two are shut in. All three at once cost a player who thinks a turn through 11 health on Hard, and this 5; the two
  // Fox Shields and the third out of the plughole who stood here cost 4.
  { key: "showers", scene: "a1-showers", kind: "fight", things: ["moth", "captain"], then: { things: ["moth"], via: SHOWER_DOOR }, people: [RUTH_BEHIND] },
  // Small Arms, whom to leave standing: they shoot the shield in the back, and once he is gone they shoot the Beast.
  { key: "small_arms", scene: "a1-small-arms", kind: "fight", things: ["hands", "scout", "scout"], people: [RUTH_BEHIND] },
  // Hold These for Me, whether one card brings both in: he shuts the door right after it, so the second has to be near enough
  // to breaking for the first one's scream.
  { key: "hold_these", scene: "a1-hold-these", kind: "fight", things: ["guard", "balloons", "balloons"], people: [RUTH_BEHIND] },
  // The moth round the fire door's sign, the guard behind it at the door.
  { key: "fire_door", scene: "a1-fire-door", kind: "odd", things: ["moth", "guard"], people: [RUTH_BEHIND] },
  // The thing in the wall, alone.
  { key: "padded", scene: "a1-padded", kind: "odd", things: ["tapper"], people: [RUTH_BEHIND] },
  // One hand long (content/one-more.ts): three in the open cage already, two asleep beside it.
  { key: "more", scene: "a1-more", kind: "odd", oneHand: "more", things: ["guard", "hands", "moth", "chair", "shoes"], people: [RUTH_BEHIND] },
  // The shield in front, the net behind it (2026-12-24): the shield first, and the net man shuts him in alone with all the bars.
  { key: "mirror", scene: "a1-mirror", kind: "odd", things: ["hands", "guard"], inTurn: true, people: [RUTH_BEHIND] },
  // The grey hands out of the drain, the thing in gold behind them.
  { key: "wish", scene: "a1-wish", kind: "odd", things: ["hands", "gold"], people: [RUTH_BEHIND] },
  // The middle room, one of three a run (2026-12-23): it was The Night Shift's Lockers in every run. From the same starts,
  // on Hard, each costs a careful player what the Lockers do, within 3 health. What each asks:
  // The Night Shift's Lockers, who goes in first: the hands hold the moth, the moth follows whoever goes, the chair rolls on.
  { key: "lockers", scene: "a1-mid", kind: "middle", things: ["chair", "hands", "moth"], people: [RUTH_BEHIND] },
  // The Barricade, the bars before the scare: each guard shuts the door as soon as anybody runs in. In order: two guards,
  // then the moth off their lamp. 2026-12-22: both wound up on turn one and hit for 15 on turn two, 30 together. The
  // second hits on turn three now. 2026-12-23: a third guard came with the moth, and from the Lockers' own starts (60 Hard
  // fights) that cost a player with habits 8 health more than the Lockers do. Without him it costs 1 more.
  { key: "barricade", scene: "a1-barricade", kind: "middle", things: ["guard", "guard"], inTurn: true, then: { things: ["moth"], via: BOILER_DOOR }, people: [RUTH_BEHIND] },
  // A Thousand Crates, which card at what: every second one misses the shoes, and nobody can see them. The moths are in
  // front, the shoes hiding in a crate behind them.
  { key: "crates", scene: "a1-crates", kind: "middle", things: ["moth", "moth", "shoes"], hides: ["shoes"], people: [RUTH_BEHIND] },
  // The probe's two Hard fights (content/keys.ts `FIGHT_KEYS`): cases of the pack, never dealt (A4 r3; LN703).
  { key: "eyes", scene: "a1-isolation", kind: "probe", things: ["eyes", "moth"], people: [RUTH_BEHIND] },
  { key: "monitor", scene: "a1-monitor", kind: "probe", things: ["monitor", "guard"], people: [RUTH_BEHIND] },
  // The Hard rooms (LN703, LN729, LN738). Before the middle room: SCP-173 in the corridor, moths at the light: two that hit
  // on turn one, and since 2026-12-22 a third that winds up, for the room cost 10 health on Hard once SCP-173 could be held still.
  { key: "room_173", scene: "a1-statue", kind: "hard", things: ["scp_173", "moth", "moth", "moth"], people: [RUTH_BEHIND] },
  // After it: SCP-096 out of its cell, and two Site Security, one who hits on turn one and one who winds up (2026-12-22: with
  // one guard, looking at it cost 3 more health than not; with two, 9).
  { key: "room_096", scene: "a1-sobbing", kind: "hard", things: ["scp_096", "guard", "guard"], people: [RUTH_BEHIND] },
  // After it: SCP-1048 in the toy store, a bear it built beside it, two more to come.
  { key: "room_1048", scene: "a1-bears", kind: "hard", things: ["scp_1048", "bear"], calls: ["bear", "bear"], people: [RUTH_BEHIND] },
  // The same thing in both doorways: two of it, side by side. A plain fight since A4 r3.
  { key: "pair", scene: "a1-pair", kind: "fight", things: ["twin", "twin"], people: [RUTH_BEHIND] },
  { key: "gym", scene: "a1-gym", kind: "fight", things: ["guard", "shoes", "shoes"], people: [RUTH_BEHIND] },
  // The last guard post, one of three a run (2026-12-23): it was Cell Nine in every run. What each asks:
  // Cell Nine, few cards: every card he plays feeds the swarm. What moved into the Grey Man's empty cell, in order: the
  // hands, then the swarm out of the wall behind them (2026-12-22: the three at once hit for 21 on the first turn,
  // whatever he did; and the two hands' wound-up blows landed together on the second, 26 to 38, so each strikes on a turn
  // of its own).
  { key: "cell_nine", scene: "a1-late", kind: "post", things: ["hands", "hands"], inTurn: true, then: { things: ["rats"], via: CELL_WALL }, people: [RUTH_BEHIND] },
  // Knock, Knock, the whole squad of Nine-Tailed Fox (2026-12-24): the Breacher rams him for every door that shuts without
  // him, and stands behind the shield; with the Captain in there as well the cage has 15 to hold. In order: shield, Breacher
  // and Captain, then a net man of the Site's. The Captain never stands beside Site Security in a first wave: they shut the
  // door after every card, and he would hardly have company in the cage.
  { key: "third_chair", scene: "a1-third-chair", kind: "post", things: ["hands", "third_chair", "captain"], inTurn: true, then: { things: ["guard"], via: POST_DOOR }, people: [RUTH_BEHIND] },
  // Ten Thousand Years, a wall a day ahead: only bars that stood before this turn hold the thing in the old wing. It takes
  // two turns to uncurl, so the wall he puts up on the first can stand before it hits him. In order: the thing, then
  // grey hands and a Site Security. Alone it cost a careful player 9 health less than Cell Nine does, and with a guard and a
  // moth after it 8 less.
  { key: "years", scene: "a1-years", kind: "post", things: ["old_wing"], slow: true, then: { things: ["hands", "guard"], via: OLD_WING_END }, people: [RUTH_BEHIND] },
  // The stair: the Grey Man at the end of the block, alone; Ruth behind him. 2026-12-22: two D-Class stood with him, so
  // the room asked three things at once (the crowd, his count, his field), and it cost more health than any other of the
  // act. On the boards a careful player on Hard brings to his door, 76% won with the moths and 96% without, for 37 and 26
  // health. His field is the room's question now.
  { key: "boss", scene: "a1-boss", kind: "boss", things: ["grey"], says: "Don't mind me.", people: [RUTH_BEHIND] },
  // The act's second boss (2026-12-24), alone as the first is. It says nothing of its own.
  { key: "boss_939", scene: "a1-boss-939", kind: "boss", things: ["scp_939"], people: [RUTH_BEHIND] },
  // And the third (2026-12-24).
  { key: "boss_2006", scene: "a1-boss-2006", kind: "boss", things: ["scp_2006"], people: [RUTH_BEHIND] },
];

const TIER: Readonly<Record<PieceKind, CaseTier>> = { open: "normal", fight: "normal", odd: "normal", middle: "normal", post: "normal", hard: "elite", boss: "boss", probe: "elite" };

/** The bible's Act 1 scene of a key; a key the bible lacks fails as the pack loads. */
export function sceneOf(key: string): Scene {
  const s = story.scenes.find((x) => x.key === key && x.act === 1);
  if (s === undefined) throw new Error(`content/act1: the bible has no Act 1 scene ${key}`);
  return s;
}

export const pieceCaseId = (p: Pick<Piece, "key">): CaseId => caseId(`${PREFIX}${p.key}`);

/**
 * The act's bosses besides the Grey Man, by their rooms' keys, one row for each: the flag its fight's end leaves, and the
 * picture that flag closes the act on, with that boss in the cage and not him (2026-12-24).
 */
export const SHUT_IN: Readonly<Record<string, { readonly who: string; readonly flag: FlagId; readonly panel: string } | undefined>> = {
  boss_939: { who: "SCP-939", flag: flagId(`${PREFIX}scp_939_shut_in`), panel: "scene/a1-close-939" },
  boss_2006: { who: "SCP-2006", flag: flagId(`${PREFIX}scp_2006_shut_in`), panel: "scene/a1-close-2006" },
};
const SHUTS = Object.values(SHUT_IN).flatMap((x) => (x === undefined ? [] : [x]));

/** What a Hard room's stop shows on the plan before it is chosen: the thing in it, by name (ask T5-walked-hard). */
function marksOf(p: Piece): readonly string[] | null {
  if (p.kind !== "hard") return null;
  const lead = p.things[0];
  const two = p.things.filter((k) => k === lead).length;
  return [two > 1 ? `${foeName(lead)}, twice` : foeName(lead)];
}

/**
 * How much of a room may hit on turn one (2026-12-22): one thing, for what a Duck's Block stops, and in a Hard fight or
 * the boss's two, for no more than twice that. What is over it opens on winding up (content/things.ts `windUpOf`).
 */
const TURN_ONE: Readonly<Record<CaseTier, { readonly things: number; readonly hits: number }>> = {
  normal: { things: 1, hits: 5 },
  elite: { things: 2, hits: 10 },
  boss: { things: 2, hits: 10 },
};

/** What a thing hits for on the turn it opens, by its own order. */
const opensFor = (k: Foe): number => hitOf(isKept(k) ? THINGS[k].moves[0]! : (ACT_ONE_THINGS[k].opener ?? ACT_ONE_THINGS[k].moves)[0]!);
const thingOf = (k: Foe) => (isKept(k) ? THINGS[k] : ACT_ONE_THINGS[k]);
const windsUp = (k: Foe): boolean => thingOf(k).winds !== undefined;
/**
 * The first wave's slots, front to back: a thing hits on turn one while the room's share of it lasts, and else winds up.
 * One that hides waits a turn and then keeps its own order, since the bigger blow would come from where nobody looks. A
 * later wave's things show their move a turn ahead as they come in, so they open on their own.
 */
function slotsOf(p: Piece): EnemySlot[] {
  // The probe's two rooms are measured as they are, and no map deals them.
  // Nothing in a room one hand long is awake to hit him first.
  const { things, hits } = p.kind === "probe" || p.oneHand !== undefined ? { things: Infinity, hits: Infinity } : TURN_ONE[TIER[p.kind]];
  const now = { things: 0, hits: 0, wound: 0 };
  return p.things.map((k): EnemySlot => {
    const slot: EnemySlot = { enemy: foeId(k), cast: null, ownStep: null };
    if (thingOf(k).late === true && p.kind !== "probe") return { ...slot, opensWith: waitIds(k) };
    const n = opensFor(k);
    const hides = p.hides?.includes(k) === true;
    if (n === 0 || (!hides && now.things < things && now.hits + n <= hits)) {
      if (n > 0) now.things += 1;
      now.hits += n;
      return slot;
    }
    if (!windsUp(k)) throw new Error(`content/act1: ${p.key} has ${k} hit on turn one past what a room may, and it has no way to wind up`);
    now.wound += 1;
    return { ...slot, opensWith: hides ? waitIds(k) : windUpIds(k, now.wound > 1 ? p.inTurn === true : p.slow === true) };
  });
}

function caseOf(p: Piece): CaseDef {
  const s = sceneOf(p.scene);
  const id = pieceCaseId(p);
  const slot = (k: Foe): EnemySlot => ({ enemy: foeId(k), cast: null, ownStep: null });
  // A4 r1 (the fixer; ask A1-optional-steps): the room's optional step, for the cage to judge, show and pay.
  const step = ACT_ONE_STEPS.find((x) => x.piece === p.key);
  const data: CaseData = {
    ...(p.oneHand === undefined ? {} : oneHandData(p.oneHand, p.things.map(foeId), 1)),
    ...(p.hides === undefined ? {} : { hides: p.hides.map(foeId) }),
    ...(p.calls === undefined ? {} : { calls: p.calls.map(foeId) }),
    ...(step === undefined ? {} : { step: cageStep(step, foeId) }),
  };
  const hides = Object.keys(data).length === 0 ? null : data;
  const marks = marksOf(p);
  return {
    id,
    name: s.title,
    ...(hides === null ? {} : { mech: { [CAGE]: hides } }),
    act: 1,
    tier: TIER[p.kind],
    street: false,
    place: { plate: `bg/case/${id}`, mirror: false, ways: p.then === undefined ? [] : [p.then.via] },
    opening: saidIn(p, foeId(p.things[0])),
    people: p.people ?? [],
    enemies: slotsOf(p),
    waves: p.then === undefined ? [] : [{ enemies: [slot(p.then.things[0]), ...p.then.things.slice(1).map(slot)], turn: null, via: p.then.via.id }],
    scene: { name: s.title, pattern: null },
    beats: [],
    optional: null,
    rival: null,
    onClose: SHUT_IN[p.key] === undefined ? [] : [{ op: "setFlag", flag: SHUT_IN[p.key]!.flag }],
    followUps: [],
    ...(marks === null ? {} : { marks }),
  };
}

/** Act 1's cases, one a piece. */
export const ACT_ONE_CASES: readonly CaseDef[] = ACT_ONE_PIECES.map(caseOf);

/** The act's rooms of the small fry (2026-12-24), the first fight's among them: those a run meets early (content/map.ts `PLAN.early`). */
const FRY: readonly Foe[] = ["balloons", "hut", "gorilla", "king", "lizard", "penguin", "scout"];
export const SMALL_FRY_ROOMS: readonly CaseId[] = ACT_ONE_PIECES.filter((p) => p.things.some((k) => FRY.includes(k))).map(pieceCaseId);

/** The case ids of a kind's pieces, in the bible's order. */
export const actOneCasesOf = (kind: PieceKind): CaseId[] => ACT_ONE_PIECES.filter((p) => p.kind === kind).map(pieceCaseId);

const nonEmpty = <T,>(xs: readonly T[], what: string): NonEmpty<T> => {
  if (xs.length === 0) throw new Error(`content/act1: ${what} is empty`);
  return xs as NonEmpty<T>;
};

// ---- the Hard rooms walked past ---------------------------------------------------------------------------------------

const HARD: readonly CaseId[] = actOneCasesOf("hard");

/** Each Hard room's flag, set when it is walked past (content/map.ts `PLAN.passed`). Its thing climbs to the front gate (story 6.2; Act 3's). */
const LOOSE: Readonly<Record<CaseId, FlagId>> = Object.fromEntries(HARD.map((c) => [c, flagId(`${c}_loose`)]));

/**
 * The flags' words: the player reads `meaning` and `name` (core observe.ts, the narration), so each names the thing his
 * plan showed on the stop (`marks`) and never a case's key (T5 r1, F6; ask T5-walked-hard: "The Hall Monitor, loose
 * ahead" named a room the map called only "Hard fight").
 */
const FLAGS: readonly FlagDef[] = [
  ...ACT_ONE_PIECES.filter((p) => p.kind === "hard").map((p) => {
    const id = LOOSE[pieceCaseId(p)]!;
    const what = foeName(p.things[0]);
    return { id, name: `${what}, loose ahead`, meaning: wentPast(what) };
  }),
  ...SHUTS.map(({ who, flag }) => ({ id: flag, meaning: `you shut ${who} in at the end of the Deep Cells.` })),
];

// ---- the plan's rows --------------------------------------------------------------------------------------------------

/** The pool's pieces (a Fight, an Unknown room or a Hard fight): each stands on a row of its own and up. */
const POOL: readonly PieceKind[] = ["fight", "odd", "hard"];

/** Each pool piece's own row, counted from 0 as the core counts: the bible's day less one. */
const CASE_ROWS: Readonly<Record<CaseId, number>> = Object.fromEntries(ACT_ONE_PIECES.filter((p) => POOL.includes(p.kind)).map((p) => [pieceCaseId(p), sceneOf(p.scene).day - 1]));

/** A follow-up and the case it follows, from the bible's `follows`. */
const FOLLOWS: Readonly<Record<CaseId, CaseId>> = Object.fromEntries(
  ACT_ONE_PIECES.flatMap((p) => {
    const first = sceneOf(p.scene).follows;
    if (first === undefined) return [];
    const of = ACT_ONE_PIECES.find((x) => x.scene === first);
    if (of === undefined) throw new Error(`content/act1: ${p.scene} follows ${first}, which is no piece`);
    return [[pieceCaseId(p), pieceCaseId(of)] as const];
  }),
);

// ---- the act's closing ------------------------------------------------------------------------------------------------

/**
 * The act's closing (core `ActDef.closing`; story 8, `a1-close`), played after the Grey Man's rewards and before the
 * heal between acts: one picture, the Beast chalking the Grey Man's door with his camera on the cage, Ruth with
 * the book, and SCP-2662 jammed in the stairwell beyond; its lines two to a picture. Act 2 opens on its
 * own scene (`a2-open`, act two's), so the seam closes one act and sets up the next (B5.14-seams).
 */
const CLOSING_LINES: readonly StoryLine[] = sceneOf("a1-close").lines ?? [];
/** Its lines two at a press. Its picture has the run's own boss in the cage: `scene/a1-close`, the Grey Man, or that of `SHUT_IN`. */
const CLOSING: readonly EndingSlot[] = twoByTwo(CLOSING_LINES.map(lineOf)).map((two): EndingSlot => {
  const says = saysOf(two);
  const [first, ...others] = [...SHUTS.map(({ flag, panel }) => ({ when: [{ cond: "flag" as const, flag, set: true }], panel, says })), { when: [], panel: "scene/a1-close", says }];
  return [first!, ...others];
});

// ---- the pages between rooms --------------------------------------------------------------------------------------------

/** After the first room, Ruth and her plan of the floor; on the way to the middle room, his new camera. */
const SCENES: readonly RowScene[] = [sceneOf("a1-plan"), sceneOf("a1-camera")].map((s) => rowScene(1, s, (s.lines ?? []).map(lineOf)));

// ---- who the act shows ----------------------------------------------------------------------------------------------

/**
 * The people the act's rooms and scenes show or give a line, by the bible's role, named as the cast names them (as
 * content/map.ts named them): the Director, Ruth, Gus and SCP-2662, and the tenant, who stands in
 * his cell and says nothing.
 */
const PEOPLE: readonly PersonDef[] = (() => {
  const roles = new Set<string>(["keeper"]);
  for (const l of CLOSING_LINES) roles.add(l.by);
  const cast = [...roles]
    .filter((r) => r !== "player" && r !== "narrator" && SPEAKING_THINGS[r] === undefined)
    .map((role) => {
      const who = story.cast.find((c) => c.id === role);
      if (who === undefined) throw new Error(`content/act1: the bible's cast has no ${role}`);
      return { id: personOf(role), name: who.name };
    });
  return [...cast, { id: TENANT, name: "the tenant" }];
})();

// ---- the act --------------------------------------------------------------------------------------------------------

/**
 * The lead board's three leads an act must name (core `ActDef`: its midpoint, its elite, its street lead). A run on the
 * plan reads none of them (ask T4-map-act-leads); each points at the act's own piece of its kind. Their ids are the
 * probe's, so a save of it still reads.
 */
function boardLead(key: string, kind: LeadKind, target: CaseId): LeadDef {
  return { id: leadId(`${PREFIX}lead_${key}`), act: 1, kind, title: key, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: target }, reads: [] };
}

const COLD_OPENS = nonEmpty(actOneCasesOf("open"), "Act 1's cold opens");
const [BOSS, ...OTHER_BOSSES] = nonEmpty(actOneCasesOf("boss"), "Act 1's boss");

const LEADS: readonly [LeadDef, LeadDef, LeadDef] = [
  boardLead("middle", "midpoint", nonEmpty(actOneCasesOf("middle"), "Act 1's middle room")[0]),
  boardLead("hard", "elite", nonEmpty(HARD, "Act 1's Hard rooms")[0]),
  boardLead("street", "street", COLD_OPENS[0]),
];

/** Act 1 (story 7.1): the cold opens the plan's first row deals one of, the bosses a run is dealt one of, and the closing. */
const ACT: ActDef = {
  act: 1,
  name: "The Deep Cells",
  coldOpens: COLD_OPENS,
  boss: { variants: [], fallback: BOSS },
  // A run saved before 2026-12-24 was dealt none of them and goes on with the one above (core run/deal.ts `dealtAct`).
  others: { bosses: OTHER_BOSSES.map((fallback) => ({ variants: [], fallback })) },
  midpoint: LEADS[0].id,
  elites: [LEADS[1].id],
  pool: [],
  street: [LEADS[2].id],
  closing: CLOSING,
};

// ---- the act, as the pack's shared files join it ----------------------------------------------------------------------

/** Each map kind's pool of Act 1's cases (content/map.ts `PLAN.kinds`): the plain Fight kind takes the rest of the act's plain cases. */
const KINDS: Readonly<Record<"open" | "odd" | "hard" | "middle" | "post", readonly CaseId[]>> = {
  open: COLD_OPENS,
  odd: actOneCasesOf("odd"),
  hard: HARD,
  middle: actOneCasesOf("middle"),
  post: actOneCasesOf("post"),
};

export const ACT_ONE: {
  readonly act: ActDef;
  readonly leads: readonly LeadDef[];
  readonly cases: readonly CaseDef[];
  readonly enemies: readonly EnemyDef[];
  readonly people: readonly PersonDef[];
  readonly flags: readonly FlagDef[];
  readonly passed: Readonly<Record<CaseId, FlagId>>;
  readonly caseRows: Readonly<Record<CaseId, number>>;
  readonly follows: Readonly<Record<CaseId, CaseId>>;
  readonly scenes: readonly RowScene[];
  readonly kinds: typeof KINDS;
  readonly pieces: readonly Piece[];
} = {
  act: ACT,
  leads: LEADS,
  cases: ACT_ONE_CASES,
  enemies: ACT_ONE_ENEMIES,
  people: PEOPLE,
  flags: FLAGS,
  passed: LOOSE,
  caseRows: CASE_ROWS,
  follows: FOLLOWS,
  scenes: SCENES,
  kinds: KINDS,
  pieces: ACT_ONE_PIECES,
};

/** For the art plan: every thing and person the act shows, with what it is (`ACT_ONE.enemies` are the new kinds). */
export const ACT_ONE_CAST: readonly { readonly id: string; readonly name: string; readonly kind: "thing" | "person"; readonly rooms: readonly string[] }[] = [
  ...[...new Set(ACT_ONE_PIECES.flatMap((p) => [...p.things, ...(p.then?.things ?? [])]))].map((k) => ({
    id: foeId(k) as string,
    name: foeName(k),
    kind: "thing" as const,
    rooms: ACT_ONE_PIECES.filter((p) => [...p.things, ...(p.then?.things ?? [])].includes(k)).map((p) => sceneOf(p.scene).title),
  })),
  ...PEOPLE.map((p) => ({ id: p.id as string, name: p.name, kind: "person" as const, rooms: ACT_ONE_PIECES.filter((x) => (x.people ?? []).some((y) => y.who === p.id)).map((x) => sceneOf(x.scene).title) })),
];
