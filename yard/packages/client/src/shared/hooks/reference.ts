// The combat screen's five reference states (audit 5.6; ui-v2 section 6; the
// mocks in art-runs/yard-noir/review/ui-v2/final/): the first case on turn 1
// with a bystander, the turn a wave's tell shows and the turn after, an elite
// mid-fight, the boss, and the crowded cellar. Each is a real engine state
// reached by the real `step` from a stated start, so every number the screen
// draws is the engine's.
//
// Hand-staged, 2026-12-04, until the content batches stage the cases (audit
// 5.2): Act 1 still runs in A4's mechanical conversion (own plate, no opening,
// no bystanders, every spot 0.17), so the four cases below are the real cases
// with encounter v2 section 6's staging laid over them: where Augie stands and
// how, the beats, who is in the picture, the opening line, the waves' turns
// and ways in. Rules, enemies, cards and numbers are content's. When a batch
// stages a case, its patch here goes and the fixture reads the case as it is.

import type { BeatDef, CaseDef, CaseStepDef, Content, EnemySlot, Example, Game, GameState, Place, RunExample } from "@yard/core";
import { buildExampleState, caseId, cardId, newRun, observe, runRunExample, seed, step, wayId } from "@yard/core";
import { BIG_SAL, BRIDGET, GOON, LANDLADY, MUGGER, PEACOAT, RAGMAN, RAGPICKER, SEWER_RAT, TUESDAY, noir, wineCellarExample } from "@yard/content-noir";
import { NEW_CLIENT_PROFILE } from "../session/profile.ts";
import { exampleAction } from "../../run/teach/guided.ts";
// The content's own shorthand, read by path as scenarios.ts reads the wiki's (it is not exported).
import { step as contentStep, defeat, symbols, wave } from "../../../../content-noir/src/dsl.ts";
import { endTurn, inCase, play } from "../../../../wiki/src/examples/dsl.ts";

const slot = (enemy: EnemySlot["enemy"], cast: EnemySlot["cast"] = null): EnemySlot => ({ enemy, cast, ownStep: null });

/** A step of the real case, at the spot and in the pose encounter v2 section 6 stages it. */
function at(c: CaseDef, key: string, spot: CaseStepDef["at"], pose: CaseStepDef["pose"]): CaseStepDef {
  for (const b of c.beats) for (const s of b.steps) if (s.key === key) return { ...s, at: spot, pose };
  throw new Error(`${c.id} has no step ${key}`);
}

const cases = noir.content.cases;

// ---------------------------------------------------------------------------
// Encounter v2 6.2: Somebody's Been in Her Room. The landlady's step leaves the track and becomes the opening; she
// stands in the doorway at the left edge through beat 1 (the maintainer's ruling 2). The pickers come in at the window.

const roomId = caseId("somebodys_been_in_her_room");
const room: Place = { plate: "bg/case/somebodys_been_in_her_room", mirror: false, ways: [{ id: wayId("window"), at: { x: 0.885, lift: 0.27 } }] };
const roomCase: CaseDef = {
  ...cases[roomId]!,
  place: room,
  opening: { who: { by: "person", person: LANDLADY }, says: "Two of them went up an hour ago. Said they were cousins." },
  people: [{ who: LANDLADY, at: 0.04 }],
  waves: [
    wave([slot(RAGPICKER)], 2, undefined, { via: wayId("window") }),
    wave([slot(RAGPICKER), slot(MUGGER, { cast: "fixed", name: "a yard man" })], [4, 5], undefined, { via: wayId("window") }),
  ],
  beats: [
    {
      steps: [
        contentStep("who_sent_you", "Who sent you", [symbols(1, "lips", "boot")], { at: 0.4, pose: "lips" }),
        contentStep("the_loose_floorboard", "The loose floorboard", [symbols(2, "lens", "book")], { at: 0.36, pose: "lens" }),
      ],
    },
    // The landlady backs out as the second beat opens; the stairs are a boot step on an object (ruling 4: force).
    { steps: [contentStep("down_the_stairs", "Down the stairs", [symbols(3, "boot", "key")], { at: 0.12, pose: "force" })], people: [] },
  ],
};

// ---------------------------------------------------------------------------
// Encounter v2 6.1: Down in the Wine Cellar. Bridget among the barrels says the opening line; she moves to the stair
// foot and then the stairs as the beats open; the drain backs up as the last wave. Find the bottle asks 3 (ruling 3).

