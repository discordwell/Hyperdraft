// Small hand-built games and encounters for the operation, interpreter and
// text tests. Unit: operations and text (U2).
//
// The game holds only what these tests need: a few cards, two enemy types and
// one case. The mechanics package's operations (fill, spendLimit, rewriteStep,
// advance, drink, setDrunk, addDrunk) are stand-ins here, because core's tests
// cannot depend on the mechanics package.

import { freshTurnState } from "../../src/index.ts";
import type {
  CardDef,
  CardId,
  CardOrigin,
  CardUid,
  CaseDef,
  Content,
  Economy,
  EffectCtx,
  EffectSource,
  EncSim,
  EncounterState,
  EnemyDef,
  EnemyId,
  EnemyOrigin,
  EnemyUid,
  EventBlock,
  EventLog,
  Game,
  GameEvent,
  GameState,
  OpKind,
  OpOf,
  OpModule,
  OpRegistry,
  RelicDef,
  Rules,
  Statuses,
  Symbols,
} from "../../src/index.ts";
import { actionId, caseId, cardId, cardUid, enemyId, enemyUid, encounterKey, indexById, noStatuses, seed, stepKey } from "../../src/index.ts";
import { coreOps } from "../../src/ops/index.ts";

export const RAT = enemyId("rat");
export const GOON = enemyId("goon");
export const CASE = caseId("test_case");

function card(id: string, name: string, type: "attack" | "skill", symbols: Symbols): CardDef {
  const face = { cost: 1, keywords: [], effect: [] };
  return { id: cardId(id), name, rarity: "common", archetype: "neutral", type, symbols, base: face, upgraded: face };
}

const cards: CardDef[] = [
  card("jab", "Jab", "attack", ["boot"]),
  card("snoop", "Snoop", "skill", ["lens"]),
  card("ledger", "Ledger", "skill", ["book", "lens"]),
  card("ace", "Ace", "skill", ["wild"]),
  { type: "junk", id: cardId("bruise"), name: "Bruise", rarity: "special", leaves: "encounter" },
  { type: "junk", id: cardId("hangover"), name: "Hangover", rarity: "special", leaves: "never" },
  { type: "junk", id: cardId("chalked_palm"), name: "Chalked Palm", rarity: "special", leaves: "act" },
];

function enemy(id: EnemyId, name: string, hp: number): EnemyDef {
  const bite = actionId("bite");
  return {
    id,
    name,
    acts: [1],
    role: "test",
    hp,
    pattern: {
      actions: [
        { id: bite, name: "Bite", effect: [{ op: "attack", amount: 2, times: 1 }] },
        { id: actionId("lurk"), name: "Lurk", effect: [] },
      ],
      opener: [],
      then: { kind: "cycle", order: [bite] },
      swaps: [],
    },
    triggers: [],
  };
}

const testCase: CaseDef = {
  id: CASE,
  name: "Test Case",
  act: 1,
  tier: "normal",
  street: false, place: { plate: "bg/case/test", mirror: false, ways: [] }, opening: null, people: [],
  enemies: [
    { enemy: RAT, cast: null, ownStep: null },
    { enemy: GOON, cast: { cast: "fixed", name: "Vinnie" }, ownStep: stepKey("second") },
  ],
  waves: [],
  scene: { name: "The Room", pattern: null },
  beats: [
    { steps: [{ key: stepKey("first"), name: "First", goals: [{ goal: "symbols", accepts: ["lips"], count: 1 }], onFill: [], startProgress: [], at: 0.17, pose: "boot" }] },
    { steps: [{ key: stepKey("second"), name: "Second", goals: [{ goal: "symbols", accepts: ["key"], count: 2 }], onFill: [], startProgress: [], at: 0.17, pose: "boot" }] },
  ],
  optional: null,
  rival: null,
  onClose: [],
  followUps: [],
};

export const relics: RelicDef[] = [];

const economy = { handCap: 10 } as Economy;

export const content: Content = {
  name: "test",
  economy,
  tuning: { spendLimit: 2, draw: 5, hunch: { threshold: 4, wilds: 1, allFive: 2 }, floor: { minSpent: 2, wilds: 1 }, drunkCap: 10, missByDrunk: [0, 0, 0, 2000, 2000, 4000, 4000, 6000, 6000, 8000, 8000], deadByDrunk: [0, 0, 0, 0, 2000, 2000, 4000, 4000, 6000, 6000, 8000] },
  cards: indexById(cards),
  relics: indexById(relics),
  enemies: indexById([enemy(RAT, "Sewer Rat", 5), enemy(GOON, "Goon", 14)]),
  cases: indexById([testCase]),
  people: {},
  leads: {},
  flags: indexById([{ id: "letter_burned" as never, meaning: "the letter burned" }]),
  acts: [
    {
      act: 1,
      name: "Act 1",
      coldOpens: [CASE],
      boss: { variants: [], fallback: CASE },
      midpoint: "m" as never,
      elites: ["e" as never],
      pool: [],
      street: ["s" as never],
    },
  ],
  starterDeck: [],
  hardJunk: cardId("hangover"),
};

function standIn<K extends OpKind>(text: (op: OpOf<K>) => string): OpModule<K> {
  return {
    execute() {
      throw new Error("stand-in operation executed");
    },
    text,
  };
}

