// The book of a game: everything the run's rules are given. Content fills it in; the rules never import content.

import type { FightDoor } from "./fight-door.ts";
import type { Hands } from "./run-verbs.ts";
import type { Arm, Card, CardInDeck, DealKind, Difficulty, Foe, Group, Person, Rank, Rules, Salvage, Shown, Signal, StopKind, Trader } from "./types.ts";
import type { Tongue } from "./verbs.ts";

export type Range = readonly [number, number];

export type Numbers = {
  readonly acts: number;
  readonly start: { readonly blood: number; readonly racks: number; readonly containers: number; readonly lights: number; readonly arms: number };
  /** The numbers her people and arms bend, before any does. */
  readonly rules: Rules;
  /** What the difficulties differ in, act by act; everything else is one set of numbers. */
  readonly foeHits: Readonly<Record<Difficulty, readonly number[]>>;
  /** What every blow is multiplied by, act by act, on top of that. */
  readonly strikes: readonly number[];
  /** What every ship's hull is multiplied by, act by act, on both. */
  readonly hulls: readonly number[];
  /** The share of the missing blood that comes back between acts. */
  readonly mend: Readonly<Record<Difficulty, number>>;
  /** Lights that each container puts on as she unloads it at the city. It stays aboard, empty. */
  readonly relights: number;
  /** How many stops of each kind an act has; `more`: that many more are one of the kinds in `extra`, each kind once. */
  readonly stops: Readonly<Record<Exclude<StopKind, "gate" | "boss">, number>>;
  readonly more: number;
  readonly extra: readonly Exclude<StopKind, "gate" | "boss">[];
  /** Parts a wreck shows, the first of them one of the ship's own. */
  readonly shows: Readonly<Record<Rank, number>>;
  /** How rare a rare is on a wreck: how often that first one is it after a plain fight, where the ship has one among its own; and what it weighs among the others, for far more of those are drawn in a run than at docks or in fields, where `weight` holds. */
  readonly rareAt: { readonly own: number; readonly beside: number };
  /** How often each of the others is a stolen one. */
  readonly stolen: number;
  /** What eating a wreck gives, by act. */
  readonly eat: readonly number[];
  /** Eating a container on the chart: what it gives, what it takes, and the share of all the blood she can hold that it never brings her past. */
  readonly feed: { readonly blood: number; readonly containers: number; readonly days: number; readonly upTo: number };
  /** What lying still heals. */
  readonly heal: number;
  /** How likely each rarity is to be shown, against the others in the same list. */
  readonly weight: Readonly<Record<Shown, number>>;
  /** What a part weighs on a wreck once she has one, against one she has not; with two of them, that share of it again. */
  readonly again: number;
  /** How much more a part or somebody weighs that goes with what a run set out with (`starts`), or with what she has begun (`goesWith`). */
  readonly leans: number;
  /** A part she has left lying on wrecks so often in an act is not shown on another in it. */
  readonly leaves: number;
  /** The share of parts shown that are grown further already, by act. Ports have their own. */
  readonly furthered: readonly number[];
  readonly lifeboat: number;
  readonly port: {
    readonly deals: Readonly<Record<DealKind, number>>;
    /** Containers wanted, from and to. */
    readonly part: Readonly<Record<Shown, Range>>;
    /** Common parts are sold up to this act; from then on only better ones. */
    readonly commons: number;
    /** The share of its parts that are grown further already, by act, and what such a one costs more. */
    readonly grown: readonly number[];
    readonly furthered: number;
    readonly person: Range;
    readonly surgery: Range;
    readonly blood: Range;
    /** Blood given for each container. */
    readonly each: number;
    /** Containers more that sending a part home costs, for each that has gone home already. */
    readonly home: number;
  };
  readonly graveyard: {
    readonly parts: number;
    readonly salvage: number;
    /** Hands a part there wants. */
    readonly hands: Readonly<Record<Shown, number>>;
  };
  /** Containers in place of a person once a run has met them all. */
  readonly noPerson: number;
};

/** Parts and people, by id. */
export type Company = { readonly parts: readonly string[]; readonly people: readonly string[] };
/** The same of a run, and what of it came last, the newest first. */
export type Has = Company & { readonly lately?: readonly { readonly part?: string; readonly person?: string }[] };
/** What goes with it, and the parts that do nothing without others of their kind while she has none of those: so much of its usual weight each of them has. */
export type GoesWith = Company & { readonly waits: Readonly<Record<string, number>> };
export type Book = {
  readonly tongue: Tongue<Hands>;
  /** Whether a stop of this kind may show this part of its own accord: a few have one place of their own. */
  readonly mayShow: (id: string, at: "port" | "quiet" | "graveyard" | "signal") => boolean;
  /** Grown parts that lie in the graveyards of an act, beside the taken ones. */
  readonly lies: (act: number) => readonly string[];
  /** A dock or a wreck field of this act always has one of these beside what it draws; empty: it has none such. */
  readonly sure: (at: "port" | "graveyard", act: number) => readonly string[];
  /** What a wreck of this ship may show beside its own part: what its people make, and what they can only have stolen. */
  readonly beside: (foe: string) => { readonly made: readonly string[]; readonly stolen: readonly string[] };
  /** Whose ship it is, by the name of that people; null: nobody's here. */
  readonly whose: (foe: string) => string | null;
  /** Who aboard keeps the smallest wreck of every fight, by their id; null: nobody, and each one pays. `two`: with what she has, one ship can leave a wreck that pays all the same. */
  readonly keeps: (people: readonly string[], deck: readonly CardInDeck[]) => { readonly by: string; readonly two: boolean } | null;
  readonly cards: Readonly<Record<string, Card>>;
  readonly people: Readonly<Record<string, Person>>;
  readonly arms: Readonly<Record<string, Arm>>;
  readonly foes: Readonly<Record<string, Foe>>;
  readonly groups: Readonly<Record<string, Group>>;
  readonly signals: Readonly<Record<string, Signal>>;
  readonly salvage: Readonly<Record<string, Salvage>>;
  readonly traders: Readonly<Record<string, Trader>>;
  /** The deck a run starts with, card ids. */
  readonly starter: readonly string[];
  /** Other ways to set out, by name: what she has beside the starter. */
  readonly starts: Readonly<Record<string, { readonly title: string; readonly parts: readonly string[]; /** Parts that go with those: such a run is shown each of them `leans` times as often. */ readonly goWith: readonly string[] }>>;
  /** Every part and everybody that goes with what she has begun with these; one that is named twice counts twice. Nothing, where she has begun nothing (content/goes-with.ts). */
  readonly goesWith: (has: Has) => GoesWith;
  readonly numbers: Numbers;
  readonly door: FightDoor;
};
