// The sign the fight draws for each word a foe says to the train (mechanics/types.ts `TrainEnemyEv`), and whether the
// word's number stands beside it. The plate over the foe (table.tsx), the page's own account of it (facts.tsx) and the
// wiki's page of the foe (wiki/index.ts) all read it here.
//
// No number for a word whose number is a hit's: while that hit lands, the core gives the word as an ordinary hit, with
// what it lands for (foe-words/rows.ts `hit`). Regression (played, 2026-12-22): a foe about to kick a carriage off showed
// the 48 it throws the brake for, which it does only from the front carriage.

import type { FoeTrait, FoeWord } from "../mechanics/train/foe-words/rows.ts";

export type FoeSign = { readonly glyph: "drag" | "board" | "light" | "hook" | "pull" | "build" | "freeze" | "turn" | "hit" | "rob" | "halve" | "tip" | "cut" | "kick" | "arrive"; readonly number: boolean };

const SIGNS: Readonly<Record<FoeWord, FoeSign>> = {
  drag: { glyph: "drag", number: true },
  board: { glyph: "board", number: false },
  light: { glyph: "light", number: false },
  hook: { glyph: "hook", number: false },
  pull: { glyph: "pull", number: false },
  town: { glyph: "build", number: true },
  freeze: { glyph: "freeze", number: false },
  turn: { glyph: "turn", number: false },
  bill: { glyph: "hit", number: true },
  pack: { glyph: "hit", number: true },
  rob: { glyph: "rob", number: true },
  halve: { glyph: "halve", number: false },
  tip: { glyph: "tip", number: false },
  cut: { glyph: "cut", number: false },
  kick: { glyph: "kick", number: false },
  call: { glyph: "arrive", number: false },
};

/** A word's sign, whatever carriage it names after its colon ("board:rear"); null for a word that is no foe's. */
export const foeSign = (ev: string): FoeSign | null => (SIGNS as Readonly<Record<string, FoeSign | undefined>>)[ev.split(":")[0]!] ?? null;

/** The number that stands beside a word's sign, or null for none. */
export const signNumber = (ev: string, n: number): number | null => (n > 0 && (foeSign(ev)?.number ?? true) ? n : null);

/** The badge of each thing a foe has of its own, on its plate for as long as it stands: its sign and its name. Its rule is the row's (foe-words/rows.ts `FoeTraitRow`). */
export const TRAIT_SIGNS: Readonly<Record<FoeTrait, { readonly glyph: "in-the-way" | "unread" | "air" | "pricks" | "clings" | "mad" | "cows" | "arrive" | "then" | "hook"; readonly title: string }>> = {
  inWay: { glyph: "in-the-way", title: "In the way" },
  smoke: { glyph: "unread", title: "In the smoke" },
  air: { glyph: "air", title: "In the air" },
  pricks: { glyph: "pricks", title: "Pricks" },
  clings: { glyph: "clings", title: "Clings on" },
  mad: { glyph: "mad", title: "Goes mad" },
  herd: { glyph: "cows", title: "Don't hurt them" },
  calls: { glyph: "arrive", title: "Calls for help" },
  then: { glyph: "then", title: "Fights on" },
  keeps: { glyph: "hook", title: "Keeps carriages" },
};
