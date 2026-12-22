// Helpers for the screen-truth tests: what the screen says must be what
// happens. Each test runs the real noir rules through the real `step`; the
// content is extended only with small cases, enemies and cards that isolate
// one promise.

import type {
  Action,
  CardDef,
  CardId,
  CaseDef,
  Content,
  EncounterState,
  EncounterView,
  EnemyDef,
  EventBlock,
  FlagId,
  Game,
  GameEvent,
  GameState,
  LegalAction,
  LogEntry,
  Op,
  RelicDef,
  RelicId,
  StepGoals,
  Sym,
} from "@yard/core";
import { actionId, buildExampleState, cardUid, caseDef, caseId, contentHash, createLog, enemyId, enemyUid, finishEndedEncounters, indexById, initialRun, observe, SCHEMA, seed, spendAction, startEncounter, step, stepKey } from "@yard/core";
import { noir, noirStatuses, noirWords } from "@yard/content-noir";

export { noir };
const { firstInWait: _waits, ...tuning } = noir.content.tuning;

/** An enemy that never acts, with lots of HP. */
export const POST = enemyId("truth_post");
/** An enemy that attacks for 3 each turn. */
export const BITER = enemyId("truth_biter");

const wait = { id: actionId("wait"), name: "Wait", effect: [] as Op[] };

export function enemy(id: string, name: string, hp: number, effect: Op[]): EnemyDef {
  const a = { id: actionId(`${id}_act`), name, effect };
  return { id: enemyId(id), name, acts: [1], role: "test", hp, pattern: { actions: [a], opener: [], then: { kind: "cycle", order: [a.id] }, swaps: [] }, triggers: [] };
}

const testEnemies: EnemyDef[] = [
  { id: POST, name: "Post", acts: [1], role: "test", hp: 200, pattern: { actions: [wait], opener: [], then: { kind: "cycle", order: [wait.id] }, swaps: [] }, triggers: [] },
  { ...enemy("truth_biter", "Bite", 50, [{ op: "attack", amount: 3, times: 1 }]), id: BITER },
];

export function skill(id: string, symbols: (Sym | "wild")[], effect: Op[], cost = 0, keywords: ("exhaust" | "both" | "pocket")[] = []): CardDef {
  const face = { cost, keywords, effect };
  return { id: id as CardId, name: id, rarity: "common", archetype: "neutral", type: "skill", symbols: symbols as never, base: face, upgraded: face };
}

export type StepSpec = { key: string; goals: StepGoals; onFill?: Op[] };

/** The steps in order, each its own beat, unless `beats` groups them (rule 183): `[[0], [1, 2]]`. */
export function caseOf(id: string, opts: { enemies?: EnemyDef["id"][]; steps: StepSpec[]; beats?: number[][]; scene?: CaseDef["scene"]; rival?: CaseDef["rival"] }): CaseDef {
  const step = (s: StepSpec) => ({ key: stepKey(s.key), name: s.key, goals: s.goals, onFill: s.onFill ?? [], startProgress: [], at: 0.17, pose: "boot" });
  return {
    id: caseId(id),
    name: id,
    act: 1,
    tier: "normal",
    street: false, place: { plate: "bg/case/test", mirror: false, ways: [] }, opening: null, people: [],
    enemies: (opts.enemies ?? []).map((e) => ({ enemy: e, cast: null, ownStep: null })),
    waves: [],
    scene: opts.scene ?? { name: "Quiet", pattern: null },
    beats: (opts.beats ?? opts.steps.map((_, i) => [i])).map((g) => ({ steps: g.map((i) => step(opts.steps[i]!)) })) as never,
    optional: null,
    rival: opts.rival ?? null,
    onClose: [],
    followUps: [],
  };
}

export const bigStep = (key = "big"): StepSpec => ({ key, goals: [{ goal: "symbols", accepts: ["boot", "lens", "lips", "key", "book"], count: 40 }] as never });

function withExtra<K extends string, T extends { readonly id: K }>(table: Readonly<Record<K, T>>, extra: readonly T[]): Record<K, T> {
  return indexById([...Object.values<T>(table), ...extra]);
}

export function gameWith(extra: { cases?: CaseDef[]; enemies?: EnemyDef[]; cards?: CardDef[]; relics?: RelicDef[] }): Game {
  const content: Content = {
    ...noir.content,
    // These enemies act from turn 1, so a test reads its one promise on its first enemy turn.
    tuning,
    cards: withExtra(noir.content.cards, extra.cards ?? []),
    relics: withExtra(noir.content.relics, extra.relics ?? []),
    enemies: withExtra(noir.content.enemies, [...testEnemies, ...(extra.enemies ?? [])]),
    cases: withExtra(noir.content.cases, extra.cases ?? []),
  };
  // The first game is its content, its rules, and its words and statuses (words.ts).
  return { content, rules: noir.rules, statuses: noirStatuses, words: noirWords };
}

/** Starts the case with the deck drawn in the listed order (card 1 on top); card uids are 1..n in deck order, enemy uids 1..n in slot order. */
export function start(game: Game, opts: { case: string; deck: string[]; relics?: string[]; flags?: string[]; hp?: number }): GameState {
  const deck = opts.deck.map((card, i) => ({ label: `c${i + 1}`, card: card as CardId, upgraded: false }));
  const enemies: Record<string, number> = {};
  for (let i = 1; i <= 12; i++) enemies[`e${i}`] = i;
  return buildExampleState(game, {
    case: caseId(opts.case),
    difficulty: "regular",
    hp: opts.hp ?? 70,
    gold: 99,
    deck,
    relics: (opts.relics ?? []) as RelicId[],
    flags: (opts.flags ?? []) as never,
    shuffles: [deck.map((d) => d.label)],
    picks: [],
    enemies,
  });
}

