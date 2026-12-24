// The case track against small hand-built encounters: spending, the Floor,
// Hunch, the spend limit, steps filling, on-fill order, optional steps,
// Rewrites, rivals and Fill. Unit: case track (U3).
//
// The engine functions the case track calls (the interpreter, triggers,
// zones, grammar) belong to other units. They are replaced here by small
// fakes that follow their documented contracts, so these tests exercise the
// case track alone.

import { freshTurnState } from "@yard/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type {
  CardDef,
  DefeatGoal,
  SymbolsGoal,
  CardUid,
  CaseDef,
  CaseStepDef,
  Content,
  Effect,
  EffectCtx,
  EncSim,
  EncounterState,
  EnemyDef,
  EnemyId,
  EnemyState,
  EventLog,
  Frame,
  Game,
  GameEvent,
  OpRegistry,
  OptionalStepDef,
  RelicDef,
  RivalDef,
  RunState,
  StaticMod,
  StepDef,
  StepGoals,
  Sym,
  Symbols,
  Trigger,
} from "@yard/core";
import { actionId, cardId, cardUid, caseId, encounterKey, enemyId, enemyUid, flagId, noStatuses, progressSteps, relicId, seed, spendLimit, stepKey } from "@yard/core";
import { caseGoals, caseModule, caseOps, endTurnSpend, hasOpenOptional, spendSets, initCase, settle, checkVictory, fillStep, rewriteStep, advanceMeter, advancingActor, describeGoal, describeStep } from "../src/case/index.ts";
import { fillWilds } from "../src/case/spend.ts";

const fake = vi.hoisted(() => ({ trace: [] as string[] }));

vi.mock("@yard/core", async (importOriginal) => {
  const real = await importOriginal<typeof import("@yard/core")>();
  type ES = import("@yard/core").EncSim;
  type Ctx = import("@yard/core").EffectCtx;
  type Fx = import("@yard/core").Effect;
  type Fr = import("@yard/core").Frame;
  type Kind = import("@yard/core").StaticModKind;

  const drive = (es: ES): void => {
    while (es.stack.length > 0 && es.enc.outcome === null) {
      const top = es.stack[es.stack.length - 1];
      if (top === undefined) break;
      const op = top.effect[top.next];
      if (op === undefined) {
        es.stack.pop();
        continue;
      }
      top.next += 1;
      const mod = es.game.rules.ops[op.op] as { execute: (o: typeof op, c: Ctx, e: ES) => void };
      mod.execute(op, top.ctx, es);
    }
  };
  const pushEffect = (es: ES, effect: Fx, ctx: Ctx, done: Fr["done"]): void => {
    es.stack.push({ effect, next: 0, ctx, done });
  };
  const ctxOf = (source: Ctx["source"]): Ctx => ({ source, target: null, subject: null, paired: false });
  const statics = (es: ES) => es.run.relics.flatMap((r) => real.relicDef(es.game.content, r).passives.statics);

  return {
    ...real,
    drive,
    pushEffect,
    runEffect: (es: ES, effect: Fx, ctx: Ctx, done: Fr["done"]) => {
      pushEffect(es, effect, ctx, done);
      drive(es);
    },
    fireHook: (es: ES, event: { on: string }) => {
      const frames: Fr[] = [];
      for (const r of es.run.relics)
        for (const t of real.relicDef(es.game.content, r).passives.triggers)
          if (t.on === event.on) frames.push({ effect: t.effect, next: 0, ctx: ctxOf({ src: "relic", relic: r }), done: null });
      for (const e of es.enc.enemies)
        for (const t of real.enemyDef(es.game.content, e.enemy).triggers)
          if (t.on === event.on) frames.push({ effect: t.effect, next: 0, ctx: ctxOf({ src: "enemy", enemy: e.uid }), done: null });
      es.stack.push(...frames.reverse());
    },
    refreshSwappedIntents: () => {
      fake.trace.push("swaps");
    },
    evalAmount: (_es: ES, amount: number | { base: number }) => (typeof amount === "number" ? amount : amount.base),
    staticTotal: (es: ES, kind: Kind) =>
      statics(es).reduce((n, m) => n + (m.mod === kind && "n" in m ? m.n : m.mod === kind && "delta" in m ? m.delta : 0), 0),
    effectiveSymbols: (es: ES, uid: number) => {
      const def = real.defOf(es.game, es.run, uid as never);
      const wild = statics(es).flatMap((m) => (m.mod === "symbolIsWild" ? [m.symbol] : []));
      return def.type === "junk" ? [] : def.symbols.map((s) => (s !== "wild" && wild.includes(s) ? "wild" : s));
    },
    toDiscard: (es: ES, uid: number) => {
      const p = es.enc.piles;
      const i = p.hand.findIndex((h) => h.uid === uid);
      if (i !== -1) p.hand.splice(i, 1);
      p.discard.push(uid as never);
      es.log.emit({ e: "cardMoved", card: uid as never, from: i === -1 ? "resolving" : "hand", to: "discard", index: p.discard.length - 1 });
    },
    orList: (items: readonly string[]) => (items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} or ${items[items.length - 1]}`),
    plural: (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`,
  };
});

// ---------------------------------------------------------------------------
// Fixture

const k = stepKey;
const RAT = enemyId("rat");
const SAL = enemyId("big_sal");
const WATCHER = enemyId("watcher");
const BUTLER = enemyId("butler");
const CASE = caseId("test_case");

const sym = (count: number, ...accepts: [Sym, ...Sym[]]): SymbolsGoal => ({ goal: "symbols", accepts, count });
const defeat = (enemy: EnemyId): DefeatGoal => ({ goal: "defeat", enemy });
const setFlag = (name: string): Effect[number] => ({ op: "setFlag", flag: flagId(name) });

function step(key: string, goals: StepGoals, extra: { onFill?: Effect; startProgress?: CaseStepDef["startProgress"] } = {}): CaseStepDef {
  return { key: k(key), name: key, goals, onFill: extra.onFill ?? [], startProgress: extra.startProgress ?? [], at: 0.17, pose: "boot" };
}

function stepDef(goals: StepGoals): StepDef {
  return { name: "rewritten", goals, onFill: [], startProgress: [] };
}

const idle = actionId("idle");
function enemy(id: EnemyId, triggers: Trigger[] = []): EnemyDef {
  return {
    id,
    name: id === SAL ? "Big Sal" : id,
    acts: [1],
    role: "test",
    hp: 10,
    pattern: { actions: [{ id: idle, name: "Idle", effect: [] }], opener: [], then: { kind: "cycle", order: [idle] }, swaps: [] },
    triggers,
  };
}

const ENEMIES: EnemyDef[] = [
  enemy(RAT),
  enemy(SAL),
  enemy(WATCHER, [{ on: "anyStepFilled", when: null, effect: [setFlag("enemy_reacted")] }]),
  enemy(BUTLER),
];

function relic(id: string, statics: StaticMod[], triggers: Trigger[] = []): RelicDef {
  return { id: relicId(id), name: id, rarity: "common", passives: { triggers, statics } };
}

const RELICS = {
  littleBlackBook: relic("little_black_book", [{ mod: "symbolIsWild", symbol: "book" }]),
  eureka: relic("eureka", [{ mod: "hunchBonus", n: 1 }]),
  ledger: relic("ledger", [{ mod: "spendLimitAlways", delta: 1 }]),
};

