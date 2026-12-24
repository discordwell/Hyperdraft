// Small inline content, a test rule set and hand-built encounter states for
// the engine's tests (unit U1). The operations here are minimal test versions
// that call the engine's own functions (dealHit, applyStatus, addBlock,
// addEnemy), so a test sees the engine's behaviour, not another unit's.
//
// A test file that imports this must first mock the interpreter (and, where
// it draws or discards, the zones) with the fakes in ./fakes/.

import { freshTurnState } from "../../src/index.ts";
import type {
  ActionDef,
  CardDef,
  CaseDef,
  CaseStepDef,
  Content,
  Economy,
  EnemyDef,
  PatternDef,
  RelicDef,
} from "../../src/content.ts";
import type { ActionId, CardId, CardOrigin, CardUid, EnemyId, EnemyOrigin, EnemyUid, FlagId, RelicId } from "../../src/ids.ts";
import { actionId, cardId, cardUid, caseId, enemyId, enemyUid, flagId, leadId, relicId, seed, stepKey } from "../../src/ids.ts";
import type { Effect, Op, OpKind, Passives } from "../../src/ops.ts";
import type { NonEmpty } from "../../src/symbols.ts";
import type { CaseGoals, EncSim, Game, OpRegistry, Sim } from "../../src/rules.ts";
import type { Mechanic } from "../../src/mechanic.ts";
import { parseSpendPayload, spendPayload } from "../../src/engine/turn.ts";
import type { EffectCtx, EncounterState, EnemyState, GameState, RunState } from "../../src/state.ts";
import type { EventBlock, GameEvent, LogEntry, UnitRef } from "../../src/events.ts";
import type { Statuses } from "../../src/statuses.ts";
import { noStatuses } from "../../src/statuses.ts";
import { encounterKey } from "../../src/rng-keys.ts";
import { encSim } from "../../src/engine/lookup.ts";
import { createLog } from "../../src/engine/log.ts";
import { addBlock, dealHit, isAttack } from "../../src/engine/damage.ts";
import { applyStatus } from "../../src/engine/statuses.ts";
import { addEnemy, arrivalOrigin } from "../../src/engine/encounter.ts";
import { evalCondition, selectUnits } from "./fakes/interpreter.ts";

// ---------------------------------------------------------------------------
// Content

export const economy: Economy = {
  maxHp: 70, startGold: 99, energy: 3, handCap: 10, playsPerTurn: { limit: 30, shownFrom: 20 },
  healAfterCase: { regular: 5, hard: 3 }, bossHealMissing: { regular: 7500, hard: 5000 }, restHeal: 3000,
  gold: { normal: 15, elite: 30, boss: 100 }, cardPrice: { common: 50, uncommon: 75, rare: 150 },
  relicPrice: { common: 150, uncommon: 250, rare: 300 }, removal: { base: 75, step: 25 },
  fence: { cards: 6, relics: 3, halfPrice: 1 },
  offerOdds: { normal: { common: 6000, uncommon: 3700, rare: 300 }, elite: { common: 5000, uncommon: 4000, rare: 1000 } },
  rarePity: { start: -500, perCommon: 100 }, upgradedOfferByAct: [0, 2500, 5000], offerSize: 3,
    eliteRelicOffer: 2,
    offDutyWhen: "any",
  daysPerAct: 12, offDutyPerAct: 4, leadsOnDay2: 3, leadCap: 4, studyUpgrades: 2,
  hard: { leadLifespan: 1, eliteBossHp: 11000, elites: 3, firstEliteBy: 10, largestStepExtra: 1, waveEarlier: 1 },
};

const chosen = { sel: "chosen" } as const;
const none: Passives = { triggers: [], statics: [] };

export const C = {
  jab: cardId("jab"),
  duck: cardId("duck"),
  bluff: cardId("bluff"),
  rumor: cardId("rumor"),
  conArtist: cardId("con_artist"),
  bulwark: cardId("bulwark"),
  bruise: cardId("bruise"),
  gun: cardId("gun"),
  study: cardId("study"),
  pick: cardId("pick"),
} as const;

