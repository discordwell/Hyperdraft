// Family `noise` (A3 r1; part P-noise): the ops that make, read and quiet the noise from a card (synthesis 12.2 S36,
// S42, S43) and the port's verbs over the noise module's state (its marks, its noise). The noise module
// itself is mechanics/noise/**, P-noise's too; `course` writes none of its state (promise 11), so these verbs reach it
// through the noise's own exports, and a ring is heard as a spike's is (the course's `rang` event).
//
//   - S36 `repeat` (Deep Echo): the next card fires once more for each of its count, read as the Work reaches it (the
//     dark's marks: what the noise had heard before this Work, since a Work's own noise is counted as it ends);
//   - S42 `noise` (Crack It Open, Set a Prop, ...): the card rings `n` times as it fires, each ring a spike's (`rang`
//     1, heard at the noise's `ring`), so a Once More before it rings it twice over and Rings of Felt quiets it;
//   - S43 `hush` (Hush): the port's `hush`, which says the course's `hushed`; the noise hears it as its Work ends and
//     lowers the fight's noise by `n` (noise/index.ts `workNoise`, rule noise.hush), so the course writes no noise;
//   - `braceDoor` (Brace the Door, 2026-12-22): Guard for the foes standing, and who this Work wakes, or who waited here,
//     comes in a turn later: the noise holds the one who waited at once (`holdsDoor`), and at the course's `barred` the
//     other as the Work ends;
//   - `bone` (Throw It a Bone, 2026-12-24): the noise wakes who sleeps here, or turns who is up (`throwsBone`); where his hits
//     go then is asked as each comes (course/index.ts `beforeBlock`);
//   - `drop` (See You Downstairs, 2026-12-24): the noise takes the front foe out of this fight and into the next (`dropsDown`), as
//     who waits in a room ahead is its own (noise/waits.ts); the course says it (`dropped`).

import type { EncSim } from "../../../../../packages/core/src/index.ts";
import { emitMech } from "../../../../../packages/core/src/index.ts";
import type { About } from "../../types.ts";
import { COURSE } from "../../types.ts";
import { dropsDown, holdsDoor, marksOf, throwsBone } from "../../noise/index.ts";
import { NOISE_TUNING, noiseNumber } from "../../noise/tuning.ts";
import { emitAbout } from "../port.ts";
import { countWords, rise, timesWord } from "./counts.ts";
import { SCALES } from "../scales.ts";
import { sizeAt, stepsAt } from "../tiers.ts";
import { is, reachedDo } from "./family.ts";
import type { Family, PortSlice } from "./family.ts";

const aboutAt = (card: number, b: number): About => (b < 0 ? { card } : { card, block: b });

/**
 * The fires a climbing repeat gives for `n` of its count: the most k whose `rise` (1, 3, 6, 10) is at most n (A3 r2
 * fixer, the referee's F4). Deep Echo read the marks its own repeats raised: laid before Staircase, Behind the Ore and a
 * Pick, it lifted them a tier for each mark, the Pick dug ore by that tier, the ore's noise made the marks, and the marks
 * doubled every Work (1, 2, 4, 9, 18, 36, 73) until a step took 15 s and the engine's stack overflowed. Each fire more
 * needing one more mark than the last, what repeats costs more each time it repeats (B5.29-fights-end), and the marks
 * grow as the square of the Works, never doubling.
 */
export function climbed(n: number): number {
  let k = 0;
  while (rise(k + 1) <= n) k++;
  return k;
}

/**
 * The noise `n` rings make, as the card says it. A card's words are given no game (words.ts `Say`), so a ring is said at
 * the pack's own tuning (`NOISE_TUNING.ring` over its `unit`), as the content states it; under a variant that changes the
 * ring (ring-and-a-half) the words would want the game's (words.ts `noiseWords`).
 */
const ringsSaid = (n: number): string => noiseNumber((n * NOISE_TUNING.ring) / NOISE_TUNING.unit);

/** What is left him of his health where it is divided by so many, in words; past them, as at a level lent her for a turn, "1/7 of its health". */
const PARTS: Readonly<Record<number, string>> = { 1: "full health", 2: "half its health", 3: "a third of its health", 4: "a quarter of its health", 5: "a fifth of its health", 6: "a sixth of its health" };

