// Whether a fight has a safe place to wait (BRIEF 5.33; rows LN179, LN180): the owner held things in the third game's
// pen with the door unshut, behind enough bars and a little Block, and "took his time", because a thing behind a held
// door makes no move. A state that stops the foes' threat without ending the fight must cost more the longer it is held.
//
// The waiter: for its first `turns` turns of a fight (from the first a creature of the player's could strike, where the
// game states it: `measures.strikesFrom`) it takes no step that ends anything. It plays what defends or holds,
// and never a play or a turn's end that takes a foe out of the fight (killed, fled, caged), wins it, fills a step of the
// case, or raises a module's progress (core `Mechanic.progress`); where no module states its progress, a foe's health
// lowered is progress too. Where one does, lowering a foe's health is allowed: it may be what holds (a thing frightened
// to its nerve runs into the pen). Two waiters look for the safest slow line: one plays the
// turn search's best turn of those that end nothing, the other safety first (the least of the foes' coming hits past his
// Block, as the screen forecasts it, then the turn's end that costs the least health); each fight keeps the one that
// loses less. After `turns` turns each plays as the plain player. Each fight is played from the same start by the plain player and by the waiter; the reading is the
// health each loses (a fight lost is all the health it started with) and the waiter's line: what it played while it
// waited.

import type { Action, Game, GameEvent, GameState, LegalAction, Observation } from "@yard/core";
import { actDef, actionKey, cloneState, legalAction, mechState, modulesOf, observe, step } from "@yard/core";
import type { Bot, Decision } from "./bots.ts";
import { planActions } from "./bots.ts";
import type { T2Params } from "./turn-search.ts";
import { T2_DEFAULTS, searchTurn } from "./turn-search.ts";
import { encounterState, flat } from "./bot.ts";
import { evaluate } from "./eval.ts";
import { playMeasuredRun } from "./harness.ts";
import { newStats } from "./metrics.ts";
import type { PublicModel } from "./model.ts";
import { publicModel, simIn } from "./model.ts";
import { isMove, moveWords } from "./moves.ts";

/**
 * Whether a step ends anything: a foe out, the fight won, a step of the case filled, a module's progress raised; and, in
 * a game whose modules state no progress of their own (the fight is won on the foes' health), a foe's health lowered.
 * Where a module states its progress, a foe's health may be what holds (the third game's Fright is a thing's nerve).
 */
export function advances(game: Game, before: GameState, after: GameState, events: readonly GameEvent[]): boolean {
  const ownProgress = modulesOf(game).some((m) => m.progress !== undefined);
  for (const e of events) {
    if (e.e === "defeated" || e.e === "stepFilled" || e.e === "placed" || e.e === "meterFull") return true;
    if (e.e === "encounterEnded" && e.result === "victory") return true;
    if (!ownProgress && e.e === "hp" && e.unit.unit === "enemy" && e.delta < 0) return true;
  }
  if (before.screen.screen !== "encounter" || after.screen.screen !== "encounter") return false;
  const p = (s: GameState): number => {
    const es = simIn(game, s);
    return modulesOf(game).reduce((n, m) => n + (m.progress?.(es, mechState(es, m) as never) ?? 0), 0);
  };
  return p(after) > p(before) + 1e-9;
}

/** The leaf value of a fight state (a won fight its own). */
const leaf = (game: Game, s: GameState): number => (s.screen.screen === "encounter" ? evaluate(simIn(game, s)) : s.run.lastEncounter?.result === "victory" ? 1e6 : -1e6);

/**
 * The first turn the waiter holds back: where the game states it, the first a creature of the player's could strike
 * (`measures.strikesFrom`; ask T3-wait-first-strike: one cannot strike the turn it joins), else the fight's first.
 */
const waitsFrom = (game: Game): number => game.rules.mechanics.defining.measures?.strikesFrom ?? 1;

/** How the waiter waits: the best turn of the search that ends nothing, or safety first (the least hit past his Block). */
export type WaitMode = "search" | "safe";

/**
 * The waiter: holds back every step that ends anything for its first `turns` turns of a fight, then plays as `plain`.
 * While it waits it plays the best turn the turn search finds (T2) of those that end nothing: the searching player's
 * safest slow line, not a careless one (the owner built his bars first, put up a little Block, and took his time).
 */
export class Waiter implements Bot {
  readonly name: string;
  private readonly game: Game;
  private readonly plain: Bot;
  private readonly turns: number;
  /** The first turn it holds back (`waitsFrom`). */
  private readonly from: number;
  private readonly params: T2Params;
  private rest: Action[] = [];
  /** What it played while it waited, by name: card names and the turn's ends. */
  readonly line = new Map<string, number>();
  private readonly mode: WaitMode;
  constructor(game: Game, plain: Bot, turns: number, mode: WaitMode = "search", params: T2Params = T2_DEFAULTS) {
    this.game = game;
    this.plain = plain;
    this.turns = turns;
    this.from = waitsFrom(game);
    this.mode = mode;
    this.params = params;
    this.name = `waiter (${turns} turns, ${mode})`;
  }