function card(id: CardId, type: "attack" | "skill", cost: number, effect: Effect, keywords: ("exhaust" | "both" | "pocket")[] = []): CardDef {
  const face = { cost, keywords, effect };
  return { id, name: id, rarity: "starter", archetype: "starter", type, symbols: ["boot"], base: face, upgraded: face };
}

function habit(id: CardId, passives: Passives): CardDef {
  const face = { cost: 0, keywords: [], effect: [], passives };
  return { id, name: id, rarity: "rare", archetype: "neutral", type: "habit", symbols: ["lips"], base: face, upgraded: face };
}

const cards: CardDef[] = [
  card(C.jab, "attack", 1, [{ op: "damage", amount: 6, times: 1, target: chosen }]),
  card(C.duck, "skill", 1, [{ op: "block", amount: 5 }]),
  card(C.bluff, "skill", 1, [{ op: "changeIntent", target: chosen, to: "hesitate" }], ["exhaust"]),
  card(C.rumor, "skill", 0, [
    { op: "applyStatus", status: "shaken", stacks: 2, target: chosen },
    { op: "applyStatus", status: "exposed", stacks: 2, target: chosen },
  ]),
  card(C.gun, "attack", 1, [{ op: "damage", amount: 8, times: 1, target: chosen }], ["both"]),
  card(C.study, "skill", 0, [{ op: "scry", n: 1 }]),
  card(C.pick, "skill", 1, [{ op: "if", cond: { cond: "paired" }, then: [{ op: "block", amount: 9 }], else: [{ op: "block", amount: 1 }] }]),
  habit(C.conArtist, { triggers: [{ on: "statusApplied", to: "enemy", when: null, effect: [{ op: "damage", amount: 3, times: 1, target: { sel: "subject" } }] }], statics: [] }),
  habit(C.bulwark, { triggers: [{ on: "turnStart", when: null, effect: [{ op: "block", amount: 3 }] }], statics: [] }),
  { type: "junk", id: C.bruise, name: "Bruise", rarity: "special", leaves: "encounter" },
];

export const R = {
  one: relicId("relic_one"),
  two: relicId("relic_two"),
  bonus: relicId("relic_bonus"),
  spiteful: relicId("relic_spiteful"),
  opener: relicId("relic_opener"),
} as const;

const relics: RelicDef[] = [
  { id: R.one, name: "One", rarity: "common", passives: { triggers: [{ on: "turnStart", when: null, effect: [{ op: "block", amount: 1 }] }], statics: [] } },
  { id: R.two, name: "Two", rarity: "common", passives: { triggers: [{ on: "turnStart", when: null, effect: [{ op: "block", amount: 2 }] }], statics: [] } },
  { id: R.bonus, name: "Bonus", rarity: "boss", passives: { triggers: [], statics: [{ mod: "energyPerTurn", delta: 1 }, { mod: "drawPerTurn", delta: -1 }, { mod: "symbolIsWild", symbol: "book" }] } },
  { id: R.opener, name: "Opener", rarity: "common", passives: { triggers: [{ on: "encounterStart", when: null, effect: [{ op: "block", amount: 4 }] }], statics: [] } },
  { id: R.spiteful, name: "Spiteful", rarity: "rare", passives: { triggers: [{ on: "statusApplied", to: "player", when: null, effect: [{ op: "block", amount: 7 }] }], statics: [] } },
];

export const A = {
  jab: actionId("jab"),
  guard: actionId("guard"),
  bite: actionId("bite"),
  punch: actionId("punch"),
  grab: actionId("grab"),
  sizeUp: actionId("size_up"),
  swing: actionId("swing"),
  feed: actionId("feed"),
  douse: actionId("douse"),
  sulk: actionId("sulk"),
  rats: actionId("rats"),
  smoke: actionId("smoke"),
  hex: actionId("hex"),
} as const;

const act = (id: ActionId, effect: Effect): ActionDef => ({ id, name: id, effect });

function cycle(actions: ActionDef[], order: ActionId[], opener: ActionId[] = [], swaps: PatternDef["swaps"] = []): PatternDef {
  return { actions: actions as [ActionDef, ...ActionDef[]], opener, then: { kind: "cycle", order: order as [ActionId, ...ActionId[]] }, swaps };
}

