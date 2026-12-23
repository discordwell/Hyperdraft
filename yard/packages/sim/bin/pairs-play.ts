// The fights of a census of pairs (pairs.ts), played on the build itself: what can be owned, the boards two things are
// tried on, the players that try them, and what each fight came to.
//
// Copied into the build it runs on, like a kit file (kit.ts), with pairs-worker.ts: it imports `@yard/core` and the
// build's own sim. A name some build lacks is read off the whole module and looked for first.

import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import * as core from "@yard/core";
import type { Action, ActNo, CardId, CaseId, Difficulty, EncSim, Game, GameState, LogEntry, RelicId, RunState } from "@yard/core";
import type { PlanStep } from "../src/bots.ts";
import { followPlan, planActions, planRest } from "../src/bots.ts";
import { EVAL_WEIGHTS } from "../src/eval.ts";
import { applyInPlace, mix, publicModel, simIn, simOf, unit } from "../src/model.ts";
import type { T2Params } from "../src/turn-search.ts";
import { T2_DEFAULTS, decisionCounter, pendingChoice, resolvePending, searchTurn, takeChoice, takesOne } from "../src/turn-search.ts";

/** Something a run can own. `key` is "card:ID" or "relic:ID"; a card made better has a "+" after it. */
export type Thing = {
  readonly key: string;
  readonly kind: "card" | "relic";
  readonly name: string;
  readonly rarity: string;
  /** What it says on its face, and that face made better. */
  readonly says: string;
  readonly better?: string;
  /** The first act it can be had in. */
  readonly act: number;
  /** Where from: "reward", "shop", "start" (every run begins with it), "boss" or "run" (a run was seen to hold it). */
  readonly from: string;
};

/** One fight to try things in. */
export type Board = {
  readonly case: string;
  readonly act: number;
  /** "start": what a run begins with. A number: the usual run of that number (`usual`). */
  readonly base: "start" | number;
  readonly seed: number;
  /** The share of the most health it begins with. */
  readonly health: number;
  /** The foe's health times this; and the foes' altogether no less than `least`, for a deck that would still be done with them in a few turns. */
  readonly long: number;
  readonly least?: number;
  /** Turns played before the fight is left. */
  readonly turns: number;
  /** The shuffle is one that deals the cards tried into the first hand. */
  readonly dealt?: true;
};

/** quick and patient think, one turn on; eager plays the cards tried first, then thinks. careless and rote do not think. */
export type Who = "quick" | "patient" | "eager" | "careless" | "rote";

/** How often each act was done of the times it could be: what a player that goes by rote goes by. */
export type Rote = Readonly<Record<string, readonly [done: number, open: number]>>;

export type FightJob = {
  readonly things: readonly string[];
  readonly board: Board;
  readonly who: Who;
  readonly rote?: Rote;
  /** Keep what was done each turn. */
  readonly watch?: true;
  /** A narrow search, for the first round; "thin" is the narrowest, for a game whose turns are dear. */
  readonly fast?: true | "thin";
  /** Leave the fight after this turn if by then as much health is lost, or more, and no more is taken from the foe. */
  readonly quit?: { readonly turn: number; readonly lost: number; readonly dealt: number };
  /** Leave the fight when this share of the most health is gone since the end of the third turn: it is no lock. */
  readonly let?: number;
};

export type TurnSeen = {
  /** What was done, in words. */
  readonly did: readonly string[];
  /** What the foes did, in words, and their health after. */
  readonly foes: string;
  readonly left: number;
  readonly hp: number;
  /** Turns' ends as good as the best to within a point of health, and those searched. */
  readonly good: number;
  readonly ways: number;
};

export type Fight = {
  /** "going": the turns ran out. */
  readonly end: "won" | "lost" | "going";
  readonly turns: number;
  readonly hp0: number;
  readonly maxHp: number;
  /** The foes' health as it began, as the game has it (not made longer). */
  readonly foe: number;
  /** By turn: health at its end, health taken from the foes in it, cards played. */
  readonly hp: readonly number[];
  readonly dealt: readonly number[];
  readonly plays: readonly number[];
  /** Health that came back; what the foes' blows would have taken, all told; times a foe had a turn, and those in which it did anything. */
  readonly healed: number;
  readonly swung: number;
  readonly foeTurns: number;
  readonly acted: number;
  readonly seconds: number;
  /** With `watch`: the turns, and how often each act was done of the times it could be. */
  readonly log?: readonly TurnSeen[];
  readonly acts?: Rote;
};

