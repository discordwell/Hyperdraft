// Beast Mode (2026-12-25, as asked, BRIEF 5.168): what he has in the last fight, SCP-3125's second, from its beginning to its
// end. A card a foe makes him let go of has another drawn in its place (field.ts), and who gets out of a cage that bursts
// loses its next move and is not made Cornered (rules.ts `burst`). It imports nothing but types, so the rules, the words and
// the page read it alike.

import type { CageState } from "../types.ts";

export const BEAST_MODE = "Beast Mode";
// 2026-12-25, BRIEF 5.168, the owner's exact words: "Beast Mode: Draw a replacement for every forced discard. Enemies that burst are stunned instead of enraging."
export const BEAST_MODE_SAYS = `${BEAST_MODE}: Draw a replacement for every forced discard. Enemies that burst are stunned instead of enraging.`;

/** Whether he has it now. */
export const beastMode = (s: Pick<CageState, "gate"> | null): boolean => s?.gate?.stage === "script";
