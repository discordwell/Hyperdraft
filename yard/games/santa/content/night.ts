// What the rule of the limit keeps, in a fight and over the night, and the names of its three turns. limit.ts plays by it; whoever only
// wants to read it (the pages, the foes' own rules, the desk) reads it here.

import type { EncSim, GameState, RunState } from "../../../packages/core/src/index.ts";

/** What a fight's three turns are paid from. */
export const LIMIT = 10;
/** It is whole again as every third turn is over. */
export const WINDOW = 3;
/** The new hand a present deals. */
export const HAND = 5;
/** Presents in the sack as an act begins; none can be found or bought. */
export const SACK = 4;
/** What the last one in the sack says when one tries to open it: it is for the last house. The rule only knows that it is there. */
export const NAMED = "Not this one. It has a name on it.";

/** The three turns between two resets, and what the page calls them. */
export type Turn = "full" | "middle" | "dry";
export const TURNS: readonly Turn[] = ["full", "middle", "dry"];
export const TURN_WORDS: Readonly<Record<Turn, string>> = { full: "the full turn", middle: "the middle turn", dry: "the dry turn" };

/** What the rule keeps of one foe: the health and the blows it took this turn. */
export type Kept = { readonly lost?: number; readonly blows?: number };

/**
 * `left`: turns until the clock resets the limit, this one counted; `fresh`: it did as this turn began; `resets`: how often it has.
 * `sack`: presents he can open now; `opened`: how many he has, here. `used`: of the limit, this turn; `owed`: so much less at the next
 * reset; `again`: cards that cost nothing until then. `kept`: by foe.
 */
export type Fight = {
  readonly left: number; readonly fresh: boolean; readonly resets: number;
  readonly sack: number; readonly opened: number;
  readonly used: number; readonly owed: number; readonly again: readonly string[];
  readonly kept: Readonly<Record<string, Kept>>;
};
/** `gave`: who got one tonight; `been`: whose desk he has stood at, `before` this act; `desk`: at whose he stands now. */
export type Night = {
  readonly met: readonly { readonly act: number; readonly stop: string; readonly event: string }[];
  readonly sack: number; readonly gave: readonly string[]; readonly desk: string | null; readonly been: readonly string[]; readonly before: readonly string[];
};

export const now = (es: EncSim): Fight => es.enc.mech!["limit"] as Fight;
export const set = (es: EncSim, s: Partial<Fight>): void => void (es.enc.mech = { ...es.enc.mech, limit: { ...now(es), ...s } });
export const nightOf = (run: RunState): Night | null => (run.mech?.["limit"] as Night | undefined) ?? null;

const named = (left: number, fresh: boolean): Turn => (fresh ? "full" : left === 1 ? "dry" : "middle");
/** Which of the three this turn is. */
export const turnNow = (s: Pick<Fight, "left" | "fresh">): Turn => named(s.left, s.fresh);
/** And the next, as things stand. */
export const turnNext = (s: Pick<Fight, "left">): Turn => named(s.left - 1, s.left === 1);
/** The fight's limit as a page holds the state; null between fights. */
export const fightOf = (state: GameState): Fight | null => (state.screen.screen === "encounter" ? ((state.screen.enc.mech?.["limit"] as Fight | undefined) ?? null) : null);
