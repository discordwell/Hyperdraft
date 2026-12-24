// The forks' decks and the careless player (bible/forks.json), ported from the synthesis's simulation
// (docs/yard/beast/mechanic/synthesis/sim.py `STARTER`, `PLAIN7`, `SUPPORT`, `ROUTES`, `routeDeck`, `threeWays`, `grow`;
// synthesis 8.0, 16.1 and 16.6) into the probe pack's card kinds (mechanics/cage/cards.ts).
//
// A deck is a list in sim.py's order, the starter first, and a card's place in it is its uid's place in the fight: two
// decks of one size shuffle alike on one seed, as sim.py's do, so a route's deck and its halves differ from each other
// only in the slots their cards fill, and the plain decks of one size meet the same shuffles. The forks' comparisons
// rely on that.

import type { CardUid, Game, LegalAction, Observation } from "../../../packages/core/src/index.ts";
import type { Bot, Decision, PublicModel } from "../../../packages/sim/src/index.ts";
import { simOf } from "../../../packages/sim/src/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { KINDS, STARTER } from "../mechanics/cage/cards.ts";
import { ruleCtx } from "../mechanics/cage/data.ts";
import { cageOf } from "../mechanics/cage/index.ts";
import { cagePort } from "../mechanics/cage/port.ts";
import { holdPrice } from "../mechanics/cage/rules.ts";
import { CAGE } from "../mechanics/types.ts";

export type DeckCard = { readonly key: KindKey; readonly tier: number };

/** The seven plain decks' finds (sim.py `PLAIN7`): round 4's four, then three built round `SUPPORT` (8.0). */
export const PLAIN_KINDS = ["mix", "draw", "fright", "bars", "cover", "scares", "aimed"] as const;
export type PlainKind = (typeof PLAIN_KINDS)[number];

/** The plain finds a strong deck starts from (sim.py `SUPPORT`): a Read Me the Rules and two Take Covers. */
export const SUPPORT: readonly KindKey[] = ["read_rules", "take_cover", "take_cover"];

export const PLAIN7: Readonly<Record<PlainKind, readonly KindKey[]>> = {
  mix: ["found_you", "steel_bars", "take_cover", "read_rules", "lights_out", "lean_on_it", "jump_scare"],
  draw: ["found_you", "found_you", "steel_bars", "steel_bars", "take_cover", "read_rules", "read_rules"],
  fright: ["found_you", "found_you", "jump_scare", "jump_scare", "steel_bars", "steel_bars", "take_cover"],
  bars: ["found_you", "jump_scare", "steel_bars", "steel_bars", "steel_bars", "take_cover", "lean_on_it"],
  cover: [...SUPPORT, "found_you", "jump_scare", "take_cover", "lean_on_it"],
  scares: [...SUPPORT, "jump_scare", "steel_bars", "take_cover", "jump_scare"],
  aimed: [...SUPPORT, "jump_scare", "steel_bars", "found_you", "jump_scare"],
};

/**
 * The forks' two route decks (T3, T5: the Show and the Volume, sim.py `ROUTES`). A3 r1's contract (2026-12-17): the plan's
 * routes grew to six (types.ts `ROUTES`), and the forks, settled at T5 on these two, keep reading these two alone.
 */
export const DECK_ROUTES = ["show", "volume"] as const;
export type DeckRoute = (typeof DECK_ROUTES)[number];

/** Each route's two readers and two makers in its deck (8.1, 8.2; sim.py `ROUTES`, scalers and partners). */
export const ROUTE_CARDS: Readonly<Record<DeckRoute, { readonly readers: readonly KindKey[]; readonly makers: readonly KindKey[] }>> = {
  show: { readers: ["unboxing", "crowd_barrier"], makers: ["turn_it_up", "hype_man"] },
  volume: { readers: ["air_horn", "wall_of_sound"], makers: ["encore", "jump_scare"] },
};

