// A player that chooses its cards by trial fights. At a card reward it plays the same fights with the deck as it stands and
// with each card offered, on the same shuffles, and takes the card that does best, or none.
//
// A kit file (kit.ts). It knows what a person knows: the run on the screen, and the game's pools of foes and cards. Which
// foes and which draws this seed still holds it never reads: a trial's fight is picked from the pools and rolled by the
// trials' own seed.

import type { Action, ActionKey, ActNo, CardId, CaseId, Game, GameState, Observation, RunState } from "@yard/core";
import { LAST_STOP, bossCase, bossesOf, createCard, kindPools, mapRulesOf, rollCardOffer, seed } from "@yard/core";
import type { Bot, BotOptions, Decision } from "../src/bots.ts";
import type { PublicModel } from "../src/model.ts";
import { mix, mixString, publicModel, unit } from "../src/model.ts";
import { runChoice } from "../src/run-policy.ts";
import type { Pilot, TrialResult, TrialSet } from "../src/trials.ts";
import { runTrials, t2Pilot, trialsOf } from "../src/trials.ts";

// ---------------------------------------------------------------------------
// The fights a trial can be

export type Tier = "normal" | "elite" | "boss";
export type Foe = { readonly case: CaseId; readonly act: ActNo; readonly tier: Tier };

/** The foes the game can still bring a run in `run.act`: this act's and the later ones', each act's boss last: this act's own, and every one a later act may hold, for the run does not say yet which it was dealt. */
export function foesAhead(game: Game, run: RunState): Foe[] {
  const rules = mapRulesOf(game);
  const closed = new Set(rules === null ? run.closed : []);
  const at = game.content.acts.findIndex((a) => a.act === run.act);
  return game.content.acts.slice(Math.max(0, at)).flatMap((its) => {
    const { act } = its;
    const of = (tier: "normal" | "elite"): CaseId[] => {
      if (rules === null) return Object.values(game.content.cases).filter((c) => c.act === act && c.tier === tier && !c.street && !closed.has(c.id)).map((c) => c.id);
      const pools = kindPools(game, act, rules);
      return [...new Set(Object.entries(rules.kinds).flatMap(([k, d]) => (d.does.does === "fight" && d.does.tier === tier ? (pools.get(k) ?? []) : [])))];
    };
    return [
      ...of("normal").map((c) => ({ case: c, act, tier: "normal" as const })),
      ...of("elite").map((c) => ({ case: c, act, tier: "elite" as const })),
      ...(act === run.act ? [bossCase(game, run)] : bossesOf(its).map((b) => b.fallback)).map((c) => ({ case: c, act, tier: "boss" as const })),
    ];
  });
}

/**
 * Whether a run between two fights has its act's boss behind it: at the reward that boss pays, before the act's number
 * moves on. Nothing of the act can come again. On a map the run stands on the last stop, on a board it is the last day.
 */
export function actIsOver(game: Game, run: RunState): boolean {
  if (mapRulesOf(game) === null) return run.day >= game.content.economy.daysPerAct;
  const map = run.map;
  return map !== undefined && map.act === run.act && map.stops.some((s) => s.id === map.at && s.kind === LAST_STOP);
}

// ---------------------------------------------------------------------------
// One trial

/**
 * A trial: the foe, how many cards more the deck holds by then, how many of the card on offer it holds, and `k`, which
 * names its shuffles, its rolls and those cards.
 */
export type Bout = { readonly foe: Foe; readonly more: number; readonly copies: number; readonly k: number };

/** The run's own guess at what a fight holds, by `run`: no roll of the seed's own is read. */
const FILL = mixString("trial-draft/fill");

/**
 * `state`, on its reward's screen, with `more` cards in the deck that the run may well have found by a later fight: each
 * one of an offer rolled as the game rolls them, on the trials' own seed, taken at random. Every option of the reward is
 * tried in the same company.
 */
export function withMore(game: Game, state: GameState, more: number, key: number): GameState {
  if (more <= 0) return state;
  const run: RunState = structuredClone(state.run);
  for (let i = 0; i < more; i++) {
    const rolled: RunState = { ...run, seed: seed(mix(key, FILL, i)) };
    const offer = rollCardOffer(game, rolled, `sim/trial-draft/${i}` as Parameters<typeof rollCardOffer>[2], "normal");
    const got = offer[Math.floor(unit(mix(key, FILL, i, 7)) * offer.length)];
    if (got !== undefined) createCard(run, got.card, got.tier, "run", `sim/trial-draft/${i}` as Parameters<typeof createCard>[4]);
  }
  return { ...state, run };
}

