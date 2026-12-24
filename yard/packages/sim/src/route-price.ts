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
// there, and keeps to ways with no hard fight when none would. After a hard fight on a map it goes the cheapest way to a
// rest.
//
// Every price counts on that rest, and most stops that heal can make cards better instead. So there is a second rule,
// asked for by name (`ROUTES`), for a stop that offers a rest and another use: where the other use leaves a way on that
// can be paid for, the rest is not needed and the stop goes to the other use; where nothing else can be paid for, and the
// rest would heal its whole share, the player rests.
//
// Measured against the players' own ways on six other games (2026-12-22, Hard, the same seeds; players/strongest.json has
// the counts): the first rule alone won no surely more where it was tried. Both together won far more in one, whose player
// had rested at nearly every stop and passed the hard fights by; no surely more in four, though 25 of 100 against 13 on an
// earlier and harder build of one of them; and half as many in one. There a bad hard fight costs most of full health from
// the second act on, so no door passes, and the runs come to the last act without what those fights pay. The price holds
// what a fight costs and nothing of what it pays: where the hard fights are dear and the deck needs them, leave the player
// its own way. In one of the four the numbers, read from 23 runs, priced nothing past the first act, so the rules were
// silent there; by numbers from 59 runs of the player itself they won 26 of 59 against 15, on the very seeds those numbers
// were read from, which fresh seeds have yet to confirm. And what a route wins belongs to a build, not to a game.
//
// On a lead board the harder lead is the door, and a day off is the rest: a door that would pass after a rest has the
// player rest first. A day off can be taken any day, so nothing there steers the player to one after a hard fight; and by
// the second rule it is not spent on anything else while what comes after cannot be paid for without a rest and a lead
// that can be paid for leaves it for a later day.
//
// The rules pick nothing themselves. They take the other ways out of the legal actions and the player under them chooses
// among those left, so they sit on any player, and they touch nothing that is not a way or a rest. In an act whose numbers
// do not say what a hard fight costs the ways stay as they are.
//
// The numbers are the player's own, read from its runs of the build (`routeNumbers`; bin/route-numbers.ts), and sixty runs
// are not too many: a hard fight's price read from twenty fights moves by fifteen health with the luck of the draw. With
// an older build's numbers one player passed by the hard fights its own build had made cheap, and won 8 of 25 where it
// won 14 by its own way. This file is part of the kit that is copied into other builds: it imports route-chain.ts and
// types only.

import type { Game, Observation } from "@yard/core";
import type { Bot, Decision } from "./bots.ts";
import type { KitFight, KitRow } from "./kit-row.ts";
import type { PublicModel } from "./model.ts";
import type { Choice, Walk, Way } from "./route-chain.ts";
import { boardWalk, chainEconomy, mapWalk } from "./route-chain.ts";

// ---------------------------------------------------------------------------
// The numbers

/** What an act's fights cost in health, before anything the win healed; null where too few were met to say. */
export type ActNumbers = {
  /** The health nine in ten hard fights cost at most (`costsAtMost`). */
  readonly hard: number | null;
  /** The mean health lost in a won plain fight. */
  readonly plain: number | null;
  /** The mean health the boss cost, won or lost (`meanCost`). */
  readonly boss: number | null;
  /** How many fights each was read from. */
  readonly from: { readonly hard: number; readonly plain: number; readonly boss: number };
};

/** One player's numbers on one build, by act, and the reserve to play them by. */
export type RouteNumbers = {
  readonly v: 1;
  readonly game: string;
  readonly commit: string;
  readonly player: string;
  readonly difficulty: string;
  readonly runs: number;
  /** The share of full health the rules keep in hand. */
  readonly reserve: number;
  readonly acts: Readonly<Record<string, ActNumbers>>;
};

/** What the numbers read of a run's row. */
export type FightsRow = Pick<KitRow, "game" | "commit" | "player" | "difficulty" | "seed" | "salt" | "start"> & {
  readonly fights: readonly Pick<KitFight, "act" | "tier" | "hpIn" | "hpOut" | "won">[];
};

/** The reserve unless a file of numbers is written with another: the probe's 20 of 80 health. */
export const RESERVE = 0.25;

/** Fewer fights than this say nothing: nine in ten of twenty is all but the two worst. */
export const ENOUGH = 20;

/** One fight's end: the health it cost, all it was entered with where it was lost. */
export type FightCost = { readonly cost: number; readonly lost: boolean };

/**
 * Each cost seen, least first, with the share of fights that cost more. A lost fight says only that it would have cost
 * at least what it was entered with (a run that comes in with 20 health and dies has not shown a fight that costs 20),
 * so it leaves the count there instead of standing as that cost (Kaplan and Meier's estimate).
 */
