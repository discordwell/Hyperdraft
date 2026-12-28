// The door to the fight: all the run knows of it. Whatever fight stands behind it is given her as she is and the foes,
// and gives back her blood, her containers, the wrecks she holds and what her people count. The run never looks inside
// its state.

import type { Hands } from "./run-verbs.ts";
import type { Arrives, Begin, ComesBack, CardInDeck, Difficulty, Held, Json, KeptWreck, Rank, Rules, Use } from "./types.ts";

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
  /** `plus`: its grip is so much larger than its card says. */
  readonly deck: readonly (CardInDeck & { readonly plus?: number })[];
  readonly people: readonly Held[];
  /** Kinds, one for each hand. */
  readonly arms: readonly string[];
  readonly blood: number;
  readonly bloodMax: number;
  readonly containers: number;
  /** The cubicles that hold cargo, by their number: first where each of her containers stands, then the empty ones (`cargoIn`). Left out: all twenty. */
  readonly cubicles?: readonly number[];
  /** Quarters of the city still lit, less than 0 where so many are black, in every fight. Every shot of every foe hits `harderAt(lights)` harder (rules/siege.ts): the fight adds it, the run does not. */
  readonly lights: number;
  /** The battle over the city: the last fight, and no other. */
  readonly battle?: true;
  /** The numbers as her people, her arms and the difficulty bend them. */
  readonly rules: Rules;
  /** The ships she has beaten in this run, by their kind, each once. */
  readonly beaten?: readonly string[];
  /** How often she has thrown, held ships, and held what guards her, in this run. */
  readonly habit?: Habit;
  /** On Hard some ships are otherwise (`FoeKind.hard`). Left out: Regular. */
  readonly difficulty?: Difficulty;
  /** What the ships of this act strike for on Regular, as a share of that on Hard, where the blows of this difficulty give way to those of the other (`gives`, rules/reckon.ts). */
  readonly even?: number;
  /** Another fight comes at once as this one is won. */
  readonly follows?: true;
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

/** The key that takes back the last act of a hand by itself is this and the hand; with the key of another act after it (`back:a1:grab:a1:f2`) that one is done in its place, in the same step. None is among `legal`: it leads back, and whoever plays by trying all of those would go to and fro. */
export const TAKE_BACK = "back:";
/** What she has done since something hidden was last shown, or since the turn began: the fight as it was then, and the keys of her acts in their order, each with the hand it is of. */
export type Since<F> = { readonly from: F; readonly acts: readonly string[] };
/** The fight with one act taken back. `since`: what is left of the acts; null: none. `goes`: the keys of those that rested on it and went too. `names`: what was made since and is called otherwise now, by the name it had; null: it is not there. */
export type Without<F> = { readonly state: F; readonly since: Since<F> | null; readonly goes: readonly string[]; readonly names: ReadonlyMap<string, string | null> };

/** How often she has thrown or hit, has taken hold of ships, and of what stands before her and of her wounds. */
export type Habit = { readonly threw: number; readonly held: number; readonly kept: number };

export type FightResult = {
  readonly blood: number;
  /** Containers she still has. */
  readonly containers: number;
  /** The wrecks in her hands as it ended, one that pays twice given twice. `parts`: the card ids that are its ship's own; the run shows one of them, and others beside it. `at`: the cubicle it was stowed in. */
  readonly wrecks: readonly { readonly foe: string; readonly parts: readonly string[]; readonly at?: number }[];
  /** Those she holds that do not pay, because somebody aboard keeps them. */
  readonly kept: readonly KeptWreck[];
  readonly turns: number;
  /** Run verbs the fight said, done once it is won. */
  readonly earned: readonly Use[];
  /** Kept for the next fight. */
  readonly carry: Readonly<Record<string, Json>>;
  /** What each person counts now, by their id. */
  readonly counts: Readonly<Record<string, Record<string, number>>>;
  /** How deep her wound at each rib is as it ended, bow to stern. */
  readonly wounds: readonly number[];
  /** `FightSetup.habit`, with this fight. */
  readonly habit?: Habit;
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
  /** Her acts since, with this one more, which is about to be done. */
  noted(f: F, act: FightAct, since?: Since<F>): Since<F>;
  /** The last act of this hand taken back by itself, and what rests on it; null: there is none to take back. */
  without(since: Since<F>, hand: string): Without<F> | null;
  /** The state if the turn ended now. */
  forecast(f: F): F;
  /** No ship stands in her way any more, and the end of the turn is the end of it. */
  won(f: F): boolean;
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
  cargo: (n) => void earned.push({ v: "cargo", n }),
  containers: (n) => void earned.push(n < 0 ? { v: "pay", n: -n } : { v: "containers", n }),
  racks: (n) => void earned.push({ v: "racks", n }),
  days: (n) => void earned.push({ v: "days", n }),
  lights: (n) => void earned.push({ v: "lights", n }),
  card: (id, level, way) => void earned.push({ v: "card", id, ...(level === 1 ? { way } : {}) }),
  lose: (id, uid) => void earned.push({ v: "lose", id, ...(uid === undefined ? {} : { uid }) }),
  further: (taken) => void earned.push(taken ? { v: "further", taken } : { v: "further" }),
  fuse: () => void earned.push({ v: "fuse" }),
  away: (days, whose) => void earned.push({ v: "away", days, whose }),
  brings: (gives) => void earned.push({ v: "brings", gives }),
  wins: (per) => void earned.push({ v: "wins", per }),
  giveBack: () => void earned.push({ v: "giveBack" }),
  wreck: (foes) => void earned.push({ v: "wreck", foes }),
  arm: () => void earned.push({ v: "arm" }),
  landing: (gives) => void earned.push({ v: "landing", gives }),
  twin: () => void earned.push({ v: "twin" }),
  home: () => void earned.push({ v: "home" }),
  know: (what) => void earned.push({ v: "know", what }),
  parts: (family, rarity, n) => void earned.push({ v: "parts", family, rarity, ...(n === 3 ? {} : { n }) }),
  person: (n) => void earned.push(n > 1 ? { v: "person", n } : { v: "person" }),
  off: () => void earned.push({ v: "off" }),
  gain: (id) => void earned.push({ v: "gain", id }),
  next: (how) => void earned.push({ v: "next", how }),
  promise: (id) => void earned.push({ v: "promise", id }),
  fight() {
    throw new Error("a fight cannot start another");
  },
  leads() {
    throw new Error("only an event has pages of its own");
  },
  risk() {
    throw new Error("only an event has pages of its own");
  },
});
