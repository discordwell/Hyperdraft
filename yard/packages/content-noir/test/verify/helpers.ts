// Helpers for the independent verification tests (yard/VERIFY.md). Every test
// runs the real noir rules through the real `step`; only the content is
// extended with small cases, enemies and cards that isolate one rule.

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
  GameState,
  Goal,
  Op,
  PieceKind,
  RelicDef,
  RelicId,
  StepGoals,
  Sym,
} from "@yard/core";
import { actionId, buildExampleState, cardUid, caseId, enemyId, enemyUid, indexById, observe, progressSteps, scryShown, spendAction, step, stepKey } from "@yard/core";
import { noir as shipped, noirStatuses, noirWords } from "../../src/index.ts";

const { firstInWait: _waits, ...tuning } = shipped.content.tuning;
/** Everybody with all of his health on any day (content `CaseDef.grows` is act1-fights.test.ts's). */
const cases = Object.fromEntries(Object.entries(shipped.content.cases).map(([id, { grows: _grows, ...c }]) => [id, c]));
/**
 * The game with its people acting from turn 1 and each kind of case paying one sum, for the tests that read a card, a
 * rule or a case's staging turn by turn. That nobody swings on turn 1 of the real game is act1-fights.test.ts's.
 */
export const noir: Game = {
  ...shipped,
  content: { ...shipped.content, cases, tuning, economy: { ...shipped.content.economy, gold: { normal: 15, elite: 30, boss: 100 } } },
};

/** What a move takes off you on Regular, all its plain hits together: a test of a fight's rule asks the game for it. */
export const blow = (enemy: string, action: string): number => {
  const move = Object.values(shipped.content.enemies).find((e) => String(e.id) === enemy)?.pattern.actions.find((a) => String(a.id) === action);
  const n = (move?.effect ?? []).reduce((sum, o) => sum + (o.op === "attack" && typeof o.amount === "number" && typeof o.times === "number" ? o.amount * o.times : 0), 0);
  if (n === 0) throw new Error(`${enemy}'s ${action} is no plain hit`);
  return n;
};

// ---------------------------------------------------------------------------
// Content

/** An enemy that never acts (an empty action), with lots of HP. */
export const POST = enemyId("verify_post");
/** An enemy with 5 HP that never acts. */
export const DUMMY = enemyId("verify_dummy");
/** An enemy that attacks for 3 each turn. */
export const BITER = enemyId("verify_biter");
/** An enemy that does Advance 1 each turn. */
export const ADVANCER = enemyId("verify_advancer");
/** An enemy that adds 1 Drunk each turn. */
export const BARTENDER = enemyId("verify_bartender");

const wait = { id: actionId("wait"), name: "Wait", effect: [] as Op[] };

function enemy(id: EnemyDef["id"], hp: number, effect: Op[], name: string): EnemyDef {
  const a = { id: actionId("act"), name, effect };
  return { id, name, acts: [1], role: "test", hp, pattern: { actions: [a], opener: [], then: { kind: "cycle", order: [a.id] }, swaps: [] }, triggers: [] };
}

export const testEnemies: EnemyDef[] = [
  { id: POST, name: "Post", acts: [1], role: "test", hp: 200, pattern: { actions: [wait], opener: [], then: { kind: "cycle", order: [wait.id] }, swaps: [] }, triggers: [] },
  { id: DUMMY, name: "Dummy", acts: [1], role: "test", hp: 5, pattern: { actions: [wait], opener: [], then: { kind: "cycle", order: [wait.id] }, swaps: [] }, triggers: [] },
  enemy(BITER, 50, [{ op: "attack", amount: 3, times: 1 }], "Bite"),
  enemy(ADVANCER, 20, [{ op: "advance", n: 1 }], "Advance"),
  enemy(BARTENDER, 50, [{ op: "addDrunk", n: 1 }], "Pour"),
];

/** Test cards. Symbols are chosen per test; every card is otherwise plain. */
export function skill(id: string, symbols: (Sym | "wild")[], effect: Op[], cost = 0, keywords: ("exhaust" | "both" | "pocket")[] = []): CardDef {
  const face = { cost, keywords, effect };
  return { id: id as CardId, name: id, rarity: "common", archetype: "neutral", type: "skill", symbols: symbols as never, base: face, upgraded: face };
}

export function attackCard(id: string, symbols: (Sym | "wild")[], effect: Op[], cost = 0, keywords: ("exhaust" | "both" | "pocket")[] = []): CardDef {
  const face = { cost, keywords, effect };
  return { id: id as CardId, name: id, rarity: "common", archetype: "neutral", type: "attack", symbols: symbols as never, base: face, upgraded: face };
}

/** A plain 0-cost skill with the given symbols and no effect, for spending. */
export const sym = (id: string, ...symbols: (Sym | "wild")[]): CardDef => skill(id, symbols, []);

export function symbolsGoal(count: number, ...accepts: Sym[]): Goal {
  return { goal: "symbols", accepts: accepts as never, count };
}

export type StepSpec = { key: string; goals: StepGoals; onFill?: Op[]; startProgress?: { flag: string; amount: number }[] };