  reset(): void {
    this.plain.reset();
    this.rest = [];
  }

  decide(obs: Observation, model: PublicModel): Decision {
    const screen = obs.screen;
    if (screen.view !== "encounter" || screen.pending !== null || screen.turn < this.from || screen.turn >= this.from + this.turns) {
      this.rest = [];
      return this.plain.decide(obs, model);
    }
    const s = model.sample(0);
    const next = this.rest.shift();
    const planned = next === undefined ? undefined : this.takes(obs, s, next);
    const pick = this.mode === "safe" ? this.safest(obs, s) : (planned ?? this.search(obs, s) ?? this.oneStep(obs, s));
    if (planned === undefined && next !== undefined) this.rest = [];
    // Nothing that holds back: every step ends something, so it plays as the plain player would.
    if (pick === null) return this.plain.decide(obs, model);
    const said = lineOf(this.game, s, pick.action);
    this.line.set(said, (this.line.get(said) ?? 0) + 1);
    return { key: pick.key, steps: 0, search: null };
  }

  /** The legal action this is now, or undefined: one the screen lists, or a move its module takes unlisted. */
  private takes(obs: Observation, s: GameState, a: Action): LegalAction | undefined {
    return obs.legal.find((l) => l.key === actionKey(a)) ?? (isMove(a) ? (legalAction(this.game, s, actionKey(a)) ?? undefined) : undefined);
  }

  /** The best plan of the turn search whose every step ends nothing; its first action, the rest kept to follow. */
  private search(obs: Observation, s: GameState): LegalAction | null {
    this.rest = [];
    const result = searchTurn(this.game, s, this.params, { steps: 0 });
    for (const plan of result.plans) {
      const actions = planActions(plan);
      let at = s;
      let ok = actions.length > 0;
      for (const a of actions) {
        const r = step(this.game, at, a, { events: true });
        if (!r.ok || advances(this.game, at, r.state, flat(r.events))) {
          ok = false;
          break;
        }
        at = r.state;
      }
      const first = ok ? this.takes(obs, s, actions[0]!) : undefined;
      if (first === undefined) continue;
      this.rest = actions.slice(1);
      return first;
    }
    return null;
  }

  /**
   * Safety first, one step at a time: the play that ends nothing and leaves the least of the foes' coming hits past his
   * Block (the screen's forecast, which counts a held foe's hits as gone), while one lowers it; then the turn's end that
   * ends nothing and costs the least health. It plays what blocks or holds.
   */
  private safest(obs: Observation, s: GameState): LegalAction | null {
    const coming = (st: GameState): number => {
      const o = observe(this.game, st).screen;
      return o.view === "encounter" ? o.incoming.afterBlock : 0;
    };
    const now = coming(s);
    const plays: { l: LegalAction; v: number; leaf: number }[] = [];
    const ends: { l: LegalAction; hp: number; leaf: number }[] = [];
    for (const l of obs.legal) {
      if (!isMove(l.action) && l.action.t !== "endTurn") continue;
      const r = step(this.game, s, l.action, { events: true });
      if (!r.ok || advances(this.game, s, r.state, flat(r.events))) continue;
      if (isMove(l.action)) plays.push({ l, v: r.state.screen.screen === "encounter" ? coming(r.state) : 0, leaf: leaf(this.game, r.state) });
      else ends.push({ l, hp: r.state.run.hp, leaf: leaf(this.game, r.state) });
    }
    const play = plays.filter((p) => p.v < now).sort((a, b) => a.v - b.v || b.leaf - a.leaf)[0];
    if (play !== undefined) return play.l;
    return ends.sort((a, b) => b.hp - a.hp || b.leaf - a.leaf)[0]?.l ?? null;
  }

  /** One step at a time: a play that raises the leaf and ends nothing, else the turn's end the leaf values most that ends nothing. */
  private oneStep(obs: Observation, s: GameState): LegalAction | null {
    const now = leaf(this.game, s);
    const held: { l: LegalAction; v: number }[] = [];
    for (const l of obs.legal) {
      if (!isMove(l.action) && l.action.t !== "endTurn") continue;
      const r = step(this.game, s, l.action, { events: true });
      if (!r.ok || advances(this.game, s, r.state, flat(r.events))) continue;
      held.push({ l, v: leaf(this.game, r.state) });
    }
    const plays = held.filter((h) => isMove(h.l.action) && h.v > now).sort((a, b) => b.v - a.v);
    const ends = held.filter((h) => h.l.action.t === "endTurn").sort((a, b) => b.v - a.v);
    return (plays[0] ?? ends[0])?.l ?? null;
  }
}

