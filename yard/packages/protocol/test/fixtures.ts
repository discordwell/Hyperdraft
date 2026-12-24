// Small hand-built states and observations for protocol tests. They use no
// engine function, so these tests run whatever the engine's state.

import { freshTurnState, spendAction } from "@yard/core";
import type {
  ActionKey,
  CardUid,
  CardView,
  EncounterState,
  EnemyUid,
  GameState,
  HandCardView,
  LegalAction,
  Observation,
  StepDef,
} from "@yard/core";
import { actionId, cardId, caseId, enemyId, noStatuses, seed, stepKey } from "@yard/core";
import { noirStatuses, noirWords } from "@yard/content-noir";

export const uid = (n: number) => n as CardUid;
export const euid = (n: number) => n as EnemyUid;
export const key = (s: string) => s as ActionKey;

export function symbolStep(name: string, count: number): StepDef {
  return { name, goals: [{ goal: "symbols", accepts: ["lips"], count }], onFill: [], startProgress: [] };
}

const RAT = enemyId("sewer_rat");

/**
 * Wine-cellar-like turn 2: hand Jab #1 and Snoop #2 and Shot #3 (Shot Paired),
 * window [#4], unseen [#5], discard [#6], rats 1 and 2, step 1 done, step 2 at 1 of 2.
 */
export function encounterState(): GameState {
  const enc: EncounterState = {
    key: "wine_cellar" as EncounterState["key"],
    caseId: caseId("wine_cellar"),
    tier: "normal", soured: false,
    turn: 2,
    phase: "player",
    outcome: null,
    player: { energy: 3, block: 0, drunk: 0, statuses: noStatuses(), firstDrinkUsed: false },
    piles: {
      window: [uid(4)],
      unseen: [uid(5)],
      hand: [
        { uid: uid(1), paired: false },
        { uid: uid(2), paired: false },
        { uid: uid(3), paired: true },
      ],
      discard: [uid(6)],
      exhausted: [],
      habits: [],
      resolving: null,
    },
    enemies: [1, 2].map((n) => ({
      uid: euid(n),
      origin: `s${n - 1}` as never,
      enemy: RAT,
      cast: null,
      ownStep: null,
      hp: 5,
      maxHp: 5,
      block: 0,
      statuses: noStatuses(),
      cursor: { taken: 1, lastPick: null, prevPick: null },
      intent: { action: actionId("bite"), hesitate: false },
      justIn: false,
      exposedFresh: false,
    })),
    arrived: ["s0", "s1"] as never[],
    defeated: [],
    scene: { cursor: { taken: 1, lastPick: null, prevPick: null }, intent: null },
    waves: [],
    progress: {
      beats: [
        { steps: [{ key: stepKey("calm_her"), def: symbolStep("Calm her", 1), placed: 1, filled: true }] },
        { steps: [{ key: stepKey("find_the_bottle"), def: symbolStep("Find the bottle", 2), placed: 1, filled: false }] },
      ],
      optional: null,
      meter: null,
      held: { symbols: [], wilds: 0 },
    },
    stage: { augie: stepKey("find_the_bottle"), line: null },
    swaps: [],
    turnState: freshTurnState(),
    encounterSpendDelta: 0,
    shuffles: 1, scried: 0,
    bonusRewards: [],
    delayed: [],
    pending: null,
  };
  const deck: GameState["run"]["deck"] = {};
  const cards = ["jab", "snoop", "shot_of_rye", "duck", "case_file", "gumshoe"];
  cards.forEach((c, i) => {
    deck[uid(i + 1)] = { uid: uid(i + 1), card: cardId(c), tier: 0, lifetime: "run", origin: `${i + 1}` as never };
  });
  return {
    schema: 13,
    contentHash: "test",
    run: {
      seed: seed(0),
      forced: {},
      difficulty: "regular",
      coldOpen: caseId("wine_cellar"),
      act: 1,
      day: 1,
      hp: 68,
      maxHp: 70,
      gold: 99,
      deck,
      nextCardUid: 7,
      relics: [],
      flags: [],
      leads: [],
      offered: [],
      closed: [],
      offDutyLeft: 4, actLog: { followed: 0, lastOffDuty: 0 },
      removals: 0,
      rarePity: -500,
      fenceVisits: 0,
      lastEncounter: null,
    },
    screen: { screen: "encounter", enc },
  };
}

/** A deep copy, so a test can make "the state after" by hand. */
export function copy<T>(x: T): T {
  return JSON.parse(JSON.stringify(x)) as T;
}

function cardView(n: number, name: string, symbols: CardView["symbols"], text: string, cost: number): CardView {
  return { uid: uid(n), card: cardId(name.toLowerCase().replace(/ /g, "_")), name, type: "skill", rarity: "common", cost, symbols, upgraded: false, tier: 0, tierMark: { word: null, plus: 0 }, text, upgrade: null };
}

function hand(c: CardView, paired: boolean, playable: boolean): HandCardView {
  return { ...c, paired, miss: null, deadSymbols: [], refused: !playable, playable, why: playable ? null : "you refuse another drink at Drunk 10 (rule 81)" };
}