const optional = core as unknown as {
  readonly compareRiskWrites?: (on: boolean) => void;
  readonly isOffered?: (game: Game, id: string) => boolean;
  readonly mechOfferCards?: (game: Game, run: RunState, cards: readonly { readonly id: CardId }[]) => readonly { readonly id: CardId }[];
  readonly mechOffersRelic?: (game: Game, run: RunState, id: RelicId) => boolean;
  readonly mechOfferWeight?: (game: Game, run: RunState) => ((card: CardId, at: unknown) => number) | null;
};

// ---- what can be owned ----------------------------------------------------------------------------------------------

const HARD: Difficulty = "hard";
// A check of the rules' own hygiene at every hook: a quarter of a fight's time, and the build's gates have made it.
optional.compareRiskWrites?.(false);
const quietLog = core.createLog(false);

export type Usual = { readonly act: number; readonly tier: string; readonly run: RunState };

/** Everything a run can come to own, read from the content; and what `usual` runs were seen to hold that no pool names. */
export function thingsOf(game: Game, usual: readonly Usual[]): Thing[] {
  const { content } = game;
  const tc = { game, combat: null };
  const fresh = core.newRun(game, { seed: core.seed(1), difficulty: HARD });
  const offered = (id: string): boolean => optional.isOffered?.(game, id) ?? true;
  const acts = content.acts.map((a) => a.act);
  const inAct = (act: ActNo): RunState => ({ ...fresh.run, act });
  const out = new Map<string, Thing>();
  const cardActs = (id: CardId): number => {
    for (const act of acts) {
      const run = inAct(act);
      const pool = optional.mechOfferCards?.(game, run, core.rewardCards(game)) ?? core.rewardCards(game);
      if (!pool.some((c) => c.id === id)) continue;
      const weigh = optional.mechOfferWeight?.(game, run) ?? null;
      if (weigh === null) return act;
      try {
        if (weigh(id, { place: 0, of: 3, tier: "normal", roll: () => 0 }) > 0) return act;
      } catch {
        return act;
      }
    }
    return acts[0] ?? 1;
  };
  const addCard = (id: CardId, from: string, act = 1): void => {
    const def = content.cards[id];
    const key = `card:${id}`;
    if (def === undefined || def.type === "junk" || out.has(key)) return;
    const tier = core.foundTier(game);
    const says = core.cardTextAt(tc, def, tier);
    const top = topTier(game);
    const better = top > tier ? core.cardTextAt(tc, def, tier + 1) : says;
    out.set(key, { key, kind: "card", name: def.name, rarity: def.rarity, says, ...(better === says ? {} : { better }), act, from });
  };
  const addRelic = (id: RelicId, from: string, act: number): void => {
    const def = content.relics[id];
    const key = `relic:${id}`;
    if (def !== undefined && !out.has(key)) out.set(key, { key, kind: "relic", name: def.name, rarity: def.rarity, says: core.relicText(tc, def), act, from });
  };
  for (const c of core.rewardCards(game)) addCard(c.id, "reward", cardActs(c.id));
  for (const c of [...core.shopOnlyCards(game), ...core.fenceOnlyCards(game)]) addCard(c.id, "shop");
  for (const id of [...content.starterDeck, ...Object.values(fresh.run.deck).map((c) => c.card)]) addCard(id, "start");
  for (const r of Object.values(content.relics)) {
    if (r.place?.at === "none" || !offered(r.id)) continue;
    const of = (r.acts ?? acts).filter((a) => optional.mechOffersRelic?.(game, inAct(a as ActNo), r.id) ?? true);
    if (of.length === 0) continue;
    const first = Math.min(...of);
    // A boss's relic is had as its act ends.
    addRelic(r.id, r.rarity === "boss" ? "boss" : r.rarity === "fence" ? "shop" : "reward", r.rarity === "boss" ? first + 1 : first);
  }
  for (const u of usual) {
    for (const c of Object.values(u.run.deck)) if (c.lifetime === "run") addCard(c.card, "run", u.act);
    for (const r of u.run.relics) addRelic(r, "run", u.act);
  }
  return [...out.values()];
}

