// The explanation grammar's shared parts (the kit's GRAMMAR.md, its seven rules; ui/Tip.tsx draws and keeps the chain):
// how deep explanations go, how long a word waits to open its own and how long one stays while the pointer crosses to
// it, the key that holds one, and the context that tells a word it stands inside an explanation (ui/Words.tsx), so
// it opens its own beside it rather than a new one in its place.

import { createContext } from "react";

/**
 * The most explanations open at once: the held one and two inside it. Words on the last are still marked and still go
 * to the wiki on a click, and open no further one.
 * The owner, 2026-12-19 (LN536, LN537): "so you basically can do like a whole lil nested menu (not infinite recursive
 * forever; a click once you're inside the menu takes you to the wiki)."
 */
export const EXPLAIN_DEPTH = 3;

/** How long the mouse rests on a word inside a held explanation before the word's own opens beside it. */
export const IN_HOVER_MS = 180;

/**
 * How long an explanation inside another stays after the pointer leaves the word that opened it, or leaves it, so the
 * pointer can cross from the word to it (and over a sibling word on the way) as through a nested menu.
 */
export const IN_GRACE_MS = 400;

/**
 * The key that holds the explanation of the thing the keyboard is on, as a right click does (`isHoldKey`): the
 * keyboard's own right click, Shift+F10 (the menu key does the same). Not a letter: letters are a game's, its actions'
 * keys, and a letter that held an explanation under the run's introduction left Escape to close it rather than skip
 * the introduction (gfx/input/layers.spec.ts, on the stub, 2026-12-20).
 */
export const HOLD_KEY = "Shift+F10";

/** Whether a key press holds an explanation: the keyboard's own right click, Shift+F10 or the menu key. */
export const isHoldKey = (e: { readonly key: string; readonly shiftKey?: boolean; readonly ctrlKey?: boolean; readonly metaKey?: boolean; readonly altKey?: boolean }): boolean =>
  e.ctrlKey !== true && e.metaKey !== true && e.altKey !== true && (e.key === "ContextMenu" || (e.key === "F10" && e.shiftKey === true));

/** Where a word is drawn: inside an explanation of this depth, held or only shown. Null: on the page. */
export type ExplainAt = { readonly depth: number; readonly held: boolean };

export const ExplainContext = createContext<ExplainAt | null>(null);

/** What a word or a thing inside an explanation lies in, and what a press there is: an explanation's own box. */
export const EXPLANATION = "[data-explain]";
