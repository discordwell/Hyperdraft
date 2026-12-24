// The forks' decks and the forks' own players (bible/forks.json `population` and `player`). The decks are the T3
// simulation's (docs/yard/last-train/mechanic/synthesis.md 8.1 and 13; its `modes.mjs` REF and ROUTES), on the probe
// pack's kinds: the starter; a reference deck an act, at that act's flatcars; each route's payoff and partners; the
// twins forks read a card against (the Ash deck with Rivet Guns, the plain deck with a Cowcatcher); the plain deck with
// none, one and two copies of a draw card. Two players are the forks' own: the train-only player (fork town: lays every
// attack, plays only Block) and the highball player (fork hopper: the reference player made to highball each turn it
// can pay for).

import type { Game, GameState, LegalAction, Observation } from "../../../packages/core/src/index.ts";
import { legalAction, step } from "../../../packages/core/src/index.ts";
import type { Bot, Decision, PublicModel } from "../../../packages/sim/src/index.ts";
import type { BerthOn, CardKey } from "../content/keys.ts";
import { STARTER } from "../content/keys.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { parsePayload, payloadOf } from "../mechanics/train/payload.ts";
import type { TrainState } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";

// ---- the decks --------------------------------------------------------------------------------------------------------

/** The reference decks an act grows into (modes.mjs A1, A2, A3). */
const ACT1: readonly CardKey[] = [...STARTER, "coal_shovel", "steam_hammer", "rivet_gun", "salvage_crew"];
const ACT2: readonly CardKey[] = [...ACT1, "coal_shovel", "runaway_boiler", "double_shift", "mail_car", "cowcatcher"];
const ACT3: readonly CardKey[] = [...ACT2, "steam_hammer", "dining_car", "coupling_rod", "firebox_blast"];

/** Each route: its payoff and the partners that feed it (modes.mjs ROUTES; synthesis 8.1). */
const ROUTE_DECKS = {
  firebox: [...STARTER, "steam_hammer", "steam_hammer", "firebox_blast", "coal_shovel", "coal_shovel", "runaway_boiler", "bellows"],
  works: [...STARTER, "flywheel", "flywheel", "dead_mans_switch", "double_shift", "coupling_rod", "cut_loose", "rivet_gun"],
  dining: [...STARTER, "whistle_stop", "whistle_stop", "salvage_crew", "dining_car", "mail_car", "rivet_gun", "rivet_gun"],
  ash: [...STARTER, "ash_hopper", "ash_hopper", "open_her_up", "clinkers_rake", "rivet_gun", "rivet_gun"],
} as const satisfies Readonly<Record<string, readonly CardKey[]>>;

/** A plain deck with no card that draws: the base the stacking fork adds copies to (synthesis 8.2). */
const PLAIN: readonly CardKey[] = [...STARTER, "coal_shovel", "steam_hammer", "rivet_gun", "cowcatcher", "hot_box", "bellows"];

const swap = (deck: readonly CardKey[], from: CardKey, to: CardKey): CardKey[] => deck.map((c) => (c === from ? to : c));
const plus = (deck: readonly CardKey[], card: CardKey, n: number): CardKey[] => [...deck, ...Array.from({ length: n }, () => card)];

export const DECKS = {
  starter: [...STARTER],
  act1: ACT1,
  act2: ACT2,
  act3: ACT3,
  ...ROUTE_DECKS,
  "ash-rivets": swap(ROUTE_DECKS.ash, "ash_hopper", "rivet_gun"),
  "act2-armour": [...ACT2, "armour_plate"],
  "act2-cowcatcher": [...ACT2, "cowcatcher"],
  plain: PLAIN,
  "crew-1": plus(PLAIN, "salvage_crew", 1),
  "crew-2": plus(PLAIN, "salvage_crew", 2),
  "mail-1": plus(PLAIN, "mail_car", 1),
  "mail-2": plus(PLAIN, "mail_car", 2),
  "plain-stop": plus(PLAIN, "whistle_stop", 1),
  "crew-1-stop": plus(plus(PLAIN, "salvage_crew", 1), "whistle_stop", 1),
  "crew-2-stop": plus(plus(PLAIN, "salvage_crew", 2), "whistle_stop", 1),
  "mail-1-stop": plus(plus(PLAIN, "mail_car", 1), "whistle_stop", 1),
  "mail-2-stop": plus(plus(PLAIN, "mail_car", 2), "whistle_stop", 1),
} as const satisfies Readonly<Record<string, readonly CardKey[]>>;