export type EncounterSetup = {
  readonly caseId: CaseDef["id"];
  readonly difficulty: "regular" | "hard";
  readonly soured: boolean;
  readonly deck: readonly { readonly card: CardId; readonly upgraded: boolean }[];
  readonly relics: readonly RelicId[];
  readonly flags: readonly FlagId[];
  readonly hp: number;
};

/** A fresh encounter of any case, as sim's encounterState builds one: a run with this deck, relics and flags, then the encounter's start. */
export function encounterOf(game: Game, setup: EncounterSetup, runSeed: number): GameState {
  const run = initialRun(game, { seed: seed(runSeed), difficulty: setup.difficulty, forced: {}, deck: setup.deck, hp: setup.hp, gold: 99, relics: setup.relics, flags: setup.flags });
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  const street = caseDef(game.content, setup.caseId).street ? { act: run.act, day: 2 } : null;
  const sim = { game, state, log: createLog(false) };
  startEncounter(sim, { caseId: setup.caseId, soured: setup.soured, street });
  finishEndedEncounters(sim);
  return state;
}

/** The starter deck at full HP, no relics or flags. */
export function starter(game: Game, caseId: CaseDef["id"]): EncounterSetup {
  return { caseId, difficulty: "regular", soured: false, deck: game.content.starterDeck.map((card) => ({ card, upgraded: false })), relics: [], flags: [], hp: 200 };
}

export type Rand = { next(): number; below(n: number): number; chance(p: number): boolean };

/** A seeded generator (mulberry32), as sim's `rand`. */
export function rand(seedValue: number): Rand {
  let a = seedValue >>> 0;
  const next = (): number => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { next, below: (n) => Math.floor(next() * n), chance: (p) => next() < p };
}

/** A random encounter over everything the content holds, as sim's randomEncounterSetup: any case, a random deck, relics and flags. */
export function randomSetup(game: Game, r: Rand): EncounterSetup {
  const { content } = game;
  const cases = Object.values(content.cases);
  const playable = Object.values(content.cards).filter((c) => c.type !== "junk" && c.favor !== true);
  const junk = Object.values(content.cards).filter((c) => c.type === "junk");
  const relics = Object.values(content.relics);
  const deck = Array.from({ length: 8 + r.below(8) }, () => ({ card: playable[r.below(playable.length)]!.id, upgraded: r.chance(0.3) }));
  if (r.chance(0.3)) deck.push({ card: junk[r.below(junk.length)]!.id, upgraded: false });
  const picked = new Set<RelicId>();
  for (let i = r.below(4); i > 0; i--) picked.add(relics[r.below(relics.length)]!.id);
  return {
    caseId: cases[r.below(cases.length)]!.id,
    difficulty: r.chance(0.3) ? "hard" : "regular",
    soured: r.chance(0.15),
    deck,
    relics: [...picked],
    flags: Object.values(content.flags).filter(() => r.chance(0.3)).map((f) => f.id),
    hp: 30 + r.below(41),
  };
}

/** Uniform over the kinds of legal action, then within the kind, as sim's randomPolicy. */
export function randomAction(r: Rand, legal: readonly LegalAction[]): LegalAction {
  const kinds = [...new Set(legal.map((l) => l.action.t))];
  const kind = kinds[r.below(kinds.length)]!;
  const of = legal.filter((l) => l.action.t === kind);
  return of[r.below(of.length)]!;
}

export function enc(state: GameState): EncounterState {
  if (state.screen.screen !== "encounter") throw new Error(`not in an encounter: ${state.screen.screen}`);
  return state.screen.enc;
}

export function screen(game: Game, state: GameState): EncounterView {
  const v = observe(game, state).screen;
  if (v.view !== "encounter") throw new Error(`not an encounter screen: ${v.view}`);
  return v;
}

/** A deep copy edited by `fn`. */
export function edit(state: GameState, fn: (s: GameState) => void): GameState {
  const copy = JSON.parse(JSON.stringify(state)) as GameState;
  fn(copy);
  return copy;
}

export function act(game: Game, state: GameState, action: Action): { state: GameState; events: readonly EventBlock[] } {
  const r = step(game, state, action);
  if (!r.ok) throw new Error(`rejected ${JSON.stringify(action)}: ${JSON.stringify(r.rejected)}`);
  return { state: r.state, events: r.events };
}

export const play = (game: Game, s: GameState, card: number, target: number | null = null): GameState =>
  act(game, s, { t: "play", card: cardUid(card), target: target === null ? null : enemyUid(target) }).state;

export const end = (game: Game, s: GameState, spend: number[] = []): GameState =>
  act(game, s, spendAction(spend.map(cardUid).sort((a, b) => a - b))).state;

export function flat(entries: readonly LogEntry[], out: GameEvent[] = []): GameEvent[] {
  for (const e of entries) {
    if ("block" in e) flat(e.children, out);
    else out.push(e);
  }
  return out;
}
