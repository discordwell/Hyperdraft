// The door to the fight: all the run knows of it. Whatever fight stands behind it is given a deck, artifacts, health and
// foes, and gives back the health, what was earned and what the artifacts count. The run never looks inside its state.

import type { Hands } from "./run-verbs.ts";
import type { CardInDeck, Held, Json, Rank, Rules, Use } from "./types.ts";

export type FightSetup<B extends string = string> = {
  readonly seed: number;
  readonly act: number;
  readonly rank: Rank;
  /** The foe group's id, and its foes'. */
  readonly group: string;
  readonly foes: readonly string[];
  readonly deck: readonly CardInDeck[];
  readonly artifacts: readonly Held[];
  readonly health: number;
  readonly healthMax: number;
  /** The numbers as the artifacts and the difficulty bend them: energy, cards a turn, how hard foes hit. */
  readonly rules: Rules;
  /** What was done at the last stops changes how it begins. */
  readonly begins?: readonly B[];
  /** What the game keeps in the run's state for itself. */
  readonly own?: unknown;
};

/** Something the player may do. `moves`: it changes where something of theirs will be, or points. */
export type FightAct = { readonly key: string; readonly kind: string; readonly moves: boolean; readonly text: string };

export type FightStepped<F> = {
  readonly state: F;
  readonly events: readonly Json[];
  /** It showed something hidden (a draw): undo stops here. */
  readonly reveals: boolean;
};

export type FightResult = {
  readonly health: number;
  /** The turn it is in, from 1, and once it is over the one it ended in. */
  readonly turns: number;
  /** Run verbs the fight said, done once it is won. */
  readonly earned?: readonly Use[];
  /** What each artifact counts now, by its id. */
  readonly counts?: Readonly<Record<string, Record<string, number>>>;
  /** What else the game's own rules want of it (`Book.won`). */
  readonly own?: unknown;
};

/** `F` is the fight's state: plain JSON. Every function is pure. */
export interface FightDoor<F = unknown> {
  start(setup: FightSetup): F;
  /** Exactly one act of the kind "end" is always among them. Where a hand drags freely, a fair sample of places. */
  legal(f: F): readonly FightAct[];
  /** An act by its key, one that `legal` left out of its sample included; null when it cannot be done. */
  read(f: F, key: string): FightAct | null;
  step(f: F, act: FightAct): FightStepped<F>;
  /** The state if the turn ended now. */
  forecast(f: F): F;
  over(f: F): "won" | "lost" | null;
  /** The health of both sides, each added up. */
  health(f: F): { readonly you: number; readonly youMax: number; readonly foes: number; readonly foesMax: number };
  /** How good this is for the player, in points of health. It must see position. */
  value(f: F): number;
  /** The same state with everything the player cannot see dealt again. */
  guess(f: F, seed: number): F;
  /** What the player may see. */
  see(f: F): unknown;
  result(f: F): FightResult;
}

/**
 * The hands a run verb gets when a card or an artifact says it in a fight: the health is the fight's own, and everything
 * else waits in `earned` until the fight is won.
 */
export const pocket = <B extends string = string>(earned: Use[], health: Pick<Hands, "health" | "healthMax" | "mend">): Hands<B> => ({
  ...health,
  gold: (n) => void earned.push(n < 0 ? { v: "pay", n: -n } : { v: "gold", n }),
  card: (id, level) => void earned.push({ v: "card", id, ...(level > 0 ? { up: level } : {}) }),
  lose: (id) => void earned.push({ v: "lose", id }),
  pick: (why, n) => void earned.push({ v: why, n }),
  draft: (rarity) => void earned.push({ v: "draft", rarity }),
  artifact: () => void earned.push({ v: "artifact" }),
  gain: (id) => void earned.push({ v: "gain", id }),
  salvage: () => void earned.push({ v: "salvage" }),
  next: (how) => void earned.push({ v: "next", how }),
  promise: (id) => void earned.push({ v: "promise", id }),
  fight() {
    throw new Error("a fight cannot start another");
  },
});
