// Act two, the Offices (A4, the acts rough, the act-two author, 2026-12-19): every encounter of the act, staged, with its
// things, its people, its words, its place on the Site's plan and its closing scene, written from the
// story's Act 2 (bible/story.ts 7.2; docs/yard/beast/story/synthesis.md 7.2 and 12). It has act one's shape
// (content/act1/index.ts `ACT_ONE`), so the pack's shared files join both the same way: `ACT_TWO.cases` are the act's
// cases, `ACT_TWO.enemies` its kinds (act2/things.ts), `ACT_TWO.people` the people its rooms and scenes show,
// `ACT_TWO.act` and `ACT_TWO.leads` its act, `ACT_TWO.flags` its flags, and `ACT_TWO.scenes`, `ACT_TWO.caseRows`,
// `ACT_TWO.follows` and `ACT_TWO.passed` its rows of the plan (content/map.ts `PLAN`), with each map kind's pool in
// `ACT_TWO.kinds`. Nothing here imports content/fights.ts, content/map.ts or act one's files.
//
// Staging. A fight is won by caging the last thing (promise 11), so its stages are its waves and its calls, in order.
// The Beast stands at the left of every picture facing right, the open cage before him; the things stand at his right
// facing him, the first listed nearest. "Together": every thing is on the board from the first turn. "In order": a
// second wave comes in by the way named once the first is shut in, never on a turn's number (promise 25). A call: the
// first move of the thing that calls, which the screen shows before it comes (mechanics/cage/index.ts `call`), brings
// one more in. Ruth stands behind him until the middle room, where O5 has her held; from there to the act's
// close no picture shows her (story 7.2), and no pool room shows her, since a pool room can stand past the middle.
// Each picture is the case's own plate (`bg/case/<id>`), a room of the Offices.
//
// Words. What is said in a room stands in content/room-lines.ts, and no scene stands between rooms (content/fights.ts `SCENES`). That Ruth
// is held shows: she is gone from behind him, her cell is on the Rest room's page, and he opens it at the act's close.
//
// Numbers are drafts (act2/things.ts); A6 tunes them.

import type { ActDef, ActNo, ActionId, CaseDef, CaseId, CaseTier, EndingSlot, EnemyId, EnemySlot, FlagDef, FlagId, LeadDef, LeadKind, Line, NonEmpty, Person, PersonDef, PersonId, RowScene, Speaker, Way } from "../../../../packages/core/src/index.ts";
import { HERO, caseId, flagId, leadId, personId, wayId } from "../../../../packages/core/src/index.ts";
import type { Line as StoryLine, Scene } from "../../../../packages/lint/src/story/types.ts";
import { wentPast } from "../act3/ways.ts";
import { story } from "../../bible/story.ts";
import { paintingOf, saysOf, twoByTwo } from "../pages.ts";
import type { CaseData } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { O5 } from "../her-name.ts";
import { PREFIX, thingId } from "../keys.ts";
import type { ActTwoThingKey } from "./things.ts";
import { ACT_TWO_ENEMIES, ACT_TWO_THINGS, actTwoThingId } from "./things.ts";
import { THINGS, waitIds, windUpIds } from "../things.ts";
import { cageStep } from "../act1/steps.ts";
import { ACT_TWO_STEPS } from "./steps.ts";
import { atTheDoor, hardBlowOf, hardPushOf, hardWaveOf } from "../hard.ts";
import type { OneHandRoom } from "../one-hand.ts";
import { oneHandData } from "../one-hand.ts";
import { sizeOf, sizesOf, slotSize } from "../sizes.ts";
import type { RoomSize } from "../../mechanics/types.ts";
import type { ActOneThingKey } from "../act1/things.ts";
import { ACT_ONE_THINGS, actOneThingId } from "../act1/things.ts";

const ACT: ActNo = 2;

// ---- the people ------------------------------------------------------------------------------------------------------

/** A person of the bible's cast as the content names them: `beast_<role>` (content/map.ts's keys, kept; act one's too). */
const personOf = (role: string): PersonId => personId(`${PREFIX}${role.replace(/-/g, "_")}`);

const RUTH = personOf("keeper");
const RUNNER = personOf("runner");

/**
 * The bible's speakers that are things of the act. O5 stays a person when she speaks in a scene (she is on the
 * speakers, or in her cell), as act one has her: the boss on the board is the thing `director`. SCP-049 (`dread-4`)
 * speaks as the thing he is in his fight.
 */
const SPEAKING_THINGS: Readonly<Record<string, ActTwoThingKey>> = { sentry: "security", double: "copy", "dread-4": "scp_049" };