export const E = {
  dummy: enemyId("dummy"),
  rat: enemyId("rat"),
  goon: enemyId("goon"),
  mugger: enemyId("mugger"),
  butler: enemyId("butler"),
  hexer: enemyId("hexer"),
} as const;

export const F = { lampOut: flagId("lamp_out") } as const;

const enemies: EnemyDef[] = [
  {
    id: E.dummy, name: "Dummy", acts: [1], role: "test", hp: 20,
    pattern: cycle([act(A.jab, [{ op: "attack", amount: 3, times: 1 }]), act(A.guard, [{ op: "gainBlock", amount: 5, target: { sel: "self" } }])], [A.jab, A.guard]),
    triggers: [],
  },
  { id: E.rat, name: "Rat", acts: [1], role: "swarm", hp: 5, pattern: cycle([act(A.bite, [{ op: "attack", amount: 2, times: 1 }])], [A.bite]), triggers: [] },
  {
    id: E.goon, name: "Goon", acts: [1], role: "minion", hp: 14,
    pattern: {
      actions: [act(A.punch, [{ op: "attack", amount: 5, times: 1 }]), act(A.grab, [{ op: "attack", amount: 2, times: 1 }])],
      opener: [],
      then: { kind: "pick", options: [{ action: A.punch, weight: 1, notTwice: false }, { action: A.grab, weight: 1, notTwice: true }] },
      swaps: [],
    },
    triggers: [],
  },
  {
    id: E.mugger, name: "Mugger", acts: [1], role: "bruiser", hp: 26,
    pattern: cycle([act(A.sizeUp, [{ op: "applyStatus", status: "grit", stacks: 1, target: { sel: "self" } }]), act(A.swing, [{ op: "attack", amount: 3, times: 1 }])], [A.swing], [A.sizeUp]),
    triggers: [],
  },
  {
    id: E.butler, name: "Butler", acts: [1], role: "rival", hp: 18,
    pattern: cycle([act(A.feed, []), act(A.douse, []), act(A.sulk, [])], [A.feed], [], [
      { when: { swap: "stepFilled", step: stepKey("s1") }, from: A.feed, to: A.douse },
      { when: { swap: "flag", flag: F.lampOut }, from: A.feed, to: A.sulk },
    ]),
    triggers: [],
  },
  {
    id: E.hexer, name: "Hexer", acts: [1], role: "test", hp: 20,
    pattern: cycle([act(A.hex, [{ op: "applyStatus", status: "exposed", stacks: 1, target: { sel: "player" } }])], [A.hex]),
    triggers: [],
  },
];

export const K = { plain: caseId("plain"), rats: caseId("rats"), fight: caseId("fight"), study: caseId("study"), cast: caseId("cast") } as const;

/** Each step its own beat (rule 183). */
function caseOf(id: typeof K.plain, scene: CaseDef["scene"], enemySlots: EnemyId[], steps: NonEmpty<CaseStepDef>): CaseDef {
  return {
    id, name: id, act: 1, tier: "normal", street: false, place: { plate: "bg/case/test", mirror: false, ways: [] }, opening: null, people: [],
    enemies: enemySlots.map((enemy) => ({ enemy, cast: null, ownStep: null, from: null })),
    waves: [],
    scene, beats: [{ steps: [steps[0]] }, ...steps.slice(1).map((s) => ({ steps: [s] as const }))], optional: null, rival: null, onClose: [], followUps: [],
  };
}

const symbolsStep = { key: stepKey("s1"), name: "Step one", goals: [{ goal: "symbols", accepts: ["lens"], count: 2 }], onFill: [], startProgress: [], at: 0.17, pose: "boot" } as const;
const defeatDummy = { key: stepKey("s1"), name: "Defeat the dummy", goals: [{ goal: "defeat", enemy: E.dummy }], onFill: [], startProgress: [], at: 0.17, pose: "boot" } as const;

