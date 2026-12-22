// The priced route (`--route priced`): any player of the sim, with its way to the hard fights chosen by their price.
// Probe U0-2 (2026-12-21) found the rule on one game: it won 70 of 100 Hard runs where the same player on its own route
// won 47 and one that never took a hard fight 54. The rule, at a hard fight's door:
//
//   health - a bad hard fight - what the way from there to the next rest costs  >=  a reserve
//
// A bad hard fight is the act's 90th percentile of health lost in one. The way costs the act's mean health lost in a
// won plain fight for each plain fight on the cheapest way to a rest; where the act ends before a rest, its boss's too.
// What a game heals as a fight is won comes back after each fight, and the reserve holds at the lowest point on the way.
// Between doors the player goes toward the nearest hard fight whose door would pass with the health it would have
// there, and keeps to ways with no hard fight when none would. After a hard fight on a map it goes the cheapest way to a rest.
//
// On a lead board the harder lead is the door, and a day off is the rest: a door that would pass after a rest has the
// player rest first. A day off can be taken any day, so nothing there steers the player to one after a hard fight.
//
// The rule picks nothing itself. It takes the other ways out of the legal actions and the player under it chooses among
// those left, so it sits on any player. What it does not touch: rest or better cards at a stop that offers both, and
// everything that is not a way. In an act whose numbers do not say what a hard fight costs it changes nothing.
//
// The numbers are the player's own, read from its runs of the build (`routeNumbers`; bin/route-numbers.ts). This file is
// part of the kit that is copied into other builds: it imports route-chain.ts and types only.

import type { Game, Observation } from "@yard/core";
import type { Bot, Decision } from "./bots.ts";
import type { PublicModel } from "./model.ts";
import type { Choice, Walk, Way } from "./route-chain.ts";
import { boardWalk, chainEconomy, mapWalk } from "./route-chain.ts";

// ---------------------------------------------------------------------------
// The numbers

/** What an act's fights cost in health, before anything the win healed; null where too few were met to say. */
export type ActNumbers = {
  /** The 90th percentile of the health lost in a hard fight; a fight lost counts the health it was entered with. */
  readonly hard: number | null;
  /** The mean health lost in a won plain fight. */
  readonly plain: number | null;
  /** The mean health lost in a won boss fight. */
  readonly boss: number | null;
  /** How many fights each was read from. */
  readonly from: { readonly hard: number; readonly plain: number; readonly boss: number };
};

/** One player's numbers on one build, by act. */
export type RouteNumbers = {
  readonly v: 1;
  readonly game: string;
  readonly commit: string;
  readonly player: string;
  readonly difficulty: string;
  readonly runs: number;
  readonly acts: Readonly<Record<string, ActNumbers>>;
};

/** What the numbers read of a run's row (kit-row.ts KitRow). */
export type FightsRow = {
  readonly game: string;
  readonly commit: string;
  readonly player: string;
  readonly difficulty: string;
  readonly seed: number;
  readonly salt: number;
  readonly start?: string;
  readonly fights: readonly { readonly act: number; readonly tier: string; readonly hpIn: number; readonly hpOut: number; readonly won: boolean }[];
};

/** Fewer fights than this say nothing: of ten, the 90th percentile is all but the worst one met. */
export const ENOUGH = 20;

const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;

/** The least value nine in ten are at or under. */
const q90 = (xs: readonly number[]): number => [...xs].sort((a, b) => a - b)[Math.ceil(0.9 * xs.length) - 1]!;

/** The health each of the act's fights cost that its numbers are read from: every hard fight that ended, a lost one all it had; the won plain and boss fights. */
export function fightsOf(rows: readonly FightsRow[], act: number): Readonly<Record<"hard" | "plain" | "boss", readonly number[]>> {
  const of = (tier: string) => rows.flatMap((r) => r.fights.filter((f) => f.act === act && f.tier === tier));
  const cost = (f: { readonly hpIn: number; readonly hpOut: number }): number => f.hpIn - f.hpOut;
  // Not won with health left is a fight cut off with no end: it cost nobody knows what.
  return { hard: of("elite").filter((f) => f.won || f.hpOut === 0).map(cost), plain: of("normal").filter((f) => f.won).map(cost), boss: of("boss").filter((f) => f.won).map(cost) };
}