const cellarId = caseId("wine_cellar");
const cellarCase: CaseDef = {
  ...cases[cellarId]!,
  place: { plate: "bg/case/wine_cellar", mirror: false, ways: [{ id: wayId("drain"), at: 0.94 }] },
  opening: { who: { by: "person", person: BRIDGET }, says: "It locks behind you, mister." },
  people: [{ who: BRIDGET, at: 0.07 }],
  waves: [wave([slot(SEWER_RAT), slot(SEWER_RAT), slot(SEWER_RAT)], [4, 5], 6, { via: wayId("drain") })],
  beats: [
    { steps: [contentStep("calm_her", "Calm her", [symbols(1, "lips")], { at: 0.15, pose: "lips" })] },
    { steps: [contentStep("find_the_bottle", "Find the bottle", [symbols(3, "lens", "book")], { at: 0.28, pose: "lens" })] },
    { steps: [contentStep("the_locked_door", "The locked door", [symbols(2, "key")], { at: { x: 0.5, lift: 0.18 }, pose: "key" })], people: [{ who: BRIDGET, at: 0.4 }] },
    { steps: [contentStep("get_her_out", "Get her out", [symbols(1, "boot", "lips")], { at: { x: 0.5, lift: 0.18 }, pose: "lips" })], people: [{ who: BRIDGET, at: { x: 0.45, lift: 0.1 } }] },
  ],
};

// ---------------------------------------------------------------------------
// Encounter v2 6.6: Twelve Dollars and a Watch. The Peacoat laughs on the viaduct steps as a waiting figure until his
// wave (turn 2); the last wave is his two shipmates off the boat, two Goons, on turn 5 or 6.

const twelveId = caseId("twelve_dollars_and_a_watch");
const twelve = cases[twelveId]!;
const twelveCase: CaseDef = {
  ...twelve,
  waves: [wave([slot(PEACOAT)], 2, undefined, { waits: { x: 0.86, lift: 0.22 } }), wave([slot(GOON), slot(GOON)], [5, 6])],
  beats: [
    { steps: [at(twelve, "through_the_payday_crowd", 0.3, "lens")] },
    { steps: [at(twelve, "defeat_the_peacoat", 0.26, "boot"), at(twelve, "who_paid_him", 0.26, "lips")] },
  ],
};

// ---------------------------------------------------------------------------
// Encounter v2 6.5: the Ledger Cage, default variant. Read the debts comes first; the cage is a reverse shot; Defeat
// and the page are together; the last wave is two Ragpickers who come only when his room is cleared.

const cageId = caseId("the_ledger_cage");
const cage = cases[cageId]!;
const loft: Place = { plate: "bg/case/the_ledger_cage", mirror: false, ways: [] };
const cageBeats: readonly BeatDef[] = [
  { steps: [at(cage, "read_the_debts", 0.22, "lips")] },
  { steps: [at(cage, "the_wire_cage", 0.24, "key")], place: { ...loft, mirror: true } },
  { steps: [at(cage, "defeat_the_ragman", 0.12, "book"), at(cage, "dots_page", 0.12, "book")] },
  { steps: [at(cage, "out_the_rag_chute", 0.16, "force")] },
];
const cageCase: CaseDef = {
  ...cage,
  place: loft,
  opening: { who: { by: "enemy", enemy: RAGMAN }, says: "Come about a debt, Mr. Sloane?" },
  waves: [wave([slot(RAGPICKER), slot(RAGPICKER)], null)],
  beats: cageBeats as CaseDef["beats"],
};

// ---------------------------------------------------------------------------
// Encounter v2 6.4: Big Sal's Back Office (screen C3, 2026-12-04, for the stage's pictures). The door is the opening,
// Sal's own line from behind his desk; Sal waits there as wave 2 (the maintainer's ruling 2: standing behind the desk,
// darkened) and stands when *Talk terms* fills or both Goons are down; the second beat is the reverse shot, the desk
// and its ledger on Augie's side; the collectors are the last wave. Sal's numbers are content's (ruling 3's 36 HP and
// Shakedown 8 are the content batches').

