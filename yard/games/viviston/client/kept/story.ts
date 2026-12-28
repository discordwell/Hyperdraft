// A run a player kept, as its page tells it (asked for so, 2026-12-24). It is written while it is played, each step by the build
// that plays it (tell.ts), and lies in the browser as data: what a later build draws from it may be gone from the game by then, so all that is
// named here has its name and its rule with it.

import type { Fate, Rank, StopKind, Way } from "../../rules/types.ts";

/** A part as it was: its id with the ways it had grown. */
export type CardKey = string;
export type CardTold = { readonly id: string; readonly way: Way | null; readonly both?: true; readonly name: string; readonly grip: number; readonly text: string };

/** What a press gave and took, but for what the page it was made on says already. */
export type Got = {
  readonly blood?: number;
  /** How much more she can hold. */
  readonly bloodMax?: number;
  readonly containers?: number;
  readonly lights?: number;
  readonly racks?: number;
  /** Days it took. */
  readonly days?: number;
  readonly joined?: readonly CardKey[];
  readonly better?: readonly (readonly [was: CardKey, is: CardKey])[];
  /** Left somewhere, cut loose, used up. */
  readonly gone?: readonly CardKey[];
  readonly aboard?: readonly string[];
  readonly off?: readonly string[];
  readonly arms?: readonly string[];
};

export type ShipTold = { readonly id: string; readonly n: number; /** Blood it took in this fight. */ readonly cost: number };
/** `did`: what she did in it, one after another. `cost`: blood it took, less than nothing where it gave some; `by`: how much each kind of ship struck for, which is more than she had where she was lost in it. */
export type TurnTold = { readonly n: number; readonly did: readonly string[]; readonly cost: number; readonly by: readonly (readonly [ship: string, blood: number])[] };
export type FightTold = {
  readonly t: "fight"; readonly group: string; readonly rank: Rank; readonly ships: readonly ShipTold[];
  /** Her blood as it began and as it ended. */
  readonly from: number; readonly to: number;
  readonly turns: readonly TurnTold[];
  readonly end: "won" | "lost" | null;
  /** Containers used up in it, and lights that went out. */
  readonly containers: number; readonly lights: number;
};

export type GoodsTold = { readonly is: "part"; readonly card: CardKey } | { readonly is: "person"; readonly id: string } | { readonly is: "surgery" } | { readonly is: "blood"; readonly n: number };
/** What a stop laid out, and which of it she took. */
export type OfferTold =
  | { readonly t: "wrecks"; readonly wrecks: readonly { readonly foe: string; readonly parts: readonly CardKey[]; readonly did: Fate | null; readonly took: CardKey | null }[]; /** Kept by somebody aboard. */ readonly kept: readonly { readonly foe: string; readonly by: string }[] }
  | { readonly t: "parts"; readonly cards: readonly CardKey[]; readonly took: CardKey | null }
  | { readonly t: "people"; readonly who: readonly string[]; readonly took: string | null }
  | { readonly t: "arm"; readonly arms: readonly string[]; readonly took: string | null }
  | { readonly t: "dock"; readonly deals: readonly { readonly who: string; readonly price: number; readonly goods: GoodsTold; readonly took: boolean }[] }
  | { readonly t: "field"; readonly things: readonly { readonly card: CardKey | null; readonly salvage: string | null; readonly took: boolean }[] }
  | { readonly t: "signal"; readonly id: string; readonly choices: readonly { readonly name: string; readonly pays: string; readonly gives: string; readonly took: boolean }[] }
  /** Something done with nothing laid out for it: she ate a container, lay still, went on to the next act. */
  | { readonly t: "did"; readonly what: "feed" | "heal" | "seam" | "other" };
export type PartTold = (FightTold | OfferTold) & { readonly got: Got };

export type StopTold = {
  readonly act: number;
  /** Its id on the act's chart, and what it was. */
  readonly at: string; readonly kind: StopKind;
  /** The day she came there and the lights that were lit then; `days`: how long the way there was, `got`: what it took. */
  readonly day: number; readonly lights: number; readonly days: number; readonly got: Got;
  readonly parts: readonly PartTold[];
};

/** `lead`: the ship that is the stop, where one is. `lanes`: each once, by its two ends. */
export type ActTold = {
  readonly act: number;
  readonly stops: readonly { readonly id: string; readonly x: number; readonly y: number; readonly kind: StopKind; readonly lead: string | null; readonly group: string | null }[];
  readonly lanes: readonly (readonly [a: string, b: string, days: number])[];
  /** The ways she sailed, each by its stops, the first of them the one she left. */
  readonly ways: readonly (readonly string[])[];
};

export type Story = {
  readonly v: 1;
  readonly acts: readonly ActTold[];
  readonly stops: readonly StopTold[];
  readonly end: {
    readonly day: number; readonly blood: number; readonly bloodMax: number; readonly containers: number; readonly lights: number; readonly lightsMax: number; readonly racks: number;
    readonly deck: readonly { readonly card: CardKey; readonly n: number }[];
    readonly people: readonly string[]; readonly arms: readonly string[];
    /** Why she was lost, in lines; none where she was not. */
    readonly lost: readonly string[]; /** To which group. */ readonly to: string | null;
  };
  readonly cards: Readonly<Record<CardKey, CardTold>>;
  /** Everybody and everything else that is named here, by id: ships, groups, people, arms, those at a dock, what lay in a field, signals. */
  readonly names: Readonly<Record<string, { readonly name: string; readonly line: string }>>;
};

/** A story as it was stored; null for one of another shape. */
export const storyOf = (x: unknown): Story | null => {
  const s = x as Partial<Story> | null | undefined;
  return typeof s === "object" && s !== null && s.v === 1 && Array.isArray(s.acts) && Array.isArray(s.stops) && typeof s.end === "object" && typeof s.cards === "object" && typeof s.names === "object" ? (s as Story) : null;
};
