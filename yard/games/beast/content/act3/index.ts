// Act three, the Yard (A4, the acts rough, the act-three author, 2026-12-19): every encounter of the act, written from
// the story's Act 3 (bible/story.ts 7.3; docs/yard/beast/story/synthesis.md 7.3, 6.2 and 8) in act one's shape
// (content/act1/index.ts `ACT_ONE`), so the pack's shared files join the three acts the same way: `ACT_THREE.cases`,
// `.enemies` (act3/things.ts), `.people`, `.act` and `.leads`, `.flags` and `.passed` (its Hard rooms walked past), and
// `.scenes`, `.caseRows`, `.follows` and `.kinds` for the plan (content/map.ts `PLAN`). `ACT_THREE_ROOMS` gives each case
// the bible's scene it plays (the fight's captions, client/dress.tsx), `ACT_THREE_CAST` the art plan's list, and
// act3/steps.ts the rooms' optional steps as data for the cage to judge.
//
// The front gate (story 6.2; synthesis 12.4; asks G2-gate-crowd, G2-gate-row, T5-walked-hard). SCP-3125 stands at the
// gate with two things of the yard. Behind them waits the queue: every Hard room of the run walked past, in all three
// acts, sends its thing ahead to the gate (each act's `passed` flag). The cage reads the queue as the fight starts
// (`mech.cage.queue`; mechanics/cage/index.ts), shows it, and lets it in: the Porter is the room's Scene (core
// `SceneDef.pattern`), never in the fight and never caged, as the bible's close has him "standing alone in the gateway,
// still holding the gate". His After you lets the next in line through while fewer than three things are on the board,
// and he never says it twice running (Holds the Gate between). A gate cleared with things still waiting brings the next
// three in, as often as it must. So the board holds at most three things at once, and every thing marked for the gate
// is fought: none disappears. How hard the gate is grows with the Hard rooms walked past, and taking a Hard room is how
// a run makes its gate smaller.
//
// Staging. A fight has no steps: it is won by caging the last thing (promise 11), so its stages are its waves. The Beast
// stands at the left facing right, the open cage before him; the things stand at his right facing him, the first listed
// nearest. "Together": every thing is on the board from the first turn. "In order": the next wave comes in by the way
// named once the room is clear, never on a turn's number (promise 25). Ruth stands behind him in every room (she walks
// with him again: story 7.3, she reads the gate's page and the room's sign). Each picture is the case's own plate
// (`bg/case/<id>`), a part of the yard at night.
//
// Rooms. Act 3 holds four to six things a room (synthesis 12.5) with three on the board at once (ask G2-gate-row), the
// rest coming in order; a cold open and an Unknown room hold fewer, as Act 1's do. Every number is a draft's; A6 tunes.
//
// Words. Each room's way in is its scene's opening and its way out its close (L111), read from the bible. The middle room
// and the last guard post are come to by a row's scene, which says their way in; what is said after their fights is
// said too: the middle room's "Nobody leaves early." with its close, and the gate's page (the act's turn, 7.5) on the
// Rest row's scene, before One at a Time.

import type { ActDef, CaseDef, CaseId, CaseTier, EndingSays, EndingSlot, EnemyDef, EnemyId, EnemySlot, FlagDef, FlagId, LeadDef, LeadKind, Line, NonEmpty, PatternDef, Person, PersonDef, PersonId, RowScene, SceneDef, Speaker, Way } from "../../../../packages/core/src/index.ts";
import { HERO, actionId, caseId, flagId, leadId, personId, wayId } from "../../../../packages/core/src/index.ts";
import type { Line as StoryLine, Scene } from "../../../../packages/lint/src/story/types.ts";
import { story } from "../../bible/story.ts";
import { OPEN_MOST } from "../../mechanics/cage/data.ts";
import type { CaseData } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { PREFIX, thingId } from "../keys.ts";
import type { ActThreeThingKey } from "./things.ts";
import { ACT_THREE_ENEMIES, ACT_THREE_THINGS, actThreeThingId } from "./things.ts";
import { cageStep } from "../act1/steps.ts";
import { ACT_THREE_STEPS } from "./steps.ts";