/** A step as the waiter's line names it: the move in words, or the turn's end with its payload. */
function lineOf(game: Game, s: GameState, a: Action): string {
  if (isMove(a)) return moveWords(simIn(game, s), a);
  if (a.t === "endTurn") return `end the turn (${a.payload === "" ? "nothing" : a.payload})`;
  return a.t;
}

/** One fight played from its start by a bot: the health it lost (on a loss, all it had and a whole bar more), and whether it won. */
export type WaitPlay = { readonly lost: number; readonly won: boolean; readonly turns: number };

/** Plays the fight on `start` to its end with `bot`, at most `cap` turns (a fight cut there is read as it stands). */
export function playWaitFight(game: Game, start: GameState, bot: Bot, cap: number): WaitPlay {
  let s = cloneState(start);
  if (s.screen.screen !== "encounter") throw new Error("wait: the state is not in a fight");
  const key = s.screen.enc.key;
  const hp0 = s.run.hp;
  for (let i = 0; i < 20_000; i++) {
    if (s.screen.screen !== "encounter" || s.screen.enc.key !== key) break;
    if (s.screen.enc.turn > cap) break;
    const d = bot.decide(observe(game, s), publicModel(game, s));
    const l = legalAction(game, s, d.key);
    if (l === null) throw new Error(`wait: ${bot.name} chose ${d.key}, which is not legal`);
    const r = step(game, s, l.action, { events: false });
    if (!r.ok) throw new Error(`wait: ${d.key} was refused`);
    s = r.state;
  }
  const won = s.screen.screen !== "encounter" && s.run.lastEncounter?.result === "victory";
  // A fight lost ends the run, worse than any fight won at any health: it counts the health the player had and a whole
  // bar more, so a waiter that loses where the plain player wins pays for it whatever health the win cost.
  const lost = !won && (s.screen.screen === "over" || s.run.lastEncounter?.result === "loss") ? hp0 + s.run.maxHp : Math.max(0, hp0 - s.run.hp);
  return { lost, won, turns: s.screen.screen === "encounter" ? s.screen.enc.turn : (s.run.lastEncounter?.turns ?? 0) };
}

/** One fight tier as the reading saw it: the fights, each player's health lost, and the waiter's line. */
export type WaitTier = {
  readonly tier: string;
  /** Fights read: those the plain player won (one it loses cannot show what waiting costs), and those it lost. */
  readonly fights: number;
  readonly lostByPlain: number;
  /** Mean health lost a fight, the plain player's and the waiter's, and fights each won. */
  readonly plain: number;
  readonly waiter: number;
  readonly plainWon: number;
  readonly waiterWon: number;
  /** The waiter's health lost less the plain player's, its mean and standard error over the fights, and its median. */
  readonly cost: number;
  readonly se: number;
  readonly median: number;
  /** What the waiter played while it waited, most first. */
  readonly line: readonly (readonly [string, number])[];
};

export type WaitReading = {
  readonly tool: "wait";
  readonly contentHash: string;
  readonly arm: string;
  readonly turns: number;
  /** The first turn the waiter held back, where the game moved it past the first (`measures.strikesFrom`). */
  readonly from?: number;
  readonly runs: number;
  readonly tiers: readonly WaitTier[];
};

/** The act's boss fought from `from`'s run as it stands (its deck and relics), at full health; none where the act names no boss. */
function bossStart(game: Game, from: GameState, difficulty: "hard" | "regular", runSeed: number): GameState[] {
  const caseId = actDef(game, from.run).boss.fallback;
  if (caseId === undefined || game.content.cases[caseId] === undefined) return [];
  const deck = Object.values(from.run.deck).filter((c) => c.lifetime === "run").map((c) => ({ card: c.card, upgraded: c.tier > 0, tier: c.tier }));
  const s = encounterState(game, { caseId, difficulty, soured: false, deck, relics: [...from.run.relics], flags: [], hp: from.run.maxHp }, runSeed);
  return s.screen.screen === "encounter" ? [s] : [];
}

/**
 * Plays `seeds` whole runs with `makePlain()`, keeps each fight's start, and plays every one again from its start by the
 * plain player and by the waiter that holds back for `turns` turns.
 */
