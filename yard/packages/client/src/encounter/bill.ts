// Drinking on the encounter screen (SPEC §6.5; rules 165-172; the owner's third
// design, BRIEF 5.3, 2026-12-04): the words the screen says, built from the
// observation's `drinking` only, so they say what the rules do. The redraw
// draws the Drunk chip and the card marks (core2-client-asks.md, game2-drink).

import type { DrinkingView } from "@yard/core";

/** A drink's preview of the next turn's chances, short enough for the glasses' row (SPEC §6.4): "NEXT 40%/20%", or null when both are 0. */
export function nextDrunkShort(next: DrinkingView["next"]): string | null {
  return next === null || (next.miss === 0 && next.dead === 0) ? null : `NEXT ${next.miss / 100}%/${next.dead / 100}%`;
}
