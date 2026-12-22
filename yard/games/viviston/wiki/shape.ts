// What the wiki reads of the game beside its book: a foe as a sheet, a signal in words, a word that can be explained.

import type { Difficulty } from "../rules/types.ts";

/** One thing a foe can do on its turn. */
export type Move = {
  readonly name: string;
  /** What it does, in the game's words, with its numbers as they are on that difficulty. */
  readonly words: Readonly<Record<Difficulty, string>>;
  /** The blood it costs if nothing is done about it, least and most; null for a move that hits nobody. */
  readonly hits: Readonly<Record<Difficulty, readonly [number, number]>> | null;
  /** How often it comes, or when: "One time in three". */
  readonly when: string;
};

/** A kind of foe as a sheet: what the fight knows of it. */
export type Sheet = {
  /** One line: how to tell it from every other. Null until somebody has written it. */
  readonly looks: string | null;
  readonly health: Readonly<Record<Difficulty, number>>;
  readonly moves: readonly Move[];
  /** How it picks what comes next, in one plain line. */
  readonly picks: string;
  /** What is true of it all the time. */
  readonly always: readonly string[];
  /** What it does that gives the last fight away: shut until it is asked for. */
  readonly shut: readonly string[];
};

/** A signal in words. */
export type Tale = {
  readonly says: string;
  readonly choices: Readonly<Record<string, string>>;
  /** What a choice turns out to do later, by the choice: a surprise, and shut until it is asked for. */
  readonly later: Readonly<Record<string, string>>;
};

/** A word of the game that a sentence can lead to. */
export type Term = { readonly name: string; /** How a sentence says it (packages/wiki/src/match.ts). */ readonly forms: readonly string[]; /** What it is, with no other keyword standing in for the explanation. */ readonly short: string };
