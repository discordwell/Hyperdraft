// The guided cellar's marks on the encounter (SPEC §11.1, "the script
// suggests"): the card the script plays next pulses, and so does the enemy it
// goes on; for an end of turn, each card still to spend pulses on its spend
// band, then END TURN does. The player makes every move.

import type { Snapshot } from "../shared/app/store.ts";
import { parseSpendPayload } from "@yard/core";

export type GuideMarks = {
  /** The hand card to play. */
  readonly card: number | null;
  /** The enemy it goes on. */
  readonly target: number | null;
  /** Hand cards still to stage for the scripted end of turn. */
  readonly spend: readonly number[];
  /** The staging matches the script's: END TURN is next. */
  readonly end: boolean;
};

export function guideMarks(snap: Snapshot): GuideMarks | null {
  if (snap.mode !== "guided" || snap.suggested === null || snap.obs === null || snap.busy) return null;
  const a = snap.obs.legal.find((l) => l.key === snap.suggested)?.action;
  if (a === undefined) return null;
  if (a.t === "play") return { card: a.card, target: a.target, spend: [], end: false };
  if (a.t === "endTurn") {
    const staged = snap.staging.spend;
    const sp = parseSpendPayload(a.payload)!;
    const spend = sp.spend.filter((u) => !staged.includes(u));
    const same = spend.length === 0 && staged.length === sp.spend.length && snap.staging.optionalFirst === sp.optionalFirst;
    return { card: null, target: null, spend, end: same };
  }
  return null;
}