function speakerOf(by: StoryLine["by"]): Speaker {
  if (by === "player") return HERO;
  if (by === "narrator") throw new Error("content/act2: no line of Act 2 is the narrator's (story 5.3)");
  const thing = SPEAKING_THINGS[by];
  return thing === undefined ? { by: "person", person: personOf(by) } : { by: "enemy", enemy: actTwoThingId(thing) };
}

const lineOf = (l: StoryLine): Line => ({ who: speakerOf(l.by), says: l.text });

// ---- the pieces ------------------------------------------------------------------------------------------------------

/**
 * A thing of the act: one of its own kinds (act2/things.ts), Act 1's SCP-610, which is under the floor here too, or since
 * 2026-12-25 another of Act 1's at this act's size (content/sizes.ts): its small numbers, asked for so ("we can use the variety
 * later as well"), and who got out of its Hard rooms.
 */
export type Foe = ActTwoThingKey | "rats" | ActOneFoe;
type ActOneFoe = "lizard" | "hut" | "gorilla" | "scout" | "shoes" | "bear" | "scp_173" | "scp_096" | "scp_1048";
const ACT_ONES = ["lizard", "hut", "gorilla", "scout", "shoes", "bear", "scp_173", "scp_096", "scp_1048"] as const satisfies readonly (ActOneFoe & ActOneThingKey)[];
const isActOnes = (k: Foe): k is ActOneFoe => (ACT_ONES as readonly string[]).includes(k);
export const foeId = (k: Foe): EnemyId => (k === "rats" ? thingId(k) : isActOnes(k) ? actOneThingId(k) : actTwoThingId(k));
const thingOf = (k: Foe): { readonly name: string; readonly nerve: number } => (k === "rats" ? THINGS[k] : isActOnes(k) ? ACT_ONE_THINGS[k] : ACT_TWO_THINGS[k]);
export const foeName = (k: Foe): string => thingOf(k).name;
/** The moves a thing makes first where its room has it wait a turn (`Piece.waits`): one of Act 1's winds up for both its blows at once, as it does there. */
function waitsFirst(k: Foe): readonly ActionId[] {
  const { winds, waits } = isActOnes(k) ? ACT_ONE_THINGS[k] : { winds: undefined, waits: (k === "rats" ? THINGS[k] : ACT_TWO_THINGS[k]).waits };
  if (winds === undefined && waits === undefined) throw new Error(`content/act2: ${k} has no turn it waits`);
  return winds === undefined ? waitIds(isActOnes(k) || k === "rats" ? k : `a2_${k}`) : windUpIds(k);
}

/** A piece's kind on the plan (content/map.ts `PLAN.kinds`), as act one's. */
export type PieceKind = "open" | "fight" | "odd" | "hard" | "middle" | "post" | "boss" | "out";

export type Piece = {
  /** The case's key after the pack's prefix. */
  readonly key: string;
  /** The bible's scene it plays. */
  readonly scene: string;
  readonly kind: PieceKind;
  /** For an `out` piece, the key of the Hard room it got out of, as act one's. */
  readonly of?: string;
  /** How big somebody is in this room alone (content/sizes.ts). */
  readonly sizes?: Partial<Readonly<Record<Foe, RoomSize>>>;
  /** The first wave, front first: on the board from the first turn. */
  readonly things: NonEmpty<Foe>;
  /** The second wave, "in order": it comes in by `via` once the first is shut in. */
  readonly then?: { readonly things: NonEmpty<Foe>; readonly via: Way };
  /** What the first wave's callers call in, in the order their moves call them (the case's `mech.cage.calls`). */
  readonly calls?: NonEmpty<Foe>;
  /** Its calls bring one in each time they are made, or never (`CaseData.again`). */
  readonly again?: true;
  /** The things that hide in it beside any that hide by their own data (synthesis 10). */
  readonly hides?: readonly ActTwoThingKey[];
  /** The things that ask nothing of their own in it (mechanics/types.ts `CaseData.plain`). */
  readonly plain?: readonly ActTwoThingKey[];
  /** The room is one hand long, and which of them it is (content/one-hand.ts). */
  readonly oneHand?: OneHandRoom;
  /** How many turns each of them waits out before its own order, front first, its next hit over its head (`ThingTwo.waits`). */
  readonly waits?: readonly (0 | 1)[];
  /** On Hard one more stands at its door from turn one, and comes in on turn three: this one, or whom content/hard.ts says. */
  readonly hardDoor?: true | Foe | NonEmpty<Foe>;
  /** Who stands in the picture and is never in the fight. */
  readonly people?: readonly Person[];
};

/** Ruth, behind him at the picture's left, until the middle room. */
const RUTH_BEHIND: Person = { who: RUTH, at: 0.07 };
/** SCP-2662, hiding behind the guards at the control room's door (story 7.2). */
const RUNNER_HIDING: Person = { who: RUNNER, at: { x: 0.95, lift: 0.08 } };

