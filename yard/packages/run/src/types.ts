// What a run is made of. Everything here is plain JSON: a state is saved, copied and compared as it stands.

import type { Dice } from "./dice.ts";

/** The form a state is saved in, for an engine's `schema`: a run saved in another is refused and never misread. */
export const SCHEMA = 2;
/** The same, for a game that counts it into its content's hash. */
export const FORM = `run ${SCHEMA}`;

// ---------------------------------------------------------------------------
// What a game adds.

/**
 * What a game adds to the types of its run. It is said once, `type Mine = { gold: true; own: Hold; stop: "port" }`, and
 * goes with every type that takes it: `Book<Mine>`, `RunState<Mine>`. What is left out the game does not have.
 */
export type Game = {
  /** What it keeps in the state for its own rules or its story. The run carries it and never reads it. */
  readonly own?: unknown;
  /** There is gold. */
  readonly gold?: true;
  /** How a fight can begin, because of what was done at a stop. */
  readonly begin?: string;
  /** Kinds of stop of its own, and the places, asks, acts, events and pages that come with them. */
  readonly stop?: string;
  readonly place?: { readonly at: string };
  readonly ask?: { readonly ask: string };
  readonly act?: { readonly do: string };
  readonly event?: { readonly e: string };
  readonly page?: { readonly at: string } | { readonly ask: string };
  /** What its own verbs act with, beside the run's `Hands`. */
  readonly hands?: object;
};
export type Its<G extends Game, K extends keyof Game, Else = never> = G extends { readonly [k in K]: infer T } ? T : Else;
export type Begin<G extends Game = {}> = Its<G, "begin", string>;
type Purse<G extends Game> = G extends { readonly gold: true } ? { gold: number } : { gold?: number };

// ---------------------------------------------------------------------------
// Verbs in use: the one language of cards, artifacts, foes, rests and events.

export type Json = string | number | boolean | null | readonly Json[] | { readonly [key: string]: Json };

/** A verb with its numbers: `{ v: "gold", n: 15 }`. */
export type Use = { readonly v: string; readonly [param: string]: Json };

/** The numbers an artifact may bend, by name. The run reads its own; the fight is handed them all and reads its own. */
export type Rules = Record<string, number> & {
  /** Cards shown after a fight. */
  offer: number;
  /** What every fight won mends. */
  mends: number;
  /** What shops ask, as a share of the printed price. */
  price: number;
  /** What mending at a rest gives, as a share of the usual. */
  rest: number;
  /** What foes' hits do, as a share of Hard's. */
  foeHits: number;
};

// ---------------------------------------------------------------------------
// Content: what a card, an artifact, a foe group, an event is. No names and no sentences: those are found by id.

export type Rarity = "starter" | "common" | "uncommon" | "rare" | "curse";
/** The rarities a card can be offered at. */
export type Sold = "common" | "uncommon" | "rare";

export type Face<U extends Use = Use> = {
  /** Null: it cannot be played. */
  readonly cost: number | null;
  readonly does: readonly U[];
};

export type Card<U extends Use = Use> = Face<U> & {
  readonly rarity: Rarity;
  /** The deck it belongs in: an offer shows one of what the deck has least of, or most of (`offers.leans`). */
  readonly build: string;
  /** What this card does that no other card does: for whoever adds the next one. */
  readonly job?: string;
  /** It cannot be thrown out: somebody is coming back for it. */
  readonly bound?: true;
  /** A second one of it does nothing: whoever has one in the deck is offered no other, and sold none. */
  readonly single?: true;
  /** Each upgrade in turn: what it changes of the face before it. */
  readonly up: readonly Partial<Face<U>>[];
};

/** `opening` is offered before the first stop, `boss` after a boss, `event` only by the event that names it; `plain` everywhere else. */
export type Tier = "opening" | "plain" | "boss" | "event";

export type Hook<U extends Use = Use, On extends string = string> = {
  readonly on: On;
  /** Only every so many times; absent, each time. An artifact counts a moment once, whatever waits for it. */
  readonly every?: number;
  readonly does: readonly U[];
};

/** One thing a rest offers. */
export type RestOffer<U extends Use = Use> = { readonly id: string; readonly does: readonly U[]; /** Offered only to whoever has all their health, for whom there is nothing to mend. */ readonly only?: "whole" };

export type Artifact<U extends Use = Use> = {
  readonly tier: Tier;
  /** What holds as long as it is held. */
  readonly always?: readonly U[];
  readonly when?: readonly Hook<U>[];
  /** What it adds to every rest. */
  readonly rest?: readonly RestOffer<U>[];
};