const cases: CaseDef[] = [
  // No enemy of its own, so a test's board may be empty without clearing a room (rules 180-181 read the case's enemies).
  caseOf(K.plain, { name: "Quiet", pattern: null }, [], [symbolsStep]),
  caseOf(K.rats, { name: "Cellar", pattern: cycle([act(A.rats, [{ op: "summon", enemy: E.rat, count: 1, upTo: 6 }])], [A.rats]) }, [E.rat, E.rat], [symbolsStep]),
  caseOf(K.fight, { name: "Smoke", pattern: cycle([act(A.smoke, [{ op: "damage", amount: 2, times: 1, target: { sel: "player" } }])], [A.smoke]) }, [E.dummy], [defeatDummy]),
  caseOf(K.study, { name: "Study", pattern: null }, [E.butler], [symbolsStep]),
  {
    ...caseOf(K.cast, { name: "Back room", pattern: null }, [], [symbolsStep]),
    enemies: [
      { enemy: E.dummy, cast: { cast: "fixed", name: "Big Sal" }, ownStep: stepKey("s1") },
      { enemy: E.dummy, cast: { cast: "fromClosed", choices: [{ case: K.rats, name: "Ratking" }, { case: K.fight, name: "Smoky" }], fallback: "Stranger" }, ownStep: null },
      { enemy: E.dummy, cast: null, ownStep: null },
    ],
  },
];

const index = <T extends { readonly id: string }>(items: readonly T[]): Record<string, T> => Object.fromEntries(items.map((i) => [i.id, i]));

export const content: Content = {
  name: "test",
  economy,
  tuning: { spendLimit: 2, draw: 5, hunch: { threshold: 4, wilds: 1, allFive: 2 }, floor: { minSpent: 2, wilds: 1 }, drunkCap: 10, missByDrunk: [0, 0, 0, 2000, 2000, 4000, 4000, 6000, 6000, 8000, 8000], deadByDrunk: [0, 0, 0, 0, 2000, 2000, 4000, 4000, 6000, 6000, 8000] },
  cards: index(cards),
  relics: index(relics),
  enemies: index(enemies),
  cases: index(cases),
  people: {},
  leads: {},
  flags: {},
  acts: [{ act: 1, name: "Test", coldOpens: [K.plain], boss: { variants: [], fallback: K.plain }, midpoint: leadId("mid"), elites: [leadId("elite")], pool: [], street: [leadId("street")] }],
  starterDeck: [],
  hardJunk: C.bruise,
};

// ---------------------------------------------------------------------------
// Rules: test operations and recording slots

/** Who an effect acts as, for an attack's Grit and Shaken. */
function actor(ctx: EffectCtx): UnitRef | null {
  const s = ctx.source;
  if (s.src === "enemy") return { unit: "enemy", uid: s.enemy };
  if (s.src === "scene") return null;
  return { unit: "player" };
}

const testOps: Partial<Record<OpKind, { execute: (op: never, ctx: EffectCtx, es: EncSim) => void }>> = {
  damage: {
    execute(op: Op & { op: "damage" }, ctx, es) {
      for (let i = 0; i < (op.times as number); i++) {
        for (const unit of selectUnits(es, op.target, ctx)) dealHit(es, ctx.source, actor(ctx), unit, op.amount as number, isAttack(ctx.source, "damage"));
      }
    },
  },
  attack: {
    execute(op: Op & { op: "attack" }, ctx, es) {
      for (let i = 0; i < (op.times as number); i++) dealHit(es, ctx.source, actor(ctx), { unit: "player" }, op.amount as number, isAttack(ctx.source, "attack"));
    },
  },
  block: {
    execute(op: Op & { op: "block" }, _ctx, es) {
      addBlock(es, { unit: "player" }, op.amount as number);
    },
  },
  gainBlock: {
    execute(op: Op & { op: "gainBlock" }, ctx, es) {
      for (const unit of selectUnits(es, op.target, ctx)) addBlock(es, unit, op.amount);
    },
  },
  applyStatus: {
    execute(op: Op & { op: "applyStatus" }, ctx, es) {
      for (const unit of selectUnits(es, op.target, ctx)) applyStatus(es, unit, op.status, op.stacks as number, ctx);
    },
  },
  changeIntent: {
    execute(_op: Op & { op: "changeIntent" }, ctx, es) {
      const e = es.enc.enemies.find((x) => x.uid === ctx.target);
      if (e?.intent) {
        e.intent.hesitate = true;
        es.log.emit({ e: "intent", actor: e.uid, action: e.intent.action, hesitate: true });
      }
    },
  },
  if: {
    execute(op: Op & { op: "if" }, ctx, es) {
      es.stack.push({ effect: evalCondition(es, op.cond, ctx) ? op.then : op.else, next: 0, ctx, done: null });
    },
  },
  summon: {
    execute(op: Op & { op: "summon" }, _ctx, es) {
      for (let i = 0; i < op.count; i++) {
        if (op.upTo !== null && es.enc.enemies.filter((e) => e.enemy === op.enemy).length >= op.upTo) break;
        addEnemy(es, op.enemy, { origin: arrivalOrigin(es, op.enemy), cast: null, ownStep: null, from: null });
      }
    },
  },
  scry: {
    execute(_op, _ctx, es) {
      es.enc.pending = { choice: { choice: "scryPlace", revealed: [cardUid(1)], shuffledAt: null }, stack: es.stack.splice(0) };
    },
  },
};