// The ways of the second waves of 2026-12-22: the top of the stairs, and the back office's door.
const STAIR_TOP: Way = { id: wayId("stair_top"), at: { x: 0.95, lift: 0.06 } };
const BACK_OFFICE: Way = { id: wayId("back_office"), at: { x: 0.95, lift: 0.06 } };

/** Somebody of Act 1 asleep in a room one hand long, where nerve and push are all that counts: as big as the gull and the robot who slept there before. */
const ASLEEP: RoomSize = { nerve: 14, push: 5 };

/**
 * Act 2's pieces, in the bible's order: who stands in each together, and what that asks. 2026-12-24, the owner: "I think it's good
 * to have a few foundation personnel around but I would like more of the enemies to be SCPs". So three of four whom one meets here
 * are numbers of the wiki, and the people are three kinds beside O5: the Researcher, the Red Right Hand and the Fox Breacher,
 * by themselves in Held alone. A room keeps its key whoever stands in it, so a saved run finds it. A piece's own row is the bible's
 * day less one (`ACT_TWO.caseRows`).
 */
export const ACT_TWO_PIECES: readonly Piece[] = [
  // The cold opens, one a run: the top of the stairs, Ruth behind him. Nobody has one more at its door on Hard before the last
  // rooms, so nobody meets that before the act has been seen (test/hard.test.ts).
  // Nets, four cards and then every card: his net keeps the rest of the hand, and the gull in it, out once he is shut in, counts
  // each card he plays.
  { key: "a2_nets", scene: "a2-first-nets", kind: "open", things: ["security"], then: { things: ["gull"], via: STAIR_TOP }, people: [RUTH_BEHIND] },
  // Have We Met?, can you finish it today: the robot is somebody else tomorrow. The cat waits for nothing, and two more come after it.
  { key: "a2_rats", scene: "a2-first-rats", kind: "open", things: ["robot", "brass"], then: { things: ["brass", "brass"], via: STAIR_TOP }, people: [RUTH_BEHIND] },

  // Row 2 (the bible's day 2). Surround Sound, how loud: the hawk plays his loudest card again, and each heap that pops screams on top.
  { key: "a2_typing", scene: "a2-typing", kind: "fight", things: ["balloons", "hawk", "balloons"], waits: [0, 1, 1] },
  // Lunch Break, play a card or keep it: in the cage the gull counts every card he plays, and the grub fines him for every card he keeps.
  { key: "a2_lunch", scene: "a2-lunch", kind: "fight", things: ["gull", "grub"] },
  // The Filing Room, what a card is worth unplayed: each one kept frightens the ink, and what the Researcher can't take goes on to it.
  { key: "a2_filing", scene: "a2-filing", kind: "odd", things: ["chair", "ink"], waits: [0, 1] },
  // One hand long (content/one-hand.ts): four asleep in the canteen queue, the front one badly.
  { key: "a2_canteen", scene: "a2-canteen", kind: "odd", oneHand: "feeding", things: ["brass", "lizard", "gorilla", "hider"], sizes: { lizard: ASLEEP, gorilla: ASLEEP } },
  // One hand long (content/lift.ts): three asleep before the goods lift's doors.
  { key: "a2_lift", scene: "a2-lift", kind: "odd", oneHand: "lift", things: ["hut", "hider", "gorilla"], sizes: { hut: ASLEEP, gorilla: { nerve: 16, push: 6 } } },
  // One hand long (content/copy-room.ts): three asleep by the photocopier, one of them a copy of him.
  { key: "a2_copies", scene: "a2-copies", kind: "odd", oneHand: "copies", things: ["brass", "lizard", "copy"], sizes: { lizard: ASLEEP } },
  // Row 3. The Meeting, aimed, loud, aimed: noise finds the cat, an aimed card whoever is at the back, and never two aimed in a row.
  { key: "a2_meeting", scene: "a2-meeting", kind: "fight", things: ["suit", "chair", "hider"], waits: [0, 0, 1] },
  // Overtime, is it enough to finish it today: the Researcher passes on to the robot what he can't take. Two more out of the back office.
  { key: "a2_overtime", scene: "a2-overtime", kind: "fight", things: ["chair", "robot"], then: { things: ["lizard", "brass"], via: BACK_OFFICE } },
  // Casual Friday, what his loudest card is: nothing he aims finds the cats, and the hawk between them plays that card again.
  { key: "a2_casual", scene: "a2-casual", kind: "fight", things: ["suit", "hawk", "suit"], waits: [0, 0, 1] },
  // Lab Four, which two now: four that go in by twos (mechanics/cage/foes/brass.ts).
  { key: "a2_lab", scene: "a2-lab", kind: "fight", things: ["brass", "brass", "brass", "brass"] },
  // One hand long: three asleep on the post.
  { key: "a2_post", scene: "a2-post", kind: "odd", oneHand: "lost", things: ["lizard", "scout", "hider"], sizes: { lizard: ASLEEP, scout: ASLEEP } },
  // No Such Department, one big card and not three small: it goes on from the one who works there to what grows on the walls, and
  // each card played is 2 more push for either of them till the next turn.
  { key: "a2_department", scene: "a2-department", kind: "odd", things: ["rats", "chair", "rats"], waits: [1, 0, 1] },
  // 2026-12-25: six more rooms of whom there are several of, or of people, for a run meets each of the others once (content/canon.ts)
  // and there were two such rooms among this act's Fights.
  // Petty Cash, how long to let them eat: the lizards get heavier every turn, and the doctor passes on what he can't take.
  { key: "a2_cash", scene: "a2-cash", kind: "fight", things: ["lizard", "chair", "lizard"], waits: [0, 0, 1] },
  // Somebody's Birthday, which two now: each heap that pops frightens the rest, and the cats go in by twos.
  { key: "a2_birthday", scene: "a2-birthday", kind: "fight", things: ["balloons", "brass", "brass"], waits: [0, 0, 1] },
  // Front Desk, whom to leave alone: the squads shoot the copy for him, and every card he aims at them makes it push harder.
  { key: "a2_front_desk", scene: "a2-front-desk", kind: "fight", things: ["copy", "scout", "scout"] },
  // The Waiting Room, just enough and no more: in the cage a patient pushes with its panic alone, and every second card misses the one
  // between them.
  { key: "a2_waiting", scene: "a2-waiting", kind: "fight", things: ["patient", "shoes", "patient"], waits: [0, 1, 0] },
  // Hot Desk (an Unknown room), few cards and good ones: never two aimed in a row, and once a house is in each card costs a bar.
  { key: "a2_hot_desk", scene: "a2-hot-desk", kind: "odd", things: ["hut", "hut", "hider"], waits: [0, 1, 1], sizes: { hut: { nerve: 11, push: 3, blow: 2 } } },
  // Sign In, Please, whether to let one hit him: it walks in by itself, and he has four cards while the net is loose.
  { key: "a2_sign_in", scene: "a2-sign-in", kind: "fight", things: ["gorilla", "security"], waits: [0, 1] },
  // Who got out (2026-12-25), as act one's: of its Hard rooms, and of this act's.
  // Stocktaking, how to find the cats and keep an eye on it: only noise finds them, and noise is no look.
  { key: "a2_out_173", scene: "a2-out-173", kind: "out", of: "room_173", things: ["suit", "scp_173", "suit"], waits: [0, 0, 1] },
  // Exit Interview, how to frighten it without a look: what the doctors can't take they pass on to it.
  { key: "a2_out_096", scene: "a2-out-096", kind: "out", of: "room_096", things: ["chair", "scp_096", "chair"], waits: [0, 1, 0] },
  // Arts and Crafts, the family at once or the bears first, with one there that walks in by itself.
  { key: "a2_out_1048", scene: "a2-out-1048", kind: "out", of: "room_1048", things: ["gorilla", "scp_1048"], calls: ["bear", "bear"] },
  // Returns, which card goes in: no two aimed in a row, so he has few to aim at the machine.
  { key: "a2_out_914", scene: "a2-out-914", kind: "out", of: "a2_clockworks", things: ["scp_914", "hider"], calls: ["copy"], again: true, waits: [0, 1] },
  // Sick Leave, in what order: his slip asks for quiet and Loud by turns, and only the Loud ones find the cat.
  { key: "a2_out_049", scene: "a2-out-049", kind: "out", of: "a2_surgery", things: ["scp_049", "suit"], calls: ["patient"], waits: [0, 1] },
  // Rising Damp, with four cards: he stands behind one of them.
  { key: "a2_out_106", scene: "a2-out-106", kind: "out", of: "a2_rot", things: ["security", "scp_106"], waits: [1, 0] },
  // The Hard rooms (A4 r3, 2026-12-21; LN703, LN729, LN730): three famous SCPs, one before the middle room and two after
  // it, by their own rows (content/map.ts `PLAN.counts.hard.before`).
  // Before it (the bible's day 4, own row 3): SCP-914 and the wrong copy walking out of it. 2026-12-22: on 1:1 it puts out
  // one more only where he aimed at it that turn (mechanics/cage/foes/scp_914.ts); one came on turn 1 whatever he played.
  { key: "a2_clockworks", scene: "a2-clockworks", kind: "hard", things: ["scp_914", "copy"], calls: ["copy"], again: true },
  // After it (row 7): SCP-049 and one of his patients; his second move cures one more, who joins the fight.
  { key: "a2_surgery", scene: "a2-surgery", kind: "hard", things: ["scp_049", "patient"], calls: ["patient"] },
  // SCP-106, alone, rotting the bars off the cage.
  { key: "a2_rot", scene: "a2-rot", kind: "hard", things: ["scp_106"] },
  // The middle room, one of three a run. Held, whom first: four cards a turn while the one is loose, and the other rams him for every
  // door shut without him. They come to take Ruth, who stands behind him. People alone, as an event.
  { key: "a2_mid", scene: "a2-mid", kind: "middle", things: ["security", "third_chair"], waits: [0, 1], people: [RUTH_BEHIND] },
  // The White Room, how many cards to keep: each one frightens the ink and costs him health with the grub. Both wait turn one out (2026-12-25):
  // with the ink a turn ahead, turn two took 47 of his 70 on Hard from somebody who played nothing, and in no other room more than 39.
  { key: "a2_white_room", scene: "a2-white-room", kind: "middle", things: ["ink", "grub"], waits: [1, 1], people: [RUTH_BEHIND] },
  // The Quiet Room, who can hear him: what eats every sound eats it on its own side of the bars, so while it is loose the heaps that
  // hide behind it pop without a sound.
  { key: "a2_quiet_room", scene: "a2-quiet", kind: "middle", things: ["quiet", "balloons", "balloons"], hides: ["balloons"], people: [RUTH_BEHIND] },
  // The last guard post, one of four a run, each with one more at its door on Hard: SCP-610 at two of them, and somebody else at the
  // others (2026-12-25: every run ended the act on the same red heap). The Control Room, is a loud one among the four: his
  // net holds the rest of the hand, and nothing he aims finds the cats. SCP-2662 hides behind them.
  { key: "a2_late", scene: "a2-late", kind: "post", things: ["suit", "security", "suit"], hardDoor: true, waits: [0, 1, 1], people: [RUNNER_HIDING] },
  // Her Desk, how loud, and are there bars for twice: aiming feeds the copies, and noise comes back out of the hawk.
  { key: "a2_desk", scene: "a2-desk", kind: "post", things: ["copy", "hawk", "copy"], hardDoor: ["suit"], waits: [0, 1, 0] },
  // Off Its Hinges, which door to give away: he rams him for each one shut without him, and the snake opens the last.
  { key: "a2_burned", scene: "a2-burned", kind: "post", things: ["third_chair", "snake", "brass"], hardDoor: ["hider"], waits: [0, 1, 0] },
  // Heart to Heart, which two cards a turn: the rest miss it.
  { key: "a2_lab_last", scene: "a2-lab-last", kind: "post", things: ["vents"], hardDoor: true },
  // The lift to the yard: O5 alone, and her first move calls one guard to the lift. 2026-12-22, the Hard tuning: a guard
  // stood beside her from the start as well, and she ended 42 of the 161 whole Hard runs that met her. On 24 of
  // those boards, two shuffles each, the search player beat her 67% with him there and 81% without (15 points more, 4 to
  // 27); from 30 to 44 health, 69% and 94%.
  // He is her own man and brings no net (2026-12-22): four cards a turn against a boss was too much.
  { key: "a2_boss", scene: "a2-boss", kind: "boss", things: ["director"], calls: ["security"], plain: ["security"] },
  // The act's second boss (2026-12-24), alone.
  { key: "a2_boss_1471", scene: "a2-boss-1471", kind: "boss", things: ["scp_1471"] },
  // The third (2026-12-24): one of them as it opens.
  { key: "a2_boss_3199", scene: "a2-boss-3199", kind: "boss", things: ["scp_3199"] },
];