export type Rank = "fight" | "hard" | "boss";

export type Group = {
  readonly act: number;
  readonly rank: Rank;
  /** Mild enough to be an act's first stop. */
  readonly soft?: boolean;
  /** Foe ids, which only the fight reads. */
  readonly foes: readonly string[];
};

export type Choice<U extends Use = Use> = { readonly id: string; readonly price: readonly U[]; readonly gain: readonly U[] };

export type Happening<U extends Use = Use> = {
  /** The acts it comes in; absent, all. */
  readonly acts?: readonly number[];
  /** The event that promised it: it comes for that promise and never by itself. */
  readonly after?: string;
  readonly choices: readonly Choice<U>[];
};

/** Something only shops have. */
export type Oddity<U extends Use = Use> = { readonly price: number; readonly does: readonly U[] };

// ---------------------------------------------------------------------------
// The chart of an act.

/** `unknown`: what it is shows on arrival. `find`: an artifact lies there. */
export type StopKind<G extends Game = {}> = "fight" | "hard" | "shop" | "rest" | "unknown" | "find" | "boss" | Its<G, "stop">;

export type Stop<K extends string = StopKind> = {
  readonly id: string;
  /** Where it stands on the chart: with rows, from 0 to the boss's, and from the left. A map of another form may put it anywhere. */
  readonly row: number;
  readonly col: number;
  readonly kind: K;
  /** The stops it leads to. */
  readonly next: readonly string[];
  /** Who stands there, a group's id, where the chart itself says so; absent, it is rolled on arrival. */
  readonly group?: string;
  /** What else a map of the game's own puts on it. All of it is in sight. */
  readonly more?: Json;
};

export type Chart<K extends string = StopKind> = { readonly stops: readonly Stop<K>[] };

// ---------------------------------------------------------------------------
// The run.

export type Difficulty = "regular" | "hard";

export type CardInDeck = { readonly uid: string; readonly id: string; level: number };

/** An artifact held, with what it counts. */
export type Held = { readonly id: string; readonly counts: Record<string, number> };

/** A card on offer, for taking or for sale. */
export type CardOffer = { readonly id: string; readonly level: number };

/** Something in a shop: its price before artifacts bend it, already cut when it is the one on sale. */
export type Ware<T> = T & { readonly price: number; readonly sale: boolean };

export type Shelf = {
  cards: Ware<CardOffer>[];
  artifacts: Ware<{ readonly id: string }>[];
  odd: Ware<{ readonly id: string }>[];
  /** What taking a card out of the deck costs here; null where it is not to be had, or was done. */
  removal: number | null;
};

export type OfferFrom = "opening" | Rank | "find" | "event";

export type OfferAsk = {
  readonly ask: "offer";
  readonly from: OfferFrom;
  /** Already in hand: the page only shows them. */
  readonly gold: number;
  /** What the won fight has mended. */
  readonly mended: number;
  readonly gained: string | null;
  /** One of these cards, or none; null when there is nothing to answer. */
  cards: readonly CardOffer[] | null;
  /** One of these artifacts, or none; null when there is nothing to answer. */
  artifacts: readonly string[] | null;
};

export type PickAsk = {
  readonly ask: "pick";
  readonly why: PickWhy;
  /** Of a card that goes: another one, by chance, takes its place. */
  readonly another?: true;
  /** How many cards are still to be picked. */
  left: number;
  /** Paid with the pick, never for looking. */
  readonly price: number;
  /** The player may go back without picking. */
  readonly back: boolean;
  /** At a rest: what else its offer does once the picks are made. Null for any other pick. */
  readonly then: readonly Use[] | null;
};

/** Something the player must answer before the run goes on. The first one is the page. */
export type Ask<G extends Game = {}> = OfferAsk | PickAsk | Its<G, "ask">;

/** What happens to a card picked from the deck. */
export type PickWhy = "remove" | "upgrade" | "copy";

/** Where the player is. */
export type Place<G extends Game = {}> =
  | { readonly at: "chart" }
  | {
      readonly at: "fight";
      readonly rank: Rank;
      readonly group: string;
      /** What winning also brings, for a fight that was an event's price. */
      then: readonly Use[];
      /** The fight's own state, which only the fight reads. */
      fight: unknown;
    }
  | { readonly at: "shop"; readonly shelf: Shelf }
  | { readonly at: "rest" }
  | { readonly at: "event"; readonly id: string }
  /** Between two acts. */
  | { readonly at: "seam" }
  | { readonly at: "end"; readonly won: boolean }
  | Its<G, "place">;

