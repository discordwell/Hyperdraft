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
  Game,
  GameEvent,
  GameState,
  LogEntry,
  Op,
  RelicDef,
  RelicId,
  StepGoals,
  Sym,
} from "@yard/core";
import { actionId, buildExampleState, cardUid, caseId, enemyId, enemyUid, indexById, observe, step, stepKey } from "@yard/core";
import { noir } from "@yard/content-noir";

export { noir };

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

export function skill(id: string, symbols: (Sym | "wild")[], effect: Op[], cost = 0): CardDef {
  const face = { cost, keywords: [], effect };
  return { id: id as CardId, name: id, rarity: "common", archetype: "neutral", type: "skill", symbols: symbols as never, base: face, upgraded: face };
}

export type StepSpec = { key: string; goals: StepGoals; onFill?: Op[] };

export function caseOf(id: string, opts: { enemies?: EnemyDef["id"][]; steps: StepSpec[]; scene?: CaseDef["scene"]; heatTurn?: number }): CaseDef {
  return {
    id: caseId(id),
    name: id,
    act: 1,
    tier: "normal",
    street: false,
    enemies: (opts.enemies ?? []).map((e) => ({ enemy: e, cast: null, ownStep: null })),
    scene: opts.scene ?? { name: "Quiet", pattern: null },
    heatTurn: opts.heatTurn ?? 99,
    steps: opts.steps.map((s) => ({ key: stepKey(s.key), name: s.key, goals: s.goals, onFill: s.onFill ?? [], startProgress: [] })) as never,
    optional: null,
    rival: null,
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
    cards: withExtra(noir.content.cards, extra.cards ?? []),
    relics: withExtra(noir.content.relics, extra.relics ?? []),
    enemies: withExtra(noir.content.enemies, [...testEnemies, ...(extra.enemies ?? [])]),
    cases: withExtra(noir.content.cases, extra.cases ?? []),
  };
  return { content, rules: noir.rules };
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
  act(game, s, { t: "endTurn", spend: spend.map(cardUid).sort((a, b) => a - b), optionalFirst: false }).state;

export function flat(entries: readonly LogEntry[], out: GameEvent[] = []): GameEvent[] {
  for (const e of entries) {
    if ("block" in e) flat(e.children, out);
    else out.push(e);
  }
  return out;
}
