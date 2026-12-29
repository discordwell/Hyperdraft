// The book of a game: everything the run's rules are given. Content fills it in; the rules never import content.
//
// First what every run needs. Then the parts a game may take: what it leaves out, it does not have, and no page speaks
// of it. Then what a game brings in a part's stead: places and asks of its own, made the way the parts are (parts/).

import type { Die } from "./dice.ts";
import type { FightDoor, FightResult } from "./fight-door.ts";
import type { Hands } from "./run-verbs.ts";
import type { Act, Artifact, Ask, Begin, Card, CardInDeck, Chart, Difficulty, Game, Group, Happening, Its, Oddity, Place, Rank, RestOffer, RunState, Sold, Stop, StopKind, Use } from "./types.ts";
import type { Tongue } from "./verbs.ts";
import type { Doing } from "./work.ts";

type Range = readonly [number, number];
type By<K extends string, T> = Readonly<Record<K, T>>;
/** A key that a game owes once it says the thing in its `Game`, and may leave out otherwise. */
type Owes<G extends Game, K extends keyof Game, T> = G extends { readonly [k in K]: unknown } ? T : Partial<T>;

export type Book<G extends Game = {}> = Needed<G>
  & Owes<G, "gold", { readonly gold: { readonly start: number; readonly won: By<Rank, Range> } }>
  /** What it keeps in the state as a run begins. */
  & Owes<G, "own", { own(): Its<G, "own", unknown> }>
  /** What coming to a stop does, for each kind of stop that is its own; usually it sets the place. */
  & Owes<G, "stop", { readonly stops: By<Its<G, "stop">, (w: Doing<G>) => void> }>
  & Owes<G, "place", { readonly places: { readonly [K in Its<G, "place", { at: never }>["at"]]: PageRules<Extract<Its<G, "place">, { at: K }>, G> } }>
  & Owes<G, "ask", { readonly asks: { readonly [K in Its<G, "ask", { ask: never }>["ask"]]: PageRules<Extract<Its<G, "ask">, { ask: K }>, G> } }>
  /** What its own verbs act with. */
  & Owes<G, "hands", { hands(w: Doing<G>): Its<G, "hands", {}> }>;

type Needed<G extends Game> = {
  readonly tongue: Tongue<Hands<Begin<G>> & Its<G, "hands", {}>>;
  readonly cards: By<string, Card>;
  /** The deck a run starts with, card ids. */
  readonly starter: readonly string[];
  /** Who can be fought. */
  readonly groups: By<string, Group>;
  readonly door: FightDoor;
  readonly map: MapOf<G>;
  readonly numbers: {
    readonly acts: number;
    /** What a run starts with. */
    readonly health: number;
    /** What artifacts bend, before any does, and whatever numbers the fight wants. Of the run's own, `offer` and `mends` are 0 where they are left out, and the shares 1. */
    readonly rules?: By<string, number>;
    /** What the difficulties differ in; everything else is one set of numbers. Both are asked for because every page of the yard, and every player that tries one, begins runs on both. */
    readonly foeHits: By<Difficulty, number>;
    /** The share of the missing health mended between acts. */
    readonly mend?: By<Difficulty, number>;
  };

  // The parts.

  /** Cards to choose from after a fight. */
  readonly offers?: Offers;
  readonly artifacts?: By<string, Artifact>;
  readonly prizes?: Prizes;
  readonly shop?: Shop;
  /** What every rest offers, one of them each time. */
  readonly rest?: readonly RestOffer[];
  readonly events?: By<string, Happening>;
  /** What an unknown stop turns out to be, against each other: `event`, or any other kind of stop. No event comes twice, but where nothing else is left to come. */
  readonly unknown?: Readonly<Partial<Record<StopKind<G> | "event", number>>>;
  /** Ways to begin a fight that wait for a boss: an act's, or the last. */
  readonly waits?: Readonly<Partial<Record<Begin<G>, "boss" | "last">>>;

  // The game's own.

  /** Comes before the first stop. */
  begin?(w: Doing<G>): void;
  /** Comes with every stop come to, an act's last too, before anything there is met: for what a game counts from stop to stop. */
  came?(w: Doing<G>): void;
  /** Comes with every card that leaves the deck for good, the card as it was: for a game that goes on showing it. */
  parted?(w: Doing<G>, card: CardInDeck): void;
  /** Comes with every fight won but the last, beside what the parts pay. */
  won?(w: Doing<G>, fight: { readonly rank: Rank; readonly group: string; readonly result: FightResult }): void;
  /** Comes with the last fight won, which pays nothing: for what the page a run ends on tells of it. */
  last?(w: Doing<G>, fight: { readonly group: string; readonly result: FightResult }): void;
};