// ---- the things and the people ---------------------------------------------------------------------------------------

/** A thing of the act: one of its own kinds (act3/things.ts). */
export type Foe = ActThreeThingKey;
export const foeId = actThreeThingId;
export const foeName = (k: Foe): string => ACT_THREE_THINGS[k].name;

/** A person of the bible's cast as the content names them: `beast_<role>` (content/map.ts's keys, kept). */
const personOf = (role: string): PersonId => personId(`${PREFIX}${role.replace(/-/g, "_")}`);

const RUTH = personOf("keeper");
const PORTER = personOf("villain");

/**
 * The bible's speakers that are things of the fight: SCP-3125, the Thing from the Bottom (Act 3 cages it), the two old
 * things of the yard that answer him, and the Counting Man through his cell door at home (Act 1's thing).
 */
const SPEAKING_THINGS: Readonly<Record<string, EnemyId>> = {
  "boss-3": foeId("scp_3125"),
  runner: foeId("runner"),
  "dread-5": foeId("tall"),
  "dread-6": foeId("pole"),
  "boss-1": thingId("counting"),
};

/** The bible's speaker as the content's: the Beast is the hero; a thing of the pack speaks as itself; the rest are people. */
function speakerOf(by: StoryLine["by"]): Speaker {
  if (by === "player") return HERO;
  if (by === "narrator") throw new Error("content/act3: no line of Act 3 is the narrator's (story 5.3)");
  const thing = SPEAKING_THINGS[by];
  return thing === undefined ? { by: "person", person: personOf(by) } : { by: "enemy", enemy: thing };
}

const lineOf = (l: StoryLine): Line => ({ who: speakerOf(l.by), says: l.text });

// ---- the pieces ------------------------------------------------------------------------------------------------------

/**
 * A piece's kind on the plan (content/map.ts `PLAN.kinds`): a cold open, a Fight, an Unknown room, a Hard fight, the
 * middle room, the last guard post, or the act's boss (the plan's last stop).
 */
export type PieceKind = "open" | "fight" | "odd" | "hard" | "middle" | "post" | "boss";

export type Piece = {
  /** The case's key after the pack's prefix: `a3_` and the bible's scene. */
  readonly key: string;
  /** The bible's scene it plays. */
  readonly scene: string;
  readonly kind: PieceKind;
  /** The first wave, front first: on the board from the first turn. */
  readonly things: NonEmpty<Foe>;
  /** The waves after it, "in order": each comes in by its way once the room is clear. */
  readonly then?: readonly { readonly things: NonEmpty<Foe>; readonly via: Way }[];
  /** The things that hide in it beside any that hide by their own data (synthesis 10). */
  readonly hides?: readonly Foe[];
  /** Who stands in the picture and is never in the fight. */
  readonly people?: readonly Person[];
};

/** Ruth, behind him at the picture's left: she walks with him through the yard (story 7.3). */
const RUTH_BEHIND: Person = { who: RUTH, at: 0.07 };
/** The Porter in the open gateway at the back of the picture, holding the gate (story 7.3, *The Front Gate*). */
const PORTER_AT_GATE: Person = { who: PORTER, at: { x: 0.93, lift: 0.08 } };

/** The ways the later waves come in by: the fence's top wire, a floodlight pole, the kennel run, the drain grate, the gatehouse door, the gate itself. */
const FENCE: Way = { id: wayId("fence"), at: { x: 0.92, lift: 0.2 } };
const POLE_TOP: Way = { id: wayId("pole_top"), at: { x: 0.85, lift: 0.3 } };
const RUN: Way = { id: wayId("kennel_run"), at: 0.9 };
const GRATE: Way = { id: wayId("grate"), at: 0.8 };
const GATEHOUSE_DOOR: Way = { id: wayId("gatehouse_door"), at: 0.9 };
const QUEUE: Way = { id: wayId("queue"), at: 0.95 };