/** The numbers of the runs in `rows`, which must be one player's on one build and difficulty, each run once. */
export function routeNumbers(rows: readonly FightsRow[]): RouteNumbers {
  const first = rows[0];
  if (first === undefined) throw new Error("no runs to read the route's numbers from");
  const seen = new Set<string>();
  for (const r of rows) {
    for (const k of ["game", "commit", "player", "difficulty"] as const)
      if (r[k] !== first[k]) throw new Error(`the route's numbers are one player's on one build: the rows hold ${k} "${first[k]}" and "${r[k]}"`);
    const run = `${r.start ?? r.seed}, salt ${r.salt}`;
    if (seen.has(run)) throw new Error(`the run from ${run} is in the rows twice`);
    seen.add(run);
  }
  const acts: Record<string, ActNumbers> = {};
  for (const act of [...new Set(rows.flatMap((r) => r.fights.map((f) => f.act)))].sort((a, b) => a - b)) {
    const { hard, plain, boss } = fightsOf(rows, act);
    const say = (xs: readonly number[], read: (xs: readonly number[]) => number) => (xs.length < ENOUGH ? null : Math.round(read(xs) * 10) / 10);
    acts[act] = { hard: say(hard, q90), plain: say(plain, mean), boss: say(boss, mean), from: { hard: hard.length, plain: plain.length, boss: boss.length } };
  }
  return { v: 1, game: first.game, commit: first.commit, player: first.player, difficulty: first.difficulty, runs: rows.length, acts };
}

/** The numbers bin/route-numbers.ts wrote, from the file's text. */
export function readRouteNumbers(text: string): RouteNumbers {
  const n = JSON.parse(text) as RouteNumbers;
  if (n.v !== 1 || typeof n.acts !== "object" || n.acts === null) throw new Error("not a file of route numbers: bin/route-numbers.ts writes one");
  return n;
}

// ---------------------------------------------------------------------------
// The rule

/** The share of full health the rule keeps in hand (the probe's 20 of 80). */
export const RESERVE = 0.25;

/** What the act's fights cost, as the rule reads its numbers, and what a won fight and a rest heal. */
type Costs = { readonly hard: number; readonly plain: number; readonly boss: number; readonly afterFight: number; readonly rest: number; readonly maxHp: number };

/** An act's costs, or null where its numbers do not price a hard fight. A boss too seldom beaten to say costs a bad hard fight. */
function costsOf(n: ActNumbers | undefined, game: Game, obs: Observation): Costs | null {
  if (n === undefined || n.hard === null || n.plain === null) return null;
  const { maxHp, restHeal, healAfterFight } = chainEconomy(game, obs);
  return { hard: n.hard, plain: n.plain, boss: n.boss ?? n.hard, afterFight: healAfterFight, rest: restHeal, maxHp };
}

const isHard = (w: Way): boolean => w.step.t === "fight" && w.step.fight.tier === "elite";

/** The rule on one screen's walk of the act ahead. */
class Prices {
  private readonly toRest = new Map<string, number>();
  private readonly doors = new Map<string, number>();
  private readonly clear = new Map<string, boolean>();
  private readonly c: Costs;
  private readonly keep: number;
  constructor(c: Costs, reserve: number) {
    this.c = c;
    this.keep = reserve * c.maxHp;
  }

  private memo<T>(seen: Map<string, T>, id: string, work: () => T): T {
    let v = seen.get(id);
    if (v === undefined) seen.set(id, (v = work()));
    return v;
  }

  /** The best of a choice's ways; at a hidden stop, the mean of what it may be. */
  private best(walk: Exclude<Walk, { readonly t: "boss" }>, way: (w: Way) => number, on: (walk: Walk) => number): number {
    if (walk.t === "choose") return Math.min(...walk.ways.map(way));
    return walk.of.reduce((t, b) => (b.p > 0 ? t + b.p * on(b.walk) : t), 0);
  }

  /** The health the cheapest way on takes before its next rest, or to the end of the act and its boss. */
  restCost(walk: Walk): number {
    if (walk.t === "boss") return this.c.boss;
    return this.memo(this.toRest, walk.id, () => this.best(walk, (w) => this.wayCost(w), (x) => this.restCost(x)));
  }

  wayCost(w: Way): number {
    if (w.step.t === "rest") return 0;
    const then = this.restCost(w.then);
    if (w.step.t !== "fight") return then;
    const fight = isHard(w) ? this.c.hard : this.c.plain;
    return Math.max(fight, fight - this.c.afterFight + then);
  }

  /** Whether the hard fight on this way may be entered with `hp`. */
  passes(w: Way, hp: number): boolean {
    return hp - this.wayCost(w) >= this.keep;
  }

  /** Stops from here to the nearest hard fight whose door would pass, with the health the way there leaves; Infinity for none. A way ends at the first hard fight it meets. */
  nearest(w: Way, hp: number): number {
    if (isHard(w)) return this.passes(w, hp) ? 1 : Infinity;
    if (w.step.t === "fight" && hp <= this.c.plain) return Infinity;
    const on = w.step.t === "rest" ? hp + this.c.rest : w.step.t === "fight" ? hp - this.c.plain + this.c.afterFight : hp;
    // Going to a stop that offers a choice is no stop of its own: the choice is.
    return (w.step.t === "pass" ? 0 : 1) + this.nearestFrom(w.then, Math.min(this.c.maxHp, on));
  }