const topTier = (game: Game): number => (core as unknown as { readonly topTier?: (g: Game) => number }).topTier?.(game) ?? game.content.tuning.topTier ?? 1;

// ---- boards ---------------------------------------------------------------------------------------------------------

const caseOf = (game: Game, id: string) => game.content.cases[id as CaseId]!;

const cardIn = (key: string): { readonly id: CardId; readonly up: number } | null => (key.startsWith("card:") ? { id: key.slice(5).replace(/\++$/, "") as CardId, up: /\++$/.exec(key)?.[0].length ?? 0 } : null);

/** The run of `base` with the things put in it as a reward puts them, and none of `clear` in it before. */
function runWith(game: Game, base: RunState, act: number, things: readonly string[], clear: readonly string[]): GameState {
  const { schema, contentHash } = started(game);
  const state: GameState = core.cloneState({ schema, contentHash, run: base, screen: { screen: "board" } });
  const run = state.run;
  run.act = act as ActNo;
  const cards = new Set(clear.flatMap((k) => cardIn(k)?.id ?? []));
  const starts = new Set<string>(game.content.starterDeck);
  for (const c of Object.values(run.deck)) if (cards.has(c.card) && !starts.has(c.card)) delete run.deck[c.uid];
  run.relics = run.relics.filter((r) => !clear.includes(`relic:${r}`));
  const sim = { game, state, log: quietLog };
  for (const key of things) {
    const card = cardIn(key);
    if (card === null) {
      const id = key.slice(6) as RelicId;
      if (!run.relics.includes(id)) core.giveRelic(sim, id);
    } else core.createCard(run, card.id, Math.min(topTier(game), core.foundTier(game) + card.up), "run", core.gainPlace(state));
  }
  return state;
}

/** Shuffles looked at for one that deals the things tried into the first hand. */
const DEALS = 60;

/** The fight of `board` as it begins, with `things` owned. `pair`: both things of the pair, whichever are owned. */
export function begin(game: Game, usual: readonly Usual[], board: Board, things: readonly string[], pair: readonly string[] = things): { readonly state: GameState; /** The foes' health before it was made longer. */ readonly foe: number } {
  const base = board.base === "start" ? started(game).run : usual[board.base]!.run;
  const own = runWith(game, base, board.act, things, pair);
  own.run.hp = Math.max(1, Math.round(own.run.maxHp * board.health));
  const cards = things.flatMap((k) => cardIn(k)?.id ?? []);
  let best: { readonly state: GameState; readonly held: number } | null = null;
  for (let k = 0; k < (board.dealt === true && cards.length > 0 ? DEALS : 1); k++) {
    const state = core.cloneState({ ...own, run: { ...own.run, seed: core.seed(mix(board.seed, k, 0x9a1)) } });
    const def = caseOf(game, board.case);
    core.startEncounter({ game, state, log: quietLog }, { caseId: def.id, soured: false, street: def.street ? { act: state.run.act, day: 2 } : null });
    if (state.screen.screen !== "encounter") return { state, foe: 0 };
    const hand = state.screen.enc.piles.hand.map((h) => state.run.deck[h.uid]?.card);
    let held = 0;
    for (const c of cards) {
      const at = hand.indexOf(c);
      if (at < 0) continue;
      hand.splice(at, 1);
      held++;
    }
    if (best === null || held > best.held) best = { state, held };
    if (held === cards.length) break;
  }
  const state = best!.state;
  const foe = foesHealth(state);
  const times = Math.max(board.long, (board.least ?? 0) / Math.max(1, foe));
  if (times !== 1 && state.screen.screen === "encounter") {
    for (const e of state.screen.enc.enemies) {
      e.hp = Math.round(e.hp * times);
      e.maxHp = Math.round(e.maxHp * times);
    }
  }
  return { state, foe };
}

const starts = new WeakMap<Game, GameState>();
/** What a run begins with on Hard. */
function started(game: Game): GameState {
  let state = starts.get(game);
  if (state === undefined) starts.set(game, (state = core.newRun(game, { seed: core.seed(7), difficulty: HARD })));
  return state;
}

// ---- players --------------------------------------------------------------------------------------------------------