/** Act 3's pieces, in the bible's order. A piece's own row is the bible's day less one (`ACT_THREE.caseRows`). */
export const ACT_THREE_PIECES: readonly Piece[] = [
  // The cold opens, one a run: the yard at night, the first fight. Together.
  // "Three of the Site's dogs are loose in the yard."
  { key: "a3_dogs", scene: "a3-first-dogs", kind: "open", things: ["kennel_dog", "kennel_dog", "kennel_dog"], people: [RUTH_BEHIND] },
  // "Things are coming up under the loading dock's shutters."
  { key: "a3_dock", scene: "a3-first-dock", kind: "open", things: ["crawler", "crawler", "crawler"], people: [RUTH_BEHIND] },

  // Row 2. Two walkers on the wire and a crawler under it; the third walker steps over once they are in.
  { key: "a3_fence", scene: "a3-fence", kind: "fight", things: ["fence_walker", "crawler", "fence_walker"], then: [{ things: ["fence_walker"], via: FENCE }], people: [RUTH_BEHIND] },
  // Row 2: the Radio Room (an Unknown room): a guard at the set, and something in the static, hiding.
  { key: "a3_radio", scene: "a3-radio", kind: "odd", things: ["gate_guard", "crawler"], hides: ["crawler"], people: [RUTH_BEHIND] },

  // Row 3. Three car-sized moths at the lights, a fourth off the top of the pole.
  { key: "a3_floodlights", scene: "a3-floodlights", kind: "fight", things: ["big_moth", "big_moth", "big_moth"], then: [{ things: ["big_moth"], via: POLE_TOP }], people: [RUTH_BEHIND] },
  // The tracking dogs: three out, two more down the run. He counts them back in, and there is one too many.
  { key: "a3_kennels", scene: "a3-kennels", kind: "fight", things: ["kennel_dog", "kennel_dog", "kennel_dog"], then: [{ things: ["kennel_dog", "kennel_dog"], via: RUN }], people: [RUTH_BEHIND] },

  // Row 4. Arms up out of the drain, two more up the grate.
  { key: "a3_storm_drains", scene: "a3-storm-drains", kind: "fight", things: ["storm_arm", "storm_arm", "storm_arm"], then: [{ things: ["storm_arm", "crawler"], via: GRATE }], people: [RUTH_BEHIND] },
  // The last guards, a fourth out of the gatehouse door.
  { key: "a3_gatehouse", scene: "a3-gatehouse", kind: "fight", things: ["gate_guard", "gate_guard", "gate_guard"], then: [{ things: ["gate_guard"], via: GATEHOUSE_DOOR }], people: [RUTH_BEHIND] },
  // Hard: the van, and the crawlers from under it.
  { key: "a3_motor_pool", scene: "a3-motor-pool", kind: "hard", things: ["van", "crawler", "crawler"], people: [RUTH_BEHIND] },

  // Row 5. The extra dog, after the kennels: two dogs sit with it, a third comes down the run.
  { key: "a3_extra_dog", scene: "a3-extra-dog", kind: "fight", things: ["extra_dog", "kennel_dog", "kennel_dog"], then: [{ things: ["kennel_dog"], via: RUN }], people: [RUTH_BEHIND] },
  // The Old Watchtower (an Unknown room): a moth at the dark searchlight, a walker on the fence beside it.
  { key: "a3_watchtower", scene: "a3-watchtower", kind: "odd", things: ["big_moth", "fence_walker"], people: [RUTH_BEHIND] },

  // Row 6: the middle room, on the road outside the gate: the big one, and the moths it put the street lights out for.
  { key: "a3_first_out", scene: "a3-mid", kind: "middle", things: ["runner", "big_moth", "big_moth"], people: [RUTH_BEHIND] },
  // The flagpole: the thing at the top, moths round the lights, one more off the pole once they are in.
  { key: "a3_pole", scene: "a3-pole", kind: "fight", things: ["pole", "big_moth", "big_moth"], then: [{ things: ["big_moth"], via: POLE_TOP }], people: [RUTH_BEHIND] },

  // Row 7. Hard: the tall thing between two floodlight poles, keeping very still (it hides by its own data), moths at the lights.
  { key: "a3_still", scene: "a3-still", kind: "hard", things: ["tall", "big_moth", "big_moth"], people: [RUTH_BEHIND] },

  // Row 8. Hard: the fog, and two crawlers that hide in it.
  { key: "a3_fog", scene: "a3-fog", kind: "hard", things: ["fog", "crawler", "crawler"], hides: ["crawler"], people: [RUTH_BEHIND] },

  // Row 10: the last guard post, the queue at the gate: three at the front, two more, then the last one.
  {
    key: "a3_queue",
    scene: "a3-late",
    kind: "post",
    things: ["gate_guard", "kennel_dog", "fence_walker"],
    then: [
      { things: ["storm_arm", "big_moth"], via: QUEUE },
      { things: ["crawler"], via: QUEUE },
    ],
    people: [RUTH_BEHIND],
  },

  // Row 12: the front gate. SCP-3125 and two things of the yard; the queue behind them (`GATE_DATA`); the Porter at the gate.
  { key: "a3_gate", scene: "a3-boss", kind: "boss", things: ["scp_3125", "fence_walker", "kennel_dog"], people: [RUTH_BEHIND, PORTER_AT_GATE] },
];