/** What the run did, for its last page. */
export type Tally<G extends Game = {}> = {
  /** Stops made, by the kind the chart showed; an unknown also counts as what it turned out to be, under `met`. */
  stops: Record<StopKind<G>, number>;
  met: Record<Exclude<StopKind<G>, "unknown"> | "event", number>;
  won: Record<Rank, number>;
  turns: number;
  healthLost: number;
  healthMended: number;
  goldEarned: number;
  /** Gold spent, by what it was spent on. */
  goldSpent: Record<"cards" | "artifacts" | "odd" | "removal" | "events", number>;
  seen: Record<Sold, number>;
  taken: Record<Sold, number>;
  passed: number;
  removed: number;
  upgraded: number;
  /** The group the run was lost to. */
  lostTo: string | null;
};

export type RunState<G extends Game = {}> = Purse<G> & {
  readonly difficulty: Difficulty;
  readonly dice: Dice;
  /** From 1. */
  act: number;
  chart: Chart<StopKind<G>>;
  /** The boss at the end of the chart, a group's id; empty on a chart that has none. */
  boss: string;
  /** The stops made in this act, in order. */
  path: string[];
  place: Place<G>;
  asks: Ask<G>[];
  health: number;
  healthMax: number;
  deck: CardInDeck[];
  artifacts: Held[];
  /** The chance in a hundred that the next card shown after a fight is a rare. */
  rare: number;
  /** Cards taken out at shops so far: each makes the next dearer. */
  removals: number;
  /** What the next fight begins with, but for those that wait for a boss (`Book.waits`). */
  begins: Begin<G>[];
  /** Events still to come because a choice promised them, and the act it was made in: each is the first event of the next act. */
  promises: { readonly id: string; readonly act: number }[];
  /** Cards that were offered after a fight and not taken, the last first. */
  left: CardOffer[];
  /** What was chosen at each event, in order; null: passed by. */
  chosen: { readonly event: string; readonly choice: string | null }[];
  /** The game's own; null where it keeps nothing. */
  own: Its<G, "own", unknown>;
  /** What this run has shown already, and shows again only when nothing else is left; groups within an act. */
  shown: { events: string[]; artifacts: string[]; groups: string[] };
  /** The number of the next card to join the deck. */
  nextUid: number;
  tally: Tally<G>;
  /** Cards that are among the first ones offered (`newRun`). */
  readonly meets?: readonly string[];
};

// ---------------------------------------------------------------------------
// Acting.

/** One thing the player may do now. `key` is what a press sends. */
export type Act<G extends Game = {}> = { readonly key: string } & (
  | { readonly do: "go"; readonly stop: string }
  | { readonly do: "take"; readonly card: string }
  | { readonly do: "pass" }
  | { readonly do: "hold"; readonly artifact: string }
  | { readonly do: "decline" }
  | { readonly do: "pick"; readonly uid: string }
  | { readonly do: "back" }
  | { readonly do: "buy"; readonly ware: "cards" | "artifacts" | "odd"; readonly id: string }
  | { readonly do: "remove" }
  | { readonly do: "rest"; readonly id: string }
  | { readonly do: "choose"; readonly id: string }
  | { readonly do: "leave" }
  | { readonly do: "on" }
  | { readonly do: "fight"; readonly key: string; readonly fight: unknown }
  | Its<G, "act">
);

/** What a step did, for the page to play and the log to tell. */
export type RunEvent<G extends Game = {}> =
  | { readonly e: "stop"; readonly id: string; readonly kind: StopKind<G>; readonly met: string }
  | { readonly e: "gold"; readonly n: number }
  | { readonly e: "health"; readonly n: number }
  | { readonly e: "healthMax"; readonly n: number }
  | { readonly e: "card"; readonly what: "added" | "removed" | "upgraded"; readonly uid: string; readonly id: string; readonly level: number }
  | { readonly e: "artifact"; readonly id: string }
  /** An artifact did something. */
  | { readonly e: "spoke"; readonly id: string; readonly on: string }
  | { readonly e: "fightBegun"; readonly group: string; readonly rank: Rank }
  | { readonly e: "fightWon"; readonly group: string; readonly rank: Rank; readonly turns: number }
  | { readonly e: "fight"; readonly event: unknown }
  | { readonly e: "act"; readonly act: number }
  | { readonly e: "end"; readonly won: boolean }
  | Its<G, "event">;

export type Stepped<G extends Game = {}> = {
  readonly ok: true;
  readonly state: RunState<G>;
  readonly events: readonly RunEvent<G>[];
  /** It showed something that was hidden: undo stops here. */
  readonly reveals: boolean;
};
export type Refused = { readonly ok: false; readonly why: string };