export type DeckName = keyof typeof DECKS;
export const DECK_NAMES = Object.keys(DECKS) as DeckName[];

/** The deck's cards at the starter's tier. */
export const deckFor = (name: DeckName): readonly CardKey[] => DECKS[name];

/** The flatcars a reference deck plays at, by act (modes.mjs REF): the train the chart gives by then. */
export const ACT_FLATCARS: Readonly<Record<1 | 2 | 3, number>> = { 1: 4, 2: 5, 3: 6 };

/** The decks of an act: its reference deck and the four routes (fork town's "Act 2 decks"). */
export const ACT_DECKS = (act: 1 | 2 | 3): readonly DeckName[] => [act === 1 ? "act1" : act === 2 ? "act2" : "act3", "firebox", "works", "dining", "ash"];

/** The size class a deck's shuffles are paired by: decks of one size meet the same shuffles on one seed. */
export const pairOf = (name: DeckName): string => `cards-${DECKS[name].length}`;

// ---- payback's examples (LN280's first number) ------------------------------------------------------------------------

/**
 * The example cards and what each stands beside (modes.mjs CONTEXT, fitted to a card on each of the Berth's three carriages): the cars it needs to show
 * its worth, on flatcars 1 to 3 from the start, and the flatcar it is laid on. The owner's eight, the starter's two, and
 * the jade cars fork dining-car reads beside Dining Car.
 */
export const PAYBACK: Readonly<Partial<Record<CardKey, { readonly berths: Readonly<Partial<Record<BerthOn, CardKey>>>; readonly slot: number }>>> = {
  headbutt: { berths: {}, slot: 1 },
  brace: { berths: {}, slot: 1 },
  coal_shovel: { berths: { berth_2: "steam_hammer" }, slot: 1 },
  steam_hammer: { berths: { berth_1: "coal_shovel" }, slot: 2 },
  salvage_crew: { berths: { berth_1: "rivet_gun", berth_3: "rivet_gun" }, slot: 2 },
  double_shift: { berths: { berth_1: "rivet_gun" }, slot: 2 },
  dead_mans_switch: { berths: { berth_1: "rivet_gun", berth_2: "coal_shovel", berth_3: "steam_hammer" }, slot: 4 },
  runaway_boiler: { berths: { berth_1: "coal_shovel", berth_3: "steam_hammer" }, slot: 2 },
  dining_car: { berths: {}, slot: 1 },
  coupling_rod: { berths: { berth_1: "rivet_gun", berth_3: "coal_shovel" }, slot: 2 },
  mail_car: { berths: {}, slot: 1 },
  pressure_valve: { berths: { berth_1: "coal_shovel", berth_2: "coal_shovel" }, slot: 3 },
};
export const PAYBACK_CARDS = Object.keys(PAYBACK) as CardKey[];

/** The jade cars fork dining-car reads Dining Car beside. */
export const JADE: readonly CardKey[] = ["dining_car", "salvage_crew", "mail_car", "pressure_valve"];

// ---- the forks' own players -------------------------------------------------------------------------------------------

const decision = (l: LegalAction): Decision => ({ key: l.key, steps: 0, search: null });

const trainIn = (state: GameState): TrainState | null => (state.screen.screen === "encounter" ? ((state.screen.enc.mech?.[TRAIN] as TrainState | undefined) ?? null) : null);

/** The cards that give Daisy Block when played, and nothing else she plays (the train-only player's hand). */
export const GUARDS: ReadonlySet<string> = new Set(Object.entries(KINDS).filter(([, k]) => !k.attack && k.played[0].some((a) => a.do === "block")).map(([key]) => key));

/**
 * The train-only player (fork town; LN285): every attack in hand laid on a free flatcar, in hand order, as many as the
 * energy pays for; with what is left, the guards played, cheapest first; never a highball. A choice the engine opens is
 * answered by its first offer.
 */