/** The trial fights of one reward: `option` taken from it (null: the deck as it stands), and the bout fought. */
export class Ring {
  private readonly game: Game;
  private readonly state: GameState;
  private readonly pilot: Pilot;
  private readonly key: number;
  private readonly filled = new Map<string, GameState>();
  constructor(game: Game, state: GameState, pilot: Pilot, key: number) {
    this.game = game;
    this.state = state;
    this.pilot = pilot;
    this.key = key;
  }

  /** The score of `option`'s fight, or null where the game threw as it was fought. */
  play(option: Action | null, b: Bout): number | null {
    try {
      return scoreOf(this.fight(option, b));
    } catch {
      return null;
    }
  }

  fight(option: Action | null, b: Bout): TrialResult {
    const name = `${b.more}|${b.k}`;
    let from = this.filled.get(name);
    if (from === undefined) this.filled.set(name, (from = withMore(this.game, this.state, b.more, mix(this.key, b.k))));
    if (option?.t === "takeCard" && b.copies > 1) from = this.withCopies(from, option.card, b.copies - 1);
    const set: TrialSet = { act: b.foe.act, key: this.key, trials: [] };
    return runTrials(trialsOf(this.game, set, this.pilot, { cache: null }), from, option, b.k, [{ role: "ready", caseId: b.foe.case }])[0]!;
  }

  private withCopies(state: GameState, card: CardId, n: number): GameState {
    const head = state.screen.screen === "reward" ? state.screen.queue[0] : undefined;
    const tier = head?.choice === "card" ? (head.options.find((o) => o.card === card)?.tier ?? 0) : 0;
    const run: RunState = structuredClone(state.run);
    for (let i = 0; i < n; i++) createCard(run, card, tier, "run", "sim/trial-draft/copy" as Parameters<typeof createCard>[4]);
    return { ...state, run };
  }
}

/** What a trial says of the deck, 1 to -1: a fight won, the share of the health kept; one that was not, less the share of the foes' health still standing. */
export const scoreOf = (r: TrialResult): number => (r.end === "won" ? 1 - r.hpLost / r.maxHp : -r.foesLeft);

// ---------------------------------------------------------------------------
// Which fights, and how many

export type TrialDraftNumbers = {
  /** The trials' quick player: the search numbers it plays by. */
  readonly pilot: Parameters<typeof t2Pilot>[2];
  /** Rounds every option fights, and the most a reward gets. In a round each option still in it fights one bout, the same for all. */
  readonly least: number;
  readonly most: number;
  /** An option this many standard errors behind the best one, bout for bout, fights no more. */
  readonly behind: number;
  /** The work the trials of a run may take, for each step of the work of the player's own fights. */
  readonly share: number;
  /** Fights the run is taken to have still before it, at the least, each worth its mean fight so far: a run's first rewards may spend on their account. */
  readonly ahead: number;
  /** The cards more the deck holds at a fight, by how many acts ahead it is; no foe further ahead than the list is fought. */
  readonly more: readonly number[];
  /** How many of a card on offer the deck is tried with. */
  readonly copies: number;
  /** How much a fight of each tier is wanted. */
  readonly weigh: Readonly<Record<Tier, number>>;
  /** Cards closer than this many standard errors are alike: the player's own order decides between them. */
  readonly alike: number;
};

export const TRIAL_DRAFT: TrialDraftNumbers = {
  pilot: { beam: 1, maxNodes: 10, chanceSamples: 0, probes: false, habitSamples: 1, maxSteps: 300 },
  least: 2,
  most: 24,
  behind: 1.5,
  share: 1.6,
  ahead: 4,
  more: [2, 4, 6],
  copies: 3,
  weigh: { normal: 0, elite: 1, boss: 2 },
  alike: 0.5,
};

/** How hard a kind of foe is before the run has fought any trial of it: the score its trials are taken to give, by the acts ahead. */
const GUESS: Readonly<Record<Tier, number>> = { normal: 0.85, elite: 0.6, boss: 0.4 };
const GUESS_AN_ACT = 0.4;

/** How much a fight tells of a card, by the score the deck has in it: most where it could go either way. */
export function tells(score: number): number {
  return Math.max(0.1, 1 - Math.abs(score - 0.1) / 0.9);
}