/** A narrow search of the one turn: the census plays a hundred thousand of them. */
const QUICK: T2Params = { ...T2_DEFAULTS, beam: 4, maxNodes: 24, chanceSamples: 0, habitSamples: 1, maxSteps: 300 };
/** The same, to whom a foe's health is worth a quarter: it would rather keep the foe from acting than hit it. */
const PATIENT: T2Params = { ...QUICK, weights: { ...EVAL_WEIGHTS, enemyHp: EVAL_WEIGHTS.enemyHp / 4, enemyAlive: EVAL_WEIGHTS.enemyAlive / 4 } };
const fastOf = (p: T2Params, fast: FightJob["fast"]): T2Params =>
  fast === undefined ? p : fast === "thin" ? { ...p, beam: 1, maxNodes: 8, maxSteps: 80 } : { ...p, beam: 3, maxNodes: 10, maxSteps: 140 };
/** Moves in one turn after which it is ended: a turn that never ends is told by its plays. */
const MOST_MOVES = 60;

type Turn = { good: number; ways: number };

export class Player {
  private rest: PlanStep[] = [];
  private readonly game: Game;
  private readonly job: FightJob;
  private readonly params: T2Params;
  private readonly cards: ReadonlySet<string>;
  private tried = new Set<string>();
  /** What the last search of a turn's start saw. */
  turn: Turn = { good: 0, ways: 0 };

  constructor(game: Game, job: FightJob) {
    this.game = game;
    this.job = job;
    const params = job.who === "patient" ? PATIENT : QUICK;
    this.params = fastOf(params, job.fast);
    this.cards = new Set(job.things.flatMap((k) => cardIn(k)?.id ?? []));
  }

  act(state: GameState, n: number): Action {
    const { game, params, job } = this;
    const model = publicModel(game, state);
    const sample = model.sample(0);
    const es = simIn(game, sample);
    if (n === 0) this.tried = new Set();
    if (es.enc.pending !== null) {
      this.rest = [];
      if (takesOne(es) && job.who !== "careless" && job.who !== "rote") return takeChoice(es, params, decisionCounter(params)).action;
      return pendingChoice(es);
    }
    if (n >= MOST_MOVES) return endOf(game, state);
    if (job.who === "careless") return careless(game, state, mix(model.key, n));
    if (job.who === "rote") return byRote(game, state, job.rote ?? {});
    if (job.who === "eager" && this.rest.length === 0) {
      const first = this.first(es, sample);
      if (first !== null) return first;
    }
    const next = followPlan(this.rest, game, sample);
    if (next !== null) return next;
    const counter = decisionCounter(params);
    const result = searchTurn(game, sample, params, counter);
    const best = result.plans[0]!;
    if (n === 0) {
      const kinds = new Map<string, number>();
      for (const p of result.plans) if (!kinds.has(p.kind)) kinds.set(p.kind, p.value);
      this.turn = { good: [...kinds.values()].filter((v) => v >= best.value - 1).length, ways: kinds.size };
    }
    const actions = planActions(best);
    this.rest = planRest(game, sample, actions, counter);
    return actions[0]!;
  }

  /** A card tried that can be played now, at the foe and in the way that leaves the turn best; each once a turn. */
  private first(es: EncSim, sample: GameState): Action | null {
    let best: { readonly a: Action; readonly v: number; readonly key: string } | null = null;
    for (const a of core.playActionsOf(es)) {
      if (a.t !== "play") continue;
      const key = `${a.card}`;
      const card = es.run.deck[a.card]?.card;
      if (card === undefined || !this.cards.has(card) || this.tried.has(key)) continue;
      const child = simOf(this.game, sample);
      applyInPlace(child, a);
      const counter = { steps: 0 };
      resolvePending(child, counter);
      const v = child.enc.outcome === "victory" ? Infinity : child.enc.outcome !== null ? -Infinity : searchTurn(this.game, child.state, { ...this.params, maxNodes: 1, beam: 2, habitSamples: 0 }, counter).plans[0]!.value;
      if (best === null || v > best.v) best = { a, v, key };
    }
    if (best === null || best.v === -Infinity) return null;
    this.tried.add(best.key);
    return best.a;
  }
}