/** The kinds whose pieces the run comes to by a row's scene: its way in is said there, not in the room. */
export const SAID_BY_ROW: readonly PieceKind[] = ["middle", "post"];

const TIER: Readonly<Record<PieceKind, CaseTier>> = { open: "normal", fight: "normal", odd: "normal", middle: "normal", post: "normal", hard: "elite", boss: "boss" };

/** The bible's Act 3 scene of a key; a key the bible lacks fails as the pack loads. */
export function sceneOf(key: string): Scene {
  const s = story.scenes.find((x) => x.key === key && x.act === 3);
  if (s === undefined) throw new Error(`content/act3: the bible has no Act 3 scene ${key}`);
  return s;
}

export const pieceCaseId = (p: Pick<Piece, "key">): CaseId => caseId(`${PREFIX}${p.key}`);

/** A list the content's types want never empty. */
function nonEmpty<T>(xs: readonly T[], what: string): NonEmpty<T> {
  const [first, ...rest] = xs;
  if (first === undefined) throw new Error(`content/act3: ${what} is empty`);
  return [first, ...rest];
}

// ---- the front gate ---------------------------------------------------------------------------------------------------

/**
 * The Porter (story 6.2; synthesis 12.4): the gate's Scene, who acts after the things each turn and is never in the
 * fight. After you lets the next thing in line through while fewer than `OPEN_MOST` (three) are on the board; Holds the
 * Gate does nothing; he never says After you twice running.
 */
const PORTER_PATTERN: PatternDef = ((): PatternDef => {
  const after = { id: actionId(`${PREFIX}a3_porter_1`), name: "After You", effect: [{ op: "mech" as const, id: CAGE, ev: "open", n: OPEN_MOST }] };
  const holds = { id: actionId(`${PREFIX}a3_porter_2`), name: "Holds the Gate", effect: [] };
  return { actions: [after, holds], opener: [], then: { kind: "cycle", order: [after.id, holds.id] }, swaps: [] };
})();

/** The gate's Scene: the Porter, standing in the gateway at the back of the picture. */
const GATE_SCENE: SceneDef = { name: "The Porter", pattern: PORTER_PATTERN, at: { x: 0.93, lift: 0.08 } };

