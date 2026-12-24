// The count the noise keeps on a fight's screen (core mechanic.ts `CountDef`; BRIEF 5.33; LN172, LN226; A3 r2, the
// buildable critic's B4): the noise heard toward the next mark, as the noise line says it ("Noise: 1 of 3"). Its `set`
// moves the noise heard this fight within the mark it stands at, as a dig or a ring would, and passes no mark.
//
// This file does not import index.ts: index.ts reads `noiseCounts()` as it loads.

import type { CountDef, Json } from "../../../../packages/core/src/index.ts";
import type { NoiseState } from "../types.ts";
import { noiseTuning } from "./tuning.ts";

const stateOf = (s: Json): NoiseState => s as unknown as NoiseState;

/** The noise's counts (`Mechanic.counts`). */
export function noiseCounts(): readonly CountDef[] {
  return [
    {
      id: "toward",
      name: "noise toward the next mark",
      on: "fight",
      read: (es, s) => {
        const t = noiseTuning(es.game);
        return (stateOf(s).heard % (t.mark * t.unit)) / t.unit;
      },
      set: (es, s, n) => {
        const t = noiseTuning(es.game);
        const st = stateOf(s);
        const mark = t.mark * t.unit;
        st.heard = Math.floor(st.heard / mark) * mark + Math.max(0, Math.min(mark - 1, Math.round(n * t.unit)));
      },
      says: "Digging and the cards that ring fill it. When it reaches the mark the dark hears me, and what sleeps in the rock beside the seam stirs, or wakes.",
      // Raised by the Work's digs and rings; it falls back as it passes a mark. Taken away, the mark it would have passed
      // is not passed, and who it would have woken sleeps on: he comes in as that Work ends and moves in the next turn's foes'
      // turn. The reading follows a count's work `lands` turns past the next turn's start (ask A3-counts-later, answered;
      // LN463, 2026-12-21): one holds his first move, so the count claims the move it spurs in the foes' turn.
      claims: { raisedBy: ["turn"], loweredBy: ["turn"], does: [{ move: "spurs", when: "foes" }] },
      mechanic: "noise",
      lands: 1,
    },
  ];
}