const TIER: Readonly<Record<PieceKind, CaseTier>> = { open: "normal", fight: "normal", odd: "normal", middle: "normal", post: "normal", hard: "elite", boss: "boss", out: "normal" };

/** The bible's Act 2 scene of a key; a key the bible lacks fails as the pack loads. */
export function sceneOf(key: string): Scene {
  const s = story.scenes.find((x) => x.key === key && x.act === ACT);
  if (s === undefined) throw new Error(`content/act2: the bible has no Act 2 scene ${key}`);
  return s;
}

export const pieceCaseId = (p: Pick<Piece, "key">): CaseId => caseId(`${PREFIX}${p.key}`);

/** The flag the middle room sets as it closes: Ruth is held from here to the act's close (story 6.4; ask G2-ruth-flag). */
export const RUTH_HELD: FlagId = flagId(`${PREFIX}ruth_held`);

/** The act's bosses besides O5, by their rooms' keys, as act one's (act1/index.ts `SHUT_IN`): the flag its fight's end leaves, the scene the act then closes on, and its painting: that of the page before it is the scene's own. */
export const SHUT_IN: Readonly<Record<string, { readonly who: string; readonly flag: FlagId; readonly close: string; /** The painting of the page after it. */ readonly second: string } | undefined>> = {
  a2_boss_1471: { who: "SCP-1471", flag: flagId(`${PREFIX}scp_1471_shut_in`), close: "a2-close-1471", second: "scene/a2-close-1471-lens" },
  a2_boss_3199: { who: "SCP-3199", flag: flagId(`${PREFIX}scp_3199_shut_in`), close: "a2-close-3199", second: "scene/a2-close-3199" },
};
const SHUTS = Object.values(SHUT_IN).flatMap((x) => (x === undefined ? [] : [x]));