const ECONOMY: Content["economy"] = {
  maxHp: 70,
  startGold: 99,
  energy: 3,
  handCap: 10,
  playsPerTurn: { limit: 30, shownFrom: 20 },
  healAfterCase: { regular: 5, hard: 3 },
  bossHealMissing: { regular: 7500, hard: 5000 },
  restHeal: 3000,
  gold: { normal: 15, elite: 30, boss: 100 },
  cardPrice: { common: 50, uncommon: 75, rare: 150 },
  relicPrice: { common: 150, uncommon: 250, rare: 300 },
  removal: { base: 75, step: 25 },
  fence: { cards: 6, relics: 3, halfPrice: 1 },
  offerOdds: { normal: { common: 6000, uncommon: 3700, rare: 300 }, elite: { common: 5000, uncommon: 4000, rare: 1000 } },
  rarePity: { start: -500, perCommon: 100 },
  upgradedOfferByAct: [0, 2500, 5000],
  offerSize: 3,
    eliteRelicOffer: 2,
    offDutyWhen: "any",
  daysPerAct: 12,
  offDutyPerAct: 4,
  leadsOnDay2: 3,
  leadCap: 4,
  studyUpgrades: 2,
  hard: { leadLifespan: 1, eliteBossHp: 11000, elites: 3, firstEliteBy: 10, largestStepExtra: 1, waveEarlier: 1 },
};

/** A card that would add Drunk and energy if its text ran (rule 10 checks it never does when spent). */
function card(n: number, symbols: Symbols, both = false): CardDef {
  const face = { cost: 0, keywords: both ? (["both"] as const) : [], effect: [{ op: "drink", n: 1 }, { op: "gainEnergy", n: 1 }] as Effect };
  return { id: cardId(`c${n}`), name: `C${n}`, rarity: "common", archetype: "neutral", type: "skill", symbols, base: face, upgraded: face };
}

type Spec = {
  /** In order, each its own beat, unless `beats` groups them (rule 183). */
  steps: [CaseStepDef, ...CaseStepDef[]];
  /** The steps' beats as indices into `steps`, such as [[0], [1, 2]]. */
  beats?: number[][];
  hand?: Symbols[];
  /** Both cards played this turn (in the discard pile). */
  both?: Symbols[];
  enemies?: EnemyId[];
  optional?: OptionalStepDef;
  rival?: RivalDef;
  relics?: RelicDef[];
  flags?: string[];
  drunk?: number;
};

const OPS = {
  ...caseOps,
  setFlag: {
    execute: (op: { flag: string }, _ctx: EffectCtx, es: EncSim) => {
      es.run.flags.push(flagId(op.flag));
      fake.trace.push(`flag:${op.flag}`);
    },
    text: () => "set a flag",
  },
  summon: {
    execute: (op: { enemy: EnemyId; count: number }, _ctx: EffectCtx, es: EncSim) => {
      for (let i = 0; i < op.count; i++) {
        es.enc.arrived.push(`arrival${es.enc.arrived.length}` as never);
        es.enc.enemies.push(enemyState(es.enc.arrived.length, op.enemy));
      }
    },
    text: () => "summon",
  },
  flee: {
    execute: (op: { target: { sel: string; enemy?: EnemyId } }, _ctx: EffectCtx, es: EncSim) => {
      const flees = (e: EnemyState) => op.target.sel === "allEnemies" || e.enemy === op.target.enemy;
      // Rule 58: fleeing counts as defeated, as core's defeatEnemy records it.
      for (const e of es.enc.enemies.filter(flees)) es.enc.defeated.push({ enemy: e.enemy, cast: e.cast });
      es.enc.enemies = es.enc.enemies.filter((e) => !flees(e));
      es.game.rules.goals.settle(es);
    },
    text: () => "flee",
  },
} as unknown as OpRegistry;

function enemyState(uid: number, id: EnemyId, ownStep: string | null = null): EnemyState {
  return {
    uid: enemyUid(uid),
    origin: `s${uid - 1}` as never,
    enemy: id,
    cast: null,
    ownStep: ownStep === null ? null : k(ownStep),
    hp: 10,
    maxHp: 10,
    block: 0,
    statuses: noStatuses(),
    cursor: { taken: 0, lastPick: null, prevPick: null },
    intent: null,
    justIn: false,
    exposedFresh: false,
  };
}

function recordingLog(): EventLog & { events: GameEvent[] } {
  const events: GameEvent[] = [];
  let depth = 0;
  return {
    enabled: true,
    events,
    emit: (e) => void events.push(e),
    open: () => void depth++,
    close: () => {
      if (depth === 0) throw new Error("close without open");
      depth--;
    },
    take: () => {
      if (depth !== 0) throw new Error("a block is still open");
      return [];
    },
  };
}

function beatsOf(spec: Spec): CaseDef["beats"] {
  const groups = spec.beats ?? spec.steps.map((_, i) => [i]);
  const [first, ...rest] = groups.map((g) => {
    const [a, ...more] = g.map((i) => spec.steps[i]!);
    return { steps: [a!, ...more] as const };
  });
  return [first!, ...rest];
}

function setup(spec: Spec) {
  const hand = spec.hand ?? [];
  const both = spec.both ?? [];
  const cards = [...hand.map((s, i) => card(i + 1, s)), ...both.map((s, i) => card(hand.length + i + 1, s, true))];
  const relics = spec.relics ?? [];
  const caseDef: CaseDef = {
    id: CASE,
    name: "Test Case",
    act: 1,
    tier: "normal",
    street: false, place: { plate: "bg/case/test", mirror: false, ways: [] }, opening: null, people: [],
    enemies: [],
    waves: [],
    scene: { name: "Scene", pattern: null },
    beats: beatsOf(spec),
    optional: spec.optional ?? null,
    rival: spec.rival ?? null,
    onClose: [],
    followUps: [],
  };
  const content = {
    name: "test",
    economy: ECONOMY,
    tuning: { spendLimit: 2, draw: 5, hunch: { threshold: 4, wilds: 1, allFive: 2 }, floor: { minSpent: 2, wilds: 1 }, drunkCap: 10, missByDrunk: [0, 0, 0, 2000, 2000, 4000, 4000, 6000, 6000, 8000, 8000], deadByDrunk: [0, 0, 0, 0, 2000, 2000, 4000, 4000, 6000, 6000, 8000] },
    cards: Object.fromEntries(cards.map((c) => [c.id, c])),
    relics: Object.fromEntries(relics.map((r) => [r.id, r])),
    enemies: Object.fromEntries(ENEMIES.map((e) => [e.id, e])),
    cases: { [CASE]: caseDef },
    leads: {},
    flags: {},
    acts: [],
    starterDeck: [],
    hardJunk: cardId("junk"),
  } as unknown as Content;
  const game: Game = {
    content,
    rules: {
      ops: OPS,
      goals: caseGoals,
      mechanics: { defining: caseModule },
    },
  };
  const uids = cards.map((_, i) => cardUid(i + 1));
  const run: RunState = {
    seed: seed(1),
    forced: {},
    difficulty: "regular",
    coldOpen: CASE,
    act: 1,
    day: 2,
    hp: 70,
    maxHp: 70,
    gold: 99,
    deck: Object.fromEntries(cards.map((c, i) => [i + 1, { uid: cardUid(i + 1), card: c.id, tier: 0, lifetime: "run", origin: `${i + 1}` }])) as RunState["deck"],
    nextCardUid: cards.length + 1,
    relics: relics.map((r) => r.id),
    flags: (spec.flags ?? []).map(flagId),
    leads: [],
    offered: [],
    closed: [],
    offDutyLeft: 4, actLog: { followed: 0, lastOffDuty: 0 },
    removals: 0,
    rarePity: -500,
    fenceVisits: 0,
    lastEncounter: null,
  };
  const enemies = (spec.enemies ?? []).map((id, i) => enemyState(i + 1, id));
  const enc: EncounterState = {
    key: encounterKey(CASE, null),
    caseId: CASE,
    tier: "normal", soured: false,
    turn: 1,
    phase: "player",
    outcome: null,
    player: { energy: 3, block: 0, drunk: spec.drunk ?? 0, statuses: noStatuses(), firstDrinkUsed: false },
    piles: {
      window: [],
      unseen: [],
      hand: uids.slice(0, hand.length).map((uid) => ({ uid, paired: false })),
      discard: uids.slice(hand.length),
      exhausted: [],
      habits: [],
      resolving: null,
    },
    enemies,
    arrived: enemies.map((e) => e.origin),
    defeated: [],
    scene: { cursor: { taken: 0, lastPick: null, prevPick: null }, intent: null },
    waves: [],
    progress: initCase(game, caseDef, run),
    stage: { augie: caseDef.beats[0]!.steps[0].key, line: null },
    swaps: [],
    turnState: { ...freshTurnState(), bothPlayed: uids.slice(hand.length) },
    encounterSpendDelta: 0,
    shuffles: 0, scried: 0,
    bonusRewards: [],
    delayed: [],
    pending: null,
  };
  const log = recordingLog();
  const es: EncSim = { game, state: { schema: 13, contentHash: "test", run, screen: { screen: "encounter", enc } }, log, enc, run, stack: [] };
  return {
    es,
    events: log.events,
    /** The n-th card dealt, counting hand then Both cards from 1. */
    uid: (n: number): CardUid => cardUid(n),
    step: (key: string) => {
      const s = progressSteps(enc.progress).find((x) => x.key === key);
      if (s === undefined) throw new Error(`no step ${key}`);
      return s;
    },
    progressOf: () => progressSteps(enc.progress).map((s) => (s.filled ? "done" : `${s.placed}`)),
    eventsOf: <E extends GameEvent["e"]>(e: E) => log.events.filter((x): x is Extract<GameEvent, { e: E }> => x.e === e),
    blocksClosed: () => log.take(),
  };
}

