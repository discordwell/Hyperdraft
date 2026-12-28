// A player that builds its deck by plans found beforehand (plans.ts, bin/find-plans.ts): `--draft plans`. At every offer,
// in a shop, and where a card goes or is made better it asks which plan is worth most to this run now, and does what that
// plan says. A plan is worth what it won, by how much of it this run will come to have: the cards of it in the deck, those
// that lie here, and those the offers still ahead will bring by the game's own odds. So a plan whose cards come takes the
// place of one whose cards do not.
//
// The plan it goes for is played by the very words the finder forced it by (turned.ts): with one plan in the file, this
// player is that forced deck.
//
// It reads what a person can: the deck, the map, the game's cards and odds. No roll of the run's own seed is read.
//
// A kit file (kit.ts).

import type { CardId, Game, Observation, RunState } from "@yard/core";
import { rollCardOffer, seed } from "@yard/core";
import type { Bot, Decision } from "../src/bots.ts";
import type { PublicModel } from "../src/model.ts";
import { mix, mixString } from "../src/model.ts";
import { fightsOf } from "./becoming.ts";
import type { Proven } from "./plans.ts";
import { forcing, onBuild } from "./plans.ts";
import { Turned, turnsOf } from "./turned.ts";

/** So many offers of an act are rolled, each time the plans are weighed, to see how often each card comes: one that is in every twenty-fifth is told to within 0.007 on the mean. */
const ROLLS = 500;
const ODDS = mixString("plan-draft/odds");
/** What a plan won counts beside so many runs that won as often as all the plans together: forty runs say little of a plan alone. */
const DOUBT = 20;

/**
 * How often each card is in one offer of an act, for the run as it stands: a relic may make offers larger, and what it holds
 * another card likelier. The offers follow each other as a run's do, for each common card shown makes a rare likelier in the next.
 */
function odds(game: Game, run: RunState, act: number): ReadonlyMap<string, number> {
  const n = new Map<string, number>();
  let rolled: RunState = { ...structuredClone(run), act: act as RunState["act"] };
  for (let i = 0; i < ROLLS; i++) {
    rolled = { ...rolled, seed: seed(mix(ODDS, act, i)) };
    const offer = rollCardOffer(game, rolled, `sim/plan-draft/${i}` as Parameters<typeof rollCardOffer>[2], "normal");
    for (const c of new Set(offer.map((o) => o.card))) n.set(c, (n.get(c) ?? 0) + 1 / ROLLS);
  }
  return n;
}

/** By card: how many times the offers still ahead of a run will hold it, on the mean. One offer a fight, but for the run's last. */
export function stillToCome(game: Game, run: RunState): ReadonlyMap<string, number> {
  const { act, ahead } = fightsOf(game, run), acts = game.content.acts.length, all = new Map<string, number>();
  for (let a = run.act; a <= acts; a++) {
    const { road } = game.content.acts[a - 1] as { readonly road?: readonly string[] };
    // An act of one road has the fights that stand on it, and its boss.
    const fights = (a === run.act ? ahead : road === undefined ? act : 1) - (a === acts ? 1 : 0);
    if (fights > 0) for (const [c, p] of odds(game, run, a)) all.set(c, (all.get(c) ?? 0) + p * fights);
  }
  return all;
}

/** How many of up to `want` more of a card a run gets that will be offered it `times` times on the mean: each time is one by chance. */
function gets(want: number, times: number): number {
  let p = Math.exp(-times), below = 0, sum = 0;
  for (let k = 0; k < want; k++) {
    sum += k * p;
    below += p;
    p *= times / (k + 1);
  }
  return sum + want * (1 - below);
}

/** What part of the run's last deck the plan's cards will be, on the mean: each turn's hand holds that part of them. */
export function partOf(plan: Proven, deck: ReadonlyMap<string, number>, size: number, coming: ReadonlyMap<string, number>): number {
  let its = 0, more = 0;
  for (const [id, n] of Object.entries(plan.cards)) {
    const had = Math.min(n, deck.get(id) ?? 0), come = gets(n - had, coming.get(id) ?? 0);
    its += had + come;
    more += come;
  }
  return its / Math.max(1, size + more);
}

type Way = { readonly plan: Proven; readonly player: Turned; readonly won: number };

export class PlanDraftBot implements Bot {
  readonly name: string;
  /** The plans it went for, in order, and the act each began in: the run's row says them (kit-row.ts `went`). */
  went: { readonly act: number; readonly plan: string }[] = [];
  private readonly game: Game;
  private readonly inner: Bot;
  private readonly ways: readonly Way[];
  /** What part of the deck each plan is on the mean, for a run that has just begun. */
  private begun: readonly number[] | null = null;

  /** `trials`: `inner` with its cards chosen by trial fights, for the plans that leave it the cards outside them; without it those are chosen by `inner`. */
  constructor(game: Game, inner: Bot, plans: readonly Proven[], trials: Bot = inner) {
    this.game = game;
    // It counts what the run's fights take, and may take a share of it: so it plays every one of them.
    this.inner = trials;
    this.name = `${inner.name}, by plans`;
    const its = plans.flatMap((p) => onBuild(p, game) ?? []);
    if (its.length === 0) throw new Error("this build has the cards of none of the plans");
    const mean = its.reduce((n, p) => n + p.won, 0) / Math.max(1, its.reduce((n, p) => n + p.runs, 0));
    this.ways = its.map((plan) => {
      const turns = turnsOf(forcing(plan));
      if (typeof turns === "string") throw new Error(turns);
      return { plan, player: new Turned(game, plan.others === "trials" ? trials : inner, turns), won: (plan.won + DOUBT * mean) / (plan.runs + DOUBT) };
    });
  }

  reset(): void {
    this.inner.reset();
    this.begun = null;
    this.went = [];
  }

  sees(state: Parameters<Turned["sees"]>[0]): void {
    this.ways[0]!.player.sees(state);
  }

  decide(obs: Observation, model: PublicModel): Decision {
    if (obs.screen.view === "encounter") return this.inner.decide(obs, model);
    const way = this.best(obs, model.sample(0).run);
    if (this.went.at(-1)?.plan !== way.plan.name) this.went.push({ act: obs.run.act, plan: way.plan.name });
    return way.player.decide(obs, model);
  }

  /** The plan worth most to this run now, with the card of it that can be had here. */
  private best(obs: Observation, run: RunState): Way {
    if (this.ways.length === 1) return this.ways[0]!;
    const deck = new Map<string, number>(), coming = stillToCome(this.game, run);
    for (const c of obs.run.deck) deck.set(c.card, (deck.get(c.card) ?? 0) + 1);
    const size = obs.run.deck.length;
    this.begun ??= this.ways.map((w) => partOf(w.plan, deck, size, coming));
    const here = new Set<CardId>(obs.legal.flatMap(({ action: a }) => (a.t === "takeCard" || a.t === "buyCard" || a.t === "tradeCard" ? [a.card] : [])));
    let best: { readonly way: Way; readonly worth: number } | null = null;
    for (const [i, way] of this.ways.entries()) {
      let part = partOf(way.plan, deck, size, coming);
      for (const id of here) {
        const had = deck.get(id) ?? 0;
        if (had < (way.plan.cards[id] ?? 0)) part = Math.max(part, partOf(way.plan, new Map([...deck, [id, had + 1]]), size + 1, coming));
      }
      // A plan of no cards is as whole at the end as when the run began.
      const worth = this.begun[i]! > 0 ? (way.won * part) / this.begun[i]! : way.won;
      if (best === null || worth > best.worth) best = { way, worth };
    }
    return best!.way;
  }
}