function costingMore(fights: readonly FightCost[]): { readonly cost: number; readonly more: number }[] {
  const by = [...fights].sort((a, b) => a.cost - b.cost || Number(a.lost) - Number(b.lost));
  let more = 1;
  return by.map(({ cost, lost }, i) => {
    if (!lost) more *= 1 - 1 / (by.length - i);
    return { cost, more };
  });
}

/** The health this share of the fights cost at most; the most any was entered with or cost, where too many were lost to say. */
export function costsAtMost(share: number, fights: readonly FightCost[]): number {
  const seen = costingMore(fights);
  return (seen.find((x) => x.more <= 1 - share + 1e-9) ?? seen.at(-1)!).cost;
}

/** The mean health the fights cost; at least that, where the dearest of them were lost. */
export function meanCost(fights: readonly FightCost[]): number {
  let mean = 0;
  let from = { cost: 0, more: 1 };
  for (const x of costingMore(fights)) {
    mean += (x.cost - from.cost) * from.more;
    from = x;
  }
  return mean;
}

/** The act's fights that ended, by what the rule calls them. One cut off with no end cost nobody knows what. */
export function fightsOf(rows: readonly FightsRow[], act: number): Readonly<Record<"hard" | "plain" | "boss", readonly FightCost[]>> {
  const of = (tier: string) => rows.flatMap((r) => r.fights.flatMap((f) => (f.act === act && f.tier === tier && (f.won || f.hpOut === 0) ? [{ cost: f.hpIn - f.hpOut, lost: !f.won }] : [])));
  return { hard: of("elite"), plain: of("normal").filter((f) => !f.lost), boss: of("boss") };
}

/** The numbers of an act's fights. */
export function actNumbers({ hard, plain, boss }: ReturnType<typeof fightsOf>): ActNumbers {
  const say = (fights: readonly FightCost[], read: (fights: readonly FightCost[]) => number) => (fights.length < ENOUGH ? null : Math.round(read(fights) * 10) / 10);
  return { hard: say(hard, (f) => costsAtMost(0.9, f)), plain: say(plain, meanCost), boss: say(boss, meanCost), from: { hard: hard.length, plain: plain.length, boss: boss.length } };
}

/** The numbers of the runs in `rows`, which must be one player's on one build and difficulty, each run once. */
export function routeNumbers(rows: readonly FightsRow[], reserve = RESERVE): RouteNumbers {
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
  for (const act of [...new Set(rows.flatMap((r) => r.fights.map((f) => f.act)))].sort((a, b) => a - b)) acts[act] = actNumbers(fightsOf(rows, act));
  return { v: 1, game: first.game, commit: first.commit, player: first.player, difficulty: first.difficulty, runs: rows.length, reserve, acts };
}

/** Which numbers, short: the build they were read on, from how many runs, and a reserve that is not the usual one. */
export const numbersName = (n: RouteNumbers): string => `${n.commit.slice(0, 8)}/${n.runs}${n.reserve === RESERVE ? "" : `, reserve ${n.reserve}`}`;

/** The numbers bin/route-numbers.ts wrote, from the file's text. */
export function readRouteNumbers(text: string): RouteNumbers {
  const n = JSON.parse(text) as RouteNumbers;
  if (n.v !== 1 || typeof n.reserve !== "number" || typeof n.acts !== "object" || n.acts === null) throw new Error("not a file of route numbers: bin/route-numbers.ts writes one");
  return n;
}

// ---------------------------------------------------------------------------
// The rule

/** THE ROUTES by the name `--route` takes: whether the ways are steered by the hard fights' doors, and whether a rest is taken by what the way on costs. */
export const ROUTES = {
  priced: { doors: true, rests: false },
  "priced-rests": { doors: true, rests: true },
  rests: { doors: false, rests: true },
} as const;
export type RouteName = keyof typeof ROUTES;
export const isRoute = (name: string): name is RouteName => Object.hasOwn(ROUTES, name);

/** What the act's fights cost, as the rule reads its numbers, and what a won fight and a rest heal. */
type Costs = { readonly hard: number; readonly plain: number; readonly boss: number; readonly afterFight: number; readonly rest: number; readonly maxHp: number };

/**
 * An act's costs, or null where its numbers do not price the way to a rest. A boss too seldom met to say costs a bad hard
 * fight. A hard fight too seldom met costs more than anyone has: no way through one can be paid for.
 */
function costsOf(n: ActNumbers | undefined, game: Game, obs: Observation): Costs | null {
  const boss = n?.boss ?? n?.hard ?? null;
  if (n === undefined || n.plain === null || boss === null) return null;
  const { maxHp, restHeal, healAfterFight } = chainEconomy(game, obs);
  return { hard: n.hard ?? Infinity, plain: n.plain, boss, afterFight: healAfterFight, rest: restHeal, maxHp };
}