/** The gate holds the run's queue (mechanics/types.ts `CaseData.queue`). */
const GATE_DATA: CaseData = { queue: true };

// ---- the cases ----------------------------------------------------------------------------------------------------------

/** What a Hard room's stop shows on the plan before it is chosen: the thing in it, by name (ask T5-walked-hard). */
function marksOf(p: Piece): readonly string[] | null {
  return p.kind === "hard" ? [foeName(p.things[0])] : null;
}

/**
 * The middle room's after-the-fight line ("Nobody leaves early.", carrying it back up the hill) is his, said with his
 * way out; any other after-the-fight line is a person's and said on the next row's scene (`AFTER`).
 */
function toldOf(s: Scene): string | null {
  const his = (line: Scene["opening"]): string | null => (line?.by === "player" ? line.text : null);
  const lines = s.lines ?? [];
  const after = lines.findIndex((l) => /^after the fight/i.test(l.when ?? ""));
  const said = after < 0 ? [] : lines.slice(after);
  const close = his(s.close);
  if (said.length > 0 && said.every((l) => l.by === "player")) return [...said.map((l) => l.text), ...(close === null ? [] : [close])].join(" ");
  return close;
}

function caseOf(p: Piece): CaseDef {
  const s = sceneOf(p.scene);
  const id = pieceCaseId(p);
  const his = (line: Scene["opening"]): string | null => (line?.by === "player" ? line.text : null);
  const opening = SAID_BY_ROW.includes(p.kind) ? null : his(s.opening);
  const told = toldOf(s);
  const slot = (k: Foe): EnemySlot => ({ enemy: foeId(k), cast: null, ownStep: null });
  // A4 r1 (the fixer; ask A1-optional-steps): the room's optional step, for the cage to judge, show and pay.
  const step = ACT_THREE_STEPS.find((x) => x.piece === p.key);
  const own: CaseData = { ...(p.hides === undefined ? {} : { hides: p.hides.map(foeId) }), ...(step === undefined ? {} : { step: cageStep(step, foeId) }) };
  const data: CaseData | null = p.kind === "boss" ? GATE_DATA : Object.keys(own).length === 0 ? null : own;
  const marks = marksOf(p);
  const waves = (p.then ?? []).map((w) => ({ enemies: nonEmpty(w.things.map(slot), `${p.key}'s wave`), turn: null, via: w.via.id }));
  return {
    id,
    name: s.title,
    ...(data === null ? {} : { mech: { [CAGE]: data } }),
    act: 3,
    tier: TIER[p.kind],
    street: false,
    place: { plate: `bg/case/${id}`, mirror: false, ways: [...new Map((p.then ?? []).map((w) => [w.via.id, w.via])).values()] },
    opening: opening === null ? null : { who: HERO, says: opening },
    people: p.people ?? [],
    enemies: p.things.map(slot),
    waves,
    scene: p.kind === "boss" ? GATE_SCENE : { name: s.title, pattern: null },
    beats: [],
    optional: null,
    rival: null,
    onClose: [],
    followUps: [],
    ...(told === null ? {} : { told }),
    ...(marks === null ? {} : { marks }),
  };
}

export const ACT_THREE_CASES: readonly CaseDef[] = ACT_THREE_PIECES.map(caseOf);

export const actThreeCasesOf = (kind: PieceKind): CaseId[] => ACT_THREE_PIECES.filter((p) => p.kind === kind).map(pieceCaseId);

/** Each case of the act with the bible's scene it plays and its kind: the fight's captions read the room's lines by it. */
export const ACT_THREE_ROOMS: readonly { readonly case: CaseId; readonly scene: string; readonly kind: PieceKind }[] = ACT_THREE_PIECES.map((p) => ({ case: pieceCaseId(p), scene: p.scene, kind: p.kind }));

// ---- the flags -------------------------------------------------------------------------------------------------------