/** An act by what it is: a card by its id, a foe by its place, any other number as it stands. */
function kindOf(game: Game, state: GameState, a: Action): string {
  const enc = state.screen.screen === "encounter" ? state.screen.enc : null;
  const named = (s: string): string => s.replace(/\d+/g, (n) => state.run.deck[Number(n) as never]?.card ?? n);
  if (a.t === "play") {
    const c = state.run.deck[a.card];
    const at = a.target === null || enc === null ? "" : `>${enc.enemies.findIndex((e) => e.uid === a.target)}`;
    return `play ${c?.card ?? "?"}${at}${a.how === undefined || a.how === "" ? "" : `:${named(a.how)}`}`;
  }
  if (a.t === "mech") return `act ${a.id} ${named(a.payload)}`;
  if (a.t === "endTurn") return `end ${core.payloadsOf(game).cards(a.payload).map((u) => state.run.deck[u]?.card ?? "?").sort().join(",")}`;
  return a.t;
}

const legalOf = (game: Game, state: GameState): readonly Action[] => core.legalActions(game, state).map((l) => l.action);

/** The end of the turn that lays the most cards, the first of equals. */
function endOf(game: Game, state: GameState, ends = legalOf(game, state).filter((a) => a.t === "endTurn")): Action {
  const size = (a: Action): number => (a.t === "endTurn" ? core.payloadsOf(game).cards(a.payload).length : 0);
  return ends.reduce((x, y) => (size(y) > size(x) ? y : x));
}

/** Any act there is, until there is none but the end of the turn. */
function careless(game: Game, state: GameState, roll: number): Action {
  const legal = legalOf(game, state);
  const moves = legal.filter((a) => a.t !== "endTurn");
  return moves.length > 0 ? moves[Math.floor(unit(roll) * moves.length)]! : endOf(game, state, legal.filter((a) => a.t === "endTurn"));
}

const rate = (rote: Rote, kind: string): number => {
  const [done, open] = rote[kind] ?? [0, 0];
  return open === 0 ? 0 : done / open;
};

/** The act done oftenest of the times it could be, whatever the foe is about to do; the end of the turn when none is done half the time. */
function byRote(game: Game, state: GameState, rote: Rote): Action {
  const legal = legalOf(game, state);
  let best: { readonly a: Action; readonly r: number } | null = null;
  for (const a of legal) {
    if (a.t === "endTurn") continue;
    const r = rate(rote, kindOf(game, state, a));
    if (r >= 0.25 && (best === null || r > best.r)) best = { a, r };
  }
  if (best !== null) return best.a;
  // Where the turn is laid in its end: the cards laid oftenest when they were in the hand.
  const worth = (a: Action): number => (a.t === "endTurn" ? core.payloadsOf(game).cards(a.payload).reduce((s, u) => s + rate(rote, `laid ${state.run.deck[u]?.card ?? "?"}`) - 0.25, 0) : 0);
  const ends = legal.filter((a) => a.t === "endTurn");
  return ends.reduce((x, y) => (worth(y) > worth(x) ? y : x));
}

// ---- one fight ------------------------------------------------------------------------------------------------------

const isBlock = (x: LogEntry): x is Extract<LogEntry, { readonly block: string }> => "block" in x;

function flat(entries: readonly LogEntry[], out: Exclude<LogEntry, { readonly block: string }>[] = []): Exclude<LogEntry, { readonly block: string }>[] {
  for (const x of entries) {
    if (isBlock(x)) flat(x.children, out);
    else out.push(x);
  }
  return out;
}

function blocks(entries: readonly LogEntry[], kind: string, out: Extract<LogEntry, { readonly block: string }>[] = []): Extract<LogEntry, { readonly block: string }>[] {
  for (const x of entries) {
    if (!isBlock(x)) continue;
    if (x.block === kind) out.push(x);
    blocks(x.children, kind, out);
  }
  return out;
}

/** Whether a foe's turn did anything: not its Block going, its own bleeding, a status of its own running down or the next thing it shows. */
const didSomething = (children: readonly LogEntry[]): boolean =>
  flat(children).some((e) => !(e.e === "intent" || e.e === "triggered" || (e.e === "block" && e.delta < 0) || (e.e === "status" && e.unit.unit === "enemy" && e.delta < 0) || (e.e === "hp" && e.unit.unit === "enemy" && e.delta < 0)));