const isHard = (w: Way): boolean => w.step.t === "fight" && w.step.fight.tier === "elite";
const isRest = (w: Way): boolean => w.step.t === "rest";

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

  /** Whether this way can be paid for with `hp`: a hard fight's door, and any other way on. */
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

/**
 * What the rules did on a screen: why, and the ways it closed. "rest": the stop or the day off goes to what the way on needs. "back": the
 * cheapest way to a rest after a hard fight. "door": toward the nearest hard fight whose door passes. "round": round the
 * hard fights.
 */
export type Steer = { readonly why: "rest" | "back" | "door" | "round"; readonly closed: readonly string[] };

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
  const walk = obs.run.map !== undefined ? mapWalk(game, obs) : boardWalk(game, obs, { hardShare: 0 });
  if (walk === null || walk.t !== "choose") return null;
  const legal = new Set<string>(obs.legal.map((l) => l.key));
  const ways = walk.ways.filter((w) => legal.has(w.key));
  return ways.length < 2 ? null : { ...walk, ways };
}

/** What the route's rules do on this screen; null where they leave every way open. */
export function steerAt(game: Game, obs: Observation, numbers: RouteNumbers, route: RouteName = "priced"): Steer | null {
  const { doors, rests: priceRests } = ROUTES[route];
  const costs = costsOf(numbers.acts[obs.run.act], game, obs);
  if (costs === null) return null;
  const at = waysOn(game, obs);
  if (at === null) return null;
  const p = new Prices(costs, numbers.reserve);
  const steer = (why: Steer["why"], open: readonly Way[]): Steer | null => (open.length === at.ways.length ? null : { why, closed: at.ways.filter((w) => !open.includes(w)).map((w) => w.key) });
  const { hp } = obs.run;
  const travels = obs.legal.some((l) => l.action.t === "travel");
  let ways: readonly Way[] = at.ways;
  const least = (of: (w: Way) => number): readonly Way[] | null => {
    const each = ways.map(of);
    const best = Math.min(...each);
    return Number.isFinite(best) ? ways.filter((_, i) => each[i] === best) : null;
  };
  const toDoor = (): readonly Way[] | null => least((w) => p.nearest(w, hp));
  // On a map a stop's own choice is no way: only the rule of the rest reads it. And no way is steered past a hard fight
  // with no price.
  const steers = doors && (obs.run.map === undefined || travels) && costs.hard !== Infinity;
  if (priceRests && !travels && ways.some(isRest)) {
    const paid = ways.filter((w) => !isRest(w) && p.passes(w, hp));
    if (paid.length > 0) {
      ways = ways.filter((w) => isRest(w) || w.step.t === "fight" || paid.includes(w));
      const forDoor = steers && toDoor()?.every(isRest) === true;
      if (!forDoor && paid.some((w) => w.step.t !== "fight")) ways = ways.filter((w) => !isRest(w));
    } else if (hp + costs.rest <= costs.maxHp) return steer("rest", ways.filter(isRest));
  }
  if (!steers) return steer("rest", ways);
  if (hurtOnMap(game, obs)) {
    const back = least((w) => (isHard(w) ? Infinity : p.wayCost(w)));
    if (back !== null) return steer("back", back);
  }
  const door = toDoor();
  if (door !== null) return steer("door", door);
  const round = ways.filter((w) => p.goesRound(w));
  if (round.length > 0) return steer("round", round);
  const notYet = ways.filter((w) => !isHard(w));
  return steer("round", notYet.length > 0 ? notYet : ways);
}

/** `inner`, its ways steered by the rules of one of the ROUTES. */
export class PricedRoute implements Bot {
  readonly name: string;
  readonly inner: Bot;
  /** What the rules did at the last decision; null where they left the player's own choice as it was. */
  last: Steer | null = null;
  private readonly game: Game;
  private readonly numbers: RouteNumbers;
  private readonly route: RouteName;
  constructor(game: Game, inner: Bot, numbers: RouteNumbers, route: RouteName = "priced") {
    this.game = game;
    this.inner = inner;
    this.numbers = numbers;
    this.route = route;
    this.name = `${inner.name}, route ${route}`;
  }

  reset(): void {
    this.last = null;
    this.inner.reset();
  }

  decide(obs: Observation, model: PublicModel): Decision {
    this.last = steerAt(this.game, obs, this.numbers, this.route);
    const closed = this.last?.closed ?? [];
    return this.inner.decide(closed.length === 0 ? obs : { ...obs, legal: obs.legal.filter((l) => !closed.includes(l.key)) }, model);
  }
}