/** What a Hard room's stop shows on the plan before it is chosen: the thing in it, by name (ask T5-walked-hard). */
const marksOf = (p: Piece): readonly string[] | null => (p.kind === "hard" ? [foeName(p.things[0])] : null);

function caseOf(p: Piece): CaseDef {
  const s = sceneOf(p.scene);
  const id = pieceCaseId(p);
  // In a room one hand long each opens on its first move that hits: what he wakes there hits him.
  const past = (k: Foe): number => (p.oneHand === undefined || k === "rats" || isActOnes(k) ? 0 : [...(ACT_TWO_THINGS[k].opener ?? []), ...ACT_TWO_THINGS[k].moves].findIndex((m) => m.hit > 0));
  const slot = (k: Foe): EnemySlot => ({ enemy: foeId(k), cast: null, ownStep: null, ...slotSize(sizeOf(ACT, p, k, foeId(k))), ...(past(k) > 0 ? { skip: past(k) } : {}) });
  const waits = (k: Foe, i: number): boolean => p.waits?.[i] === 1 || (isActOnes(k) && ACT_ONE_THINGS[k].late === true);
  // A4 r1 (the fixer; ask A1-optional-steps): the room's optional step, for the cage to judge, show and pay.
  const step = ACT_TWO_STEPS.find((x) => x.piece === p.key);
  const data: CaseData = {
    ...(p.oneHand === undefined ? {} : oneHandData(p.oneHand, p.things.map(foeId), 2)),
    ...hardBlowOf(2, p),
    ...hardPushOf(p),
    ...(p.hides === undefined ? {} : { hides: p.hides.map(actTwoThingId) }),
    ...(p.plain === undefined ? {} : { plain: p.plain.map(actTwoThingId) }),
    ...(p.calls === undefined ? {} : { calls: p.calls.map(foeId) }),
    ...(p.kind === "out" && p.things.includes("scp_1048") ? { slips: [foeId("scp_1048")] } : {}),
    ...sizesOf(ACT, p, [...p.things, ...(p.then?.things ?? []), ...(p.calls ?? [])].map((k) => [k, foeId(k)])),
    ...(p.again === undefined ? {} : { again: p.again }),
    ...(step === undefined ? {} : { step: cageStep(step, actTwoThingId) }),
  };
  const marks = marksOf(p);
  const door = atTheDoor<Foe>(p, "rats", (k) => thingOf(k).nerve);
  const hard = hardWaveOf(door.map(foeId));
  return {
    id,
    name: s.title,
    ...(Object.keys(data).length === 0 ? {} : { mech: { [CAGE]: data } }),
    act: ACT,
    tier: TIER[p.kind],
    street: false,
    place: { plate: `bg/case/${id}`, mirror: false, ways: [...(p.then === undefined ? [] : [p.then.via]), ...hard.ways] },
    opening: null,
    people: p.people ?? [],
    enemies: p.things.map((k, i): EnemySlot => (waits(k, i) ? { ...slot(k), opensWith: waitsFirst(k) } : slot(k))),
    waves: p.then === undefined ? [] : [{ enemies: nonEmpty(p.then.things.map(slot), `${p.key}'s second wave`), turn: null, via: p.then.via.id }],
    ...hard.waves,
    scene: { name: s.title, pattern: null },
    beats: [],
    optional: null,
    rival: null,
    onClose: p.kind === "middle" ? [{ op: "setFlag", flag: RUTH_HELD }] : SHUT_IN[p.key] === undefined ? [] : [{ op: "setFlag", flag: SHUT_IN[p.key]!.flag }],
    followUps: [],
    ...(marks === null ? {} : { marks }),
  };
}