/** What a foe's turn did, in a few words. */
function toldOf(children: readonly LogEntry[]): string {
  const said = flat(children).flatMap((e): string[] => {
    if (e.e === "hit" && e.target.unit === "player") return [`hits for ${e.amount}${e.absorbed > 0 ? ` (${e.absorbed} stopped)` : ""}`];
    if (e.e === "status" && e.delta > 0) return [`${e.unit.unit === "player" ? "gives you" : "gains"} ${e.delta} ${e.status}`];
    if (e.e === "block" && e.delta > 0) return [`${e.unit.unit === "player" ? "you gain" : "gains"} ${e.delta} block`];
    if (e.e === "cardGained") return [`adds ${e.def}`];
    if (e.e === "hp" && e.delta > 0) return [`${e.unit.unit === "player" ? "you heal" : "heals"} ${e.delta}`];
    if (e.e === "mech") return [e.told ?? `${e.by} ${e.ev} ${e.n}`];
    return [];
  });
  return said.length === 0 ? "does nothing" : said.join(", ");
}

const foesHealth = (state: GameState): number => (state.screen.screen === "encounter" ? state.screen.enc.enemies.reduce((s, e) => s + e.hp, 0) : 0);

/** A fight cut off by acts, not turns: nothing in the census plays so many. */
const MOST_ACTS = 3000;

export function playFight(game: Game, usual: readonly Usual[], job: FightJob, pair: readonly string[] = job.things): Fight {
  const from = process.cpuUsage();
  const { board } = job;
  const begun = begin(game, usual, board, job.things, pair);
  let { state } = begun;
  const { foe } = begun;
  const player = new Player(game, job);
  const maxHp = state.run.maxHp;
  const hp0 = state.run.hp;
  const hp: number[] = [];
  const dealt: number[] = [];
  const plays: number[] = [];
  const log: TurnSeen[] = [];
  const acts: Record<string, [number, number]> = {};
  let healed = 0;
  let swung = 0;
  let foeTurns = 0;
  let acted = 0;
  let hit = 0;
  let played = 0;
  let n = 0;
  let did: string[] = [];
  const count = (kind: string, done: boolean): void => {
    const c = (acts[kind] ??= [0, 0]);
    c[1]++;
    if (done) c[0]++;
  };
  for (let i = 0; i < MOST_ACTS && state.screen.screen === "encounter" && hp.length < board.turns; i++) {
    let action = player.act(state, n);
    if (job.watch === true && state.screen.enc.pending === null) {
      const kind = kindOf(game, state, action);
      if (action.t === "endTurn") {
        const laid = new Set(core.payloadsOf(game).cards(action.payload));
        for (const h of state.screen.enc.piles.hand) count(`laid ${state.run.deck[h.uid]?.card ?? "?"}`, laid.has(h.uid));
      }
      for (const k of new Set(legalOf(game, state).filter((a) => a.t !== "endTurn").map((a) => kindOf(game, state, a)))) count(k, k === kind);
    }
    let next = core.step(game, state, action, { events: true });
    if (!next.ok) {
      // An act found on a sample that the board as it is does not take: the turn's end instead.
      action = endOf(game, state);
      next = core.step(game, state, action, { events: true });
      if (!next.ok) throw new Error(`the game refused ${core.actionKey(action)}, which it had listed`);
    }
    n++;
    if (action.t === "play") played++;
    if (job.watch === true) did.push(kindOf(game, state, action));
    for (const e of flat(next.events)) {
      if (e.e === "hp" && e.unit.unit === "enemy" && e.delta < 0) hit -= e.delta;
      if (e.e === "hp" && e.unit.unit === "player" && e.delta > 0 && next.state.screen.screen === "encounter") healed += e.delta;
      if (e.e === "hit" && e.target.unit === "player") swung += e.amount;
    }
    const over = next.state.screen.screen !== "encounter";
    if (action.t === "endTurn" || over) {
      const foes = blocks(next.events, "enemyAct");
      foeTurns += foes.length;
      acted += foes.filter((b) => didSomething(b.children)).length;
      const lost = over && next.state.run.lastEncounter?.result !== "victory";
      hp.push(lost ? 0 : over ? Math.min(state.run.hp, next.state.run.hp) : next.state.run.hp);
      dealt.push(hit);
      plays.push(played);
      if (job.watch === true) log.push({ did, foes: foes.map((b) => `${b.label} ${toldOf(b.children)}`).join("; ") || (over ? "it is over" : "nobody had a turn"), left: foesHealth(next.state), hp: hp.at(-1)!, ...player.turn });
      hit = played = n = 0;
      did = [];
    }
    state = next.state;
    const { quit } = job;
    if (quit !== undefined && action.t === "endTurn" && hp.length === quit.turn && !over && hp0 - state.run.hp >= quit.lost && dealt.reduce((x, y) => x + y, 0) <= quit.dealt) break;
    if (job.let !== undefined && action.t === "endTurn" && hp.length > 3 && !over && hp[2]! - state.run.hp > job.let * maxHp) break;
  }
  const over = state.screen.screen !== "encounter";
  const won = over && state.run.lastEncounter?.result === "victory";
  const spent = process.cpuUsage(from);
  return { end: won ? "won" : over ? "lost" : "going", turns: hp.length, hp0, maxHp, foe, hp, dealt, plays, healed, swung, foeTurns, acted, seconds: Math.round((spent.user + spent.system) / 1e3) / 1000, ...(job.watch === true ? { log, acts } : {}) };
}