/** Readers alone: these in the makers' places; makers alone: these in the readers' places (16.1; sim.py `threeWays`). */
export const IN_MAKERS_PLACES: readonly KindKey[] = ["found_you", "lean_on_it"];
export const IN_READERS_PLACES: readonly KindKey[] = ["found_you", "steel_bars"];

/** The plain deck with three Read Me the Rules (16.6, fork draw-back): its finds. */
export const DRAW3: readonly KindKey[] = ["read_rules", "read_rules", "read_rules", "found_you", "steel_bars", "take_cover", "jump_scare"];

/** The plain finds a deck of seventeen grows by to twenty-four, round and round (sim.py `grow`). */
export const GROW: readonly KindKey[] = ["found_you", "steel_bars", "take_cover", "read_rules", "jump_scare", "lean_on_it", "lights_out"];
/** What a route's deck of seventeen adds at twenty-four beside its four route cards again (sim.py `routeDeck`). */
export const ROUTE_AT_24: readonly KindKey[] = ["found_you", "steel_bars", "take_cover"];

/** The decks of seventeen, by name (and the starter): `plain-<kind>`, each route whole, its readers alone, its makers alone, and draw3. */
export const DECKS_17 = [
  ...PLAIN_KINDS.map((k) => `plain-${k}` as const),
  ...DECK_ROUTES.flatMap((r) => [r, `${r}-readers`, `${r}-makers`] as const),
  "draw3",
] as const;
export type Deck17 = (typeof DECKS_17)[number];
/** Every deck the forks can name: the starter, each deck of seventeen, and each grown to twenty-four (`<name>-24`). */
export type DeckName = "starter" | Deck17 | `${Deck17}-24`;
export const DECK_NAMES: readonly DeckName[] = ["starter", ...DECKS_17, ...DECKS_17.map((d) => `${d}-24` as const)];

/** The seven plain decks of seventeen. */
export const PLAIN_DECKS: readonly Deck17[] = PLAIN_KINDS.map((k) => `plain-${k}` as const);

/** A deck of seventeen's finds, after the starter. */
function finds17(name: Deck17): readonly KindKey[] {
  if (name === "draw3") return DRAW3;
  if (name.startsWith("plain-")) return PLAIN7[name.slice("plain-".length) as PlainKind];
  const [route, half] = name.split("-") as [DeckRoute, "readers" | "makers" | undefined];
  const { readers, makers } = ROUTE_CARDS[route];
  if (half === "readers") return [...SUPPORT, ...readers, ...IN_MAKERS_PLACES];
  if (half === "makers") return [...SUPPORT, ...IN_READERS_PLACES, ...makers];
  return [...SUPPORT, ...readers, ...makers];
}

/** A deck of twenty-four: a route's whole deck adds its four route cards again and three plain finds; every other grows by the plain finds (16.1). */
function finds24(name: Deck17): readonly KindKey[] {
  const seventeen = finds17(name);
  if ((DECK_ROUTES as readonly string[]).includes(name)) {
    const { readers, makers } = ROUTE_CARDS[name as DeckRoute];
    return [...seventeen, ...readers, ...makers, ...ROUTE_AT_24];
  }
  return [...seventeen, ...GROW];
}

/** A deck by name, every card at `tier` (the pack's starting tier): the starter's ten, then its finds. */
export function deckFor(name: string, tier: number): DeckCard[] {
  const base = name.endsWith("-24") ? name.slice(0, -"-24".length) : name;
  if (name !== "starter" && !(DECKS_17 as readonly string[]).includes(base)) throw new Error(`no deck "${name}": a deck is one of ${DECK_NAMES.join(", ")}`);
  const finds = name === "starter" ? [] : name.endsWith("-24") ? finds24(base as Deck17) : finds17(base as Deck17);
  return [...STARTER, ...finds].map((key) => {
    if (!(key in KINDS)) throw new Error(`no card kind "${key}" (mechanics/cage/cards.ts)`);
    return { key, tier };
  });
}