/** The scores of a run's trials by foe, over every option: how hard each foe is for the deck as it grows. The newest count most. */
export class Hardness {
  private readonly seen = new Map<string, { sum: number; n: number }>();
  add(f: Foe, score: number): void {
    const s = this.seen.get(f.case) ?? { sum: 0, n: 0 };
    this.seen.set(f.case, { sum: s.sum * 0.95 + score, n: s.n * 0.95 + 1 });
  }
  of(f: Foe, now: ActNo): number {
    const s = this.seen.get(f.case);
    const guess = GUESS[f.tier] - GUESS_AN_ACT * (f.act - now);
    return s === undefined ? guess : (s.sum + 2 * guess) / (s.n + 2);
  }
}

type Rival = { readonly action: Action; readonly key: ActionKey; readonly scores: number[] };

const mean = (xs: readonly number[]): number => xs.reduce((a, x) => a + x, 0) / xs.length;

/** The best mean; of equals a pass, so a card is taken only where it does better. */
function leader(rs: readonly Rival[]): Rival {
  const better = (a: Rival, b: Rival): boolean => mean(b.scores) > mean(a.scores) || (mean(b.scores) === mean(a.scores) && b.action.t === "skipCard");
  return rs.reduce((a, r) => (better(a, r) ? r : a));
}

/** `a` less `b`, bout for bout over the bouts both fought. */
const less = (a: readonly number[], b: readonly number[]): number[] => a.slice(0, Math.min(a.length, b.length)).map((x, i) => x - b[i]!);

const squares = (d: readonly number[]): number => d.reduce((s, x) => s + (x - mean(d)) ** 2, 0);

/** How far two options' scores in one bout lie apart by luck: a guess, and what this run's trials say. A few bouts of one reward cannot tell. */
export class Luck {
  private sum = 0;
  private n = 0;
  /** The variance of one bout's difference as guessed before any trial, and how many bouts that guess is worth. */
  static readonly GUESS = 0.15;
  static readonly WORTH = 10;
  add(d: readonly number[]): void {
    this.sum += squares(d);
    this.n += d.length - 1;
  }
  /** The mean of `d` and its standard error, by its own spread and, as if it were six bouts more, the run's. */
  of(d: readonly number[]): { readonly mean: number; readonly se: number } {
    const known = (this.sum + Luck.GUESS * Luck.WORTH) / (this.n + Luck.WORTH);
    return { mean: mean(d), se: Math.sqrt((squares(d) + 6 * known) / (d.length - 1 + 6) / d.length) };
  }
}

/** The work of a fight's decision beside its search, in search steps: what makes a trial fight and one of the run's own cost alike by the clock (2026-12-22: 19 to 42 on two games, a third's about 0). */
export const LOOK = 20;

/** A pilot that counts the work it does. */
export class Counted implements Bot {
  readonly name: string;
  work = 0;
  private readonly bot: Bot;
  constructor(bot: Bot) {
    this.bot = bot;
    this.name = bot.name;
  }
  reset(): void {
    this.bot.reset();
  }
  decide(obs: Observation, model: PublicModel): Decision {
    const d = this.bot.decide(obs, model);
    this.work += d.steps + LOOK;
    return d;
  }
}

/** What a reward's trials came to: each option's scores in the order fought, the bouts, and what was taken. */
export type Tried = { readonly act: ActNo; readonly options: readonly { readonly key: ActionKey; readonly scores: readonly number[] }[]; readonly bouts: readonly Bout[]; readonly took: ActionKey; readonly work: number };

/** The build's own player, its cards at a reward chosen by trial fights. Everything else is the player's. */
export class TrialDraftBot implements Bot {
  readonly name: string;
  /** Called after each reward's trials, by a tool that wants to see them. */
  onTried: ((t: Tried) => void) | null = null;
  private readonly game: Game;
  private readonly inner: Bot;
  private readonly o: BotOptions;
  private readonly n: TrialDraftNumbers;
  private readonly counted: Counted;
  private readonly pilot: Pilot;
  private hardness = new Hardness();
  private luck = new Luck();
  private fought = 0;
  private fights = 0;
  private fighting = false;
  private tried = 0;

  constructor(game: Game, inner: Bot, o: BotOptions, n: TrialDraftNumbers = TRIAL_DRAFT) {
    this.game = game;
    this.inner = inner;
    this.o = o;
    this.n = n;
    this.name = `${inner.name}, trial draft`;
    const p = t2Pilot(game, o, n.pilot);
    this.counted = new Counted(p.bot);
    this.pilot = { key: p.key, bot: this.counted };
  }

  reset(): void {
    this.inner.reset();
    this.hardness = new Hardness();
    this.luck = new Luck();
    this.fought = 0;
    this.fights = 0;
    this.fighting = false;
    this.tried = 0;
  }

