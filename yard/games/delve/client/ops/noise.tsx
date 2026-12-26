// Family `noise`'s lines on a card's face (A3 r1; part P-noise): one an op of mechanics/course/ops/noise.ts, in glyphs and
// numbers (client/ops/line.tsx); the card's sentence is its tooltip.
//   - repeat (Deep Echo): the next card fires once more for each of its count: "{twice}+1×{count} →", or, laid, the fires
//     the Work as laid gives it ("{twice}+2 →");
//   - noise: the noise it makes as it fires, "+3{noise}", at the pack's ring (a line is given no game, as a card's words);
//   - hush (Hush): the noise it takes off, "−3{noise}";
//   - braceDoor (Brace the Door): Guard for each foe standing, and a turn more for who the noise woke, "{guard}8×{fight} {waits}+1";
//   - bone (Throw It a Bone): who comes for the noise hits the front foe, "{waits}→{hit}", and how many times as hard;
//   - drop (See You Downstairs): the front foe goes to the next fight, "{front}→{fight}", with a part of its health.

import { climbed } from "../../mechanics/course/ops/noise.ts";
import { NOISE_TUNING, noiseNumber } from "../../mechanics/noise/tuning.ts";
import { countGlyph } from "./counts.tsx";
import { sizeAt } from "../../mechanics/course/tiers.ts";
import type { Lines } from "./line.tsx";
import { REACH, g } from "./line.tsx";

export const NOISE_LINES: Lines<"repeat" | "noise" | "hush" | "braceDoor" | "bone" | "drop"> = {
  repeat: (op, _tier, _t, counted) => `${g("twice")}+${counted === undefined ? `1×${g(countGlyph(op.count))}` : op.climb === true ? climbed(counted) : counted} ${REACH[op.at]}`,
  noise: (op) => `+${noiseNumber((op.n * NOISE_TUNING.ring) / NOISE_TUNING.unit)}${g("noise")}`,
  hush: (op) => `−${op.n}${g("noise")}`,
  braceDoor: (op, tier, t) => `${g("guard")}${sizeAt(t, op.size, tier)}×${g("fight")} ${g("waits")}+1`,
  bone: (op) => `${g("waits")}→${g("hit")}${op.times === 1 ? "" : `×${op.times}`}`,
  drop: (op) => `${g("front")}→${g("fight")} ${op.parts === 1 ? "" : `1/${op.parts} `}${g("health")}`,
};
