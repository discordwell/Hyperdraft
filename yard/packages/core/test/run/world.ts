// A small inline game for the run layer's tests: a few cards and relics of
// every rarity, cases of every tier, and an act whose leads a test names.

import type {
  ActDef,
  CardDef,
  CaseDef,
  CaseStepDef,
  CaseTier,
  ColdOutcome,
  Content,
  Economy,
  Effect,
  Game,
  GameState,
  LeadDef,
  LeadKind,
  LeadTarget,
  Mechanic,
  PersonDef,
  RelicDef,
  RelicRarity,
  Rules,
  StepGoals,
  Sym,
  WaveTurn,
} from "../../src/index.ts";
import { caseId, cardId, enemyId, flagId, leadId, relicId, seed, stepKey } from "../../src/ids.ts";
import { SCHEMA } from "../../src/state.ts";
import { encSim } from "../../src/engine/lookup.ts";
import { initialRun } from "../../src/run/new-run.ts";
import type { RunSetup } from "../../src/run/new-run.ts";
import { closeCase, rewardAction } from "../../src/run/rewards.ts";
// After the run layer: the two load each other, and asked for first these would hand it the real encounter for the stand-in.
import { ifOp } from "../../src/ops/if.ts";
import { reward } from "../../src/ops/reward.ts";
import { setFlag } from "../../src/ops/setFlag.ts";
import { testLog } from "./fakes.ts";
import type { TestLog } from "./fakes.ts";

