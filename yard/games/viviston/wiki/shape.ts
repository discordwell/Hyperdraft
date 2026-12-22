// What the wiki reads of the game beside its book: a foe as a sheet, a signal in words, a word that can be explained.

import type { Difficulty } from "../rules/types.ts";

/** The pull of a ship that slides out of every hand: no grip reaches it. */
export const NEVER = 99;

/** What a foe does on one turn of its round. */
export type Move = {
  /** "Turn 1", "Turns 2, 4, 6 and so on". */
  readonly when: string;
  /** What it does then, in words, with its numbers as they are on that difficulty and before the siege adds to them. */
  readonly words: Readonly<Record<Difficulty, string>>;
};
/** A foe's turns from the first on. `if`: what they hang on, for a foe that has more than one round. */
export type Round = { readonly if: string | null; readonly moves: readonly Move[]; /** How it picks what comes next, in one plain line. */ readonly picks: string };

/** A kind of foe as a sheet: what the fight knows of it. */
export type Sheet = {
  /** One line: how to tell it from every other. Null until somebody has written it. */
  readonly looks: string | null;
  readonly hull: number;
  /** The grip that catches it. */
  readonly pull: number;
  /** What its wreck weighs. */
  readonly wreck: number;
  /** Its rule, as the fight says it. */
  readonly rule: string;
  readonly rounds: readonly Round[];
  /** What else is true of it all the time. */
  readonly always: readonly string[];
  /** What it fires at a rib, on Hard, and at most how often in a turn; null, and it does not. The siege adds to this and to nothing else. */
  readonly fires: { readonly how: "shot" | "blast"; readonly least: number; readonly most: number; readonly atOnce: number } | null;
  /** What has happened to it changes what it does, so that its turns are only how it begins. */
  readonly minds: boolean;
  /** All of that gives the last fight away, and is shut until it is asked for. */
  readonly last: boolean;
};

/** A signal in words. */
export type Tale = {
  /** What is seen, in words. */
  readonly picture: string;
  readonly says: string;
  readonly choices: Readonly<Record<string, string>>;
  /** What a choice is called once somebody has gone home, where that is something else. */
  readonly without: Readonly<Record<string, string>>;
  /** What the game says after a choice. */
  readonly later: Readonly<Record<string, string>>;
};

/** A word of the game that a sentence can lead to. */
export type Term = { readonly name: string; /** How a sentence says it (packages/wiki/src/match.ts). */ readonly forms: readonly string[]; /** What it is, with no other keyword standing in for the explanation. */ readonly short: string };
