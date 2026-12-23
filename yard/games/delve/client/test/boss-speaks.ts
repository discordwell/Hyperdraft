// The Mason's fight as it opens (2026-12-23): of every fight only his and the King's hold a line (content/told.ts), and no
// scripted frame reaches either, so a test of the stage's line opens his here.

import { cloneState } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { ACT_TWO } from "../../content/act2/index.ts";
import { game } from "../../content/index.ts";
import { STARTER, kindId } from "../../mechanics/course/kinds.ts";
import type { DelveState } from "../shape.tsx";

/** `s` with the Mason's fight open, its first turn to play. */
export function masonSpeaks(s: DelveState): DelveState {
  const boss = ACT_TWO.cases.find((c) => c.opening !== null)!;
  const deck = STARTER.map((k) => ({ card: kindId(k), upgraded: false, tier: 1 }));
  return { ...s, inner: cloneState(encounterState(game, { caseId: boss.id, difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 7)) };
}