/** The steps in order, each its own beat, unless `beats` groups them (rule 183): `[[0], [1, 2]]`. */
export function caseOf(id: string, opts: {
  enemies?: EnemyDef["id"][];
  steps: StepSpec[];
  beats?: number[][];
  scene?: CaseDef["scene"];
  optional?: CaseDef["optional"];
  rival?: CaseDef["rival"];
  waves?: CaseDef["waves"];
}): CaseDef {
  return {
    id: caseId(id),
    name: id,
    act: 1,
    tier: "normal",
    street: false, place: { plate: "bg/case/test", mirror: false, ways: [] }, opening: null, people: [],
    enemies: (opts.enemies ?? []).map((e) => ({ enemy: e, cast: null, ownStep: null })),
    waves: opts.waves ?? [],
    scene: opts.scene ?? { name: "Quiet", pattern: null },
    beats: (opts.beats ?? opts.steps.map((_, i) => [i])).map((g) => ({
      steps: g.map((i) => {
        const s = opts.steps[i]!;
        return { key: stepKey(s.key), name: s.key, goals: s.goals, onFill: s.onFill ?? [], startProgress: (s.startProgress ?? []) as never };
      }),
    })) as never,
    optional: opts.optional ?? null,
    rival: opts.rival ?? null,
    onClose: [],
    followUps: [],
  };
}

/** The table's items plus `extra`, skipping an extra item that is the very object the table already holds (a test may list real content). */
function withExtra<K extends string, T extends { readonly id: K }>(table: Readonly<Record<K, T>>, extra: readonly T[]): Record<K, T> {
  const all: T[] = Object.values(table);
  return indexById([...all, ...extra.filter((x) => !all.includes(x))]);
}

export function gameWith(extra: { cases?: CaseDef[]; enemies?: EnemyDef[]; cards?: CardDef[]; relics?: RelicDef[] }): Game {
  const content: Content = {
    ...noir.content,
    cards: withExtra(noir.content.cards, extra.cards ?? []),
    relics: withExtra(noir.content.relics, extra.relics ?? []),
    enemies: withExtra(noir.content.enemies, [...testEnemies, ...(extra.enemies ?? [])]),
    cases: withExtra(noir.content.cases, extra.cases ?? []),
  };
  // The first game is its content, its rules, and its words and statuses (words.ts).
  return { content, rules: noir.rules, statuses: noirStatuses, words: noirWords };
}

// ---------------------------------------------------------------------------
// States

export type DeckEntry = string | { card: string; upgraded: boolean };

/** A step or what comes of one as its file prints it, without the number the act's level gives it on Hard (src/level.ts). */
export const printed = <T>(x: T): T => JSON.parse(JSON.stringify(x, (k, v: unknown) => (k === "hardCount" ? undefined : v))) as T;

/**
 * Starts the case with the deck drawn in the listed order (card 1 on top), so
 * the first hand is the first five cards. Card uids are 1..n in deck order and
 * enemy uids 1..n in slot order.
 */
export function start(game: Game, opts: {
  case: string;
  deck: DeckEntry[];
  relics?: string[];
  flags?: string[];
  hp?: number;
  /** Later shuffles, as deck indices (0-based) in top-first order. */
  shuffles?: number[][];
  picks?: { actor: "scene" | number; turn: number; action: string }[];
  /** Rule 178's coins, by the wave's place in its case's waves. */
  coins?: { wave: number; later: boolean }[];
  /** Rules 189-193 (Her Mark 4c): the kit's pieces as the encounter starts, by kind, each named for its kind. */
  kit?: PieceKind[];
  /** Regular unless it says. */
  difficulty?: "regular" | "hard";
}): GameState {
  const deck = opts.deck.map((d, i) => {
    const e = typeof d === "string" ? { card: d, upgraded: false } : d;
    return { label: `c${i + 1}`, card: e.card as CardId, upgraded: e.upgraded };
  });
  const labels = deck.map((d) => d.label);
  const maxEnemies = 12;
  const enemies: Record<string, number> = {};
  for (let i = 1; i <= maxEnemies; i++) enemies[`e${i}`] = i;
  return buildExampleState(game, {
    case: caseId(opts.case),
    difficulty: opts.difficulty ?? "regular",
    hp: opts.hp ?? 70,
    gold: 99,
    deck,
    relics: (opts.relics ?? []) as RelicId[],
    flags: (opts.flags ?? []) as never,
    shuffles: [labels, ...(opts.shuffles ?? []).map((order) => order.map((i) => `c${i + 1}`))],
    picks: (opts.picks ?? []).map((p) => ({ actor: p.actor === "scene" ? "scene" : `e${p.actor}`, turn: p.turn, action: actionId(p.action) })),
    ...(opts.coins === undefined ? {} : { coins: opts.coins }),
    ...(opts.kit === undefined ? {} : { kit: opts.kit.map((kind) => ({ kind, name: kind })) }),
    enemies,
  });
}

export function enc(state: GameState): EncounterState {
  if (state.screen.screen !== "encounter") throw new Error(`not in an encounter: ${state.screen.screen}`);
  return state.screen.enc;
}

