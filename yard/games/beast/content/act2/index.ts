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
// Words. A fight says nothing (content/said.ts), and no scene stands between rooms (content/fights.ts `SCENES`). That Ruth
// is held shows: she is gone from behind him, her cell is on the Rest room's page, and he opens it at the act's close.
//
// Numbers are drafts (act2/things.ts); A6 tunes them.

import type { ActDef, ActNo, CaseDef, CaseId, CaseTier, EndingSlot, EnemyId, EnemySlot, FlagDef, FlagId, LeadDef, LeadKind, Line, NonEmpty, Person, PersonDef, PersonId, RowScene, Speaker, Way } from "../../../../packages/core/src/index.ts";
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
import { THINGS, waitIds } from "../things.ts";
import { cageStep } from "../act1/steps.ts";
import { ACT_TWO_STEPS } from "./steps.ts";
import { atTheDoor, hardBlowOf, hardPushOf, hardWaveOf } from "../hard.ts";
import type { OneHandRoom } from "../one-hand.ts";
import { oneHandData } from "../one-hand.ts";
import { saidIn } from "../said.ts";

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

/** A thing of the act: one of its own kinds (act2/things.ts), or Act 1's SCP-610, which is under the floor here too. */
export type Foe = ActTwoThingKey | "rats";
export const foeId = (k: Foe): EnemyId => (k === "rats" ? thingId(k) : actTwoThingId(k));
const thingOf = (k: Foe): { readonly name: string; readonly nerve: number } => (k === "rats" ? THINGS[k] : ACT_TWO_THINGS[k]);
export const foeName = (k: Foe): string => thingOf(k).name;

/** A piece's kind on the plan (content/map.ts `PLAN.kinds`), as act one's. */
export type PieceKind = "open" | "fight" | "odd" | "hard" | "middle" | "post" | "boss";