const ops = new Proxy(testOps, {
  get(target, kind: string) {
    const mod = target[kind as OpKind];
    if (mod === undefined) throw new Error(`test rules: no operation ${kind}`);
    return { ...mod, text: () => kind };
  },
}) as unknown as OpRegistry;

/** What the recording slots saw, in order. */
export const calls: string[] = [];

export const goals: CaseGoals = {
  init: (_game, def) => ({
    beats: def.beats.map((b) => ({ steps: b.steps.map((s) => ({ key: s.key, def: s, placed: 0, filled: false })) })),
    optional: null,
    meter: null,
    held: { symbols: [], wilds: 0 },
  }),
  settle: (es) => {
    calls.push(`settle:${es.enc.enemies.map((e) => e.uid).join(",")}`);
    const step = es.enc.progress.beats[0]!.steps[0]!;
    const goal = step.def.goals[0];
    // Rule 35, for the first step only: its enemy has been defeated.
    if (!step.filled && goal.goal === "defeat" && es.enc.defeated.some((d) => d.enemy === goal.enemy)) {
      step.filled = true;
      es.log.emit({ e: "stepFilled", step: step.key, optional: false });
      es.enc.outcome = "victory";
    }
  },
  renew: () => {},
  layWaiting: () => {},
  describeStep: () => "step",
  describeGoal: () => "goal",
};

/** Rules 9, 22-24 with this harness's limit (the content's, moved by the turn's delta, never below 0): every subset of non-Junk hand cards up to it, by size then ascending uid. */
export function spendSets(es: EncSim): CardUid[][] {
  const spendable = es.enc.piles.hand.map((h) => h.uid).filter((uid) => es.game.content.cards[es.run.deck[uid]!.card]!.type !== "junk").sort((a, b) => a - b);
  const limit = Math.min(spendable.length, Math.max(0, es.game.content.tuning.spendLimit + es.enc.turnState.spendDelta));
  const out: CardUid[][] = [];
  for (let size = 0; size <= limit; size++) {
    const pick = (from: number, chosen: CardUid[]): void => {
      if (chosen.length === size) {
        out.push([...chosen]);
        return;
      }
      for (let i = from; i <= spendable.length - (size - chosen.length); i++) {
        chosen.push(spendable[i]!);
        pick(i + 1, chosen);
        chosen.pop();
      }
    };
    pick(0, []);
  }
  return out;
}

const menu = (es: EncSim): string[] => spendSets(es).map((s) => spendPayload(s, false));

/** A recording stand-in for the first game's spend module: the spend goes to the discard pile, and nothing else. */
export const caseModule: Mechanic = {
  id: "case",
  role: "defining",
  secondWay: true,
  writes: [],
  tuning: {},
  rules: [],
  check: () => [],
  hooks: {
    turnEnd: (es, _s, end) => {
      const spend = parseSpendPayload(end.payload)!.spend;
      calls.push(`endTurnSpend:${spend.join(",")}`);
      es.log.emit({ e: "spent", cards: [...spend], symbols: [] });
      for (const uid of spend) {
        const at = es.enc.piles.hand.findIndex((h) => h.uid === uid);
        es.enc.piles.hand.splice(at, 1);
        es.enc.piles.discard.push(uid);
        es.log.emit({ e: "cardMoved", card: uid, from: "hand", to: "discard", index: es.enc.piles.discard.length - 1 });
      }
    },
  },
  endTurn: {
    none: () => "",
    menu,
    problem: (es, payload) => (menu(es).includes(payload) ? null : "not a spend"),
    name: (payload) => `spend ${payload}`,
    cards: (payload) => parseSpendPayload(payload)?.spend ?? [],
    search: { seeds: menu },
  },
};

