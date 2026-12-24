// The door to the fight: all the run knows of it. Whatever fight stands behind it is given her as she is and the foes,
// and gives back her blood, her containers, the wrecks she holds and what her people count. The run never looks inside
// its state.

import type { Hands } from "./run-verbs.ts";
import type { Arrives, Begin, ComesBack, CardInDeck, Held, Json, Rank, Rules, Use } from "./types.ts";

export type FightSetup = {
  readonly seed: number;
  readonly act: number;
  readonly rank: Rank;
  /** The foe group's id, and its foes'. */
  readonly group: string;
  readonly foes: readonly string[];
  /** Which of them come later, and with which turn. */
  readonly arrives?: readonly Arrives[];
  /** Who comes back besides, one after another. */
  readonly back?: readonly ComesBack[];
  readonly deck: readonly CardInDeck[];
  readonly people: readonly Held[];
  /** Kinds, one for each hand. */
  readonly arms: readonly string[];
  readonly blood: number;
  readonly bloodMax: number;
  readonly containers: number;
  /** The cubicles that hold cargo, by their number: first where each of her containers stands, then the empty ones (`cargoIn`). Left out: all twenty. */
  readonly cubicles?: readonly number[];
  /** Quarters of the city still lit, in every fight. Every shot of every foe hits `harderAt(lights)` harder (rules/siege.ts): the fight adds it, the run does not. */
  readonly lights: number;
  /** Quarters that fire with her each turn: all that are lit in the last fight, 0 in every other. */
  readonly city: number;
  /** The numbers as her people, her arms and the difficulty bend them. */
  readonly rules: Rules;
  /** What was done at the last stops changes how it begins. */
  readonly begins: readonly Begin[];
  /** What the last fight she won left for this one (`FightResult.carry`). */
  readonly carry: Readonly<Record<string, Json>>;
};

/** All she comes to a fight with, but not its dice. */
export type Meeting = Omit<FightSetup, "seed">;

/** Something the player may do. `moves`: it changes where something of hers will be, or points. */
export type FightAct = { readonly key: string; readonly kind: string; readonly moves: boolean; readonly text: string };

export type FightStepped<F> = {
  readonly state: F;
  readonly events: readonly Json[];
  /** It showed something hidden (a draw): undo stops here. */
  readonly reveals: boolean;
};

export type FightResult = {
  readonly blood: number;
  /** Containers she still has. */
  readonly containers: number;
  /** The wrecks in her hands as it ended, one that pays twice given twice. `parts`: the card ids still on it, usually all its kind carries; the run shows two or three of them. `at`: the cubicle it was stowed in. */
  readonly wrecks: readonly { readonly foe: string; readonly parts: readonly string[]; readonly at?: number }[];
  readonly turns: number;
  /** Run verbs the fight said, done once it is won. */
  readonly earned: readonly Use[];
  /** Kept for the next fight. */
  readonly carry: Readonly<Record<string, Json>>;
  /** What each person counts now, by their id. */
  readonly counts: Readonly<Record<string, Record<string, number>>>;
  /** How deep her wound at each rib is as it ended, bow to stern. */
  readonly wounds: readonly number[];
  /** What each kind of ship cost her in it, in blood. */
  readonly cost: Readonly<Record<string, number>>;
};

/** `F` is the fight's state: plain JSON. Every function is pure. */
export interface FightDoor<F = unknown> {
  start(setup: FightSetup): F;
  /** All that can be done now: the page offers nothing else. Exactly one act of the kind "end" is always among them. */
  legal(f: F): readonly FightAct[];
  /** An act by its key; null when it cannot be done. */
  read(f: F, key: string): FightAct | null;
  step(f: F, act: FightAct): FightStepped<F>;
  /** The state if the turn ended now. */
  forecast(f: F): F;
  over(f: F): "won" | "lost" | null;
  /** The blood on both sides, added up. */
  health(f: F): { readonly you: number; readonly youMax: number; readonly foes: number; readonly foesMax: number };
  /** How good this is for the player, in points of blood. It must see position. */
  value(f: F): number;
  /** The same state with everything the player cannot see dealt again. */
  guess(f: F, seed: number): F;
  /** What the player may see. */
  see(f: F): unknown;
  result(f: F): FightResult;
}

/**
 * The hands a run verb gets when a card or a person says it in a fight: her blood is the fight's own, and everything
 * else waits in `earned` until the fight is won.
 */
export const pocket = (earned: Use[], blood: Pick<Hands, "blood" | "bloodMax">): Hands => ({
  ...blood,
  containers: (n) => void earned.push(n < 0 ? { v: "pay", n: -n } : { v: "containers", n }),
  racks: (n) => void earned.push({ v: "racks", n }),
  days: (n) => void earned.push({ v: "days", n }),
  lights: (n) => void earned.push({ v: "lights", n }),
  card: (id, level, way) => void earned.push({ v: "card", id, ...(level === 1 ? { way } : {}) }),
  lose: (id, uid) => void earned.push({ v: "lose", id, ...(uid === undefined ? {} : { uid }) }),
  further: () => void earned.push({ v: "further" }),
  twin: () => void earned.push({ v: "twin" }),
  home: () => void earned.push({ v: "home" }),
  know: (what) => void earned.push({ v: "know", what }),
  parts: (family, rarity) => void earned.push({ v: "parts", family, rarity }),
  person: () => void earned.push({ v: "person" }),
  gain: (id) => void earned.push({ v: "gain", id }),
  next: (how) => void earned.push({ v: "next", how }),
  promise: (id) => void earned.push({ v: "promise", id }),
  fight() {
    throw new Error("a fight cannot start another");
  },
});
