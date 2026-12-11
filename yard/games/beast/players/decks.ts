// The forks' decks and the player who plays every card (bible/forks.json), ported from the synthesis's simulation
// (docs/yard/beast/mechanic/synthesis/sim.py `STARTER`, `PLAIN7`, `ROUTES`; beside.py `deckOf`, `SWAPPED`; 7.2 and 14.5)
// into the probe pack's card kinds (mechanics/pen/cards.ts). The simulation's "loud" route is the plan's `hype`.
//
// A deck is a list in a fixed order, and a card's place in it is its uid's place in the fight, so two decks of one size
// that differ in what some slots hold shuffle alike on one seed: a route's deck is the plain deck of its size with five
// finds swapped in place for the route's five (its three scalers and two adders), Steel Bars and Take Cover kept where
// they stand; the dare deck and its control differ in three slots. The forks' comparisons rely on that.

import type { Game, Observation } from "../../../packages/core/src/index.ts";
import { endTurnThroughEnemyTurn } from "../../../packages/core/src/index.ts";
import type { Bot, Decision, PublicModel, T2Params } from "../../../packages/sim/src/index.ts";
import { evaluate, rootContext, simOf } from "../../../packages/sim/src/index.ts";
import type { KindKey } from "../mechanics/pen/cards.ts";
import { KINDS, STARTER } from "../mechanics/pen/cards.ts";
import type { Route } from "../mechanics/types.ts";
import { ROUTES } from "../mechanics/types.ts";

export type DeckCard = { readonly key: KindKey; readonly tier: number };

/** The seven plain finds of a deck of seventeen with no route (sim.py `PLAIN7`), in its order. */
export const PLAIN7: readonly KindKey[] = ["surprise", "put_up_bars", "duck", "found_you", "steel_bars", "take_cover", "lean"];

/** The five plain finds a route's five take the place of (beside.py `SWAPPED`), in the order the route's five fill them. */
export const SWAPPED: readonly KindKey[] = ["surprise", "put_up_bars", "duck", "lean", "found_you"];

/** Each route's five (sim.py `ROUTES`): its three scalers, then its two adders. Steel Bars and Take Cover stay. */
export const ROUTE_FIVE: Readonly<Record<Route, readonly KindKey[]>> = {
  pot: ["raise_stakes", "raise_stakes", "heard_prize", "prize", "prize"],
  days: ["jump_cut", "jump_cut", "day_hundred", "week", "week"],
  hype: ["megaphone", "unboxing", "crowd_barrier", "wait_for_it", "wait_for_it"],
};

/** The dare's deck (14.5): the starter with two Last to Leave, an I Bet I Can and a Found You!. */
export const DARE_FOUR: readonly KindKey[] = ["last_to_leave", "last_to_leave", "bet_i_can", "found_you"];
/** Its control: plain finds in the dare cards' slots (two Hold the Door, a Lights Out), and the same Found You!. */
export const DARE_PLAIN_FOUR: readonly KindKey[] = ["hold_door", "hold_door", "lights_out", "found_you"];

/** Every deck the forks name: the starter; the plain deck and each route's at seventeen and at twenty-four; the dares and their control. */
export const DECK_NAMES = ["starter", "plain", "pot", "days", "hype", "plain24", "pot24", "days24", "hype24", "dares", "dare-plain"] as const;
export type DeckName = (typeof DECK_NAMES)[number];

/** The decks of seventeen: the plain deck and the three routes'. */
export const DECKS_17: readonly DeckName[] = ["plain", ...ROUTES];
/** The decks of twenty-four: the plain finds twice, and the same with five swapped for each route's five. */
export const DECKS_24: readonly DeckName[] = ["plain24", "pot24", "days24", "hype24"];

/** The plain finds with the first copy of each of `SWAPPED` taken, in place, by the route's five. */
function swappedIn(finds: readonly KindKey[], five: readonly KindKey[]): KindKey[] {
  const out = [...finds];
  SWAPPED.forEach((k, i) => {
    const at = out.indexOf(k);
    if (at < 0) throw new Error(`no ${k} to swap for ${five[i]}`);
    out[at] = five[i]!;
  });
  return out;
}