export const economy: Economy = {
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
  offerOdds: {
    normal: { common: 6000, uncommon: 3700, rare: 300 },
    elite: { common: 5000, uncommon: 4000, rare: 1000 },
  },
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

const face = { cost: 1, keywords: [], effect: [] };

function card(id: string, rarity: "starter" | "common" | "uncommon" | "rare"): CardDef {
  return { id: cardId(id), name: id, rarity, archetype: "neutral", symbols: ["boot"], type: "skill", base: face, upgraded: face };
}

export const cards: CardDef[] = [
  card("jab", "starter"),
  card("duck", "starter"),
  ...["c1", "c2", "c3", "c4", "c5", "c6", "c7"].map((id) => card(id, "common")),
  ...["u1", "u2", "u3", "u4"].map((id) => card(id, "uncommon")),
  ...["r1", "r2", "r3", "r4"].map((id) => card(id, "rare")),
  { type: "junk", id: cardId("hangover"), name: "Hangover", rarity: "special", leaves: "never" },
  { type: "junk", id: cardId("chalked_palm"), name: "Chalked Palm", rarity: "special", leaves: "act" },
];

function relic(id: string, rarity: RelicRarity): RelicDef {
  return { id: relicId(id), name: id, rarity, passives: { triggers: [], statics: [] } };
}

export const relics: RelicDef[] = [
  relic("rc1", "common"),
  relic("rc2", "common"),
  relic("ru1", "uncommon"),
  relic("rr1", "rare"),
  relic("rb1", "boss"),
  relic("rb2", "boss"),
  relic("rb3", "boss"),
  relic("rb4", "boss"),
  relic("rf1", "fence"),
];

export const sym = (count: number, ...accepts: [Sym, ...Sym[]]) => ({ goal: "symbols" as const, accepts, count });

export type CaseOpts = {
  readonly tier?: CaseTier;
  readonly act?: 1 | 2 | 3;
  readonly street?: boolean;
  readonly steps?: readonly StepGoals[];
  readonly onClose?: Effect;
  readonly followUps?: readonly string[];
  /** Flags the case reads: its first step starts with 1 for each (rule 141). */
  readonly reads?: readonly string[];
  /** Rules 176-178: the later waves' turns, each a wave of one Goon. */
  readonly waves?: readonly WaveTurn[];
};

export function mkCase(id: string, o: CaseOpts = {}): CaseDef {
  const goals = o.steps ?? [[sym(2, "boot")]];
  const startProgress = (o.reads ?? []).map((f) => ({ flag: flagId(f), amount: 1 }));
  const steps = goals.map((g, i): CaseStepDef => ({ key: stepKey(`s${i}`), name: `s${i}`, goals: g, onFill: [], startProgress: i === 0 ? startProgress : [], at: 0.17, pose: "boot" }));
  return {
    id: caseId(id),
    name: id,
    act: o.act ?? 1,
    tier: o.tier ?? "normal",
    street: o.street ?? false, place: { plate: "bg/case/test", mirror: false, ways: [] }, opening: null, people: [],
    enemies: o.waves === undefined ? [] : [{ enemy: enemyId("goon"), cast: null, ownStep: null }],
    waves: (o.waves ?? []).map((turn) => ({ enemies: [{ enemy: enemyId("goon"), cast: null, ownStep: null }], turn })),
    scene: { name: "none", pattern: null },
    // Each step its own beat (rule 183).
    beats: [{ steps: [steps[0]!] }, ...steps.slice(1).map((s) => ({ steps: [s] as const }))],
    optional: null,
    rival: null,
    onClose: o.onClose ?? [],
    followUps: (o.followUps ?? []).map(leadId),
  };
}

export type LeadOpts = {
  readonly kind?: LeadKind;
  readonly lifespan?: number;
  readonly cold?: ColdOutcome;
  readonly case?: string;
  readonly routes?: readonly [string, string];
  readonly reads?: readonly string[];
  readonly act?: 1 | 2 | 3;
};

export function mkLead(id: string, o: LeadOpts = {}): LeadDef {
  const target: LeadTarget =
    o.routes === undefined
      ? { kind: "case", case: caseId(o.case ?? id) }
      : { kind: "split", routes: [{ name: "a", case: caseId(o.routes[0]) }, { name: "b", case: caseId(o.routes[1]) }] };
  return {
    id: leadId(id),
    act: o.act ?? 1,
    kind: o.kind ?? "pool",
    title: id,
    text: `the ${id} lead`,
    lifespan: o.lifespan ?? 4,
    cold: o.cold ?? { cold: "vanish" },
    target,
    reads: (o.reads ?? []).map(flagId),
  };
}

export type ActOpts = {
  readonly act?: 1 | 2 | 3;
  readonly coldOpens?: readonly string[];
  readonly boss?: string;
  readonly bossVariants?: ActDef["boss"]["variants"];
  readonly midpoint?: string;
  readonly elites?: readonly string[];
  readonly pool?: readonly string[];
  readonly street?: readonly string[];
  /** Rule 107: the act's late case, on day 11. */
  readonly lateCase?: string;
};

export function mkAct(o: ActOpts = {}): ActDef {
  const coldOpens = (o.coldOpens ?? ["cold"]).map(caseId);
  const elites = (o.elites ?? ["e1", "e2", "e3"]).map(leadId);
  const street = (o.street ?? ["st"]).map(leadId);
  return {
    act: o.act ?? 1,
    name: `act ${o.act ?? 1}`,
    coldOpens: [coldOpens[0]!, ...coldOpens.slice(1)],
    boss: { variants: o.bossVariants ?? [], fallback: caseId(o.boss ?? "boss") },
    midpoint: leadId(o.midpoint ?? "mid"),
    elites: [elites[0]!, ...elites.slice(1)],
    pool: (o.pool ?? []).map(leadId),
    street: [street[0]!, ...street.slice(1)],
    ...(o.lateCase === undefined ? {} : { lateCase: caseId(o.lateCase) }),
  };
}

/**
 * The default world: one act with a cold open, a boss, a midpoint, three elites, a street lead and the given pool. A
 * test may change the economy's numbers and add relics and people.
 */
export function world(o: { cases?: CaseDef[]; leads?: LeadDef[]; acts?: ActDef[]; pool?: readonly string[]; economy?: Partial<Economy>; relics?: RelicDef[]; people?: PersonDef[] } = {}): Game {
  const baseCases = [
    mkCase("cold"),
    mkCase("boss", { tier: "boss" }),
    mkCase("mid"),
    mkCase("e1", { tier: "elite" }),
    mkCase("e2", { tier: "elite" }),
    mkCase("e3", { tier: "elite" }),
    mkCase("st", { street: true }),
  ];
  const baseLeads = [
    mkLead("mid", { kind: "midpoint" }),
    mkLead("e1", { kind: "elite", cold: { cold: "sour" } }),
    mkLead("e2", { kind: "elite" }),
    mkLead("e3", { kind: "elite" }),
    mkLead("st", { kind: "street", lifespan: 2 }),
  ];
  const extraCases = o.cases ?? [];
  const extraLeads = o.leads ?? [];
  const byId = <T extends { readonly id: string }>(base: T[], extra: T[]) => [...base.filter((b) => !extra.some((e) => e.id === b.id)), ...extra];
  const list = <T extends { readonly id: string }>(items: T[]) => Object.fromEntries(items.map((i) => [i.id, i]));
  const acts = o.acts ?? [mkAct({ pool: o.pool ?? [] })];
  const content = {
    name: "test",
    economy: { ...economy, ...o.economy },
    tuning: { spendLimit: 2, draw: 5, hunch: { threshold: 4, wilds: 1, allFive: 2 }, floor: { minSpent: 2, wilds: 1 }, drunkCap: 10, missByDrunk: [0, 0, 0, 2000, 2000, 4000, 4000, 6000, 6000, 8000, 8000], deadByDrunk: [0, 0, 0, 0, 2000, 2000, 4000, 4000, 6000, 6000, 8000] },
    cards: list(cards),
    relics: list([...relics, ...(o.relics ?? [])]),
    enemies: {},
    cases: list(byId(baseCases, extraCases)),
    leads: list(byId(baseLeads, extraLeads)),
    flags: {},
    people: list(o.people ?? []),
    acts: [acts[0]!, ...acts.slice(1)],
    starterDeck: [cardId("jab"), cardId("jab"), cardId("duck")],
    hardJunk: cardId("hangover"),
  } as unknown as Content;
  // The run-level tests read no goal and no mechanic, and of the operations the three a case closes with. But a run's start asks the game's modules for their state
  // (core mechanic.ts initRunMech), so the stand-in has a defining module that keeps none.
  const none: Mechanic = { id: "none", role: "defining", secondWay: true, writes: [], tuning: {}, rules: [], check: () => [], hooks: {} };
  return { content, rules: { mechanics: { defining: none }, ops: { setFlag, reward, if: ifOp } } as unknown as Rules };
}

/** Pool leads p1..pN with the given lifespans, each to its own normal case. */
export function poolWorld(lifespans: readonly number[], cold: (i: number) => ColdOutcome = () => ({ cold: "vanish" })) {
  const ids = lifespans.map((_, i) => `p${i + 1}`);
  return world({
    cases: ids.map((id) => mkCase(id)),
    leads: ids.map((id, i) => mkLead(id, { lifespan: lifespans[i]!, cold: cold(i) })),
    pool: ids,
  });
}

export type TestSim = { readonly game: Game; readonly state: GameState; readonly log: TestLog };

/** A run on the board screen, before any day logic, with a recording log. */
export function sim(game: Game, setup: Partial<RunSetup> = {}): TestSim {
  const run = initialRun(game, { seed: seed(7), difficulty: "regular", ...setup });
  return { game, state: { schema: SCHEMA, contentHash: "test", run, screen: { screen: "board" } }, log: testLog() };
}

/** Wins the encounter on screen (the fake startEncounter's) and closes its case. */
export function win(s: TestSim): void {
  const es = encSim(s);
  es.enc.outcome = "victory";
  closeCase(es);
}

/** Answers every reward choice with skip (or the first boss relic). */
export function skipRewards(s: TestSim): void {
  while (s.state.screen.screen === "reward") {
    const head = s.state.screen.queue[0];
    if (head === undefined) throw new Error("empty reward queue on screen");
    rewardAction(s, head.choice === "card" ? { t: "skipCard" } : head.choice === "thing" ? { t: "takeThing", at: 0 } : { t: "takeRelic", relic: head.options[0]! });
  }
}

export const L = leadId;
export const C = caseId;
export const F = flagId;