/** Act 2's cases, one a piece. */
export const ACT_TWO_CASES: readonly CaseDef[] = ACT_TWO_PIECES.map(caseOf);

/** The case ids of a kind's pieces, in the bible's order. */
export const actTwoCasesOf = (kind: PieceKind): CaseId[] => ACT_TWO_PIECES.filter((p) => p.kind === kind).map(pieceCaseId);

function nonEmpty<T>(xs: readonly T[], what: string): NonEmpty<T> {
  const [first, ...rest] = xs;
  if (first === undefined) throw new Error(`content/act2: ${what} is empty`);
  return [first, ...rest];
}

// ---- the flags ----------------------------------------------------------------------------------------------------------

const HARD: readonly CaseId[] = actTwoCasesOf("hard");

/** Each Hard room's flag, set when it is walked past (content/map.ts `PLAN.passed`). Its thing climbs to the front gate (story 6.2; Act 3's). */
const LOOSE: Readonly<Record<CaseId, FlagId>> = Object.fromEntries(HARD.map((c) => [c, flagId(`${c}_loose`)]));

/** For act three's gate: each Hard room's flag and the thing it lets loose ahead (story 6.2). */
export const ACT_TWO_LOOSE: readonly { readonly flag: FlagId; readonly thing: EnemyId }[] = ACT_TWO_PIECES.filter((p) => p.kind === "hard").map((p) => ({
  flag: LOOSE[pieceCaseId(p)]!,
  thing: foeId(p.things[0]),
}));