export function readWait(game: Game, makePlain: () => Bot, arm: string, o: { readonly seeds: readonly number[]; readonly difficulty: "hard" | "regular"; readonly turns: number; readonly cap: number; readonly contentHash: string; readonly bosses?: number }): WaitReading {
  const starts: GameState[] = [];
  const runner = makePlain();
  // Each act's first fight start of each run: the deck the run held as the act began (for the bosses' lab fights).
  const actStarts: GameState[] = [];
  for (const seed of o.seeds) {
    const acts = new Set<number>();
    playMeasuredRun(game, seed, runner, newStats(), {
      difficulty: o.difficulty,
      cap: 20_000,
      tier0: "off",
      onStep: (seen) => {
        if (seen.after.screen.screen === "encounter" && (seen.before.screen.screen !== "encounter" || seen.before.screen.enc.key !== seen.after.screen.enc.key)) {
          starts.push(cloneState(seen.after));
          if (!acts.has(seen.after.run.act)) actStarts.push(cloneState(seen.after));
          acts.add(seen.after.run.act);
        }
      },
    });
  }
  // The boss tier read as the lab reads elites (ask beast T5-wait-boss-tier): where the plain player's runs reached
  // fewer boss fights than `bosses`, each act's boss is fought from that act's start, the deck the run held as the act
  // began, at full health; a boss the runs did reach is read as they reached it.
  const reached = starts.filter((s) => s.screen.screen === "encounter" && s.screen.enc.tier === "boss").length;
  if (o.bosses !== undefined && reached < o.bosses) starts.push(...actStarts.flatMap((s, i) => bossStart(game, s, o.difficulty, o.seeds[i % o.seeds.length]!)));
  return readWaits(game, starts, makePlain, arm, { turns: o.turns, cap: o.cap, contentHash: o.contentHash, runs: o.seeds.length });
}

/**
 * Plays every fight of `starts` by the plain player and by the waiter, and reads each tier. `until`: begins no fight past
 * that moment of the clock (`performance.now()`), so what it read by then is the reading. `modes`: the waiters that try
 * each fight (default both); safety first alone is some five times quicker, and where it loses little there is a safe
 * place to wait all the same.
 */
export function readWaits(game: Game, starts: readonly GameState[], makePlain: () => Bot, arm: string, o: { readonly turns: number; readonly cap: number; readonly contentHash: string; readonly runs: number; readonly until?: number; readonly modes?: readonly WaitMode[] }): WaitReading {
  const by = new Map<string, { plain: WaitPlay[]; waiter: WaitPlay[]; line: Map<string, number>; lostByPlain: number }>();
  for (const start of starts) {
    if (o.until !== undefined && performance.now() >= o.until) break;
    if (start.screen.screen !== "encounter") continue;
    const tier = start.screen.enc.tier;
    const row = by.get(tier) ?? { plain: [], waiter: [], line: new Map<string, number>(), lostByPlain: 0 };
    const plain = makePlain();
    plain.reset();
    const p = playWaitFight(game, start, plain, o.cap);
    // A fight the plain player loses cannot show what waiting costs: all it held is lost either way.
    if (!p.won) {
      row.lostByPlain++;
      by.set(tier, row);
      continue;
    }
    row.plain.push(p);
    // The safest slow line the players find: each waiter plays the fight, and the one that loses less is kept.
    const tries = (o.modes ?? (["safe", "search"] as const)).map((mode) => {
      const w = new Waiter(game, makePlain(), o.turns, mode);
      w.reset();
      return { w, play: playWaitFight(game, start, w, o.cap) };
    });
    const best = tries.sort((a, b) => a.play.lost - b.play.lost)[0]!;
    row.waiter.push(best.play);
    for (const [k, n] of best.w.line) row.line.set(k, (row.line.get(k) ?? 0) + n);
    by.set(tier, row);
  }
  const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);
  const tiers: WaitTier[] = [...by].map(([tier, r]) => {
    const d = r.waiter.map((w, i) => w.lost - r.plain[i]!.lost);
    const m = mean(d);
    const sd = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, d.length - 1));
    return {
      tier,
      fights: d.length,
      lostByPlain: r.lostByPlain,
      plain: mean(r.plain.map((p) => p.lost)),
      waiter: mean(r.waiter.map((p) => p.lost)),
      plainWon: r.plain.filter((p) => p.won).length,
      waiterWon: r.waiter.filter((p) => p.won).length,
      cost: m,
      se: d.length > 1 ? sd / Math.sqrt(d.length) : 0,
      median: d.length === 0 ? 0 : [...d].sort((a, b) => a - b)[Math.floor((d.length - 1) / 2)]!,
      line: [...r.line].sort((a, b) => b[1] - a[1]).slice(0, 6),
    };
  });
  const order = ["normal", "elite", "boss"];
  tiers.sort((a, b) => (order.indexOf(a.tier) + 9) % 9 - (order.indexOf(b.tier) + 9) % 9);
  const from = waitsFrom(game);
  return { tool: "wait", contentHash: o.contentHash, arm, turns: o.turns, ...(from === 1 ? {} : { from }), runs: o.runs, tiers };
}