/** Core's operations plus stand-ins for the mechanics package's, with the texts the bible prints. */
export const ops: OpRegistry = {
  ...coreOps,
  fill: standIn<"fill">((op) => `fill ${op.n}`),
  spendLimit: standIn<"spendLimit">((op) => `your spend limit is ${op.delta} higher this turn`),
  rewriteStep: standIn<"rewriteStep">(() => "rewrite step 2 to 3 of lens"),
  advance: standIn<"advance">((op) => `advance ${op.n}`),
  anySymbol: standIn<"anySymbol">(() => "a step takes any symbol"),
  cuff: standIn<"cuff">(() => "closes a cuff"),
  meter: standIn<"meter">((op) => `take ${op.n} boxes off the rival's meter`),
  spendBeside: standIn<"spendBeside">(() => "you may spend the card beside this"),
  takeSymbols: standIn<"takeSymbols">(() => "take symbols off the case"),
  putSymbolsBack: standIn<"putSymbolsBack">(() => "they go back"),
  hunch: standIn<"hunch">(() => "a Hunch"),
  drink: standIn<"drink">((op) => (op.n === 1 ? "drink" : `drink ${op.n}`)),
  setDrunk: standIn<"setDrunk">((op) => `your Drunk becomes ${op.n}`),
  addDrunk: standIn<"addDrunk">((op) => `adds ${op.n} Drunk`),
  restoreSymbols: standIn<"restoreSymbols">(() => "the leftmost card in your hand with dead symbols gets them back"),
};

const unused = () => {
  throw new Error("not used by these tests");
};

export function makeGame(overrides: Partial<OpRegistry> = {}): Game {
  const rules: Rules = {
    ops: { ...ops, ...overrides },
    goals: { init: unused, settle: unused, renew: () => {}, layWaiting: () => {}, describeStep: unused, describeGoal: unused },
    mechanics: { defining: { id: "unused", role: "defining", secondWay: false, writes: [], tuning: {}, rules: [], check: unused, hooks: {} } },
  };
  return { content, rules };
}

/** A log that keeps every event in order, blocks flattened. */
export type TestLog = EventLog & { readonly events: GameEvent[] };

export function makeLog(): TestLog {
  const events: GameEvent[] = [];
  return {
    enabled: true,
    events,
    emit: (e) => void events.push(e),
    open: () => {},
    close: () => {},
    take: (): EventBlock[] => [],
  };
}

export type EnemySpec = { readonly enemy?: EnemyId; readonly hp?: number; readonly statuses?: Partial<Statuses> };

/** An encounter on turn 1 with these enemies (uids 1, 2, ...) and these cards in the run's deck. */
export function makeEs(opts: { enemies?: readonly EnemySpec[]; deck?: readonly string[]; game?: Game } = {}): EncSim & { readonly log: TestLog } {
  const game = opts.game ?? makeGame();
  const deck: GameState["run"]["deck"] = {};
  (opts.deck ?? []).forEach((id, i) => {
    const uid = cardUid(i + 1);
    deck[uid] = { uid, card: cardId(id), tier: 0, lifetime: "run", origin: `${uid}` as CardOrigin };
  });
  const enemies = (opts.enemies ?? [{}, {}]).map((spec, i) => {
    const type = spec.enemy ?? RAT;
    const hp = spec.hp ?? 5;
    return {
      uid: enemyUid(i + 1),
      origin: `s${i}` as EnemyOrigin,
      enemy: type,
      cast: null,
      ownStep: null,
      hp,
      maxHp: hp,
      block: 0,
      statuses: { ...noStatuses(), ...spec.statuses },
      cursor: { taken: 1, lastPick: null, prevPick: null },
      intent: { action: actionId("bite"), hesitate: false },
      justIn: false,
      exposedFresh: false,
    };
  });
  const enc: EncounterState = {
    key: encounterKey(CASE, null),
    caseId: CASE,
    tier: "normal", soured: false,
    turn: 1,
    phase: "player",
    outcome: null,
    player: { energy: 3, block: 0, drunk: 0, statuses: noStatuses(), firstDrinkUsed: false },
    piles: { window: [], unseen: [], hand: [], discard: [], exhausted: [], habits: [], resolving: null },
    enemies,
    arrived: enemies.map((e) => e.origin),
    defeated: [],
    scene: { cursor: { taken: 0, lastPick: null, prevPick: null }, intent: null },
    waves: [],
    progress: {
      beats: content.cases[CASE]!.beats.map((b) => ({ steps: b.steps.map((s) => ({ key: s.key, def: s, placed: 0, filled: false })) })),
      optional: null,
      meter: null,
      held: { symbols: [], wilds: 0 },
    },
    stage: { augie: content.cases[CASE]!.beats[0]!.steps[0].key, line: null },
    swaps: [],
    turnState: freshTurnState(),
    encounterSpendDelta: 0,
    shuffles: 1, scried: 0,
    bonusRewards: [],
    delayed: [],
    pending: null,
  };
  const state: GameState = {
    schema: 13,
    contentHash: "test",
    run: {
      seed: seed(1),
      forced: {},
      difficulty: "regular",
      coldOpen: CASE,
      act: 1,
      day: 2,
      hp: 50,
      maxHp: 70,
      gold: 99,
      deck,
      nextCardUid: (opts.deck ?? []).length + 1,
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
  const log = makeLog();
  return { game, state, log, enc, run: state.run, stack: [] };
}

export const uid = (n: number): EnemyUid => enemyUid(n);
export const card1 = (n: number): CardUid => cardUid(n);
export const cid = (s: string): CardId => cardId(s);

export function cardCtx(target: number | null, opts: { paired?: boolean; attack?: boolean } = {}): EffectCtx {
  return {
    source: { src: "card", card: cardUid(1), attack: opts.attack ?? true },
    target: target === null ? null : enemyUid(target),
    subject: null,
    paired: opts.paired ?? false,
  };
}

export function ctxFrom(source: EffectSource, extra: Partial<EffectCtx> = {}): EffectCtx {
  return { source, target: null, subject: null, paired: false, ...extra };
}