/**
 * The flags' words: the player reads `meaning` and `name` (core observe.ts), so each Hard room's names the thing his plan
 * showed on its stop (`marks`), as act one's do (ask T5-walked-hard). Ruth's are the graphics lane's fixture's
 * (client/fixtures.ts `RUTH_HELD`), which the Rest room's page reads.
 */
const FLAGS: readonly FlagDef[] = [
  ...ACT_TWO_PIECES.filter((p) => p.kind === "hard").map((p) => {
    const what = foeName(p.things[0]);
    return { id: LOOSE[pieceCaseId(p)]!, name: `${what}, loose ahead`, meaning: wentPast(what) };
  }),
  // 2026-12-24: it named O5, whom a run may not meet now.
  { id: RUTH_HELD, name: "Ruth, held", meaning: "Ruth was held in a cell, from the middle of the Offices to their end." },
  ...SHUTS.map(({ who, flag }) => ({ id: flag, meaning: `you shut ${who} in at the end of the Offices.` })),
];

// ---- the plan's rows ------------------------------------------------------------------------------------------------------

const POOL: readonly PieceKind[] = ["fight", "odd", "hard"];

/** Each pool piece's own row, counted from 0 as the core counts: the bible's day less one. */
const CASE_ROWS: Readonly<Record<CaseId, number>> = Object.fromEntries(ACT_TWO_PIECES.filter((p) => POOL.includes(p.kind)).map((p) => [pieceCaseId(p), sceneOf(p.scene).day - 1]));

/** A follow-up and the case it follows, from the bible's `follows`. */
const FOLLOWS: Readonly<Record<CaseId, CaseId>> = Object.fromEntries(
  ACT_TWO_PIECES.flatMap((p) => {
    const first = sceneOf(p.scene).follows;
    if (first === undefined) return [];
    const of = ACT_TWO_PIECES.find((x) => x.scene === first);
    if (of === undefined) throw new Error(`content/act2: ${p.scene} follows ${first}, which is no piece`);
    return [[pieceCaseId(p), pieceCaseId(of)] as const];
  }),
);

// ---- the act's closing ------------------------------------------------------------------------------------------------

/**
 * The act's closing (core `ActDef.closing`; bible `a2-close`): he holds her cell's door open, whoever was the boss in the
 * cage behind them, and what the two of them say is the same in every run. The page after it is that boss's own.
 */
const CLOSING: readonly EndingSlot[] = (() => {
  const said = (key: string) => twoByTwo((sceneOf(key).lines ?? []).map(lineOf)).map(saysOf);
  const [open, book] = [said("a2-close"), said("a2-close-book")];
  const shut = (flag: FlagId, set: boolean) => ({ cond: "flag" as const, flag, set });
  const slot = ([first, ...more]: EndingSlot[number][]): EndingSlot => [first!, ...more];
  return [
    ...open.map((says) => slot([...SHUTS.map(({ flag, close }) => ({ when: [shut(flag, true)], panel: paintingOf(close), says })), { when: [], panel: paintingOf("a2-close"), says }])),
    slot([...SHUTS.map(({ flag, close, second }) => ({ when: [shut(flag, true)], panel: second, says: said(close)[0]! })), { when: [], panel: paintingOf("a2-close-book"), says: book[0]! }]),
    ...book.slice(1).map((says) => slot([{ when: SHUTS.map(({ flag }) => shut(flag, false)), panel: paintingOf("a2-close-book"), says }])),
  ];
})();
const CLOSING_LINES: readonly StoryLine[] = ["a2-close", "a2-close-book"].flatMap((k) => sceneOf(k).lines ?? []);

// ---- who the act shows ----------------------------------------------------------------------------------------------------

/**
 * The people the act's rooms and scenes show or give a line, by the bible's role, named as the cast names them: Ruth,
 * Gus, O5 (on the speakers and in her cell), the Porter (on her microphone) and SCP-2662.
 */