const HARD: readonly CaseId[] = actThreeCasesOf("hard");

/** Each Hard room's flag, set when it is walked past (content/map.ts `PLAN.passed`): its thing waits at the gate (story 6.2). */
const LOOSE: Readonly<Record<CaseId, FlagId>> = Object.fromEntries(HARD.map((c) => [c, flagId(`${c}_loose`)]));

/**
 * The flags' words: the player reads `meaning` and `name`, so each names the thing his plan showed on the stop (`marks`)
 * and says where it went, which the gate's queue then shows (ask T5-walked-hard).
 */
const FLAGS: readonly FlagDef[] = ACT_THREE_PIECES.filter((p) => p.kind === "hard").map((p) => {
  const what = foeName(p.things[0]);
  return { id: LOOSE[pieceCaseId(p)]!, name: `${what}, loose ahead`, meaning: `you went past the Hard fight with ${what} in it, and it has gone on ahead of you to the front gate.` };
});

// ---- the plan's rows -------------------------------------------------------------------------------------------------

const POOL: readonly PieceKind[] = ["fight", "odd", "hard"];

/** Each pool piece's own row, counted from 0 as the core counts: the bible's day less one. */
const CASE_ROWS: Readonly<Record<CaseId, number>> = Object.fromEntries(ACT_THREE_PIECES.filter((p) => POOL.includes(p.kind)).map((p) => [pieceCaseId(p), Math.ceil(sceneOf(p.scene).day) - 1]));

/** A follow-up and the case it follows, from the bible's `follows` (the Extra Dog after the Kennels). */
const FOLLOWS: Readonly<Record<CaseId, CaseId>> = Object.fromEntries(
  ACT_THREE_PIECES.flatMap((p) => {
    const first = sceneOf(p.scene).follows;
    if (first === undefined) return [];
    const of = ACT_THREE_PIECES.find((x) => x.scene === first);
    if (of === undefined) throw new Error(`content/act3: ${p.scene} follows ${first}, which is no piece`);
    return [[pieceCaseId(p), pieceCaseId(of)] as const];
  }),
);

// ---- the scenes ---------------------------------------------------------------------------------------------------------

/** A scene's lines as its pictures, each picture a list of lines, at most two (`EndingSays`). */
function picturesOf(key: string, groups: readonly (readonly StoryLine[])[]): EndingSlot[] {
  return groups.map((g) => {
    const two = g.map(lineOf);
    if (two.length === 0 || two.length > 2) throw new Error(`content/act3: a picture of ${key} says ${two.length} lines`);
    const says: EndingSays = two.length === 1 ? [two[0]!] : [two[0]!, two[1]!];
    return [{ when: [], panel: `scene/${key}`, says }];
  });
}

/** A scene's lines as its pictures, two at a time. */
const panelsOf = (key: string, lines: readonly StoryLine[]): EndingSlot[] => picturesOf(key, Array.from({ length: Math.ceil(lines.length / 2) }, (_, i) => lines.slice(i * 2, i * 2 + 2)));

/** The row a scene plays on, counted as the core counts: the bible's row it comes before, less one. */
const rowOf = (s: Pick<Scene, "day">): number => Math.ceil(s.day) - 1;

/** A room's scene's lines before its fight: its way in, then its lines up to the first after the fight. */
function beforeTheFight(s: Scene): StoryLine[] {
  const lines = s.lines ?? [];
  const after = lines.findIndex((l) => /^after the fight/i.test(l.when ?? ""));
  return [...(s.opening === undefined ? [] : [s.opening]), ...(after < 0 ? lines : lines.slice(0, after))];
}

/** A room's scene's lines after its fight that are not all his (his are said with his way out, `toldOf`). */
function afterTheFight(s: Scene): StoryLine[] {
  const lines = s.lines ?? [];
  const after = lines.findIndex((l) => /^after the fight/i.test(l.when ?? ""));
  const said = after < 0 ? [] : lines.slice(after);
  return said.every((l) => l.by === "player") ? [] : said;
}

