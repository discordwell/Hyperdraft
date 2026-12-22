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
      says: "Digging and the cards that ring fill it. When it reaches the mark the dark hears me, and something heavier comes for me a turn or two later.",
      // Raised by the Work's digs and rings; it falls back as it passes a mark. Taken away, the mark it would have passed
      // is not passed, and what it would have woken does not come: the mark passes as a turn ends, the tell shows at the
      // next turn's start, the arrival comes in a turn or two after and moves in the foes' turn after that. The reading
      // follows a count's work `lands` turns past the next turn's start (ask A3-counts-later, answered; LN463, 2026-12-21):
      // four turns hold the arrival's first move, so the count claims the move it spurs in the foes' turn.
      claims: { raisedBy: ["turn"], loweredBy: ["turn"], does: [{ move: "spurs", when: "foes" }] },
      mechanic: "noise",
      lands: 4,
    },
  ];
}