const PEOPLE: readonly PersonDef[] = (() => {
  const roles = new Set<string>(["keeper", "runner"]);
  for (const l of CLOSING_LINES) roles.add(l.by);
  return [...roles]
    .filter((r) => r !== "player" && r !== "narrator" && SPEAKING_THINGS[r] === undefined)
    .map((role) => {
      const who = story.cast.find((c) => c.id === role);
      if (who === undefined) throw new Error(`content/act2: the bible's cast has no ${role}`);
      return { id: personOf(role), name: who.name };
    });
})();

// ---- the act ------------------------------------------------------------------------------------------------------------

/** The lead board's three leads an act must name (core `ActDef`); a run on the plan reads none of them (ask T4-map-act-leads). */
function boardLead(key: string, kind: LeadKind, target: CaseId): LeadDef {
  return { id: leadId(`${PREFIX}lead_a2_${key}`), act: ACT, kind, title: key, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: target }, reads: [] };
}

const COLD_OPENS = nonEmpty(actTwoCasesOf("open"), "Act 2's cold opens");
const [BOSS, ...OTHER_BOSSES] = nonEmpty(actTwoCasesOf("boss"), "Act 2's boss");

const LEADS: readonly [LeadDef, LeadDef, LeadDef] = [
  boardLead("middle", "midpoint", nonEmpty(actTwoCasesOf("middle"), "Act 2's middle room")[0]),
  boardLead("hard", "elite", nonEmpty(HARD, "Act 2's Hard rooms")[0]),
  boardLead("street", "street", COLD_OPENS[0]),
];

/** Act 2 (story 7.2): the cold opens the plan's first row deals one of, the bosses a run is dealt one of, its opening and its closing. */
const ACT_DEF: ActDef = {
  act: ACT,
  name: "The Offices",
  coldOpens: COLD_OPENS,
  boss: { variants: [], fallback: BOSS },
  // A run saved before 2026-12-24 was dealt none of them and goes on with the one above, as act one's.
  others: { bosses: OTHER_BOSSES.map((fallback) => ({ variants: [], fallback })) },
  midpoint: LEADS[0].id,
  elites: [LEADS[1].id],
  pool: [],
  street: [LEADS[2].id],
  closing: CLOSING,
};

// ---- the act, as the pack's shared files join it --------------------------------------------------------------------------

/**
 * Each map kind's pool of Act 2's cases (content/map.ts `PLAN.kinds`): the plain Fight kind takes the rest of its plain
 * cases. `hard` is all three Hard rooms; the plan puts one before the middle row and two after it by their own rows.
 */
const KINDS: Readonly<Record<"open" | "odd" | "hard" | "middle" | "post", readonly CaseId[]>> = {
  open: COLD_OPENS,
  odd: actTwoCasesOf("odd"),
  hard: HARD,
  middle: actTwoCasesOf("middle"),
  post: actTwoCasesOf("post"),
};

export const ACT_TWO: {
  readonly act: ActDef;
  readonly leads: readonly LeadDef[];
  readonly cases: readonly CaseDef[];
  readonly enemies: typeof ACT_TWO_ENEMIES;
  readonly people: readonly PersonDef[];
  readonly flags: readonly FlagDef[];
  readonly passed: Readonly<Record<CaseId, FlagId>>;
  readonly caseRows: Readonly<Record<CaseId, number>>;
  readonly follows: Readonly<Record<CaseId, CaseId>>;
  readonly kinds: typeof KINDS;
  readonly pieces: readonly Piece[];
} = {
  act: ACT_DEF,
  leads: LEADS,
  cases: ACT_TWO_CASES,
  enemies: ACT_TWO_ENEMIES,
  people: PEOPLE,
  flags: FLAGS,
  passed: LOOSE,
  caseRows: CASE_ROWS,
  follows: FOLLOWS,
  kinds: KINDS,
  pieces: ACT_TWO_PIECES,
};

/** For the art plan: every thing and person the act shows, with the rooms it is in. */
export const ACT_TWO_CAST: readonly { readonly id: string; readonly name: string; readonly kind: "thing" | "person"; readonly rooms: readonly string[] }[] = [
  ...[...new Set(ACT_TWO_PIECES.flatMap((p) => [...p.things, ...(p.then?.things ?? []), ...(p.calls ?? [])]))].map((k) => ({
    id: foeId(k) as string,
    name: foeName(k),
    kind: "thing" as const,
    rooms: ACT_TWO_PIECES.filter((p) => [...p.things, ...(p.then?.things ?? []), ...(p.calls ?? [])].includes(k)).map((p) => sceneOf(p.scene).title),
  })),
  ...PEOPLE.map((p) => ({ id: p.id as string, name: p.name, kind: "person" as const, rooms: ACT_TWO_PIECES.filter((x) => (x.people ?? []).some((y) => y.who === p.id)).map((x) => sceneOf(x.scene).title) })),
];