/** A deck by name, every card at `tier` (the pack's starting tier): the starter's ten, then its finds. */
export function deckFor(name: string, tier: number): DeckCard[] {
  const finds = ((): readonly KindKey[] => {
    switch (name as DeckName) {
      case "starter":
        return [];
      case "plain":
        return PLAIN7;
      case "plain24":
        return [...PLAIN7, ...PLAIN7];
      case "dares":
        return DARE_FOUR;
      case "dare-plain":
        return DARE_PLAIN_FOUR;
      default: {
        const route = ROUTES.find((r) => name === r || name === `${r}24`);
        if (route === undefined) throw new Error(`no deck "${name}": a deck is one of ${DECK_NAMES.join(", ")}`);
        return swappedIn(name.endsWith("24") ? [...PLAIN7, ...PLAIN7] : PLAIN7, ROUTE_FIVE[route]);
      }
    }
  })();
  return [...STARTER, ...finds].map((key) => {
    if (!(key in KINDS)) throw new Error(`no card kind "${key}" (mechanics/pen/cards.ts)`);
    return { key, tier };
  });
}

/** The size class a deck's shuffles are paired by: decks of one size meet the same shuffles on one seed. */
export const pairOf = (name: string): string => `cards-${deckFor(name, 0).length}`;

// ---- the player who plays every card ---------------------------------------------------------------------------------

/**
 * The plays-everything player (sim.py `allInTurn`; synthesis 14.1, draft-3's greedy): it plays every card it can, in
 * the hand's order, each card aimed at the loose thing nearest its nerve (the least nerve left; a thing behind the door
 * cannot be aimed at, the pen's `aimable`), then ends the turn on the better door, by the reference player's own leaf. A card
 * it cannot play (an aimed card with nothing to aim at) stays in hand. It never keeps a card it could play.
 */
export class PlaysEverything implements Bot {
  readonly name = "plays-everything";
  private readonly game: Game;
  private readonly params: T2Params;
  constructor(game: Game, params: T2Params) {
    this.game = game;
    this.params = params;
  }

  reset(): void {}

  decide(obs: Observation, model: PublicModel): Decision {
    const legal = obs.legal;
    if (obs.screen.view !== "encounter") throw new Error("the plays-everything player plays fights only");
    const plays = legal.filter((l) => l.action.t === "play");
    if (obs.screen.pending !== null || (plays.length === 0 && !legal.some((l) => l.action.t === "endTurn"))) return { key: legal[0]!.key, steps: 0, search: null };
    const left = new Map(obs.screen.enemies.map((e, i) => [e.uid as number, { hp: e.hp, at: i }]));
    for (const h of obs.screen.hand) {
      const mine = plays.filter((l) => l.action.t === "play" && l.action.card === h.uid);
      if (mine.length === 0) continue;
      const near = (t: number | null): readonly [number, number] => {
        const e = t === null ? undefined : left.get(t);
        return e === undefined ? [Infinity, Infinity] : [e.hp, e.at];
      };
      const best = [...mine].sort((a, b) => {
        const [x, i] = near(a.action.t === "play" ? (a.action.target as number | null) : null);
        const [y, j] = near(b.action.t === "play" ? (b.action.target as number | null) : null);
        return x - y || i - j;
      })[0]!;
      return { key: best.key, steps: 0, search: null };
    }
    // The better door: each end of the turn run through the things' turn on the player's own sample, valued by the leaf.
    const sample = model.sample(0);
    const counter = { steps: 0 };
    const ctx = rootContext(this.game, sample, this.params, counter);
    const ends = legal.filter((l) => l.action.t === "endTurn");
    let best = ends[0]!;
    let top = -Infinity;
    for (const l of ends) {
      if (l.action.t !== "endTurn") continue;
      const leaf = simOf(this.game, sample);
      endTurnThroughEnemyTurn(leaf, l.action.payload);
      counter.steps++;
      const v = evaluate(leaf, this.params.weights, ctx);
      if (v > top) {
        top = v;
        best = l;
      }
    }
    return { key: best.key, steps: counter.steps, search: null };
  }
}
