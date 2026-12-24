// The ways a title begins, for a title that begins a run itself, at one press (the owner, 2026-12-24: every title has
// REGULAR, HARD and a tutorial): what each control is called, and which of them is lit. The title that stands before the
// script (early.ts) reads the same from what the browser keeps, so nothing of the game is imported here.

import type { Difficulty, Namespace } from "../game.ts";
import type { KeyValueStore } from "../session/save.ts";
import { playedBefore } from "../session/save.ts";

export type Way = "continue" | "regular" | "hard" | "tutorial";

/** Each way's control, by the name a loop and a test press it by (`data-control`). */
export const WAY_CONTROL = { continue: "continue", regular: "new-regular", hard: "new-hard", tutorial: "tutorial" } as const satisfies Record<Way, string>;

/** On each of these controls, the way it is; and on the one that is lit. */
export const WAY = "data-way";
export const LIT = "data-lit";

/** The lit one: the run to go on with, else what he played last, else the tutorial for somebody who has never played here. */
export const litWay = (at: { readonly goesOn: boolean; readonly played: boolean; readonly last: Difficulty }): Way => (at.goesOn ? "continue" : at.played ? at.last : "tutorial");

/** Whether this browser has begun a run or a tutorial of the game; one that keeps nothing says no. */
export const playedHere = (storage: KeyValueStore | null, ns: Namespace): boolean => storage !== null && playedBefore(storage, ns);
