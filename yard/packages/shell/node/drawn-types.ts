// What drawn.tsx takes and gives, apart from it: a Node project that reads runs drawn there has no page's types.

import type { GameShape } from "../src/engine.ts";

type State = GameShape["state"];

/**
 * A page's markup, by the kind of page it is; `the log`: what a step said; `fight, told`: what the rules tell a fight's
 * page, whose canvas is not in its markup; `the state`: what they tell any other page, shown or not; `aside`: any of
 * them, of a fight drawn only to see what it can say.
 */
export type See = (text: string, where: string) => void;
/** What stands between the strings of an observation or a log where `See` is handed them. */
export const BETWEEN = " \n ";

export type Run = {
  readonly seed: number;
  readonly difficulty: "regular" | "hard";
  /** The first run of somebody new; every other is played by who played the last, with what those runs opened. */
  readonly fresh: boolean;
  /** The keys a player takes from a state. */
  readonly next: (s: State) => readonly string[];
  /**
   * Fights the rules alone play on: a fight's page is dear to make, and says the same as its cards go. The step that
   * begins one and the step that ends it are the page's all the same.
   */
  readonly alone?: {
    readonly fight: (s: State) => boolean;
    /** A fight the page plays all the same, a step at a time: what is said in the middle of one is the page's to say. */
    readonly shown: (s: State) => boolean;
    /** What is made of a fight's state before the player acts on it. */
    readonly arm: (s: State) => State;
    /** Whether the page is drawn as each turn begins, and what each step tells is heard. */
    readonly turns: (s: State) => boolean;
    /** Those pages are looked at to see what a fight can say, and say nothing of how often it does: all of them come as `aside`. */
    readonly aside: boolean;
  };
  /** The clock's time (ms) past which the run is cut, and the most actions of one. */
  readonly until: number;
  readonly cap: number;
};

export type DrawnRun = { readonly end: "won" | "lost" | "cut"; readonly actions: number; readonly pages: number; readonly fights: number };

export type Drawer = {
  /** The pages that do not draw in Node, by their kind, and why. */
  readonly failed: ReadonlyMap<string, string>;
  /** What stands there whoever plays: the title, the page a run is begun from, the run's introduction, the drawers. */
  standing(see: See): void;
  /** Plays a run to its end and hands over what each page says. */
  run(o: Run, see: See): DrawnRun;
};