const salId = caseId("big_sals_back_office");
const salOffice: Place = { plate: "bg/case/big_sals_back_office", mirror: false, ways: [] };
const salCase: CaseDef = {
  ...cases[salId]!,
  place: salOffice,
  opening: { who: { by: "enemy", enemy: BIG_SAL }, says: "Sloane. You come to pay, or to borrow?" },
  enemies: [slot(GOON), slot(GOON)],
  waves: [wave([slot(BIG_SAL)], null, undefined, { waits: { x: 0.49, lift: 0.05 } }), wave([slot(GOON), slot(MUGGER)], [5, 6])],
  beats: [
    { steps: [contentStep("talk_terms", "Talk terms", [symbols(2, "lips", "key")], { at: 0.24, pose: "lips", onFill: [{ op: "call" }] })] },
    {
      steps: [contentStep("defeat_big_sal", "Defeat Big Sal", [defeat(BIG_SAL)], { at: 0.33, pose: "book" }), contentStep("the_ledger", "The ledger", [symbols(4, "lens", "book")], { at: 0.33, pose: "book" })],
      place: { ...salOffice, mirror: true },
      line: { who: { by: "enemy", enemy: BIG_SAL }, says: "That's enough talk." },
    },
  ],
};

/** Noir with the five cases above staged; everything else is content's own. */
export const stagedGame: Game = (() => {
  const content: Content = { ...noir.content, cases: { ...cases, [roomId]: roomCase, [cellarId]: cellarCase, [twelveId]: twelveCase, [cageId]: cageCase, [salId]: salCase } };
  return { content, rules: noir.rules };
})();

/**
 * The stage's crowded picture (screen C3's geometry test, not a moment of play): Twelve Dollars with Old Tuesday at the
 * lamp post as a bystander and the last wave's two Goons waiting under the arches beside the Peacoat on the steps, so a
 * bystander and a waiting pair stand in one picture with the fight.
 */
const crowdGame: Game = (() => {
  const crowd: CaseDef = {
    ...twelveCase,
    people: [{ who: TUESDAY, at: 0.07 }],
    waves: [wave([slot(PEACOAT)], 2, undefined, { waits: { x: 0.86, lift: 0.22 } }), wave([slot(GOON), slot(GOON)], [5, 6], undefined, { waits: { x: 0.5, lift: 0.12 } })],
  };
  return { content: { ...stagedGame.content, cases: { ...stagedGame.content.cases, [twelveId]: crowd } }, rules: noir.rules };
})();

// ---------------------------------------------------------------------------
// The states.

export type ReferenceId = "v2-first-turn" | "v2-tell" | "v2-tell-after" | "v2-elite" | "v2-boss" | "v2-cellar" | StageId;

/** The stage's own states (screen C3), beside the six the word count measures: cases from their first turn, and the crowded picture. */
export type StageId = "v2-sal" | "v2-cellar-open" | "v2-crowd" | "v2-aim";

/**
 * How a reference state is reached on the staged game: a seeded new run (its cold open) and the legal keys a player
 * presses after it, found once by playing the seed; or an executable example and how many of its actions are taken.
 * test/shared/reference.test.ts replays each and checks it is the moment it says.
 */
export type ReferenceStart =
  | { readonly newRun: { readonly seed: number; readonly coldOpen: string }; readonly keys: readonly string[] }
  | { readonly example: Example | RunExample; readonly at: number };

export type Reference = { readonly id: ReferenceId; readonly title: string; readonly mock: string; readonly start: ReferenceStart; readonly game?: Game };

const card = (label: string, id: string) => ({ label, card: cardId(id), upgraded: false });

/**
 * Twelve Dollars on its sixth turn: the crowd done, Who paid him at 2 of 3, the Peacoat marked and swinging twice, the
 * two Goons off the boat (the coin says turn 6), the first Goon's Grab leaving you Exposed before the second's Punch.
 */