/**
 * The scenes played as he comes to a row, whatever room he takes there: the Block, Full at the first row; the middle
 * room's and the last guard post's ways in on their rows; the gate's page, read after the queue's fight, on the Rest row
 * that comes next (the act's turn, story 7.5: `a3-late`'s lines after its fight); One at a Time as he leaves the Rest
 * row for the gate (the bible's day 11.5, the row of the boss's stop).
 */
const SCENE_SOURCES: readonly (readonly [string, Scene, readonly StoryLine[], number])[] = [
  ...story.scenes.filter((s) => s.act === 3 && s.slot === "office").map((s) => [s.key, s, s.lines ?? [], rowOf(s)] as const),
  ...ACT_THREE_PIECES.filter((p) => SAID_BY_ROW.includes(p.kind)).map((p) => sceneOf(p.scene)).map((s) => [s.key, s, beforeTheFight(s), rowOf(s)] as const),
  ...ACT_THREE_PIECES.filter((p) => SAID_BY_ROW.includes(p.kind))
    .map((p) => sceneOf(p.scene))
    .filter((s) => afterTheFight(s).length > 0)
    .map((s) => [`${s.key}.after`, s, afterTheFight(s), rowOf(s) + 1] as const),
];

const SCENES: readonly RowScene[] = SCENE_SOURCES.map(([id, s, lines, row]): RowScene => ({ id, act: 3, row, panels: panelsOf(s.key, lines) })).sort((a, b) => a.row - b.row);

/** The act's opening cutscene (story 8, `a3-open`): the yard at night, the gate held open; after the act's card. */
const OPENING_LINES: readonly StoryLine[] = sceneOf("a3-open").lines ?? [];
const OPENING: readonly EndingSlot[] = panelsOf("a3-open", OPENING_LINES);

/**
 * The game's ending (story 8, `a3-end`, Day One): eleven pictures, as the bible gives them. The first three are LN197's
 * (his camera on the cage, every screen in the Site, "You're famous") a line each; the room by the gatehouse; the walk
 * down; at his own cell door, "After you." and his whisper together; the Porter's "After you."; "I'm not going
 * anywhere."; "He's still waiting."; Ruth's two lines in the morning together; and "Day one." up at the camera.
 */
const ENDING_LINES: readonly StoryLine[] = sceneOf("a3-end").lines ?? [];
const ENDING_GROUPS: readonly (readonly number[])[] = [[0], [1], [2], [3], [4], [5, 6], [7], [8], [9], [10, 11], [12]];
const ENDING: readonly EndingSlot[] = picturesOf(
  "a3-end",
  ENDING_GROUPS.map((g) => g.map((i) => ENDING_LINES[i]!)),
);
if (ENDING_GROUPS.flat().length !== ENDING_LINES.length) throw new Error(`content/act3: the ending's pictures hold ${ENDING_GROUPS.flat().length} of a3-end's ${ENDING_LINES.length} lines`);

// ---- who the act shows ----------------------------------------------------------------------------------------------

/** The people the act's rooms and scenes show or give a line, by the bible's role: Ruth, the Porter, Nan and Gus. */
const PEOPLE: readonly PersonDef[] = (() => {
  const roles = new Set<string>(["keeper", "villain"]);
  for (const l of [...SCENE_SOURCES.flatMap(([, , lines]) => lines), ...OPENING_LINES, ...ENDING_LINES]) roles.add(l.by);
  return [...roles]
    .filter((r) => r !== "player" && r !== "narrator" && SPEAKING_THINGS[r] === undefined)
    .map((role) => {
      const who = story.cast.find((c) => c.id === role);
      if (who === undefined) throw new Error(`content/act3: the bible's cast has no ${role}`);
      return { id: personOf(role), name: who.name };
    });
})();