export class TrainOnly implements Bot {
  readonly name = "train-only";
  private readonly game: Game;
  constructor(game: Game) {
    this.game = game;
  }

  reset(): void {}

  decide(obs: Observation, model: PublicModel): Decision {
    if (obs.screen.view !== "encounter") throw new Error("the train-only player plays fights only");
    if (obs.screen.pending !== null) return decision(obs.legal[0]!);
    const state = model.sample(0);
    const lays = this.lays(obs, state);
    const end = legalAction(this.game, state, `endTurn:${payloadOf({ lays, lever: "end" })}`);
    const { hand, energy } = obs.screen;
    const reserve = lays.reduce((n, l) => n + Math.max(1, hand.find((h) => (h.uid as number) === l.card)?.cost ?? 1), 0);
    const guard = [...hand]
      .filter((h) => GUARDS.has(h.card as string) && (h.cost ?? 0) + reserve <= energy)
      .sort((a, b) => (a.cost ?? 0) - (b.cost ?? 0))
      .flatMap((h) => obs.legal.filter((l) => l.action.t === "play" && (l.action.card as number) === (h.uid as number)))[0];
    if (guard !== undefined) return decision(guard);
    return decision(end ?? obs.legal.find((l) => l.action.t === "endTurn" && l.action.payload === "") ?? obs.legal[0]!);
  }

  /** The attacks in hand on the free flatcars, as many as the end of the turn takes. */
  private lays(obs: Observation, state: GameState): { card: number; flatcar: number }[] {
    if (obs.screen.view !== "encounter") return [];
    const s = trainIn(state);
    if (s === null) return [];
    const taken = new Set(Object.keys(s.cars).map(Number));
    const free = Array.from({ length: s.flatcars }, (_, i) => i + 1).filter((f) => !taken.has(f));
    const attacks = obs.screen.hand.filter((h) => KINDS[h.card as CardKey]?.attack === true);
    const lays = attacks.slice(0, free.length).map((h, i) => ({ card: h.uid as number, flatcar: free[i]! }));
    // As many as the end takes: the last dropped until the energy pays for the rest.
    while (lays.length > 0 && legalAction(this.game, state, `endTurn:${payloadOf({ lays, lever: "end" })}`) === null) lays.pop();
    return lays;
  }
}

/**
 * The highball player (fork hopper; the T3 referee's finding 7): the reference player, made to highball each turn it
 * can pay for: its plain end of the turn with the highball added where the energy left pays for it, and a play that would
 * leave too little for the highball given up for the highball now. T5 r1 fixer: made to highball only with what the
 * reference player left, it highballed on no turn of a traced Ash fight, as the reference player spends every energy.
 */
export class Highballer implements Bot {
  readonly name: string;
  private readonly game: Game;
  private readonly inner: Bot;
  constructor(game: Game, inner: Bot) {
    this.game = game;
    this.inner = inner;
    this.name = `${inner.name}+highball`;
  }

  reset(): void {
    this.inner.reset();
  }

  decide(obs: Observation, model: PublicModel): Decision {
    const d = this.inner.decide(obs, model);
    if (obs.screen.view !== "encounter" || obs.screen.pending !== null) return d;
    const state = model.sample(0);
    const highball = (s: GameState, lays: readonly { readonly card: number; readonly flatcar: number }[]): LegalAction | null => legalAction(this.game, s, `endTurn:${payloadOf({ lays, lever: "highball" })}`);
    if (!d.key.startsWith("endTurn:")) {
      const cars = state.screen.screen === "encounter" ? Object.keys((state.screen.enc.mech?.[TRAIN] as unknown as TrainState | undefined)?.cars ?? {}).length : 0;
      const now = cars === 0 ? null : highball(state, []);
      const play = legalAction(this.game, state, d.key);
      if (now === null || play === null) return d;
      const after = step(this.game, state, play.action);
      return after.ok && after.state.screen.screen === "encounter" && highball(after.state, []) === null ? { ...d, key: now.key } : d;
    }
    const w = parsePayload(d.key.slice("endTurn:".length));
    if (w === null || w.lever !== "end") return d;
    const hb = highball(state, w.lays);
    return hb === null ? d : { ...d, key: hb.key };
  }
}
