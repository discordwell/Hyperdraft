// What a lint of a game's data is given and what it answers. A lint is a `Lint`: the games' own tests run it on the pack
// as it stands, and again with one thing broken, to see that it is caught.

import type { Game } from "../../core/src/index.ts";

export type { Game };

/** What a game's plan promises (`yard/games/<id>/bible/plan.ts`, export `plan`), as far as a lint reads it. */
export type Plan = {
  /** Where the plan is written, for a fault to name. */
  readonly source: string;
  readonly counts: Readonly<Record<string, number>>;
  /** The game's modules by id (core mechanic.ts): its defining one and its risk one. */
  readonly mechanics?: { readonly defining: string; readonly risk?: string };
  /** The growth systems that multiply, by name. */
  readonly growth?: readonly string[];
  /**
   * How a card's own words say each count it grows with: for each count a module's `scales` names, in the words `scales`
   * gives it ("course:ore dug this fight", "turns"), the words of a card's text that say so, as a phrase read in any
   * case or a pattern. `{}` says that no card of a module grows with a count.
   */
  readonly scalesSaid?: Readonly<Record<string, string | RegExp>>;
  readonly archetypes?: readonly string[];
  readonly hub?: readonly string[];
  readonly promises?: readonly string[];
  /** A card, relic or habit no player fires in whole runs, by id, with why. */
  readonly unfired?: Readonly<Record<string, string>>;
  /** The cards the owner asked to keep as built, by id, each with the row of his words. */
  readonly kept?: Readonly<Record<string, string>>;
};

export type Fault = {
  readonly code: string;
  readonly path: string;
  readonly message: string;
  /** The rule it breaks, by the name the game's tests know it by, or null. */
  readonly row: string | null;
  readonly fix: string | null;
};

/** `stamp`, `workers` and `plant` are what the games' tests hand over from the time a runner read them; no lint does. */
export type Ctx = {
  readonly gameId: string;
  readonly plan: Plan;
  /** The yard/ folder. */
  readonly root: string;
  readonly stamp?: unknown;
  readonly workers?: number;
  readonly plant?: string | null;
};

export type Verdict = {
  readonly check: string;
  /** "blind": the game lacks what the lint reads. */
  readonly state: "pass" | "fail" | "blind";
  readonly value?: number;
  /** How many things it looked at. */
  readonly examined: number;
  readonly faults?: readonly Fault[];
  /** What a lint that only lists has found. */
  readonly entries?: readonly { readonly path: string }[];
  readonly evidence: string;
};

export type Lint = { readonly id: string; run(game: Game, ctx: Ctx): Promise<Verdict> };

/** A game broken in one way on purpose, which a lint must catch. */
export type Plant = { readonly id: string; readonly what: string; make(game: Game, ctx: Ctx): Promise<{ readonly game: Game; readonly ctx: Ctx }> };