// ---- the act -----------------------------------------------------------------------------------------------------------

/** The lead board's three leads an act must name (core `ActDef`); a run on the plan reads none of them (ask T4-map-act-leads). */
function boardLead(key: string, kind: LeadKind, target: CaseId): LeadDef {
  return { id: leadId(`${PREFIX}a3_lead_${key}`), act: 3, kind, title: key, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: target }, reads: [] };
}

const COLD_OPENS = nonEmpty(actThreeCasesOf("open"), "Act 3's cold opens");
const GATE = nonEmpty(actThreeCasesOf("boss"), "Act 3's boss")[0];

const LEADS: readonly [LeadDef, LeadDef, LeadDef] = [
  boardLead("middle", "midpoint", nonEmpty(actThreeCasesOf("middle"), "Act 3's middle room")[0]),
  boardLead("hard", "elite", nonEmpty(HARD, "Act 3's Hard rooms")[0]),
  boardLead("street", "street", COLD_OPENS[0]),
];

/** Act 3 (story 7.3): its cold opens, the front gate, its opening, and the game's ending (the last act has no closing). */
const ACT: ActDef = {
  act: 3,
  name: sceneOf("a3-open").title,
  coldOpens: COLD_OPENS,
  boss: { variants: [], fallback: GATE },
  midpoint: LEADS[0].id,
  elites: [LEADS[1].id],
  pool: [],
  street: [LEADS[2].id],
  opening: OPENING,
  ending: ENDING,
};

// ---- the act, as the pack's shared files join it ----------------------------------------------------------------------

/** Each map kind's pool of Act 3's cases (content/map.ts `PLAN.kinds`): the plain Fight kind takes the rest of the act's plain cases. */
const KINDS: Readonly<Record<"open" | "odd" | "hard" | "middle" | "post", readonly CaseId[]>> = {
  open: COLD_OPENS,
  odd: actThreeCasesOf("odd"),
  hard: HARD,
  middle: actThreeCasesOf("middle"),
  post: actThreeCasesOf("post"),
};

export const ACT_THREE: {
  readonly act: ActDef;
  readonly leads: readonly LeadDef[];
  readonly cases: readonly CaseDef[];
  readonly enemies: readonly EnemyDef[];
  readonly people: readonly PersonDef[];
  readonly flags: readonly FlagDef[];
  readonly passed: Readonly<Record<CaseId, FlagId>>;
  readonly scenes: readonly RowScene[];
  readonly caseRows: Readonly<Record<CaseId, number>>;
  readonly follows: Readonly<Record<CaseId, CaseId>>;
  readonly kinds: typeof KINDS;
  readonly pieces: readonly Piece[];
} = {
  act: ACT,
  leads: LEADS,
  cases: ACT_THREE_CASES,
  enemies: ACT_THREE_ENEMIES,
  people: PEOPLE,
  flags: FLAGS,
  passed: LOOSE,
  scenes: SCENES,
  caseRows: CASE_ROWS,
  follows: FOLLOWS,
  kinds: KINDS,
  pieces: ACT_THREE_PIECES,
};

/** For the art plan: every thing and person the act shows, with the rooms it is in (`ACT_THREE.enemies` are all new kinds). */
export const ACT_THREE_CAST: readonly { readonly id: string; readonly name: string; readonly kind: "thing" | "person"; readonly rooms: readonly string[] }[] = [
  ...ACT_THREE_ENEMIES.map((e) => ({
    id: e.id as string,
    name: e.name,
    kind: "thing" as const,
    rooms: ACT_THREE_CASES.filter((c) => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].some((s) => s.enemy === e.id)).map((c) => c.name),
  })),
  ...PEOPLE.map((p) => ({ id: p.id as string, name: p.name, kind: "person" as const, rooms: ACT_THREE_CASES.filter((c) => c.people.some((x) => x.who === p.id)).map((c) => c.name) })),
];
