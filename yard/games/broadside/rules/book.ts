// The book of a game: everything the run's rules are given. Content fills it in; the rules never import content.

import type { FightDoor } from "./fight-door.ts";
import type { Hands } from "./run-verbs.ts";
import type { Artifact, Berth, Card, Difficulty, Group, Happening, Oddity, Rank, Rules, Sold } from "./types.ts";
import type { Tongue } from "./verbs.ts";

type Range = readonly [number, number];

export type Numbers = {
  readonly acts: number;
  readonly start: { readonly hull: number; readonly gold: number };
  /** The numbers artifacts bend, before any does. */
  readonly rules: Rules;
  /** What the difficulties differ in; everything else is one set of numbers. */
  readonly foeHits: Readonly<Record<Difficulty, number>>;
  /** The share of the missing hull mended between acts. */
  readonly mend: Readonly<Record<Difficulty, number>>;
  readonly gold: Readonly<Record<Rank, Range>>;
  /** In a hundred cards after a fight that are no rares, how many are uncommon. */
  readonly uncommon: Readonly<Record<"fight" | "hard", number>>;
  /** The chance in a hundred that a card after a fight is a rare: where it starts, what each card shown adds, what a hard fight adds. */
  readonly rare: { readonly start: number; readonly climb: number; readonly hard: number };
  /** The share of offered cards that come upgraded, by act. */
  readonly upgraded: readonly number[];
  readonly price: {
    readonly card: Readonly<Record<Sold, number>>;
    readonly artifact: number;
    readonly removal: number;
    /** What each card taken out at a shop adds to the next. */
    readonly removalMore: number;
    /** How far a price strays either way. */
    readonly vary: number;
    readonly sale: number;
  };
  /** What a shop lays out. `build` cards are of the build the deck holds most of. */
  readonly shelf: Readonly<Record<Sold | "build" | "artifacts" | "odd", number>>;
  /** What an unknown stop turns out to be. */
  readonly unknown: Readonly<Record<"event" | "fight" | "shop" | "find", number>>;
  /** What any dock does. */
  readonly dock: readonly Berth[];
  /** Gold in place of an artifact once a run has them all. */
  readonly noArtifact: number;
};

export type Book = {
  readonly tongue: Tongue<Hands>;
  readonly cards: Readonly<Record<string, Card>>;
  readonly artifacts: Readonly<Record<string, Artifact>>;
  readonly groups: Readonly<Record<string, Group>>;
  readonly events: Readonly<Record<string, Happening>>;
  readonly odd: Readonly<Record<string, Oddity>>;
  /** The deck a run starts with, card ids. */
  readonly starter: readonly string[];
  readonly numbers: Numbers;
  readonly door: FightDoor;
};