const cellarSteps = (): [CaseStepDef, ...CaseStepDef[]] => [
  step("calm", [sym(1, "lips")]),
  step("bottle", [sym(2, "lens", "book")]),
  step("door", [sym(2, "key")]),
  step("out", [sym(1, "boot", "lips")]),
];

beforeEach(() => {
  fake.trace.length = 0;
});

// ---------------------------------------------------------------------------

describe("spending (rules 10, 21, 25, 27, 28, 33)", () => {
  it("rules 27, 33: cellar turn 1 line C, Shot and Snoop: lips fills step 1 and the lens moves on", () => {
    const t = setup({ steps: cellarSteps(), hand: [["lips"], ["lens"], ["key"]] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    expect(t.progressOf()).toEqual(["done", "1", "0", "0"]);
    expect(t.eventsOf("floor")).toEqual([]);
    expect(t.eventsOf("symbolsLost")).toEqual([]);
    t.blocksClosed();
  });

  it("rule 10: a spent Drink card adds no Drunk and gives no energy", () => {
    const t = setup({ steps: cellarSteps(), hand: [["lips"]] });
    endTurnSpend(t.es, [t.uid(1)], false);
    expect(t.es.enc.player.drunk).toBe(0);
    expect(t.es.enc.player.energy).toBe(3);
  });

  it("rule 25: spent cards leave the hand for the discard pile in the order they sat in the hand, whatever order the spend names them", () => {
    const t = setup({ steps: cellarSteps(), hand: [["lips"], ["lens"], ["key"]] });
    endTurnSpend(t.es, [t.uid(2), t.uid(1)], false);
    expect(t.es.enc.piles.hand.map((h) => h.uid)).toEqual([t.uid(3)]);
    expect(t.es.enc.piles.discard).toEqual([t.uid(1), t.uid(2)]);
  });

  // Ruling 16 (2026-12-04): "symbols are held only on a turn when no open step takes any symbol at all (the open beat
  // has only its Defeat left). On any other turn a symbol no open step takes is lost, as before ruling 10."
  it("rules 28, 31: cellar line A, a lens cannot go on the lips step, and with the lips step open it is lost, not held for the bottle", () => {
    const t = setup({ steps: cellarSteps(), hand: [["lens"], ["lips"]] });
    endTurnSpend(t.es, [t.uid(1)], false);
    expect(t.progressOf()).toEqual(["0", "0", "0", "0"]);
    expect(t.eventsOf("symbolsLost")).toEqual([{ e: "symbolsLost", n: 1, symbols: ["lens"], wilds: 0 }]);
    expect(t.eventsOf("held")).toEqual([]);
    expect(t.es.enc.progress.held).toEqual({ symbols: [], wilds: 0 });
    endTurnSpend(t.es, [t.uid(2)], false);
    expect(t.progressOf()).toEqual(["done", "0", "0", "0"]);
  });

  // Ruling 10 (2026-12-04): "symbols that no open step takes are held and placed when the next beat opens (they are lost
  // only when the case has no later step that takes them)", kept by ruling 16 while only a Defeat is open.
  it("rule 28: a symbol no step of the case takes is lost, and later steps hold no more than they still need", () => {
    const t = setup({ steps: cellarSteps(), hand: [["lens", "book"], ["book", "lens"]] });
    t.step("calm").filled = true;
    t.step("calm").placed = 1;
    t.step("bottle").filled = true;
    t.step("bottle").placed = 2;
    t.step("door").placed = 1;
    // Three kinds, so no Hunch (rule 26): with only the fight open the bottle holds 3 of the 4, and the boot is lost with the fourth.
    const u = setup({ steps: [step("fight", [defeat(RAT)]), step("bottle", [sym(3, "lens", "book")])], hand: [["boot"], ["lens", "lens"], ["book", "book"]], enemies: [RAT] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    expect(t.eventsOf("symbolsLost")).toEqual([{ e: "symbolsLost", n: 4, symbols: ["lens", "lens", "book", "book"], wilds: 0 }]);
    expect(t.es.enc.progress.held).toEqual({ symbols: [], wilds: 0 });
    endTurnSpend(u.es, [u.uid(1), u.uid(2), u.uid(3)], false);
    expect(u.es.enc.progress.held).toEqual({ symbols: ["lens", "lens", "book"], wilds: 0 });
    expect(u.eventsOf("symbolsLost")).toEqual([{ e: "symbolsLost", n: 2, symbols: ["boot", "book"], wilds: 0 }]);
  });

  it("rules 28, 33: symbols stop at a Defeat step that is not yet true; a spend that began on a symbol step loses them, and one made with only the Defeat open holds them for the step after it, placed when the defeat opens its beat", () => {
    const t = setup({ steps: [step("a", [sym(1, "key")]), step("fight", [defeat(RAT)]), step("c", [sym(2, "key")])], hand: [["key"], ["key"], ["key"]], enemies: [RAT] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    expect(t.progressOf()).toEqual(["done", "0", "0"]);
    expect(t.eventsOf("symbolsLost")).toEqual([{ e: "symbolsLost", n: 1, symbols: ["key"], wilds: 0 }]);
    expect(t.es.enc.progress.held).toEqual({ symbols: [], wilds: 0 });
    endTurnSpend(t.es, [t.uid(3)], false);
    expect(t.es.enc.progress.held).toEqual({ symbols: ["key"], wilds: 0 });
    OPS.flee.execute({ op: "flee", target: { sel: "named", enemy: RAT } }, ctx(), t.es);
    expect(t.progressOf()).toEqual(["done", "done", "1"]);
    expect(t.es.enc.progress.held).toEqual({ symbols: [], wilds: 0 });
  });

  it("rules 33, 35: a Defeat step whose enemy was defeated before it became current fills at once and the symbols move past it", () => {
    const t = setup({ steps: [step("a", [sym(1, "key")]), step("fight", [defeat(SAL)]), step("c", [sym(1, "key")]), step("d", [sym(1, "boot")])], hand: [["key"], ["key"]], enemies: [SAL, RAT] });
    OPS.flee.execute({ op: "flee", target: { sel: "named", enemy: SAL } }, ctx(), t.es);
    expect(t.progressOf()).toEqual(["0", "0", "0", "0"]);
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    expect(t.progressOf()).toEqual(["done", "done", "done", "0"]);
    expect(t.eventsOf("stepFilled").map((e) => e.step)).toEqual([k("a"), k("fight"), k("c")]);
  });

  it("emits `spent` with the cards and their symbols, Both cards included (rule 7)", () => {
    const t = setup({ steps: cellarSteps(), hand: [["lips"]], both: [["boot", "lens"]] });
    endTurnSpend(t.es, [t.uid(1)], false);
    expect(t.eventsOf("spent")).toEqual([{ e: "spent", cards: [t.uid(1), t.uid(2)], symbols: ["boot", "lens", "lips"] }]);
  });

  it("rule 1: the spent symbols are listed in symbol order, whatever the order of the cards", () => {
    const t = setup({ steps: cellarSteps(), hand: [["book"], ["key", "boot"], ["lips"], ["wild"], ["lens"]] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2), t.uid(3), t.uid(4), t.uid(5)], false);
    expect(t.eventsOf("spent")[0]).toMatchObject({ symbols: ["boot", "lens", "lips", "key", "book", "wild"] });
  });

  it("rule 7: a Both card's symbols are spent at the end of the turn and it stays in the discard pile", () => {
    const t = setup({ steps: cellarSteps(), both: [["lips", "lens"]] });
    endTurnSpend(t.es, [], false);
    expect(t.progressOf()).toEqual(["done", "1", "0", "0"]);
    expect(t.es.enc.piles.discard).toEqual([t.uid(1)]);
  });

  it("does nothing with no spent cards and no Both cards", () => {
    const t = setup({ steps: cellarSteps(), hand: [["lips"]] });
    endTurnSpend(t.es, [], false);
    expect(t.events).toEqual([]);
  });
});

describe("the Floor (rule 29)", () => {
  it("rule 29: two spent cards that put nothing on the case give 1 wild, placed on the case", () => {
    const t = setup({ steps: [step("calm", [sym(1, "lips")]), step("bottle", [sym(2, "lens", "book")])], hand: [["key"], ["boot"]] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    expect(t.eventsOf("symbolsLost")[0]).toEqual({ e: "symbolsLost", n: 2, symbols: ["boot", "key"], wilds: 0 });
    expect(t.eventsOf("floor")).toEqual([{ e: "floor", wilds: 1 }]);
    expect(t.progressOf()).toEqual(["done", "0"]);
    // The Floor comes after placement: the lost symbols are reported before the Floor's wild.
    const order = t.events.map((e) => e.e).filter((e) => e === "symbolsLost" || e === "floor" || e === "placed");
    expect(order).toEqual(["symbolsLost", "floor", "placed"]);
  });

  it("rule 29: with a symbol step open, symbols it does not take are lost and the Floor fills in (cellar turn 2, Duck B and Sweet Talk)", () => {
    const t = setup({ steps: cellarSteps(), hand: [["key"], ["lips"]] });
    t.step("calm").filled = true;
    t.step("calm").placed = 1;
    t.step("bottle").placed = 1;
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    expect(t.eventsOf("symbolsLost")).toEqual([{ e: "symbolsLost", n: 2, symbols: ["lips", "key"], wilds: 0 }]);
    expect(t.eventsOf("floor")).toEqual([{ e: "floor", wilds: 1 }]);
    expect(t.progressOf()).toEqual(["done", "done", "0", "0"]);
    expect(t.es.enc.progress.held).toEqual({ symbols: [], wilds: 0 });
  });

  it("rule 29: symbols held for a later step while only a Defeat is open went onto the case, so no Floor", () => {
    const t = setup({ steps: [step("fight", [defeat(RAT)]), step("door", [sym(2, "key", "lips")])], hand: [["key"], ["lips"]], enemies: [RAT] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    expect(t.eventsOf("floor")).toEqual([]);
    expect(t.eventsOf("symbolsLost")).toEqual([]);
    expect(t.es.enc.progress.held).toEqual({ symbols: ["lips", "key"], wilds: 0 });
  });

  it("rule 29: one spent card never triggers the Floor (cellar line A)", () => {
    const t = setup({ steps: cellarSteps(), hand: [["lens"]] });
    endTurnSpend(t.es, [t.uid(1)], false);
    expect(t.eventsOf("floor")).toEqual([]);
  });

  it("rule 29: a Both card counts toward the 2 cards", () => {
    const t = setup({ steps: [step("calm", [sym(1, "lips")]), step("bottle", [sym(2, "lens", "book")])], hand: [["key"]], both: [["boot"]] });
    endTurnSpend(t.es, [t.uid(1)], false);
    expect(t.eventsOf("floor")).toEqual([{ e: "floor", wilds: 1 }]);
    expect(t.progressOf()).toEqual(["done", "0"]);
  });

  it("rule 29: no Floor when anything went onto a step", () => {
    const t = setup({ steps: cellarSteps(), hand: [["lips"], ["key"]] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    expect(t.eventsOf("floor")).toEqual([]);
    expect(t.progressOf()).toEqual(["done", "0", "0", "0"]);
  });

  it("rule 29: a Fill earlier in the turn is not theirs, so two cards that fit nothing still get the Floor", () => {
    const t = setup({ steps: cellarSteps(), hand: [["key"], ["boot"]] });
    fillWilds(t.es, 1);
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    expect(t.eventsOf("floor")).toEqual([{ e: "floor", wilds: 1 }]);
    expect(t.progressOf()).toEqual(["done", "1", "0", "0"]);
  });

  it("rules 28, 29: when the open beat takes no symbols the Floor's wild is held for a later step, and lost with none", () => {
    const t = setup({ steps: [step("fight", [defeat(RAT)]), step("b", [sym(1, "key")])], hand: [["boot"], ["lens"]], enemies: [RAT] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    expect(t.eventsOf("floor")).toEqual([{ e: "floor", wilds: 1 }]);
    expect(t.eventsOf("symbolsLost")).toEqual([{ e: "symbolsLost", n: 2, symbols: ["boot", "lens"], wilds: 0 }]);
    expect(t.es.enc.progress.held).toEqual({ symbols: [], wilds: 1 });
    const u = setup({ steps: [step("fight", [defeat(RAT)])], hand: [["boot"], ["lens"]], enemies: [RAT] });
    endTurnSpend(u.es, [u.uid(1), u.uid(2)], false);
    expect(u.eventsOf("floor")).toEqual([{ e: "floor", wilds: 1 }]);
    expect(u.eventsOf("symbolsLost")).toEqual([{ e: "symbolsLost", n: 2, symbols: ["boot", "lens"], wilds: 0 }, { e: "symbolsLost", n: 1, symbols: [], wilds: 1 }]);
  });
});

describe("Hunch (rules 2, 7, 26)", () => {
  it("rules 7, 26: a Both card's symbols count toward Hunch", () => {
    const steps = (): [CaseStepDef, ...CaseStepDef[]] => [step("a", [sym(4, "boot")])];
    const without = setup({ steps: steps(), hand: [["boot", "lens"], ["lips"]] });
    endTurnSpend(without.es, [without.uid(1), without.uid(2)], false);
    expect(without.eventsOf("hunch")).toEqual([]);

    const t = setup({ steps: steps(), hand: [["boot", "lens"], ["lips"]], both: [["key"]] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    expect(t.eventsOf("hunch")).toEqual([{ e: "hunch", wilds: 1 }]);
    // boot and the Hunch wild go onto the boot step.
    expect(t.step("a").placed).toBe(2);
  });

  it("rule 26: all five symbols give 2 wilds, and they are placed", () => {
    const t = setup({ steps: [step("a", [sym(3, "book")])], hand: [["boot", "lens"], ["lips", "key"]], both: [["book"]] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    expect(t.eventsOf("hunch")).toEqual([{ e: "hunch", wilds: 2 }]);
    expect(t.progressOf()).toEqual(["done"]);
  });

  it("rule 21 (order): Hunch is checked before the symbols are placed, so its wilds are placed with them", () => {
    const t = setup({ steps: [step("a", [sym(2, "book")])], hand: [["boot", "lens"], ["lips", "key"]] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    const order = t.events.map((e) => e.e).filter((e) => e === "hunch" || e === "placed" || e === "floor");
    expect(order).toEqual(["hunch", "placed"]);
    expect(t.eventsOf("placed")).toEqual([{ e: "placed", step: k("a"), optional: false, n: 1, after: 1, symbols: [], wilds: 1 }]);
  });

  it("rule 2: Little Black Book's books are wild and do not count as a kind for Hunch", () => {
    const t = setup({ steps: [step("a", [sym(2, "key")])], hand: [["book", "boot"], ["lens", "lips"]], relics: [RELICS.littleBlackBook] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    expect(t.eventsOf("hunch")).toEqual([]);
    expect(t.step("a").placed).toBe(1);
  });

  // Regression (a player, 2026-12-23, The Mayor's Special): two cards let go on the train made a wild, and it went to the
  // book, the step the Mayor was about to strike.
  it("the wild two cards make goes to the step they were both put on, as long as it has room", () => {
    const placed = (n: number, sent: Record<number, string>): number[] => {
      const t = setup({ steps: [step("book", [sym(4, "book", "lens")]), step("train", [sym(n, "key", "boot")])], beats: [[0, 1]], hand: [["boot", "lens"], ["key", "lips"]] });
      endTurnSpend(t.es, [t.uid(1), t.uid(2)], false, Object.fromEntries(Object.entries(sent).map(([i, to]) => [t.uid(Number(i)), k(to)])));
      expect(t.eventsOf("hunch")).toEqual([{ e: "hunch", wilds: 1 }]);
      return [t.step("book").placed, t.step("train").placed];
    };
    expect(placed(6, { 1: "train", 2: "train" })).toEqual([1, 3]);
    // Put on neither, or on one each, the case places it as it places everything.
    expect(placed(6, {})).toEqual(placed(6, { 1: "book", 2: "train" }));
    expect(placed(6, {})).toEqual([2, 2]);
    // A step their own symbols fill leaves it for the other.
    expect(placed(2, { 1: "train", 2: "train" })).toEqual([2, 2]);
  });

  it("rule 26: Eureka's bonus is added to a Hunch that fires", () => {
    const t = setup({ steps: [step("a", [sym(3, "book")])], hand: [["boot", "lens"], ["lips", "key"]], relics: [RELICS.eureka] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    expect(t.eventsOf("hunch")).toEqual([{ e: "hunch", wilds: 2 }]);
  });
});

describe("the spend limit (rules 23, 24, 84)", () => {
  it("rule 23: 2 with nothing else in play", () => {
    expect(spendLimit(setup({ steps: cellarSteps() }).es)).toBe(2);
  });

  it("rule 24: Grease Palm's spendLimit raises the limit this turn only", () => {
    const t = setup({ steps: cellarSteps() });
    caseOps.spendLimit.execute({ op: "spendLimit", delta: 1, lasts: "turn" }, ctx(), t.es);
    expect(spendLimit(t.es)).toBe(3);
    expect(t.eventsOf("spendLimit")).toEqual([{ e: "spendLimit", delta: 1, lasts: "turn" }]);
    // The engine resets turnState at the start of each turn (rule 24).
    t.es.enc.turnState = freshTurnState();
    expect(spendLimit(t.es)).toBe(2);
  });

  it("rule 24: a change that says it lasts the encounter survives the turn reset", () => {
    const t = setup({ steps: cellarSteps() });
    caseOps.spendLimit.execute({ op: "spendLimit", delta: 1, lasts: "encounter" }, ctx(), t.es);
    t.es.enc.turnState = freshTurnState();
    expect(spendLimit(t.es)).toBe(3);
  });

  it("rule 23: Desk Sergeant's Ledger's spendLimitAlways adds 1", () => {
    expect(spendLimit(setup({ steps: cellarSteps(), relics: [RELICS.ledger] }).es)).toBe(3);
  });

  // 2026-12-03: the bill replaced rule 84's penalty, so Drunk no longer touches the spend limit.
  it.each([
    [2, 0, 2],
    [3, 0, 2],
    [4, 0, 2],
    [4, 1, 3],
    [3, 1, 3],
  ])("rule 23: Drunk %i with Grease Palm x%i gives a limit of %i, Drunk counting for nothing", (drunk, palms, expected) => {
    const t = setup({ steps: cellarSteps(), drunk });
    for (let i = 0; i < palms; i++) caseOps.spendLimit.execute({ op: "spendLimit", delta: 1, lasts: "turn" }, ctx(), t.es);
    expect(spendLimit(t.es)).toBe(expected);
  });

  // Ruling 11 (2026-12-04): "Every fight can end, with no clock ... the spend limit is never below 1 and one spend
  // always makes progress (the Floor)."
  it("rule 23: never below 1", () => {
    const t = setup({ steps: cellarSteps(), drunk: 4 });
    caseOps.spendLimit.execute({ op: "spendLimit", delta: -3, lasts: "turn" }, ctx(), t.es);
    expect(spendLimit(t.es)).toBe(1);
  });

  it("rule 29: at a spend limit of 1, one spent card that puts nothing on the case earns the Floor's wild", () => {
    const t = setup({ steps: [step("calm", [sym(1, "lips")])], hand: [["boot"], ["key"]] });
    caseOps.spendLimit.execute({ op: "spendLimit", delta: -1, lasts: "turn" }, ctx(), t.es);
    endTurnSpend(t.es, [t.uid(1)], false);
    expect(t.eventsOf("floor")).toEqual([{ e: "floor", wilds: 1 }]);
    expect(t.progressOf()).toEqual(["done"]);
    // At the usual limit of 2, one card is not enough.
    const u = setup({ steps: [step("calm", [sym(1, "lips")])], hand: [["boot"], ["key"]] });
    endTurnSpend(u.es, [u.uid(1)], false);
    expect(u.eventsOf("floor")).toEqual([]);
  });
});

describe("steps filling and on-fill order (rules 35, 37, 39, 40, 138, 140)", () => {
  it("rule 138 (order): a step's on-fill effect happens before the remaining symbols move on", () => {
    // Step a's on-fill rewrites step b from book to key. Placed before the Rewrite, the second key would be lost.
    const onFill: Effect = [{ op: "rewriteStep", step: { step: "key", key: k("b") }, to: stepDef([sym(1, "key")]) }];
    const t = setup({ steps: [step("a", [sym(1, "key")], { onFill }), step("b", [sym(1, "book")]), step("c", [sym(1, "boot")])], hand: [["key"], ["key"]] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    expect(t.progressOf()).toEqual(["done", "done", "0"]);
    expect(t.eventsOf("symbolsLost")).toEqual([]);
  });

  it("rule 138 (order): an on-fill that sends off the enemy the next Defeat step names lets the symbols move past it", () => {
    const onFill: Effect = [{ op: "flee", target: { sel: "named", enemy: RAT } }];
    const t = setup({ steps: [step("a", [sym(1, "key")], { onFill }), step("fight", [defeat(RAT)]), step("c", [sym(1, "key")])], hand: [["key"], ["key"]], enemies: [RAT] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    expect(t.progressOf()).toEqual(["done", "done", "done"]);
    expect(t.eventsOf("symbolsLost")).toEqual([]);
  });

  it("rules 138, 140 (order): stepFilled, then the step's on-fill, then 'when any step fills' reactions, then pattern swaps", () => {
    const t = setup({ steps: [step("a", [sym(1, "key")], { onFill: [setFlag("own")] }), step("b", [sym(1, "key")])], enemies: [WATCHER] });
    fillStep(t.es, k("a"), false);
    expect(fake.trace).toEqual(["flag:own", "flag:enemy_reacted", "swaps"]);
    expect(t.eventsOf("stepFilled")).toEqual([{ e: "stepFilled", step: k("a"), optional: false }]);
  });

  it("rule 39: when the last step fills, its on-fill happens, the encounter ends, and no reaction runs after", () => {
    const t = setup({ steps: [step("a", [sym(1, "key")], { onFill: [setFlag("own")] })], enemies: [WATCHER], hand: [["key"], ["key"]] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    expect(t.es.enc.outcome).toBe("victory");
    expect(fake.trace).toEqual(["flag:own"]);
    // Nothing else happens: the spare key is not even reported lost.
    expect(t.eventsOf("symbolsLost")).toEqual([]);
    t.blocksClosed();
  });

  it("rule 40: victory is checked after each step fills, mid-spend, and the Floor is not checked", () => {
    const t = setup({ steps: [step("a", [sym(1, "lips")])], hand: [["lips"], ["key"]] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    expect(t.es.enc.outcome).toBe("victory");
    expect(t.eventsOf("floor")).toEqual([]);
  });

  it("rule 35: a current Defeat step fills once its named enemy has been defeated", () => {
    const t = setup({ steps: [step("sal", [defeat(SAL)]), step("ledger", [sym(3, "lens", "book")])], enemies: [SAL, RAT] });
    settle(t.es);
    expect(t.progressOf()).toEqual(["0", "0"]);
    OPS.flee.execute({ op: "flee", target: { sel: "named", enemy: SAL } }, ctx(), t.es);
    expect(t.progressOf()).toEqual(["done", "0"]);
    expect(t.es.enc.outcome).toBe(null);
  });

  // Found by the check (core2-check.md): a Defeat way naming a cast filled on any defeat and no test failed.
  it("rule 35: a Defeat step that names one enemy by its cast fills when that one is defeated, not another of its kind", () => {
    const t = setup({ steps: [step("haller", [{ goal: "defeat", enemy: { cast: "Fritz Haller" } }]), step("c", [sym(1, "key")])], enemies: [RAT] });
    t.es.enc.defeated.push({ enemy: RAT, cast: null });
    settle(t.es);
    expect(t.progressOf()).toEqual(["0", "0"]);
    t.es.enc.defeated.push({ enemy: RAT, cast: "Fritz Haller" });
    settle(t.es);
    expect(t.progressOf()).toEqual(["done", "0"]);
  });

  // Encounter v2's A1 (2026-12-04): with Survive steps gone, rule 35 is what keeps Twelve Dollars' Defeat the Peacoat open before he comes.
  it("rule 35: a Defeat step whose enemy has not come yet does not fill, current or not", () => {
    const t = setup({ steps: [step("door", [sym(1, "key")]), step("sal", [defeat(SAL)]), step("ledger", [sym(1, "lens")])], enemies: [RAT] });
    settle(t.es);
    expect(t.progressOf()).toEqual(["0", "0", "0"]);
    fillStep(t.es, k("door"), false);
    expect(t.progressOf()).toEqual(["done", "0", "0"]);
  });

  it("rule 31: a later Defeat step does not fill while an earlier step is current, and fills at once when it becomes current (rule 35)", () => {
    const t = setup({ steps: [step("door", [sym(1, "key")]), step("sal", [defeat(SAL)]), step("ledger", [sym(1, "lens")])], enemies: [SAL, RAT] });
    OPS.flee.execute({ op: "flee", target: { sel: "named", enemy: SAL } }, ctx(), t.es);
    expect(t.progressOf()).toEqual(["0", "0", "0"]);
    fillStep(t.es, k("door"), false);
    expect(t.progressOf()).toEqual(["done", "done", "0"]);
  });

  it("rule 37: a two-way step fills by its Defeat way", () => {
    const t = setup({ steps: [step("run", [defeat(RAT), sym(5, "boot", "lips")]), step("b", [sym(1, "key")])], enemies: [RAT] });
    t.step("run").placed = 3;
    OPS.flee.execute({ op: "flee", target: { sel: "allEnemies" } }, ctx(), t.es);
    expect(t.progressOf()).toEqual(["done", "0"]);
  });

  it("rule 37: a two-way step fills by its symbol way", () => {
    const t = setup({ steps: [step("run", [defeat(RAT), sym(5, "boot", "lips")]), step("b", [sym(1, "key")])], enemies: [RAT], hand: [["boot", "lips"], ["boot", "lips"]] });
    t.step("run").placed = 1;
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    expect(t.progressOf()).toEqual(["done", "0"]);
  });

  it("rule 69: the victory check never overrides a loss", () => {
    const t = setup({ steps: [step("a", [sym(1, "key")])] });
    t.step("a").filled = true;
    t.es.enc.outcome = "loss";
    checkVictory(t.es);
    expect(t.es.enc.outcome).toBe("loss");
  });

  it("a filled step's on-fill effect inside a running effect resolves at once and the running effect resumes after", () => {
    const t = setup({ steps: [step("a", [sym(1, "key")], { onFill: [setFlag("own")] }), step("b", [sym(1, "key")])] });
    const running: Frame = { effect: [setFlag("after")], next: 0, ctx: ctx(), done: null };
    t.es.stack.push(running);
    caseOps.fill.execute({ op: "fill", n: 1 }, ctx(), t.es);
    expect(fake.trace).toEqual(["flag:own", "swaps"]);
    expect(t.es.stack).toEqual([running]);
  });
});

describe("the optional step (rules 41-43)", () => {
  const cufflink: OptionalStepDef = { key: k("cufflink"), name: "Pocket the cufflink", goal: { goal: "symbols", accepts: ["key"], count: 1 }, reward: [setFlag("cufflink")] };

  it("rules 42, 43: chosen first, it takes what it can, its reward happens at once, and the rest go to the case", () => {
    const t = setup({ steps: [step("desk", [sym(2, "key")])], optional: cufflink, hand: [["key"], ["key"]] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], true);
    expect(t.es.enc.progress.optional).toMatchObject({ placed: 1, filled: true });
    expect(t.es.run.flags).toEqual([flagId("cufflink")]);
    expect(t.step("desk").placed).toBe(1);
    const order = t.events.flatMap((e) => (e.e === "placed" || e.e === "stepFilled" ? [`${e.e}:${e.step}`] : []));
    expect(order).toEqual(["placed:cufflink", "stepFilled:cufflink", "placed:desk"]);
  });

  it("rules 28, 42: not chosen first, it takes what the case has no use for, and the rest are lost", () => {
    const t = setup({ steps: [step("desk", [sym(1, "key")])], optional: cufflink, hand: [["key"], ["key", "boot"]], enemies: [RAT] });
    t.es.enc.progress.beats.push({ steps: [{ key: k("guard"), def: stepDef([defeat(RAT)]), placed: 0, filled: false }] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    expect(t.es.enc.progress.optional).toMatchObject({ placed: 1, filled: true });
    expect(t.eventsOf("symbolsLost")).toEqual([{ e: "symbolsLost", n: 1, symbols: ["boot"], wilds: 0 }]);
  });

  it("rule 42: not chosen first, it takes no symbol the case can use", () => {
    const t = setup({ steps: [step("desk", [sym(2, "key")])], optional: cufflink, hand: [["key"]] });
    endTurnSpend(t.es, [t.uid(1)], false);
    expect(t.es.enc.progress.optional).toMatchObject({ placed: 0, filled: false });
    expect(t.step("desk").placed).toBe(1);
  });

  // A fresh player (2026-12-22) lost the optional step's pay twice in one run to a pitch that closed the case.
  it("rules 39, 42: a spend that closes the case puts what it has no use for on the optional step before it closes", () => {
    const t = setup({ steps: [step("desk", [sym(1, "boot")])], optional: cufflink, hand: [["boot"], ["key"]] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    expect(t.es.enc.progress.optional?.filled).toBe(true);
    expect(t.es.run.flags).toEqual([flagId("cufflink")]);
    expect(t.es.enc.outcome).toBe("victory");
  });

  // Random fights, 2026-12-22 (Taken for a Ride, seed 1000561): the wheel's crash emptied the car and rewrote the very step
  // the rest of the spend was about to close, and a symbol went onto a step already done.
  it("what the optional step does before the case closes is counted in: a step it has rewritten takes the rest anew", () => {
    const wheel: OptionalStepDef = { ...cufflink, reward: [{ op: "rewriteStep", step: { step: "key", key: k("desk") }, to: { name: "The brake", goals: [sym(2, "lens")], onFill: [], startProgress: [] } }] };
    const t = setup({ steps: [step("desk", [sym(1, "boot")])], optional: wheel, hand: [["boot"], ["key"]] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], false);
    expect(t.es.enc.progress.optional?.filled).toBe(true);
    expect(t.step("desk").filled).toBe(false);
    expect(t.eventsOf("symbolsLost")).toEqual([{ e: "symbolsLost", n: 1, symbols: ["boot"], wilds: 0 }]);
  });

  it("one that only takes when asked takes nothing of the waste", () => {
    const t = setup({ steps: [step("desk", [sym(2, "boot")])], optional: { ...cufflink, asked: true }, hand: [["key"]] });
    endTurnSpend(t.es, [t.uid(1)], false);
    expect(t.es.enc.progress.optional?.placed).toBe(0);
  });

  it("rule 42: the optional step takes the symbols that leave the most for the case", () => {
    const either: OptionalStepDef = { ...cufflink, goal: { goal: "symbols", accepts: ["lens", "key"], count: 1 } };
    const t = setup({ steps: [step("desk", [sym(1, "key")])], optional: either, hand: [["key"], ["lens"]] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], true);
    expect(t.es.enc.progress.optional?.filled).toBe(true);
    expect(t.es.enc.outcome).toBe("victory");
  });

  it.each([true, false])("rule 29: the Floor pays when the case had no use for the symbols, whatever the optional step took (first: %s)", (first) => {
    const t = setup({ steps: [step("a", [sym(2, "boot")])], optional: cufflink, hand: [["key"], ["lens"]] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], first);
    expect(t.es.enc.progress.optional?.filled).toBe(true);
    expect(t.eventsOf("floor")).toHaveLength(1);
  });

  it("rule 29: no Floor for a symbol the case could use, put on the optional step instead", () => {
    const t = setup({ steps: [step("a", [sym(2, "key")])], optional: cufflink, hand: [["key"], ["lens"]] });
    endTurnSpend(t.es, [t.uid(1), t.uid(2)], true);
    expect(t.es.enc.progress.optional?.filled).toBe(true);
    expect(t.eventsOf("floor")).toEqual([]);
  });

  it("rule 41: the case's victory does not wait for the optional step", () => {
    const t = setup({ steps: [step("a", [sym(1, "boot")])], optional: cufflink, hand: [["boot"]] });
    endTurnSpend(t.es, [t.uid(1)], false);
    expect(t.es.enc.outcome).toBe("victory");
    expect(hasOpenOptional(t.es)).toBe(true);
  });
});

describe("Rewrites (rules 44, 45, 142)", () => {
  const search = () => [step("past", [sym(1, "lips", "key")]), step("study", [sym(3, "lens", "book")]), step("desk", [sym(2, "key")])] as [CaseStepDef, ...CaseStepDef[]];

  it("rule 44: replaces the step, keeps its key and its progress", () => {
    const t = setup({ steps: search() });
    t.step("study").placed = 2;
    rewriteStep(t.es, { step: "key", key: k("study") }, stepDef([sym(3, "lens")]), null);
    expect(t.step("study")).toMatchObject({ key: k("study"), placed: 2, def: { goals: [sym(3, "lens")] } });
    expect(t.eventsOf("rewritten")).toEqual([{ e: "rewritten", step: k("study"), to: stepDef([sym(3, "lens")]), placed: 2 }]);
  });

  it("rule 44: progress is kept only up to the new step's size", () => {
    const t = setup({ steps: search() });
    t.step("desk").placed = 2;
    t.step("desk").filled = false;
    t.step("study").placed = 2;
    rewriteStep(t.es, { step: "key", key: k("study") }, stepDef([sym(1, "book")]), null);
    expect(t.step("study").placed).toBe(1);
    rewriteStep(t.es, { step: "key", key: k("desk") }, stepDef([defeat(SAL)]), null);
    expect(t.step("desk").placed).toBe(0);
  });

  it("rules 44, 35: a Rewrite that leaves the current step complete fills it", () => {
    const t = setup({ steps: search() });
    t.step("past").placed = 0;
    t.step("past").filled = true;
    t.step("study").placed = 2;
    rewriteStep(t.es, { step: "key", key: k("study") }, stepDef([sym(2, "book")]), null);
    expect(t.progressOf()).toEqual(["done", "done", "0"]);
  });

  it("rule 45: a Rewrite aimed at a filled step does nothing", () => {
    const t = setup({ steps: search() });
    t.step("past").filled = true;
    t.step("past").placed = 1;
    const before = t.step("past").def;
    rewriteStep(t.es, { step: "key", key: k("past") }, stepDef([sym(3, "book")]), null);
    expect(t.step("past").def).toBe(before);
    expect(t.eventsOf("rewritten")).toEqual([]);
  });

  it("rule 142: an enemy's Rewrite of 'its case's step' aims at the step its case names for it", () => {
    const t = setup({ steps: search() });
    t.es.enc.enemies.push(enemyState(1, BUTLER, "desk"));
    const op = { op: "rewriteStep", step: { step: "own" }, to: stepDef([sym(3, "book")]) } as const;
    caseOps.rewriteStep.execute(op, ctx({ src: "enemy", enemy: enemyUid(1) }), t.es);
    expect(t.step("desk").def.goals).toEqual([sym(3, "book")]);
    expect(t.step("study").def.goals).toEqual([sym(3, "lens", "book")]);
  });

  it("rule 142: 'its case's step' from an enemy with no named step does nothing", () => {
    const t = setup({ steps: search() });
    t.es.enc.enemies.push(enemyState(1, RAT));
    caseOps.rewriteStep.execute({ op: "rewriteStep", step: { step: "own" }, to: stepDef([sym(3, "book")]) }, ctx({ src: "enemy", enemy: enemyUid(1) }), t.es);
    expect(t.eventsOf("rewritten")).toEqual([]);
  });
});

describe("rivals (rules 60-62)", () => {
  const letterBurns: RivalDef = {
    name: "The Butler",
    meter: 4,
    advancedBy: [BUTLER],
    result: [{ op: "rewriteStep", step: { step: "key", key: k("desk") }, to: stepDef([sym(3, "book")]) }, setFlag("letter_burned")],
  };
  const ashworth = () => [step("past", [sym(1, "lips", "key")]), step("study", [sym(3, "lens", "book")]), step("desk", [sym(2, "key")])] as [CaseStepDef, ...CaseStepDef[]];
  const advanceOp = { op: "advance", n: 1 } as const;

  it("rule 60: the Advance intent of an enemy the rival names fills a box", () => {
    const t = setup({ steps: ashworth(), rival: letterBurns, enemies: [BUTLER, RAT] });
    caseOps.advance.execute(advanceOp, ctx({ src: "enemy", enemy: enemyUid(1) }), t.es);
    expect(t.es.enc.progress.meter).toEqual({ size: 4, filled: 1, done: false });
    expect(t.eventsOf("meter")).toEqual([{ e: "meter", delta: 1, after: 1 }]);
  });

  it("rule 60: an actor the rival does not name advances nothing", () => {
    const t = setup({ steps: ashworth(), rival: letterBurns, enemies: [BUTLER, RAT] });
    caseOps.advance.execute(advanceOp, ctx({ src: "enemy", enemy: enemyUid(2) }), t.es);
    expect(t.es.enc.progress.meter?.filled).toBe(0);
  });

  // Encounter v2's A1 (2026-12-04): a meter the room fills is a fuse, so only enemies fill one (lint 18).
  it("rule 60: the Scene advances no meter", () => {
    const t = setup({ steps: ashworth(), rival: letterBurns, enemies: [BUTLER] });
    caseOps.advance.execute(advanceOp, ctx({ src: "scene" }), t.es);
    expect(t.es.enc.progress.meter?.filled).toBe(0);
  });

  it("rule 62: an enemy stops advancing when it is defeated", () => {
    const t = setup({ steps: ashworth(), rival: letterBurns, enemies: [BUTLER] });
    t.es.enc.enemies = [];
    expect(advancingActor(t.es, ctx({ src: "enemy", enemy: enemyUid(1) }))).toBe(null);
    caseOps.advance.execute(advanceOp, ctx({ src: "enemy", enemy: enemyUid(1) }), t.es);
    expect(t.es.enc.progress.meter?.filled).toBe(0);
  });

  it("rule 61: when the meter fills, the result happens once, meterFull fires, and the encounter goes on", () => {
    const watcher = relic("watcher", [], [{ on: "meterFull", when: null, effect: [setFlag("noticed")] }]);
    const t = setup({ steps: ashworth(), rival: letterBurns, enemies: [BUTLER], relics: [watcher] });
    for (let i = 0; i < 4; i++) caseOps.advance.execute(advanceOp, ctx({ src: "enemy", enemy: enemyUid(1) }), t.es);
    expect(t.es.enc.progress.meter).toEqual({ size: 4, filled: 4, done: true });
    expect(t.step("desk").def.goals).toEqual([sym(3, "book")]);
    expect(fake.trace).toEqual(["flag:letter_burned", "flag:noticed"]);
    expect(t.es.enc.outcome).toBe(null);
    caseOps.advance.execute(advanceOp, ctx({ src: "enemy", enemy: enemyUid(1) }), t.es);
    expect(fake.trace).toEqual(["flag:letter_burned", "flag:noticed"]);
    expect(t.eventsOf("meterFull")).toHaveLength(1);
  });

  it("rule 60: a meter never goes past its size", () => {
    const t = setup({ steps: ashworth(), rival: letterBurns, enemies: [BUTLER] });
    advanceMeter(t.es, BUTLER, 6);
    expect(t.es.enc.progress.meter?.filled).toBe(4);
    expect(t.eventsOf("meter")).toEqual([{ e: "meter", delta: 4, after: 4 }]);
  });
});

describe("Fill (rule 38)", () => {
  it("rule 38: Fill N puts N wilds on the case at once, placed like spent symbols", () => {
    const t = setup({ steps: cellarSteps() });
    caseOps.fill.execute({ op: "fill", n: 2 }, ctx(), t.es);
    expect(t.progressOf()).toEqual(["done", "1", "0", "0"]);
  });

  it("rule 38: wilds the case cannot use are lost", () => {
    const t = setup({ steps: [step("a", [sym(1, "key")]), step("fight", [defeat(RAT)])], enemies: [RAT] });
    caseOps.fill.execute({ op: "fill", n: 2 }, ctx(), t.es);
    expect(t.progressOf()).toEqual(["done", "0"]);
    expect(t.eventsOf("symbolsLost")).toEqual([{ e: "symbolsLost", n: 1, symbols: [], wilds: 1 }]);
  });
});

describe("initCase (rules 30, 41, 60, 141)", () => {
  it("rule 141: a step starts with progress for each set flag, up to its size", () => {
    const sp = (flag: string, amount: number) => ({ flag: flagId(flag), amount });
    const t = setup({
      steps: [
        step("a", [sym(3, "lens")], { startProgress: [sp("x", 1), sp("y", 1), sp("unset", 1)] }),
        step("b", [sym(2, "key")], { startProgress: [sp("x", 5)] }),
        step("c", [defeat(SAL)], { startProgress: [sp("x", 1)] }),
      ],
      flags: ["x", "y"],
    });
    expect(progressSteps(t.es.enc.progress).map((s) => [s.placed, s.filled])).toEqual([
      [2, false],
      [2, false],
      [0, false],
    ]);
  });

  it("rules 41, 60: the optional step and the rival meter start empty", () => {
    const opt: OptionalStepDef = { key: k("o"), name: "o", goal: { goal: "symbols", accepts: ["key"], count: 1 }, reward: [] };
    const rival: RivalDef = { name: "r", meter: 4, advancedBy: [BUTLER], result: [] };
    const t = setup({ steps: cellarSteps(), optional: opt, rival });
    expect(t.es.enc.progress.optional).toEqual({ def: opt, placed: 0, filled: false });
    expect(t.es.enc.progress.meter).toEqual({ size: 4, filled: 0, done: false });
    expect(setup({ steps: cellarSteps() }).es.enc.progress).toMatchObject({ optional: null, meter: null });
  });
});

describe("text (rule 32)", () => {
  const game = () => setup({ steps: cellarSteps() }).es.game;

  it.each([
    [sym(2, "lens", "book"), "2 of lens or book"],
    [sym(2, "book", "lens"), "2 of lens or book"],
    [sym(1, "lips"), "1 of lips"],
    [defeat(SAL), "Defeat Big Sal"],
  ])("describeGoal(%j) is %s", (goal, text) => {
    expect(describeGoal(game(), goal)).toBe(text);
  });

  it("describeStep joins two ways with ', or '", () => {
    expect(describeStep(game(), stepDef([defeat(SAL), sym(5, "boot", "lips")]))).toBe("Defeat Big Sal, or 5 of boot or lips");
  });

  it("operation clauses", () => {
    const g = game();
    const tc = { game: g, combat: null };
    expect(caseOps.fill.text({ op: "fill", n: 1 }, tc)).toBe("fill 1");
    expect(caseOps.spendLimit.text({ op: "spendLimit", delta: 1, lasts: "turn" }, tc)).toBe("your spend limit is 1 higher this turn");
    expect(caseOps.advance.text({ op: "advance", n: 1 }, tc)).toBe("advance 1");
    expect(caseOps.rewriteStep.text({ op: "rewriteStep", step: { step: "key", key: k("bottle") }, to: stepDef([sym(3, "lens")]) }, tc)).toBe("rewrite step 2 to 3 of lens");
    expect(caseOps.rewriteStep.text({ op: "rewriteStep", step: { step: "own" }, to: stepDef([sym(3, "book")]) }, tc)).toBe("rewrite its case's step to 3 of book");
  });
});

function ctx(source: EffectCtx["source"] = { src: "case" }): EffectCtx {
  return { source, target: null, subject: null, paired: false };
}

describe("the case module's spend sets (rules 9, 22-24; moved from core's turn.ts in X4)", () => {
  it("rule 22: every subset of the hand up to the limit, by size then ascending uid", () => {
    const t = setup({ steps: cellarSteps(), hand: [["lips"], ["lens"], ["key"]] });
    expect(spendSets(t.es)).toEqual([[], [1], [2], [3], [1, 2], [1, 3], [2, 3]].map((s) => s.map(t.uid)));
  });

  it("rule 24: a raised limit this turn allows larger sets", () => {
    const t = setup({ steps: cellarSteps(), hand: [["lips"], ["lens"], ["key"]] });
    t.es.enc.turnState.spendDelta = 1;
    expect(spendSets(t.es).at(-1)).toEqual([1, 2, 3].map(t.uid));
  });

  it("the module's menu lists each spend as its payload, and its turn end spends it", () => {
    const t = setup({ steps: cellarSteps(), hand: [["lips"], ["lens"]] });
    expect(caseModule.endTurn!.menu(t.es)).toEqual(["", "1", "2", "1,2"]);
    // One key for one spend (X4b): the same set written out of order is refused, naming the key that is taken.
    expect(caseModule.endTurn!.problem(t.es, "1,2")).toBeNull();
    expect(caseModule.endTurn!.problem(t.es, "2,1")).toBe("write the spend's cards in ascending order: 1,2");
    expect(caseModule.endTurn!.problem(t.es, "1,2,9")).not.toBeNull();
    expect(caseModule.endTurn!.name("2,1", (u) => `#${u}`)).toBe("spend #1 + #2");
  });
});