export const drinkModule: Mechanic = {
  id: "drink",
  role: "risk",
  secondWay: false,
  writes: ["drunk"],
  tuning: {},
  rules: [],
  check: () => [],
  hooks: {
    turnStart: (es) => {
      if (es.enc.player.drunk === 0) return;
      es.enc.player.drunk -= 1;
      es.log.emit({ e: "drunk", delta: -1, after: es.enc.player.drunk });
    },
  },
};

export const game: Game = { content, rules: { ops, goals, mechanics: { defining: caseModule, risk: drinkModule } } };

// ---------------------------------------------------------------------------
// States

export type EnemySpec = {
  readonly enemy: EnemyId;
  readonly hp?: number;
  readonly block?: number;
  readonly statuses?: Partial<Statuses>;
  readonly intent?: ActionId | null;
  readonly taken?: number;
};

export type Spec = {
  /** Deck cards in uid order (1..n). */
  readonly deck?: readonly CardId[];
  /** Uids (1-based positions in `deck`) in each zone. */
  readonly hand?: readonly number[];
  readonly unseen?: readonly number[];
  readonly discard?: readonly number[];
  readonly habits?: readonly number[];
  readonly enemies?: readonly EnemySpec[];
  readonly relics?: readonly RelicId[];
  readonly flags?: readonly FlagId[];
  readonly caseId?: typeof K.plain;
  readonly turn?: number;
  readonly hp?: number;
  readonly energy?: number;
  readonly block?: number;
  readonly drunk?: number;
  readonly statuses?: Partial<Statuses>;
  readonly sceneIntent?: ActionId | null;
};

export function runState(spec: Spec = {}): RunState {
  const deck: RunState["deck"] = {};
  (spec.deck ?? []).forEach((c, i) => {
    const uid = cardUid(i + 1);
    const def = content.cards[c];
    // A starting deck: each card is named by its place in it (lookup.ts createCard).
    deck[uid] = { uid, card: c, tier: 0, lifetime: def?.type === "junk" ? "encounter" : "run", origin: `${uid}` as CardOrigin };
  });
  return {
    seed: seed(11), forced: {}, difficulty: "regular", coldOpen: K.plain, act: 1, day: 1,
    hp: spec.hp ?? 70, maxHp: 70, gold: 99, deck, nextCardUid: (spec.deck?.length ?? 0) + 1,
    relics: [...(spec.relics ?? [])], flags: [...(spec.flags ?? [])], leads: [], offered: [], closed: [],
    offDutyLeft: 4, actLog: { followed: 0, lastOffDuty: 0 }, removals: 0, rarePity: -500, fenceVisits: 0, lastEncounter: null,
  };
}

export function enemyState(uid: number, spec: EnemySpec): EnemyState {
  const def = content.enemies[spec.enemy]!;
  return {
    // A case's enemy, named by its slot (encounter.ts startEncounter).
    uid: enemyUid(uid), origin: `s${uid - 1}` as EnemyOrigin, enemy: spec.enemy, cast: null, ownStep: null,
    hp: spec.hp ?? def.hp, maxHp: def.hp, block: spec.block ?? 0,
    statuses: { ...noStatuses(), ...spec.statuses },
    cursor: { taken: spec.taken ?? 1, lastPick: null, prevPick: null },
    intent: spec.intent === null ? null : { action: spec.intent ?? def.pattern.actions[0].id, hesitate: false },
    justIn: false,
    exposedFresh: false,
  };
}