const elite: RunExample = {
  kind: "run",
  id: "v2-elite",
  title: "Twelve Dollars and a Watch, mid-fight",
  teaches: [],
  setup: inCase("twelve_dollars_and_a_watch", {
    day: 10,
    deck: [card("Skin", "get_under_his_skin"), card("Cheap", "cheap_shot"), card("Knuckle", "knuckle_up"), card("Gin", "bathtub_gin"), card("Duck", "duck"), card("Snoop", "snoop"), card("Jab", "jab"), card("Friend", "mutual_friend"), card("Haymaker", "haymaker"), card("DuckB", "duck")],
    shuffles: [["Skin", "Cheap", "Knuckle", "Gin", "Duck", "Snoop", "Jab", "Friend", "Haymaker", "DuckB"]],
    coins: [{ wave: 1, later: true }],
    enemies: { PickA: 1, PickB: 2, Peacoat: 3, GoonA: 4, GoonB: 5 },
  }),
  script: [
    // Turn 1: Grit, a drink, the crowd marked; a key spent on the crowd.
    play("Knuckle"), play("Gin"), play("Cheap", "PickA"), play("Skin", "PickB"), endTurn("Duck"),
    // Turn 2: the Peacoat is down off the steps; Haymaker into him, a lens on the crowd.
    play("DuckB"), play("Haymaker", "Peacoat"), endTurn("Snoop"),
    // Turn 3: the crowd done, and Who paid him at 1.
    play("Duck"), play("Friend", "Peacoat"), endTurn("Snoop", "Skin"),
    // Turn 4: Who paid him at 2.
    play("DuckB"), play("Skin", "Peacoat"), play("Cheap", "PickB"), endTurn("Haymaker"),
    // Turn 5: the Goons' tell; Block up, nothing spent.
    play("Duck"), play("DuckB"), play("Friend", "PickA"), endTurn(),
    // Turn 6: the Goons are in; the Peacoat marked again.
    play("Skin", "Peacoat"),
  ],
};

/** The Ledger Cage's first turn: a Debtor in front of the Ragman, his line said. */
const boss: RunExample = {
  kind: "run",
  id: "v2-boss",
  title: "The Ledger Cage, turn 1",
  teaches: [],
  setup: inCase("the_ledger_cage", {
    day: 12,
    hp: 30,
    deck: [card("Knuckle", "knuckle_up"), card("CrossA", "double_cross"), card("CrossB", "double_cross"), card("Index", "index_cards"), card("Xref", "cross_reference")],
    shuffles: [["Knuckle", "CrossA", "CrossB", "Index", "Xref"]],
    enemies: { Debtor: 1, Ragman: 2 },
  }),
  script: [],
};

/** The wine cellar after two ends of turn with nothing spent: six rats stand, so the drain's pick does nothing (rule 155). */
const cellar: Example = {
  ...wineCellarExample,
  id: "v2-cellar",
  title: "The crowded cellar",
  setup: { ...wineCellarExample.setup, shuffles: wineCellarExample.setup.shuffles.slice(0, 1) },
  script: [{ act: { do: "endTurn", spend: [], optionalFirst: false } }, { act: { do: "endTurn", spend: [], optionalFirst: false } }],
};

const ROOM_RUN = { seed: 1, coldOpen: "somebodys_been_in_her_room" } as const;
/** Seed 1's cold open, played slowly: the landlady's question on turn 1, the board on turn 2, the stairs at 1 of 3 on turn 3. */
const TO_THE_TELL = ["endTurn:8", "play:4", "endTurn:6,10", "play:3", "play:2:e1", "endTurn:"];

export const REFERENCES: readonly Reference[] = [
  { id: "v2-first-turn", title: "The first case on turn 1, the landlady in the doorway", mock: "1-same-moment", start: { newRun: ROOM_RUN, keys: [] } },
  { id: "v2-tell", title: "The turn the last wave's tell shows at the window", mock: "3a-they-are-coming", start: { newRun: ROOM_RUN, keys: TO_THE_TELL } },
  { id: "v2-tell-after", title: "The turn after: the last wave is in", mock: "3b-they-are-in", start: { newRun: ROOM_RUN, keys: [...TO_THE_TELL, "play:4", "endTurn:"] } },
  { id: "v2-elite", title: "An elite mid-fight", mock: "4-elite-mid-fight", start: { example: elite, at: elite.script.length } },
  { id: "v2-boss", title: "The boss", mock: "r-boss", start: { example: boss, at: 0 } },
  { id: "v2-cellar", title: "The crowded cellar", mock: "r-crowded", start: { example: cellar, at: cellar.script.length } },
];

/** Big Sal's office on its first turn: two Goons, Sal behind his desk saying his line. */
const sal: RunExample = {
  kind: "run",
  id: "v2-sal",
  title: "Big Sal's Back Office, turn 1",
  teaches: [],
  setup: inCase("big_sals_back_office", {
    day: 4,
    hp: 62,
    deck: [card("JabA", "jab"), card("JabB", "jab"), card("DuckA", "duck"), card("DuckB", "duck"), card("Rough", "rough_up"), card("Snoop", "snoop"), card("Sweet", "sweet_talk"), card("Rye", "shot_of_rye"), card("File", "case_file"), card("Gum", "gumshoe"), card("Hay", "haymaker"), card("Cheap", "cheap_shot"), card("Friend", "mutual_friend")],
    shuffles: [["DuckA", "JabA", "Sweet", "Gum", "File", "Rye", "Hay", "Snoop", "DuckB", "Cheap", "JabB", "Rough", "Friend"]],
    enemies: { GoonA: 1, GoonB: 2, Sal: 3 },
  }),
  script: [],
};