/** One kind of page, for a place or for an ask: what can be done there, and what one of those acts does. */
export type PageRules<At, G extends Game = {}> = {
  /** Never nothing: a run stands still where nothing can be done. */
  legal(book: Book<G>, s: RunState<G>, at: At): readonly Act<G>[];
  act(w: Doing<G>, a: Act<G>, at: At): void;
  /** What the page shows. Absent: the place or the ask as it stands. `can`: the keys that can be pressed. */
  see?(book: Book<G>, s: RunState<G>, at: At, can: ReadonlySet<string>): unknown;
};
export type PlacePage<K extends Place["at"]> = PageRules<Extract<Place, { at: K }>>;
export type AskPage<K extends Ask["ask"]> = PageRules<Extract<Ask, { ask: K }>>;

/** A map: `rows` (parts/rows.ts) makes one of rows of stops; a game may bring another. */
export type MapOf<G extends Game = {}> = {
  /** Every kind of stop it lays; the boss's goes without saying. */
  readonly kinds: readonly StopKind<G>[];
  draw(d: Die, act: number): Chart<StopKind<G>>;
  /** The stops that can be gone to now. */
  ahead(s: Pick<RunState<G>, "chart" | "path" | "own">): readonly Stop<StopKind<G>>[];
};

export type Offers = {
  /** In a hundred cards after a fight that are no rares, how many are uncommon. */
  readonly uncommon: By<"fight" | "hard", number>;
  /** The chance in a hundred that a card after a fight is a rare: where it starts, what each card shown adds, what a hard fight adds. */
  readonly rare: { readonly start: number; readonly climb: number; readonly hard: number };
  /** What the cards after an act's boss are, and of the nearest rarity where the pool holds too few; absent, none are offered there. */
  readonly boss?: Sold;
  /** Whether the cards after a boss are each of another build, as far as there are so many: the great reward of an act is never three of what a deck has no use for. */
  readonly apart?: true;
  /** What the first offer of a run is dealt from, each card of another build: what a deck here can be about, before anything is taken. Absent, it is like every other. */
  readonly first?: readonly string[];
  /** From so many cards of one build on, one at least of those offered after a fight is of the build the deck holds most of; absent, always of one it holds least of. */
  readonly leans?: number;
  /** The share of offered cards that come upgraded, by act. */
  readonly upgraded: readonly number[];
  /** How many cards passed by are remembered, for the verb `salvage`. */
  readonly remembers?: number;
};

/** Where artifacts come from beside a shop and an event. What is left out gives none. */
export type Prizes = {
  /** How many lie there to choose one of: before the first stop, after a boss, at a `find`. */
  readonly opening?: number;
  readonly boss?: number;
  readonly find?: number;
  /** Every hard fight won gives one, and it is taken up at once. */
  readonly hard?: true;
  /** What comes in place of one once a run has them all. */
  readonly instead?: readonly Use[];
};

/** A shop takes gold. What it does not sell is left out. */
export type Shop = {
  readonly price: {
    readonly card: By<Sold, number>;
    readonly artifact?: number;
    /** How far a price strays either way. */
    readonly vary: number;
    /** What the one ware on sale costs, as a share. */
    readonly sale: number;
  };
  /** How many of each it lays out. */
  readonly shelf: By<Sold, number> & {
    /** Cards of the build the deck holds most of, and how likely each rarity is; the first stands in where the deck has no build. */
    readonly build?: { readonly n: number; readonly odds: Readonly<Partial<Record<Sold, number>>> };
    readonly artifacts?: number;
    readonly odd?: number;
  };
  readonly odd?: By<string, Oddity>;
  /** Taking a card out, and what each time adds to the next. */
  readonly removal?: { readonly price: number; readonly more: number };
};