// ---- usual runs -----------------------------------------------------------------------------------------------------

/** Turns after which a fight of a carried run is let go: its foes are at their last health. */
const CARRIED_TURNS = 14;
const MOST_CARRIED = 4000;

/**
 * One run of the build's own quick player to the end of the last act, whose health is given back in its fights: what it
 * holds before each hard fight and each boss is what a run comes to hold by then.
 */
export function usualRuns(game: Game, bot: { reset(): void; decide(obs: ReturnType<typeof core.observe>, model: ReturnType<typeof publicModel>): { readonly key: string } }, runSeed: number): Usual[] {
  const out: Usual[] = [];
  let state = core.newRun(game, { seed: core.seed(runSeed), difficulty: HARD });
  bot.reset();
  // The fights are the census's own quick player's: the choices between them are the build's.
  const fighter = new Player(game, { things: [], board: { case: "", act: 1, base: "start", seed: 0, health: 1, long: 1, turns: 0 }, who: "quick", fast: true });
  let n = 0;
  for (let i = 0; i < MOST_CARRIED && state.screen.screen !== "over"; i++) {
    if (state.screen.screen === "encounter") {
      const { enc } = state.screen;
      const carried = core.cloneState(state);
      if (carried.run.hp < carried.run.maxHp * 0.7) carried.run.hp = carried.run.maxHp;
      if (enc.turn > CARRIED_TURNS && carried.screen.screen === "encounter") for (const e of carried.screen.enc.enemies) e.hp = Math.min(e.hp, 1);
      const action = fighter.act(carried, n);
      const next = core.step(game, carried, action, { events: false });
      state = next.ok ? next.state : must(core.step(game, carried, endOf(game, carried), { events: false }));
      n = action.t === "endTurn" || !next.ok ? 0 : n + 1;
      continue;
    }
    n = 0;
    const obs = core.observe(game, state);
    const { key } = bot.decide(obs, publicModel(game, state));
    const legal = core.legalAction(game, state, key as never);
    if (legal === null) throw new Error(`the usual run: ${key} is not legal`);
    const after = must(core.step(game, state, legal.action, { events: false }));
    if (after.screen.screen === "encounter") {
      const { tier } = core.caseDef(game.content, after.screen.enc.caseId);
      if (tier !== "normal") out.push({ act: state.run.act, tier, run: core.cloneState(state).run });
    }
    state = after;
  }
  return out;
}

const must = (r: ReturnType<typeof core.step>): GameState => {
  if (!r.ok) throw new Error("the usual run: an act the game listed was refused");
  return r.state;
};

// ---- the build ------------------------------------------------------------------------------------------------------

const YARD = join(import.meta.dirname, "../../..");

export async function gameOf(pack: { readonly module: string; readonly export: string }): Promise<Game> {
  const file = join(YARD, "..", pack.module);
  if (!existsSync(file)) throw new Error(`the build has no ${pack.module}`);
  const game = ((await import(pathToFileURL(file).href)) as Record<string, unknown>)[pack.export] as Game | undefined;
  if (game === undefined) throw new Error(`${pack.module} has no export ${pack.export}`);
  return game;
}

/** What the census reads of the game's fights: who stands in them as they begin. */
export type CaseSeen = { readonly id: string; readonly name: string; readonly act: number; readonly tier: string; readonly foes: number; readonly later: number };

export const casesOf = (game: Game): CaseSeen[] => Object.values(game.content.cases).map((c) => ({ id: c.id, name: c.name, act: c.act, tier: c.tier, foes: c.enemies.length, later: c.waves.length }));

