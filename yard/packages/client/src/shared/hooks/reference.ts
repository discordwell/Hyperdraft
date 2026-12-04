// The combat screen's five reference states (audit 5.6; ui-v2 section 6; the
// mocks in art-runs/yard-noir/review/ui-v2/final/): the first case on turn 1
// with a bystander, the turn a wave's tell shows and the turn after, an elite
// mid-fight, the boss, and the crowded cellar. Each is a real engine state
// reached by the real `step` from a stated start, so every number the screen
// draws is the engine's.
//
// Hand-staged, 2026-12-04, until the content batches stage the case (audit
// 5.2): Twelve Dollars still runs in A4's mechanical conversion, so the case
// below is the real case with encounter v2 section 6's staging laid over it.
// Rules, enemies, cards and numbers are content's. B1 staged the room, the
// cellar, Big Sal's office and the Ledger Cage (core2 163e6df4), so their
// patches went and those states read the cases as they are.

import type { CaseDef, CaseStepDef, Content, EnemySlot, Example, Game, GameState, RunExample } from "@yard/core";
import { buildExampleState, caseId, cardId, newRun, observe, runRunExample, seed, step } from "@yard/core";
import { BIG_SAL, BIG_SAL_OFFICE, GOON, MUGGER, PEACOAT, TUESDAY, bigSalOffice, noir, wineCellarExample } from "@yard/content-noir";
import { NEW_CLIENT_PROFILE } from "../session/profile.ts";
import { exampleAction } from "../../run/teach/guided.ts";
// The content's own shorthand, read by path as scenarios.ts reads the wiki's (it is not exported).
import { wave } from "../../../../content-noir/src/dsl.ts";
import { endTurn, inCase, play } from "../../../../wiki/src/examples/dsl.ts";
import { nightAfter } from "../../../../wiki/src/examples/drunk.ts";

const slot = (enemy: EnemySlot["enemy"], cast: EnemySlot["cast"] = null): EnemySlot => ({ enemy, cast, ownStep: null });

/** A step of the real case, at the spot and in the pose encounter v2 section 6 stages it. */
function at(c: CaseDef, key: string, spot: CaseStepDef["at"], pose: CaseStepDef["pose"]): CaseStepDef {
  for (const b of c.beats) for (const s of b.steps) if (s.key === key) return { ...s, at: spot, pose };
  throw new Error(`${c.id} has no step ${key}`);
}

const cases = noir.content.cases;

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