  private nearestFrom(walk: Walk, hp: number): number {
    if (walk.t === "boss") return Infinity;
    return this.memo(this.doors, `${walk.id}|${hp}`, () => this.best(walk, (w) => this.nearest(w, hp), (x) => this.nearestFrom(x, hp)));
  }

  /** Whether some way on from this one meets no hard fight before the act's end. */
  goesRound(w: Way): boolean {
    return !isHard(w) && this.roundFrom(w.then);
  }

  private roundFrom(walk: Walk): boolean {
    if (walk.t === "boss") return true;
    return this.memo(this.clear, walk.id, () => (walk.t === "choose" ? walk.ways.some((w) => this.goesRound(w)) : walk.of.every((b) => this.roundFrom(b.walk))));
  }
}

/** What the rule did on a screen: why (toward a hard fight whose door passes, to a rest after a hard fight, round the hard fights), and the ways it closed. */
export type Steer = { readonly why: "toward" | "rest" | "round"; readonly closed: readonly string[] };

/** Whether the run on a map has taken a hard fight this act and stood on no rest since. */
function hurtOnMap(game: Game, obs: Observation): boolean {
  const taken = (obs.run.map?.stops ?? []).filter((s) => s.been === "taken").sort((a, b) => a.row - b.row);
  let hurt = false;
  for (const s of taken) {
    const does = game.content.map?.kinds[s.kind]?.does;
    if (does?.does === "fight" && does.tier === "elite") hurt = true;
    if (does?.does === "rest" || (does?.does === "either" && does.of.includes("rest"))) hurt = false;
  }
  return hurt;
}

/** The ways on this screen as the rule sees them, or null where it has none to choose between. */
function waysOn(game: Game, obs: Observation): Choice | null {
  if (obs.screen.view !== "board") return null;
  const onMap = obs.run.map !== undefined;
  if (onMap && !obs.legal.some((l) => l.action.t === "travel")) return null;
  const walk = onMap ? mapWalk(game, obs) : boardWalk(game, obs, { hardShare: 0 });
  if (walk === null || walk.t !== "choose") return null;
  const legal = new Set<string>(obs.legal.map((l) => l.key));
  const ways = walk.ways.filter((w) => legal.has(w.key));
  return ways.length < 2 ? null : { ...walk, ways };
}

/** What the rule does on this screen; null where it leaves every way open. */
export function steerAt(game: Game, obs: Observation, numbers: RouteNumbers, reserve = RESERVE): Steer | null {
  const costs = costsOf(numbers.acts[obs.run.act], game, obs);
  if (costs === null) return null;
  const at = waysOn(game, obs);
  if (at === null) return null;
  const p = new Prices(costs, reserve);
  const steer = (why: Steer["why"], open: readonly Way[]): Steer | null => (open.length === at.ways.length ? null : { why, closed: at.ways.filter((w) => !open.includes(w)).map((w) => w.key) });
  const least = (of: (w: Way) => number): readonly Way[] | null => {
    const each = at.ways.map(of);
    const best = Math.min(...each);
    return Number.isFinite(best) ? at.ways.filter((_, i) => each[i] === best) : null;
  };
  if (hurtOnMap(game, obs)) {
    const toRest = least((w) => (isHard(w) ? Infinity : p.wayCost(w)));
    if (toRest !== null) return steer("rest", toRest);
  }
  const toDoor = least((w) => p.nearest(w, obs.run.hp));
  if (toDoor !== null) return steer("toward", toDoor);
  const round = at.ways.filter((w) => p.goesRound(w));
  if (round.length > 0) return steer("round", round);
  const notYet = at.ways.filter((w) => !isHard(w));
  return notYet.length > 0 ? steer("round", notYet) : null;
}

/** `inner`, its way to the hard fights chosen by the rule. */
export class PricedRoute implements Bot {
  readonly name: string;
  readonly inner: Bot;
  /** What the rule did at the last decision; null where it left the player's own choice as it was. */
  last: Steer | null = null;
  private readonly game: Game;
  private readonly numbers: RouteNumbers;
  private readonly reserve: number;
  constructor(game: Game, inner: Bot, numbers: RouteNumbers, reserve = RESERVE) {
    this.game = game;
    this.inner = inner;
    this.numbers = numbers;
    this.reserve = reserve;
    this.name = `${inner.name}, priced route`;
  }

  reset(): void {
    this.last = null;
    this.inner.reset();
  }

  decide(obs: Observation, model: PublicModel): Decision {
    this.last = steerAt(this.game, obs, this.numbers, this.reserve);
    const closed = this.last?.closed ?? [];
    return this.inner.decide(closed.length === 0 ? obs : { ...obs, legal: obs.legal.filter((l) => !closed.includes(l.key)) }, model);
  }
}
