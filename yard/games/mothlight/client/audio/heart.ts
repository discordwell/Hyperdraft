// Pip's heart, as it is heard under a fight it has little health left in: a loop of four slow beats. hurt.ts says when.

import { Desk, thud } from "./kit.ts";
import { bed } from "./sea.ts";

const ROUND = { seconds: 8.2, tail: 1 };
/** When it beats, about every two seconds: from the last of them on to the first of the next round as well. */
const BEATS = [1.55, 3.6, 5.68, 7.7] as const;

/** Heard through a coat and some water: no edge to it, and nothing above a hum. */
export const HEART = bed(ROUND, async (ctx) => {
  const d = new Desk(ctx, 31, ROUND, { gain: -10, room: 0.9, dark: 700, top: 1000 });
  const s = d.synth(d.place({ wet: -11 }));
  BEATS.forEach((at, i) => {
    const hard = [1, 0.9, 1, 0.86][i]!;
    for (const [t, f, peak] of [[at, 104, 0.8], [at + 0.25, 86, 0.56]] as const) {
      thud(s, t, f, 0.2, peak * hard);
      // What a phone can play of it.
      s.burst({ at: t, dur: 0.11, type: "bandpass", freq: 430, to: 300, q: 0.7, attack: 0.008, peak: 1.7 * peak * hard });
    }
  });
});
