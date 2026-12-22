// What a run is made of. Everything here is plain JSON: a state is saved, copied and compared as it stands.

import type { Story } from "../story/state.ts";
import type { Dice } from "./dice.ts";

// ---------------------------------------------------------------------------
// Verbs in use: the one language of cards, artifacts, foes, docks and events.

export type Json = string | number | boolean | null | readonly Json[] | { readonly [key: string]: Json };

/** A verb with its numbers: `{ v: "gold", n: 15 }`. */
export type Use = { readonly v: string; readonly [param: string]: Json };

/** The numbers an artifact may bend, by name. The run reads its own; the fight is handed them all and reads its own. */
export type Rules = Record<string, number> & {
  /** Cards shown after a fight. */
  offer: number;
  /** What taking none of them pays. */
  passGold: number;
  passHull: number;
  /** What the crew repairs after every fight won. */
  crew: number;
  /** What shops ask, as a share of the printed price. */
  price: number;
  /** What a dock's repair gives, as a share of the usual. */
  repair: number;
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
  readonly build: string;
  /** What this card does that no other card does: for whoever adds the next one. */
  readonly job: string;
  /** It cannot be thrown out: somebody is coming back for it. */
  readonly bound?: true;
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

/** A thing to do at a dock. */
export type Berth<U extends Use = Use> = { readonly id: string; readonly does: readonly U[] };

export type Artifact<U extends Use = Use> = {
  readonly tier: Tier;
  /** What holds as long as it is held. */
  readonly always?: readonly U[];
  readonly when?: readonly Hook<U>[];
  readonly dock?: readonly Berth<U>[];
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

/** How the next fight begins, because of what was done at a stop. The first five are prices, the last two are gains. */
export type Begin = "tailed" | "wrongWay" | "cold" | "noBrakes" | "seen" | "deaf" | "late";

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

export type StopKind = "fight" | "hard" | "shop" | "dock" | "unknown" | "find" | "boss";

export type Stop = {
  readonly id: string;
  /** From 0, the first stop, to the boss's row. */
  readonly row: number;
  /** From the left. */
  readonly col: number;
  readonly kind: StopKind;
  /** The stops it leads to. */
  readonly next: readonly string[];
};

export type Chart = { readonly stops: readonly Stop[] };

// ---------------------------------------------------------------------------
// The run.

export type Difficulty = "regular" | "hard";

export type CardInDeck = { readonly uid: string; readonly id: string; level: number };

/** An artifact held, with what it counts. */
export type Held = { readonly id: string; readonly counts: Record<string, number> };

/** A card on offer, for taking or for sale. */
export type CardOffer = { readonly id: string; readonly level: number };

/** Something in a shop: its price before artifacts bend it, already halved when it is the one on sale. */
export type Ware<T> = T & { readonly price: number; readonly sale: boolean };

export type Shelf = {
  cards: Ware<CardOffer>[];
  artifacts: Ware<{ readonly id: string }>[];
  odd: Ware<{ readonly id: string }>[];
  /** What taking a card out of the deck costs here; null once it was done. */
  removal: number | null;
};

export type OfferFrom = "opening" | Rank | "find" | "event";

/** Something the player must answer before the run goes on. The first one is the page. */
export type Ask =
  | {
      readonly ask: "offer";
      readonly from: OfferFrom;
      /** Already in hand: the page only shows them. */
      readonly gold: number;
      /** What the crew has repaired. */
      readonly mended: number;
      readonly gained: string | null;
      /** One of these cards, or none; null when there is nothing to answer. */
      cards: readonly CardOffer[] | null;
      /** What taking none of the cards pays, or null when it pays nothing. */
      readonly pass: { readonly gold: number; readonly hull: number } | null;
      /** One of these artifacts, or none; null when there is nothing to answer. */
      artifacts: readonly string[] | null;
    }
  | {
      readonly ask: "pick";
      readonly why: PickWhy;
      /** How many cards are still to be picked. */
      left: number;
      /** Paid with the pick, never for looking. */
      readonly price: number;
      /** The player may go back without picking. */
      readonly back: boolean;
      /** For a dock's work: what else it does once the picks are made. Null for any other pick. */
      readonly rest: readonly Use[] | null;
    };

/** What happens to a card picked from the deck. */
export type PickWhy = "remove" | "upgrade" | "copy";

/** Where the ship is. */
export type Place =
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
  | { readonly at: "dock" }
  | { readonly at: "event"; readonly id: string }
  /** Between two acts. */
  | { readonly at: "seam" }
  | { readonly at: "end"; readonly won: boolean };

/** What the run did, for its last page. */
export type Tally = {
  /** Stops made, by the kind the chart showed; an unknown also counts as what it turned out to be, under `met`. */
  stops: Record<StopKind, number>;
  met: Record<"event" | "fight" | "shop" | "find", number>;
  won: Record<Rank, number>;
  turns: number;
  hullLost: number;
  hullMended: number;
  goldEarned: number;
  /** Gold spent, by what it was spent on. */
  goldSpent: Record<"cards" | "artifacts" | "odd" | "removal" | "events", number>;
  seen: Record<Sold, number>;
  taken: Record<Sold, number>;
  passed: number;
  removed: number;
  upgraded: number;
  /** The group that sank the ship. */
  sunkBy: string | null;
};

export type RunState = {
  readonly difficulty: Difficulty;
  readonly dice: Dice;
  /** From 1. */
  act: number;
  chart: Chart;
  /** The boss at the end of the chart, a group's id. */
  boss: string;
  /** The stops made in this act, in order. */
  path: string[];
  place: Place;
  asks: Ask[];
  hull: number;
  hullMax: number;
  gold: number;
  deck: CardInDeck[];
  artifacts: Held[];
  /** The chance in a hundred that the next card shown after a fight is a rare. */
  rare: number;
  /** Cards taken out at shops so far: each makes the next dearer. */
  removals: number;
  /** What the next fight begins with. `late` waits for the last boss. */
  begins: Begin[];
  /** Events still to come because a choice promised them, and the act it was made in: each is the first event of the next act. */
  promises: { readonly id: string; readonly act: number }[];
  /** Cards that were offered after a fight and not taken, the last first. */
  left: CardOffer[];
  /** What was chosen at each event, in order; null: driven past. */
  chosen: { readonly event: string; readonly choice: string | null }[];
  /** What was said and what was done, for the voices and the last pages; the rules never read it. Null: nobody listens. */
  story: Story | null;
  /** What this run has shown already: events and artifacts never repeat, groups not within an act. */
  shown: { events: string[]; artifacts: string[]; groups: string[] };
  /** The number of the next card to join the deck. */
  nextUid: number;
  tally: Tally;
};

// ---------------------------------------------------------------------------
// Acting.

/** One thing the player may do now. `key` is what a press sends. */
export type Act = { readonly key: string } & (
  | { readonly do: "sail"; readonly stop: string }
  | { readonly do: "take"; readonly card: string }
  | { readonly do: "pass" }
  | { readonly do: "hold"; readonly artifact: string }
  | { readonly do: "decline" }
  | { readonly do: "pick"; readonly uid: string }
  | { readonly do: "back" }
  | { readonly do: "buy"; readonly ware: "cards" | "artifacts" | "odd"; readonly id: string }
  | { readonly do: "remove" }
  | { readonly do: "berth"; readonly id: string }
  | { readonly do: "choose"; readonly id: string }
  | { readonly do: "leave" }
  | { readonly do: "on" }
  | { readonly do: "fight"; readonly key: string; readonly fight: unknown }
);

/** What a step did, for the page to play and the log to tell. */
export type RunEvent =
  | { readonly e: "stop"; readonly id: string; readonly kind: StopKind; readonly met: string }
  | { readonly e: "gold"; readonly n: number }
  | { readonly e: "hull"; readonly n: number }
  | { readonly e: "hullMax"; readonly n: number }
  | { readonly e: "card"; readonly what: "added" | "removed" | "upgraded"; readonly uid: string; readonly id: string; readonly level: number }
  | { readonly e: "artifact"; readonly id: string }
  /** An artifact did something. */
  | { readonly e: "spoke"; readonly id: string; readonly on: string }
  | { readonly e: "fightBegun"; readonly group: string; readonly rank: Rank }
  | { readonly e: "fightWon"; readonly group: string; readonly rank: Rank; readonly turns: number }
  | { readonly e: "fight"; readonly event: unknown }
  | { readonly e: "act"; readonly act: number }
  | { readonly e: "voice"; readonly who: string; readonly says: string }
  | { readonly e: "end"; readonly won: boolean };

export type Stepped = {
  readonly ok: true;
  readonly state: RunState;
  readonly events: readonly RunEvent[];
  /** It showed something that was hidden: undo stops here. */
  readonly reveals: boolean;
};
export type Refused = { readonly ok: false; readonly why: string };