/** The first case's first turn with a Haymaker in hand, which kills the one picker standing (ui-v2-additions section 1's aim preview). */
const aim: RunExample = {
  kind: "run",
  id: "v2-aim",
  title: "Somebody's Been in Her Room, turn 1, a killing blow in hand",
  teaches: [],
  setup: inCase("somebodys_been_in_her_room", {
    day: 2,
    deck: [card("Hay", "haymaker"), card("JabA", "jab"), card("DuckA", "duck"), card("File", "case_file"), card("Rye", "shot_of_rye"), card("JabB", "jab"), card("DuckB", "duck"), card("Snoop", "snoop"), card("Sweet", "sweet_talk"), card("Gum", "gumshoe")],
    shuffles: [["Hay", "JabA", "DuckA", "File", "Rye", "JabB", "DuckB", "Snoop", "Sweet", "Gum"]],
    enemies: { Picker: 1 },
  }),
  script: [],
};

/** The stage's states: each case from its first turn, the crowded picture, and a killing blow in hand. */
export const STAGE_STATES: readonly Reference[] = [
  { id: "v2-sal", title: "Big Sal's office, turn 1: Sal waiting behind his desk", mock: "6-five-drinks", start: { example: sal, at: 0 } },
  // Only the first shuffle stated, as v2-cellar: a play that leaves the example's script reshuffles by the seed.
  { id: "v2-cellar-open", title: "The wine cellar, turn 1: Bridget among the barrels", mock: "2-cellar-turn-1", start: { example: { ...wineCellarExample, id: "v2-cellar-open", setup: { ...wineCellarExample.setup, shuffles: wineCellarExample.setup.shuffles.slice(0, 1) } }, at: 0 } },
  { id: "v2-crowd", title: "A bystander and a waiting pair in one picture with the fight", mock: "4-elite-mid-fight", start: { example: { ...elite, id: "v2-crowd", script: [] }, at: 0 }, game: crowdGame },
  { id: "v2-aim", title: "A killing blow aimed at the last one standing", mock: "a1-aim-next", start: { example: aim, at: 0 } },
];

/** The game a reference state is played on: the staged game, or its own. */
export function referenceGame(id: ReferenceId): Game {
  return [...REFERENCES, ...STAGE_STATES].find((r) => r.id === id)?.game ?? stagedGame;
}

/** The reference state, reached by the real `step` on the staged game. */
export function referenceState(id: ReferenceId): GameState {
  const ref = [...REFERENCES, ...STAGE_STATES].find((r) => r.id === id);
  if (ref === undefined) throw new Error(`no reference ${id}`);
  const s = ref.start;
  const g = ref.game ?? stagedGame;
  if ("newRun" in s) {
    let state = newRun(g, { seed: seed(s.newRun.seed), difficulty: "regular", profile: NEW_CLIENT_PROFILE, coldOpen: caseId(s.newRun.coldOpen) });
    for (const key of s.keys) {
      const legal = observe(g, state).legal.find((l) => l.key === key);
      if (legal === undefined) throw new Error(`${id}: ${key} is not legal`);
      const r = step(g, state, legal.action, { events: false });
      if (!r.ok) throw new Error(`${id}: ${key} refused`);
      state = r.state;
    }
    return state;
  }
  const ex = s.example;
  if ("kind" in ex) {
    const report = runRunExample(g, ex);
    if (!report.ok || report.start === null) throw new Error(`${id} does not run: ${JSON.stringify(report.failures[0] ?? null)}`);
    return s.at === 0 ? (report.trace[0]?.before ?? report.start.state) : report.trace[s.at - 1]!.after;
  }
  let state = buildExampleState(g, ex.setup);
  for (const st of ex.script.slice(0, s.at)) {
    if (!("act" in st)) continue;
    const r = step(g, state, exampleAction(ex.setup, st.act), { events: false });
    if (!r.ok) throw new Error(`${id}: an action refused`);
    state = r.state;
  }
  return state;
}