/** Noir with the case above staged; everything else is content's own. */
export const stagedGame: Game = (() => {
  const content: Content = { ...noir.content, cases: { ...cases, [twelveId]: twelveCase } };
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

/**
 * The crowded row (screen look 1, defect 11; screen T2's geometry test, not a moment of play): Big Sal's office with
 * five on the board, Big Sal among them, a bystander at the left edge, and Sal's line, so the line, every chip row,
 * every plate and the heart tag are held off each other and off every face where the row is fullest.
 */
const crowd5Game: Game = (() => {
  const goon = slot(GOON);
  const office: CaseDef = { ...bigSalOffice, people: [{ who: TUESDAY, at: 0.06 }], enemies: [goon, goon, slot(BIG_SAL), goon, slot(MUGGER)], waves: [bigSalOffice.waves[1]!] };
  return { content: { ...stagedGame.content, cases: { ...stagedGame.content.cases, [BIG_SAL_OFFICE]: office } }, rules: noir.rules };
})();

// ---------------------------------------------------------------------------
// The states.

export type ReferenceId = "v2-first-turn" | "v2-tell" | "v2-tell-after" | "v2-elite" | "v2-boss" | "v2-cellar" | "v2-drunk" | "v2-refused" | StageId;

/** The stage's own states (screen C3), beside the six the word count measures: cases from their first turn, and the crowded picture. */
export type StageId = "v2-sal" | "v2-cellar-open" | "v2-crowd" | "v2-aim" | "v2-crowd5" | "v2-roofs" | "v2-fulton" | "v2-homburg";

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

/**
 * Drinking's third design on the screen (BRIEF 5.3; ui-v2 D18, mock 6): the wiki's five-drink night on its second
 * turn, read at Drunk 5 and dropped to 4, this turn's draw marking Needle Beer to miss and Case File's symbols dead.
 */
const drunkTurn = { example: nightAfter, at: 4 } as const;

/**
 * Ten drinks in on Ninth Street (rule 81): four Bathtub Gins, a Case File that draws the fifth and another Case File,
 * the fifth Gin to 10, and the second Case File drawing a Shot of Rye he refuses and a Jab.
 */
const refused: RunExample = {
  kind: "run",
  id: "v2-refused",
  title: "Ten drinks in: he refuses another",
  teaches: [],
  setup: inCase("ninth_street_shakedown", {
    deck: [card("GinA", "bathtub_gin"), card("GinB", "bathtub_gin"), card("GinC", "bathtub_gin"), card("GinD", "bathtub_gin"), card("FileA", "case_file"), card("GinE", "bathtub_gin"), card("FileB", "case_file"), card("Shot", "shot_of_rye"), card("Jab", "jab"), card("DuckA", "duck"), card("Snoop", "snoop"), card("DuckB", "duck")],
    shuffles: [["GinA", "GinB", "GinC", "GinD", "FileA", "GinE", "FileB", "Shot", "Jab", "DuckA", "Snoop", "DuckB"]],
    enemies: { Mugger: 1, Pickpocket: 2 },
  }),
  script: [play("GinA"), play("GinB"), play("GinC"), play("GinD"), play("FileA"), play("GinE"), play("FileB")],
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
  { id: "v2-drunk", title: "Drunk 4 after five drinks: a miss and dead symbols rolled on the draw", mock: "6-five-drinks", start: drunkTurn },
  { id: "v2-refused", title: "Ten drinks in: a drink in hand refused", mock: "6-five-drinks", start: { example: refused, at: refused.script.length } },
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

/**
 * A case's first turn on its own plate, for the plates screen look 1 could not reach when it measured the chips'
 * contrast (defect 12): the Roofs (among the three darkest), Fulton Street and the Gray Homburg (among the brightest).
 */
function onPlate(id: string, caseId: string, enemies: Readonly<Record<string, number>>, day = 4): RunExample {
  return {
    kind: "run",
    id,
    title: `${caseId}, turn 1`,
    teaches: [],
    setup: inCase(caseId, {
      day,
      deck: [card("JabA", "jab"), card("JabB", "jab"), card("DuckA", "duck"), card("Rough", "rough_up"), card("Snoop", "snoop"), card("Sweet", "sweet_talk"), card("File", "case_file"), card("Gum", "gumshoe"), card("Hay", "haymaker"), card("Cheap", "cheap_shot")],
      shuffles: [["JabA", "DuckA", "Rough", "Sweet", "File", "JabB", "Snoop", "Gum", "Hay", "Cheap"]],
      enemies,
    }),
    script: [],
  };
}

/** The stage's states: each case from its first turn, the crowded picture, and a killing blow in hand. */
export const STAGE_STATES: readonly Reference[] = [
  { id: "v2-sal", title: "Big Sal's office, turn 1: Sal waiting behind his desk", mock: "6-five-drinks", start: { example: sal, at: 0 } },
  // Only the first shuffle stated, as v2-cellar: a play that leaves the example's script reshuffles by the seed.
  { id: "v2-cellar-open", title: "The wine cellar, turn 1: Bridget among the barrels", mock: "2-cellar-turn-1", start: { example: { ...wineCellarExample, id: "v2-cellar-open", setup: { ...wineCellarExample.setup, shuffles: wineCellarExample.setup.shuffles.slice(0, 1) } }, at: 0 } },
  { id: "v2-crowd", title: "A bystander and a waiting pair in one picture with the fight", mock: "4-elite-mid-fight", start: { example: { ...elite, id: "v2-crowd", script: [] }, at: 0 }, game: crowdGame },
  { id: "v2-aim", title: "A killing blow aimed at the last one standing", mock: "a1-aim-next", start: { example: aim, at: 0 } },
  { id: "v2-roofs", title: "The Roofs, turn 1: a dark plate", mock: "r-boss", start: { example: onPlate("v2-roofs", "the_roofs", { Debtor: 1, Ragman: 2 }, 12), at: 0 } },
  { id: "v2-fulton", title: "Fulton Street at Dawn, turn 1: a bright plate", mock: "1-same-moment", start: { example: onPlate("v2-fulton", "fulton_street_at_dawn", { Pickpocket: 1, Mugger: 2 }), at: 0 } },
  { id: "v2-homburg", title: "The Gray Homburg, turn 1: a bright plate", mock: "7a-padlock-beat-1", start: { example: onPlate("v2-homburg", "the_gray_homburg", { RatA: 1, RatB: 2 }), at: 0 } },
  { id: "v2-crowd5", title: "Five on the board, Big Sal among them, a bystander and Sal's line", mock: "r-big-sal", start: { example: { ...sal, id: "v2-crowd5", setup: { ...sal.setup, encounters: (sal.setup.encounters ?? []).map((e) => ({ ...e, enemies: { GoonA: 1, GoonB: 2, Sal: 3, GoonC: 4, Mugger: 5 } })) } }, at: 0 }, game: crowd5Game },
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