/** The fight as a player sees it. */
export function see(state: GameState, game: Game = noir): EncounterView {
  const { screen } = observe(game, state);
  if (screen.view !== "encounter") throw new Error(`not in an encounter: ${screen.view}`);
  return screen;
}

/** A deep copy edited by `fn`: states are plain JSON, so this is how a test builds an exact position. */
export function edit(state: GameState, fn: (s: GameState) => void): GameState {
  const copy = JSON.parse(JSON.stringify(state)) as GameState;
  fn(copy);
  return copy;
}

export type Stepped = { state: GameState; events: readonly EventBlock[] };

export function act(game: Game, state: GameState, action: Action): Stepped {
  const r = step(game, state, action);
  if (!r.ok) throw new Error(`rejected ${JSON.stringify(action)}: ${JSON.stringify(r.rejected)}`);
  return { state: r.state, events: r.events };
}

export const play = (game: Game, s: GameState, card: number, target: number | null = null): GameState =>
  act(game, s, { t: "play", card: cardUid(card), target: target === null ? null : enemyUid(target) }).state;

export const end = (game: Game, s: GameState, spend: number[] = [], optionalFirst = false): GameState =>
  act(game, s, spendAction(spend.map(cardUid), optionalFirst)).state;

/** Answers the pending scry (rules 86-87): the window becomes `keep` (uids, front first); every other card it shows is discarded. */
export const scryKeep = (game: Game, s: GameState, keep: readonly number[]): GameState => act(game, s, { t: "scryPlace", window: keep.map(cardUid) }).state;

/** The pending scry's cards as uids in their default places (the window, then the cards revealed), or [] with none pending. */
export const scryShows = (s: GameState): number[] => scryShown(enc(s));

/** Answers the pending scry keeping every card where it lies, as many times as scries are pending. */
export function scryKeepAll(game: Game, s: GameState): GameState {
  let out = s;
  while (enc(out).pending?.choice.choice === "scryPlace") out = scryKeep(game, out, scryShows(out));
  return out;
}

/** Whether an action is accepted. */
export function accepted(game: Game, s: GameState, action: Action): boolean {
  return step(game, s, action).ok;
}

/** Case progress as the bible writes it: "done" or "placed/size". */
export function caseShape(s: GameState): string[] {
  const e = s.screen.screen === "encounter" ? s.screen.enc : null;
  if (e === null) return ["ended"];
  return progressSteps(e.progress).map((st) => {
    if (st.filled) return "done";
    const g = st.def.goals.find((x) => x.goal === "symbols");
    if (g !== undefined && g.goal === "symbols") return `${st.placed}/${g.count}`;
    return "open";
  });
}

/** Every event in the blocks, flattened in order. */
export function flatEvents(blocks: readonly EventBlock[]): { e: string; [k: string]: unknown }[] {
  const out: { e: string; [k: string]: unknown }[] = [];
  const walk = (b: unknown): void => {
    if (b === null || typeof b !== "object") return;
    const r = b as Record<string, unknown>;
    if (typeof r["e"] === "string") out.push(r as { e: string });
    for (const v of Object.values(r)) {
      if (Array.isArray(v)) v.forEach(walk);
      else if (typeof v === "object") walk(v);
    }
  };
  blocks.forEach(walk);
  return out;
}

/** Puts named deck cards (1-based uids) into the hand, in order, taking them from wherever they are. */
export function setHand(s: GameState, uids: number[], paired: number[] = []): GameState {
  return edit(s, (c) => {
    const e = enc(c);
    const p = e.piles;
    const all = new Set(uids);
    p.window = p.window.filter((u) => !all.has(u));
    p.unseen = p.unseen.filter((u) => !all.has(u));
    p.discard = p.discard.filter((u) => !all.has(u));
    const handRest = p.hand.filter((h) => !all.has(h.uid)).map((h) => h.uid);
    p.hand = [];
    // Cards that were in the hand and are not named go to the discard pile.
    p.discard.push(...(handRest as never[]));
    p.hand = uids.map((u) => ({ uid: cardUid(u), paired: paired.includes(u) }));
  });
}

/** Part 1 section 6.2's 25 sample reward cards and section 6.3's 10 sample relics, which now sit in part 4's files beside the rest. */
export const SAMPLE_CARDS: ReadonlySet<string> = new Set([
  "flurry", "haymaker", "knuckle_up", "dutch_courage", "canvass", "paper_trail", "bluff", "mark", "every_angle", "con_artist",
  "pick_the_lock", "inside_man", "grease_palm", "ace_in_the_hole", "master_plan", "cross_reference", "deduce", "eureka",
  "bar_brawl", "double_cross", "theory", "rumor_mill", "bourbon", "bathtub_gin", "smoking_gun",
]);
export const SAMPLE_RELICS: ReadonlySet<string> = new Set([
  "brass_knuckles", "pocket_loupe", "rap_sheet", "matchbook", "little_black_book", "press_card", "hip_flask", "iron_liver", "gin_mill", "desk_sergeants_ledger",
]);
export const notSample = (x: { readonly id: string }): boolean => !SAMPLE_CARDS.has(x.id) && !SAMPLE_RELICS.has(x.id);
