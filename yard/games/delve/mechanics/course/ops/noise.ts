// Family `noise` (A3 r1; part P-noise): the ops that make, read and quiet the noise from a card (synthesis 12.2 S36,
// S42, S43) and the port's verbs over the noise module's state (its marks, its noise, its arrivals). The noise module
// itself is mechanics/noise/**, P-noise's too; `course` writes none of its state (promise 11), so these verbs reach it
// through the noise's own exports, and a ring is heard as a spike's is (the course's `rang` event).
//
//   - S36 `repeat` (Deep Echo): the next card fires once more for each of its count, read as the Work reaches it (the
//     dark's marks: what the noise had heard before this Work, since a Work's own noise is counted as it ends);
//   - S42 `noise` (Feather and Plug, Set a Prop, ...): the card rings `n` times as it fires, each ring a spike's (`rang`
//     1, heard at the noise's `ring`), so a Swing Through before it rings it twice over and Rings of Felt quiets it;
//   - S43 `hush` (Hush): the port's `hush`, which says the course's `hushed`; the noise hears it as its Work ends and
//     lowers the fight's noise by `n` (noise/index.ts `workNoise`, rule noise.hush), so the course writes no noise.

import type { EncSim } from "../../../../../packages/core/src/index.ts";
import { emitMech } from "../../../../../packages/core/src/index.ts";
import type { About } from "../../types.ts";
import { COURSE } from "../../types.ts";
import { arrivedOf, marksOf } from "../../noise/index.ts";
import { NOISE_TUNING, noiseNumber } from "../../noise/tuning.ts";
import { countWords } from "./counts.ts";
import { SCALES } from "../scales.ts";
import { is } from "./family.ts";
import type { Family, PortSlice } from "./family.ts";

const aboutAt = (card: number, b: number): About => (b < 0 ? { card } : { card, block: b });

/**
 * The noise `n` rings make, as the card says it. A card's words are given no game (words.ts `Say`), so a ring is said at
 * the pack's own tuning (`NOISE_TUNING.ring` over its `unit`), as the content states it; under a variant that changes the
 * ring (ring-and-a-half) the words would want the game's (words.ts `noiseWords`).
 */
const ringsSaid = (n: number): string => noiseNumber((n * NOISE_TUNING.ring) / NOISE_TUNING.unit);

export const NOISE_OPS: Family<"repeat" | "noise" | "hush"> = {
  repeat: {
    part: "P-noise",
    fields: { at: is.word("next"), count: is.counted },
    // The extra fires are the Work's (`WorkScratch.extra`), as a Swing Through's are, so they stack with one.
    fire: (op, x) => {
      const k = x.count(op.count, { built: x.self, end: x.end });
      if (k <= 0) return;
      for (const b of x.reach(op.at, x.end)) x.w.extra[b]! += k;
    },
    words: (op) => `the next card fires once more for each ${countWords(op.count)}`,
    // No card that stands holds it: a move's worth is what its Work did, which the leaf already reads.
    worth: () => 0,
    // `own` is a spike's own number, which no move holds: a repeat of it grows with the turns, as the spike does.
    scales: (op) => [op.count === "own" ? SCALES.turns : SCALES[op.count]],
  },
  noise: {
    part: "P-noise",
    fields: { n: is.count },
    fire: (op, x) => {
      for (let i = 0; i < op.n; i++) x.port.emit("rang", 1, aboutAt(x.s.uid, x.b));
    },
    // The integrator (2026-12-12; P-noise's open 2): the game's ring where the words are said for a game, the pack's else.
    words: (op, s) => `it makes ${s.ring === undefined ? ringsSaid(op.n) : noiseNumber(op.n * s.ring)} noise as it fires`,
    // Its price is the noise module's: what the noise wakes is priced at the leaf as an arrival told (noise `value`).
    worth: () => 0,
    scales: () => [],
  },
  hush: {
    part: "P-noise",
    fields: { n: is.count },
    fire: (op, x) => x.port.hush(op.n),
    // Short (LN159): when it falls and how far is rule noise.hush's.
    words: (op) => `the noise falls by ${op.n}, this Work's own noise included`,
    // The noise it takes off is priced where the noise prices it: an arrival it keeps from waking (noise `value`).
    worth: () => 0,
    scales: () => [],
  },
};

/**
 * The real port's noise verbs (port.ts joins them), over the noise module's state, which the course reads and never
 * writes: the marks and the arrivals through the noise's exports, and a hush as the course's public event `hushed`, which
 * the noise hears as the Work ends (its `turnEnd`).
 */
export const noisePort = (es: EncSim): PortSlice<"marks" | "hush" | "arrived"> => ({
  marks: () => marksOf(es),
  hush: (n) => emitMech(es, COURSE, "hushed", n),
  arrived: () => arrivedOf(es),
});