export type Piece = {
  /** The case's key after the pack's prefix. */
  readonly key: string;
  /** The bible's scene it plays. */
  readonly scene: string;
  readonly kind: PieceKind;
  /** The first wave, front first: on the board from the first turn. */
  readonly things: NonEmpty<Foe>;
  /** The second wave, "in order": it comes in by `via` once the first is shut in. */
  readonly then?: { readonly things: NonEmpty<ActTwoThingKey>; readonly via: Way };
  /** What the first wave's callers call in, in the order their moves call them (the case's `mech.cage.calls`). */
  readonly calls?: NonEmpty<ActTwoThingKey>;
  /** Its calls bring one in each time they are made, or never (`CaseData.again`). */
  readonly again?: true;
  /** The things that hide in it beside any that hide by their own data (synthesis 10). */
  readonly hides?: readonly ActTwoThingKey[];
  /** The things that ask nothing of their own in it (mechanics/types.ts `CaseData.plain`). */
  readonly plain?: readonly ActTwoThingKey[];
  /** The room is one hand long, and which of them it is (content/one-hand.ts). */
  readonly oneHand?: OneHandRoom;
  /** The boss's one line as he comes in (2026-12-23, the coordinator: "and only his own"); content/said.ts. */
  readonly says?: string;
  /** How many turns each of them waits out before its own order, front first, its next hit over its head (`ThingTwo.waits`). */
  readonly waits?: readonly (0 | 1)[];
  /** On Hard one more stands at its door from turn one, and comes in on turn two: this one, or whom content/hard.ts says. */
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

/**
 * Act 2's pieces, in the bible's order. 2026-12-22, with a question on every common thing (mechanics/cage/foes): the
 * rooms of the middle row and of the last guard post have company chosen for what the things ask together. A piece's own
 * row is the bible's day less one (`ACT_TWO.caseRows`).
 */
export const ACT_TWO_PIECES: readonly Piece[] = [
  // The cold opens, one a run: the top of the stairs, Ruth behind him. Neither has one more at its door on Hard, so nobody
  // meets that before the act has been seen (2026-12-23, test/hard.test.ts). Together.
  // 2026-12-22: the second guard comes in once the first is shut in; side by side they hit for 14 on the first
  // turn. On the same decks the room costs 11 health on Hard where it cost 15.
  { key: "a2_nets", scene: "a2-first-nets", kind: "open", things: ["security"], then: { things: ["security"], via: STAIR_TOP }, people: [RUTH_BEHIND] },
  // Two rats. 2026-12-22: there were three. On the same decks the room costs 9 health on Hard where it cost 20.
  { key: "a2_rats", scene: "a2-first-rats", kind: "open", things: ["lab_rat", "lab_rat"], people: [RUTH_BEHIND] },

  // Row 2 (the bible's day 2). Three typewriters typing the same page. 2026-12-23: one more at the door on Hard made it 12
  // health for the test player with a person's habits, where it cost 7, so nobody stands there.
  { key: "a2_typing", scene: "a2-typing", kind: "fight", things: ["typewriter", "typewriter", "typewriter"] },
  // Lunch Break (2026-12-24, the small fry): play a card or keep it. In the cage the gull counts every card he plays, and Law's
  // Left Hand shoots for every card he keeps.
  { key: "a2_lunch", scene: "a2-lunch", kind: "fight", things: ["gull", "clerk"] },
  // Left Hands in the drawers: one shows, one hides in its drawer.
  { key: "a2_filing", scene: "a2-filing", kind: "odd", things: ["clerk", "clerk"], hardDoor: true, hides: ["clerk"] },
  // One hand long (content/one-hand.ts): four asleep in the canteen queue, the front one badly.
  { key: "a2_canteen", scene: "a2-canteen", kind: "odd", oneHand: "feeding", things: ["specimen", "clerk", "lab_rat", "white"] },
  // One hand long (content/lift.ts): three asleep before the goods lift's doors.
  { key: "a2_lift", scene: "a2-lift", kind: "odd", oneHand: "lift", things: ["lab_rat", "white", "security"] },
  // One hand long (content/copy-room.ts): three asleep by the photocopier, one of them a copy of him.
  { key: "a2_copies", scene: "a2-copies", kind: "odd", oneHand: "copies", things: ["specimen", "typewriter", "copy"] },
  // The thing at the head of the table, and the clerk who takes the minutes. 2026-12-22: its first move called him in, and 33
  // of the players' 76 Hard runs shut it in before that, and 36 paid nothing for the room. He is there from the start now,
  // so on turn one he cuts for the aimed cards the Head leaves in the hand: on the same boards the room costs 4 health more.
  { key: "a2_meeting", scene: "a2-meeting", kind: "fight", things: ["head", "clerk"], hardDoor: true },
  // Row 3. In order: a clerk at his desk and one of Lab Two's rats, then one more clerk out of the back office.
  // 2026-12-22: three clerks at once and then Security; on Hard the room ended 6 of the 17 runs that met it, and cost 17
  // health on the same decks. Then two clerks and a third, which was the Filing Room's fight over again a row later. With
  // the rat, what he starts on it he has to finish today, and the clerk cuts for each card he keeps back. It costs 7.
  { key: "a2_overtime", scene: "a2-overtime", kind: "fight", things: ["clerk", "lab_rat"], then: { things: ["clerk"], via: BACK_OFFICE }, hardDoor: true },
  // Casual Friday (2026-12-24, the small fry), what his loudest card is: nothing he aims finds the cats, and the Sound Man
  // between them plays that card again for him.
  { key: "a2_casual", scene: "a2-casual", kind: "fight", things: ["suit", "typewriter", "suit"], waits: [0, 0, 1] },
  // Four of Lab Four's small things, which go in by twos (mechanics/cage/foes/specimen.ts).
  { key: "a2_lab", scene: "a2-lab", kind: "fight", things: ["specimen", "specimen", "specimen", "specimen"], hardDoor: true },
  // One hand long: three asleep on the post.
  { key: "a2_post", scene: "a2-post", kind: "odd", oneHand: "lost", things: ["clerk", "lab_rat", "head"] },
  // The one clerk who works there, and the rats nobody else knows of. 2026-12-22: he was alone, under the desk, and on 70
  // drafted boards on Hard he cost 1 health and lost all 210 fights. He cuts for each card kept back, and each card played
  // is 2 more push for every swarm till the next turn, so what is enough today is the question from the first card.
  { key: "a2_department", scene: "a2-department", kind: "odd", things: ["rats", "clerk", "rats"], waits: [1, 0, 1], hardDoor: "clerk" },
  // Row 5. The last one from Lab Four, alone, after Lab Four.
  { key: "a2_lab_last", scene: "a2-lab-last", kind: "fight", things: ["vents"], hardDoor: "specimen" },
  // The Hard rooms (A4 r3, 2026-12-21; LN703, LN729, LN730): three famous SCPs, one before the middle room and two after
  // it, by their own rows (content/map.ts `PLAN.counts.hard.before`).
  // Before it (the bible's day 4, own row 3): SCP-914 and the wrong copy walking out of it. 2026-12-22: on 1:1 it puts out
  // one more only where he aimed at it that turn (mechanics/cage/foes/scp_914.ts); one came on turn 1 whatever he played.
  { key: "a2_clockworks", scene: "a2-clockworks", kind: "hard", things: ["scp_914", "copy"], calls: ["copy"], again: true },
  // After it (row 7): SCP-049 and one of his patients; his second move cures one more, who joins the fight.
  { key: "a2_surgery", scene: "a2-surgery", kind: "hard", things: ["scp_049", "patient"], calls: ["patient"] },
  // SCP-106, alone, rotting the bars off the cage.
  { key: "a2_rot", scene: "a2-rot", kind: "hard", things: ["scp_106"] },
  // The middle room, one of three a run (2026-12-23): it was Held in every run. From the same starts, on Hard, each costs
  // what Held does, within 3 health. What each asks:
  // Held, four cards at once and none kept: his net holds the rest of the hand, and the clerk cuts for what is left of the
  // four. A guard and a clerk come to hold Ruth, who stands behind him. 2026-12-22: no second guard after them. On Hard it
  // ended 11 of the 64 runs that met it; on the same decks it costs 7 health where it cost 11.
  { key: "a2_mid", scene: "a2-mid", kind: "middle", things: ["security", "clerk"], hardDoor: ["clerk", "clerk"], people: [RUTH_BEHIND] },
  // The White Room, now or tomorrow: it runs in with tomorrow's first card and wants all the bars then, and the clerk cuts
  // for each card kept back for it. He stands where one of Lab Four's small things did until 2026-12-23, which asked nothing.
  { key: "a2_white_room", scene: "a2-white-room", kind: "middle", things: ["clerk", "white"], hardDoor: "specimen", people: [RUTH_BEHIND] },
  // The Quiet Room, who can hear him: what eats every sound eats it on its own side of the bars, and two of Lab Four's small
  // things hide behind it, to be aimed at one by one while it is loose. A clerk stands at its door on Hard: with a third small
  // thing there it cost 7 health more than Held, and with nobody 5 less.
  { key: "a2_quiet_room", scene: "a2-quiet", kind: "middle", things: ["quiet", "specimen", "specimen"], hardDoor: "clerk", hides: ["specimen"], people: [RUTH_BEHIND] },
  // The last guard post, one of three a run (2026-12-23): it was the control room's door in every run. What each asks:
  // The Control Room, four cards a turn: two of her guards side by side, each with his net, SCP-2662 hiding
  // behind them. 2026-12-22: no third guard after them. On Hard the room ended 10 of the 53 runs that met it; on the same
  // decks it costs 8 health where it cost 15. And only the front one shoots on turn one: with both, no play of a third of
  // the real decks lost less than 7 there, and seven runs that came in with 15 health or less ended in it.
  { key: "a2_late", scene: "a2-late", kind: "post", things: ["security", "security"], hardDoor: true, waits: [0, 1], people: [RUNNER_HIDING] },
  // Her Desk, how loud to be: each typewriter types his loudest card once more as his turn ends, and it can bring them all in on
  // too few bars. A clerk files what they type.
  { key: "a2_desk", scene: "a2-desk", kind: "post", things: ["typewriter", "clerk", "typewriter"], hardDoor: true },
  // Burned Open, which door to give away: a man in a mask burns open the last cell shut, once, so who goes in it is the
  // question, between two of Lab Four's small things, which are running from him. 2026-12-22: another came after
  // him, and for an hour he came in alone once the two were shut in, which asked nothing. On the same decks the room costs
  // 10 health on Hard where it cost 26.
  { key: "a2_burned", scene: "a2-burned", kind: "post", things: ["specimen", "masked", "specimen"], hardDoor: true },
  // The lift to the yard: O5 alone, and her first move calls one guard to the lift. 2026-12-22, the Hard tuning: a guard
  // stood beside her from the start as well, and she ended 42 of the 161 whole Hard runs that met her. On 24 of
  // those boards, two shuffles each, the search player beat her 67% with him there and 81% without (15 points more, 4 to
  // 27); from 30 to 44 health, 69% and 94%.
  // He is her own man and brings no net (2026-12-22): four cards a turn against a boss was too much.
  { key: "a2_boss", scene: "a2-boss", kind: "boss", things: ["director"], says: `This is ${O5}.`, calls: ["security"], plain: ["security"] },
  // The act's second boss (2026-12-24), alone. It says nothing of its own.
  { key: "a2_boss_1471", scene: "a2-boss-1471", kind: "boss", things: ["scp_1471"] },
  // The third (2026-12-24): one of them as it opens.
  { key: "a2_boss_3199", scene: "a2-boss-3199", kind: "boss", things: ["scp_3199"] },
];

const TIER: Readonly<Record<PieceKind, CaseTier>> = { open: "normal", fight: "normal", odd: "normal", middle: "normal", post: "normal", hard: "elite", boss: "boss" };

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
  // In a room one hand long each opens on its first move that hits: what he wakes there hits him, and the Head of the
  // Table's first only calls a clerk.
  const past = (k: Foe): number => (p.oneHand === undefined || k === "rats" ? 0 : [...(ACT_TWO_THINGS[k].opener ?? []), ...ACT_TWO_THINGS[k].moves].findIndex((m) => m.hit > 0));
  const slot = (k: Foe): EnemySlot => ({ enemy: foeId(k), cast: null, ownStep: null, ...(past(k) > 0 ? { skip: past(k) } : {}) });
  // A4 r1 (the fixer; ask A1-optional-steps): the room's optional step, for the cage to judge, show and pay.
  const step = ACT_TWO_STEPS.find((x) => x.piece === p.key);
  const data: CaseData = {
    ...(p.oneHand === undefined ? {} : oneHandData(p.oneHand, p.things.map(foeId), 2)),
    ...hardBlowOf(2, p),
    ...hardPushOf(p),
    ...(p.hides === undefined ? {} : { hides: p.hides.map(actTwoThingId) }),
    ...(p.plain === undefined ? {} : { plain: p.plain.map(actTwoThingId) }),
    ...(p.calls === undefined ? {} : { calls: p.calls.map(actTwoThingId) }),
    ...(p.again === undefined ? {} : { again: p.again }),
    ...(step === undefined ? {} : { step: cageStep(step, actTwoThingId) }),
  };
  const marks = marksOf(p);
  const door = atTheDoor<Foe>(p, "security", (k) => thingOf(k).nerve);
  const hard = hardWaveOf(door.map(foeId));
  return {
    id,
    name: s.title,
    ...(Object.keys(data).length === 0 ? {} : { mech: { [CAGE]: data } }),
    act: ACT,
    tier: TIER[p.kind],
    street: false,
    place: { plate: `bg/case/${id}`, mirror: false, ways: [...(p.then === undefined ? [] : [p.then.via]), ...hard.ways] },
    opening: saidIn(p, foeId(p.things[0])),
    people: p.people ?? [],
    enemies: p.things.map((k, i): EnemySlot => (p.waits?.[i] === 1 ? { ...slot(k), opensWith: waitIds(k === "rats" ? k : `a2_${k}`) } : slot(k))),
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
