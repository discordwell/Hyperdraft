// Augie's poses as theme data (SPEC §8.2): which pose a moment shows, read from
// the card's content definition. The stage asks for `char/augie/<pose>`; the
// catalog swaps in a stand-in until the pose is drawn.
//
// owner 2026-12-02, BRIEF §1.6: playing a card shows the character acting;
// enemies have a couple of attack frames.

import type { CardDef, CardSymbol } from "@yard/core";

export const AUGIE_POSES = ["idle", "boot", "lens", "lips", "key", "book", "drink", "hurt"] as const;
export type AugiePose = (typeof AUGIE_POSES)[number];

export const ENEMY_POSES = ["idle", "attack", "hit"] as const;
export const BOSS_POSES = ["idle", "attack1", "attack2", "hit", "defeat"] as const;

/** The pose a played card shows (SPEC §8.2's first five rows). */
export function playPose(def: CardDef, aimed: boolean): AugiePose {
  if (def.type === "attack") return "boot";
  if (def.type === "junk") return "idle";
  const ops = def.base.effect;
  if (ops.some((op) => op.op === "drink")) return "drink";
  if (aimed) return "lips";
  if (ops[0]?.op === "scry") return "lens";
  return "book";
}

/** The pose a spent card shows as it lifts from the clip: its first symbol's, a wild's is book. */
export function spendPose(first: CardSymbol | undefined): AugiePose {
  if (first === undefined || first === "wild") return "book";
  return first;
}