/** The size class a deck's shuffles are paired by: decks of one size meet the same shuffles on one seed. */
export const pairOf = (name: string): string => `cards-${deckFor(name, 0).length}`;

// ---- what the forks' own players read --------------------------------------------------------------------------------

/** Of these legal plays of one card, the one aimed at the loose thing nearest its nerve (the least nerve left, the first on the board on a tie); a card aimed at nothing has one. */
export function nearestPlay(obs: Observation, plays: readonly LegalAction[]): LegalAction {
  if (obs.screen.view !== "encounter") throw new Error("a play is chosen in a fight");
  const left = new Map(obs.screen.enemies.map((e, i) => [e.uid as number, [e.hp, i] as const]));
  const near = (l: LegalAction): readonly [number, number] => {
    const t = l.action.t === "play" ? l.action.target : null;
    return (t === null ? undefined : left.get(t as number)) ?? [Infinity, Infinity];
  };
  return [...plays].sort((a, b) => near(a)[0] - near(b)[0] || near(a)[1] - near(b)[1])[0]!;
}

/** The legal plays of one card of the hand. */
export const playsOf = (obs: Observation, card: CardUid): LegalAction[] => obs.legal.filter((l) => l.action.t === "play" && l.action.card === card);

/**
 * A choice inside a card (Give It Away puts a card of his hand back on the draw pile, Read Me the Rules discards some): the
 * last card of the hand, as sim.py's careless and slow players put it back (`payOwed`). Any other choice: the first the
 * engine lists.
 */
export function putBack(obs: Observation): LegalAction {
  const last = obs.screen.view === "encounter" ? obs.screen.hand.at(-1)?.uid : undefined;
  return obs.legal.find((l) => l.action.t === "chooseCard" && l.action.card === last) ?? obs.legal[0]!;
}

/** The turn's end with this payload, where it is legal. */
export const endWith = (obs: Observation, payload: string): LegalAction | undefined => obs.legal.find((l) => l.action.t === "endTurn" && l.action.payload === payload);

const decision = (l: LegalAction): Decision => ({ key: l.key, steps: 0, search: null });

// ---- the careless player ---------------------------------------------------------------------------------------------

/** He holds the door when it costs this much health or less (16.1; sim.py `CARELESS_HOLD`): a player's habit, not a target. */
export const CARELESS_HOLD = 7;

/** The health holding the door costs on this state of the fight (the cage's own reader, `holdPrice`). */
export function heldPrice(game: Game, model: PublicModel): number {
  const es = simOf(game, model.sample(0));
  return holdPrice(cageOf(es.enc.mech![CAGE]!), cagePort(es, null), ruleCtx(es));
}

/**
 * The careless player (16.1; sim.py `turnEverything`; LN156): every card in the order dealt, each aimed card at the
 * loose thing nearest its nerve, and the door held when it costs `CARELESS_HOLD` health or less: what a first-time
 * person does. A card the room refuses (A Hundred Days with the cage empty) stays in hand. It never keeps a card it can
 * play.
 */
export class Careless implements Bot {
  readonly name = "careless";
  private readonly game: Game;
  constructor(game: Game) {
    this.game = game;
  }

  reset(): void {}

  decide(obs: Observation, model: PublicModel): Decision {
    if (obs.screen.view !== "encounter") throw new Error("the careless player plays fights only");
    if (obs.screen.pending !== null) return decision(putBack(obs));
    for (const h of obs.screen.hand) {
      const plays = playsOf(obs, h.uid);
      if (plays.length > 0) return decision(nearestPlay(obs, plays));
    }
    const hold = endWith(obs, "hold");
    if (hold !== undefined && heldPrice(this.game, model) <= CARELESS_HOLD) return decision(hold);
    return decision(endWith(obs, "press") ?? obs.legal.find((l) => l.action.t === "endTurn") ?? obs.legal[0]!);
  }
}