export const NOISE_OPS: Family<"repeat" | "noise" | "hush" | "braceDoor" | "bone" | "drop"> = {
  repeat: {
    part: "P-noise",
    fields: { at: is.word("next"), count: is.counted, climb: is.opt((v) => v === true) },
    // The extra fires are the Work's (`WorkScratch.extra`), as a Once More's are, so they stack with one.
    fire: (op, x) => {
      const n = x.count(op.count, { built: x.self });
      const k = op.climb === true ? climbed(n) : n;
      if (k <= 0) return;
      for (const b of x.reach(op.at, x.end)) x.w.extra[b]! += k;
    },
    words: (op) =>
      op.climb === true
        ? op.count === "marks"
          ? `${reachedDo(op.at, "activate", "again")} if the dark heard you, twice if ${rise(2)} times`
          : `${reachedDo(op.at, "activate", "again")} with one ${countWords(op.count)}, twice with ${rise(2)}`
        : `${reachedDo(op.at, "activate", "once more")} per ${countWords(op.count)}`,
    // No card that stands holds it: a move's worth is what its Work did, which the leaf already reads.
    worth: () => 0,
    // `own` is a spike's own number, which no move holds: a repeat of it grows with the turns, as the spike does.
    scales: (op) => [op.count === "own" ? SCALES.turns : SCALES[op.count]],
  },
  noise: {
    part: "P-noise",
    fields: { n: is.whole },
    fire: (op, x) => {
      for (let i = stepsAt(op.n, x.s.tier); i > 0; i--) x.port.emit("rang", 1, aboutAt(x.s.uid, x.b));
    },
    // The integrator (2026-12-12; P-noise's open 2): the game's ring where the words are said for a game, the pack's else.
    words: (op, s) => `noise ${s.ring === undefined ? ringsSaid(s.n(op.n)) : noiseNumber(s.n(op.n) * s.ring)}`,
    // Its price is the noise module's: what the noise wakes is priced at the leaf as an arrival told (noise `value`).
    worth: () => 0,
    scales: () => [],
  },
  hush: {
    part: "P-noise",
    fields: { n: is.whole },
    fire: (op, x) => x.port.hush(stepsAt(op.n, x.s.tier)),
    // Short (LN159): when it falls and how far is rule noise.hush's.
    words: (op, s) => `${s.n(op.n)} less noise`,
    // The noise it takes off is priced where the noise prices it: an arrival it keeps from waking (noise `value`).
    worth: () => 0,
    scales: () => [],
  },
  braceDoor: {
    part: "P-noise",
    fields: { size: is.size },
    fire: (op, x) => {
      x.port.guard(sizeAt(x.r.t, op.size, x.tier) * x.count("foes"));
      x.port.holdBack();
    },
    words: (op, s) => `Guard ${s.n(op.size)} per foe. What your noise wakes comes a turn later`,
    // A move: its Guard is in the leaf's HP after the foes' turn.
    worth: () => 0,
    scales: () => [SCALES.foes],
  },
  bone: {
    part: "P-noise",
    fields: { times: is.whole },
    fire: (op, x) => x.port.throwBone(stepsAt(op.times, x.s.tier)),
    // 2026-12-24, as asked, word for word: "Wake what sleeps here. It hits the front foe, not you." That it leaves with the last of the rest, the fight's own rule says (noise `bone`).
    words: (op, s) => `Wake what sleeps here. It hits the front foe, not you${s.n(op.times) === 1 ? "" : `, ${timesWord(s.n(op.times))} as hard`}`,
    // What it keeps off her and does to the others is priced where the noise prices who it woke (noise `value`).
    worth: () => 0,
    scales: () => [],
  },
  drop: {
    part: "P-noise",
    fields: { parts: is.whole },
    fire: (op, x) => x.port.dropDown(x.foes("front"), stepsAt(op.parts, x.s.tier), aboutAt(x.s.uid, x.b)),
    words: (op, s) => `The front foe drops down a hole. You meet it again in your next fight, at ${PARTS[s.n(op.parts)] ?? `1/${s.n(op.parts)} of its health`}`,
    // The noise prices whom she meets again (noise `value`).
    worth: () => 0,
    scales: () => [],
  },
};

/**
 * The real port's noise verbs (port.ts joins them), over the noise module's state, which the course reads and never
 * writes: the marks through the noise's exports, and a hush as the course's public event `hushed`, which
 * the noise hears as the Work ends (its `turnEnd`).
 */
export const noisePort = (es: EncSim): PortSlice<"marks" | "hush" | "holdBack" | "throwBone" | "dropDown"> => ({
  marks: () => marksOf(es),
  hush: (n) => emitMech(es, COURSE, "hushed", n),
  holdBack: () => {
    holdsDoor(es);
    emitMech(es, COURSE, "barred", 1);
  },
  throwBone: (times) => throwsBone(es, times),
  dropDown: (foes, parts, about) => dropsDown(es, foes, parts, (foe, left) => emitAbout(es, "dropped", left, { ...about, foe })),
});