  /** The work of the run's own fights and of its trials so far, in search steps. */
  get worked(): { readonly fought: number; readonly tried: number } {
    return { fought: this.fought, tried: this.tried };
  }

  decide(obs: Observation, model: PublicModel): Decision {
    const own = this.inner.decide(obs, model);
    const fighting = obs.screen.view === "encounter";
    if (fighting && !this.fighting) this.fights++;
    this.fighting = fighting;
    if (fighting) {
      this.fought += own.steps + LOOK;
      return own;
    }
    if (obs.screen.view !== "reward" || obs.screen.choice.choice !== "card") return own;
    // Where the player's own choice is no card and no pass (a module's act on the same screen), it goes first.
    if (!own.key.startsWith("takeCard:") && own.key !== "skipCard") return own;
    const key = this.choose(obs, model.sample(0), mix(mixString("trial-draft"), model.key));
    return key === null ? own : { key, steps: 0, search: null };
  }

  /** The option that does best in the trials, or null where there is nothing to choose. */
  private choose(obs: Observation, state: GameState, key: number): ActionKey | null {
    const rivals: Rival[] = obs.legal.filter((l) => l.action.t === "takeCard" || l.action.t === "skipCard").map((l) => ({ action: l.action, key: l.key, scores: [] }));
    if (rivals.length < 2) return null;
    const now = state.run.act;
    const foes = foesAhead(this.game, state.run).filter((f) => f.act - now < this.n.more.length && this.n.weigh[f.tier] > 0);
    const ring = new Ring(this.game, state, this.pilot, key);
    const from = this.counted.work;
    const may = this.n.share * this.fought * (1 + this.n.ahead / Math.max(1, this.fights)) - this.tried;
    const used = new Map<Foe, number>();
    const bouts: Bout[] = [];
    let left = [...rivals];
    let rounds = 0;
    while (left.length > 1 && rounds < this.n.most && (rounds < this.n.least || this.counted.work - from < may)) {
      const foe = this.next(foes, used, now, key);
      used.set(foe, (used.get(foe) ?? 0) + 1);
      const bout: Bout = { foe, more: this.n.more[foe.act - now]!, copies: this.n.copies, k: rounds++ };
      const scores = left.map((r) => ring.play(r.action, bout));
      // A fight the game itself broke off, by a fault of its own, says nothing of a card: the round counts for no option.
      if (scores.some((x) => x === null)) continue;
      bouts.push(bout);
      left.forEach((r, i) => {
        r.scores.push(scores[i]!);
        this.hardness.add(foe, scores[i]!);
      });
      if (bouts.length < this.n.least) continue;
      const lead = leader(left);
      left = left.filter((r) => {
        if (r === lead) return true;
        const d = this.luck.of(less(lead.scores, r.scores));
        return d.mean < this.n.behind * d.se;
      });
    }
    this.tried += this.counted.work - from;
    for (const r of rivals.slice(1)) if (bouts.length > 0) this.luck.add(less(r.scores, rivals[0]!.scores));
    if (bouts.length === 0) return null;
    const took = this.best(left, obs);
    this.onTried?.({ act: now, options: rivals.map((r) => ({ key: r.key, scores: r.scores })), bouts, took, work: this.counted.work - from });
    return took;
  }

  /** The foe of the next round: the one whose fight tells most, each round it was fought making it less wanted. */
  private next(foes: readonly Foe[], used: ReadonlyMap<Foe, number>, now: ActNo, key: number): Foe {
    let best: { readonly foe: Foe; readonly want: number } | null = null;
    for (const foe of foes) {
      const want = (tells(this.hardness.of(foe, now)) * this.n.weigh[foe.tier]) / (1 + (used.get(foe) ?? 0)) + 1e-3 * unit(mix(key, mixString(foe.case)));
      if (best === null || want > best.want) best = { foe, want };
    }
    return best!.foe;
  }

  /** Of the options still in it, the best mean; among cards too close to it to tell, the one the player itself likes best. */
  private best(left: readonly Rival[], obs: Observation): ActionKey {
    const lead = leader(left);
    if (lead.action.t !== "takeCard") return lead.key;
    const near = new Set<ActionKey>(left.filter((r) => {
      if (r === lead) return true;
      if (r.action.t !== "takeCard") return false;
      const d = this.luck.of(less(lead.scores, r.scores));
      return d.mean < this.n.alike * d.se;
    }).map((r) => r.key));
    return runChoice(this.game, obs, this.o.run, this.o.variant).find((s) => near.has(s.legal.key))?.legal.key ?? lead.key;
  }
}