export function encounterState(spec: Spec = {}): EncounterState {
  const id = spec.caseId ?? K.plain;
  const def = content.cases[id]!;
  const uids = (xs: readonly number[] | undefined): CardUid[] => (xs ?? []).map(cardUid);
  const enemyList = (spec.enemies ?? []).map((e, i) => enemyState(i + 1, e));
  return {
    key: encounterKey(id, null), caseId: id, tier: "normal", soured: false,
    turn: spec.turn ?? 1, phase: "player", outcome: null,
    player: { energy: spec.energy ?? 3, block: spec.block ?? 0, drunk: spec.drunk ?? 0, statuses: { ...noStatuses(), ...spec.statuses }, firstDrinkUsed: false },
    piles: { window: [], unseen: uids(spec.unseen), hand: uids(spec.hand).map((uid) => ({ uid, paired: false })), discard: uids(spec.discard), exhausted: [], habits: uids(spec.habits), resolving: null },
    enemies: enemyList, arrived: enemyList.map((e) => e.origin), defeated: [],
    scene: { cursor: { taken: 1, lastPick: null, prevPick: null }, intent: spec.sceneIntent === undefined || spec.sceneIntent === null ? null : { action: spec.sceneIntent, hesitate: false } },
    waves: [],
    progress: goals.init(game, def, runState(spec)),
    stage: { augie: def.beats[0]!.steps[0].key, line: null },
    swaps: [], turnState: freshTurnState(), encounterSpendDelta: 0, shuffles: 1, scried: 0, bonusRewards: [], delayed: [], pending: null,
  };
}

export function gameState(spec: Spec = {}): GameState {
  return { schema: 13, contentHash: "test", run: runState(spec), screen: { screen: "encounter", enc: encounterState(spec) } };
}

/** A working EncSim over a fresh state, with a live log that always has a block open to emit into. */
export function sim(spec: Spec = {}): EncSim {
  const s: Sim = { game, state: gameState(spec), log: createLog(true) };
  calls.length = 0;
  s.log.open("play", "outside");
  return encSim(s);
}

/** Runs `body` inside a fresh test block and returns only the events it emitted, depth first, with block markers. */
export function capture(es: EncSim, body: () => void): (GameEvent | { readonly block: string })[] {
  es.log.close();
  es.log.take();
  es.log.open("play", "test");
  body();
  es.log.close();
  const out = flatten(es.log.take());
  es.log.open("play", "outside");
  return out;
}

export function flatten(entries: readonly LogEntry[]): (GameEvent | { readonly block: string })[] {
  const out: (GameEvent | { readonly block: string })[] = [];
  for (const entry of entries) {
    if ("block" in entry) {
      const b = entry as EventBlock;
      out.push({ block: b.block });
      out.push(...flatten(b.children));
    } else {
      out.push(entry);
    }
  }
  return out;
}

/** One-line labels for events, for order assertions. */
export function labels(events: readonly (GameEvent | { readonly block: string })[]): string[] {
  return events.map((ev) => {
    if (!("e" in ev)) return `[${ev.block}]`;
    switch (ev.e) {
      case "block":
      case "hp":
      case "status":
        return `${ev.e}:${unitName(ev.unit)}${"status" in ev ? `:${ev.status}` : ""}:${ev.delta}`;
      case "hit":
        return `hit:${unitName(ev.target)}:${ev.amount}`;
      case "energy":
      case "drunk":
        return `${ev.e}:${ev.delta}`;
      case "cardMoved":
        return `move:${ev.card}:${ev.from}>${ev.to}`;
      case "intent":
        return `intent:${ev.actor ?? "scene"}:${ev.action}${ev.hesitate ? ":hesitate" : ""}`;
      case "arrived":
      case "defeated":
        return `${ev.e}:${ev.enemy}`;
      case "triggered":
        return `triggered:${ev.by.src === "relic" ? ev.by.relic : ev.by.src === "habit" ? `habit${ev.by.card}` : `e${ev.by.enemy}`}`;
      default:
        return ev.e;
    }
  });
}

function unitName(u: UnitRef): string {
  return u.unit === "player" ? "player" : `e${u.uid}`;
}

export const uid = cardUid;
export const eid = (n: number): EnemyUid => enemyUid(n);