const JAB = { ...cardView(1, "Jab", ["boot"], "Deal 6 damage.", 1), type: "attack" as const };
const SNOOP = cardView(2, "Snoop", ["lens"], "Scry 3.", 1);
const SHOT = cardView(3, "Shot of Rye", ["lips"], "Gain 1 energy. Drink.", 0);
const DUCK = cardView(4, "Duck", ["key"], "Gain 5 Block.", 1);

export const LEGAL: readonly LegalAction[] = [
  { key: key("play:1:e1"), action: { t: "play", card: uid(1), target: euid(1) } },
  { key: key("play:1:e2"), action: { t: "play", card: uid(1), target: euid(2) } },
  { key: key("play:2"), action: { t: "play", card: uid(2), target: null } },
  { key: key("endTurn::"), action: spendAction([]) },
  { key: key("endTurn:2,3:"), action: spendAction([uid(2), uid(3)]) },
];

/** The first game's words and statuses, which `observe` puts on its observations; one written by hand carries them too. */
export const NOIR_VOCABULARY = { words: noirWords, statuses: noirStatuses } as const;

/** The observation of encounterState(), written out by hand. */
export function encounterObservation(): Observation {
  const hit = (perHit: number) => ({ part: "hit", how: "bite", hits: 1, perHit, byThen: [] }) as const;
  const bite = { action: actionId("bite"), name: "Bite", text: "Bite 2", hesitate: false, nothing: null, parts: [hit(2)] };
  return {
    ...NOIR_VOCABULARY,
    run: {
      act: 1,
      day: 1,
      difficulty: "regular",
      tuning: null,
      hp: 68,
      maxHp: 70,
      gold: 99,
      relics: [],
      deck: [JAB, SNOOP, SHOT, DUCK],
      flags: [],
      flagMeanings: {},
    },
    screen: {
      view: "encounter",
      case: { id: caseId("wine_cellar"), name: "Down in the Wine Cellar" },
      turn: 2,
      energy: 3,
      energyPerTurn: 3, handCap: 10,
      drunk: 0,
      drinking: { free: 2, cap: 10, refuses: false, chances: { miss: 0, dead: 0 }, debuff: null, tip: null, thisTurn: { drunk: 0, miss: 0, dead: 0 }, next: null, relief: { missPaid: null, deadSpendsWild: false } },
      spendLimit: 2,
      plays: null,
      block: 0,
      statuses: noStatuses(),
      hand: [hand(JAB, false, true), hand(SNOOP, false, true), hand(SHOT, true, false)],
      window: [DUCK],
      unseenCount: 1,
      discard: [],
      exhausted: [],
      habits: [],
      enemies: [1, 2].map((n) => ({
        uid: euid(n),
        enemy: RAT,
        name: "Sewer Rat",
        cast: null,
        hp: 5,
        maxHp: 5,
        block: 0,
        statuses: n === 2 ? { ...noStatuses(), shaken: 2 } : noStatuses(),
        intent: n === 2 ? { ...bite, text: "Bite 1", parts: [hit(1)] } : bite,
        justIn: false,
        exposedFresh: false,
      })),
      scene: {
        name: "The Cellar",
        intent: { action: actionId("one_rat"), name: "Rats", text: "1 Sewer Rat arrives", hesitate: false, nothing: null, parts: [{ part: "arrives", arrivals: [{ enemy: RAT, name: "Sewer Rat", count: 1, said: "1 Sewer Rat" }] }] },
        tell: null,
        at: null,
      },
      stage: {
        place: { plate: "bg/case/wine_cellar", mirror: false, ways: [] },
        augie: { step: stepKey("find_the_bottle"), at: 0.17, pose: "lens", faces: "right" },
        people: [],
        waiting: [],
        line: null,
      },
      ifCleared: { then: "next", comes: [{ enemy: RAT, name: "Sewer Rat", count: 3, said: "3 Sewer Rats" }], text: "3 Sewer Rats come in" },
      fightThrough: null,
      beats: [
        { state: "done", steps: [{ key: stepKey("calm_her"), name: "Calm her", text: "1 of lips", goals: [{ goal: "symbols", accepts: ["lips"], count: 1 }], at: 0.17, pose: "lips", faces: "left", placed: 1, size: 1, filled: true, onFill: null, onFillParts: [] }] },
        {
          state: "open",
          steps: [{ key: stepKey("find_the_bottle"), name: "Find the bottle", text: "2 of lens or book", goals: [{ goal: "symbols", accepts: ["lens", "book"], count: 2 }], at: 0.17, pose: "lens", faces: "right", placed: 1, size: 2, filled: false, onFill: null, onFillParts: [] }],
        },
      ],
      held: { symbols: [], wilds: 0 },
      optional: null,
      meter: null,
      pending: null,
      intentsHidden: false,
      nextTurn: [],
      nextPlayHasBoth: false,
      bothSpends: [],
      floorOff: false,
      energyCarry: null,
      incoming: { lost: 3, total: 3, afterBlock: 3, bySource: [{ actor: euid(1), total: 2, afterBlock: 2 }, { actor: euid(2), total: 1, afterBlock: 1 }], unknown: [] },
    },
    legal: LEGAL,
    endTurnNames: { "endTurn::": "end turn", "endTurn:2,3:": "spend Snoop #2 + Shot of Rye #3" },
  };
}
