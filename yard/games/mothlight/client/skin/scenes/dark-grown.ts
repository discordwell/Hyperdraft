// The One You Cut Loose: half over the water and half under it. Over it Pip leans from his boat with the lantern; under the
// boat, twice as wide, is the bell of the jellyfish he cut out of the net, a piece of that net still on one of her arms.

import * as THREE from "three";
import type { Pose, V3 } from "../poses.ts";
import { POSES } from "../poses.ts";
import { Heap, mix, ramp, sin } from "./cove-stuff.ts";
import type { Stuff } from "./cove-stuff.ts";
import { boat, ridges } from "./cove-things.ts";
import type { Is, Line } from "./dark-great.ts";
import { arm, great } from "./dark-great.ts";
import { OVER_IT, under } from "./dark-under.ts";
import type { Making, Now, Scene } from "./scene.ts";
import { specks } from "./shark.ts";

const EYE: V3 = [0, 0.3, 5];
/** The boat's middle and her size; the middle of the jellyfish's bell, and how far it is from there to its margin. */
const HERS: V3 = [-0.1, 0.09, -0.4], SIZE = 0.64, BELL: V3 = [0.42, -2.0, -0.75], WIDE = 2.05;
/** `ride`: how far she lifts the boat, when, and how far she carries it off. */
const LIFTS = { from: 140, ms: 620, high: 0.62 } as const, CARRIES = { from: 760, ms: 2300, far: 4.2 } as const;
type Does = Pick<Now, "did">;
const lifted = ({ did }: Does): number => LIFTS.high * did("ride", LIFTS.from, LIFTS.from + LIFTS.ms), carried = ({ did }: Does): number => CARRIES.far * did("ride", CARRIES.from, CARRIES.from + CARRIES.ms);
/** `ahead`: how far she has gone on, 0 to 1. */
const gone = ({ did }: Does): number => did("ahead", 160, 2900);
/** The moment she is touched. */
const stung = ({ did }: Does): number => did("sting", 350, 400) * (1 - did("sting", 520, 1300));

const is = (now: Now): Is => {
  const { time, did, dark } = now, up = lifted(now), g = gone(now);
  return {
    at: [BELL[0] + 0.05 * sin(time * 0.31) - carried(now) - 3.6 * g, BELL[1] + 0.05 * sin(time * 0.43 + 1) + up * 1.5 + 0.35 * g, BELL[2] - 3.4 * g],
    lean: [0.10 + 0.03 * sin(time * 0.37), 0.2 + 0.05 * sin(time * 0.21), -0.05 + 0.04 * sin(time * 0.29) + 0.2 * ramp(carried(now), 0, 1) + 0.95 * ramp(g, 0, 0.35)],
    much: (1 - 0.85 * dark) * (1 - 0.6 * ramp(g, 0.5, 1)), flash: stung(now), beat: 1.6 * did("ride", 60, 300) + 1.8 * did("ahead", 60, 400),
  };
};

const RESTS: Line = [[-0.2, -2.25, -0.2], [-1.0, -2.6, 0.3], [-1.78, -2.35, 0.6], [-2.02, -1.6, 0.6], [-1.72, -0.95, 0.55], [-1.35, -0.55, 0.45]];
const HOLDS: Line = [[-0.2, -2.25, -0.2], [-1.1, -2.4, 0.3], [-1.9, -1.75, 0.55], [-1.8, -0.75, 0.5], [-1.3, 0.12, 0.45], [-0.78, 0.5, 0.35]];
const lies = (now: Now): Line => {
  const k = now.did("sting", 40, 360) * (1 - 0.8 * now.did("sting", 700, 1700)), { at } = is(now), g = ramp(gone(now), 0, 0.3);
  return RESTS.map((p, i): V3 => { const q = HOLDS[i]!, x = mix(p[0], q[0], k), y = mix(p[1], q[1], k), t = i / 5; return [mix(x, 0.7 + 2.1 * t, g) + at[0] - BELL[0], mix(y, -2.4 - 0.7 * t, g) + at[1] - BELL[1], mix(p[2], q[2], k) + at[2] - BELL[2]]; });
};

function skiff({ far, stuff, onFrame }: Making): void {
  const heap = new Heap(), all = new THREE.Group(), wood: Stuff = { color: "#a87a4c", under: "#5e3d22", of: "wood", rough: 0.7 };
  boat(heap, "#7c3f3a");
  heap.within([0, 0, 0]);
  for (const x of [0.12, 0.98]) heap.sheet(wood, 6, 8, (u, v): V3 => [x + 0.28 * u, 0.2 + 0.015 * sin(u * Math.PI), mix(-0.56, 0.56, v)], (px, _y, z) => [z, px, 0]);
  const hull = heap.mesh(stuff(), false);
  hull.renderOrder = OVER_IT;
  all.add(hull);
  all.scale.setScalar(SIZE);
  far.add(all);
  onFrame((now) => {
    const { time, did } = now, up = lifted(now), knock = stung(now);
    all.position.set(HERS[0] - carried(now) - 0.9 * did("ahead", 700, 3000), HERS[1] + up + 0.018 * sin(time * 1.1), HERS[2]);
    all.rotation.set(0.05 + 0.03 * sin(time * 0.9), 0.16, 0.025 * sin(time * 0.8 + 1) + 0.05 * knock + 0.06 * sin(time * 2.2) * ramp(up, 0, 0.4));
  });
}

/** Over her side, the lantern held down to the water. */
const LEANS: Pose = { arm: [0.8, 0.02, 0.6], hand: [-0.7, -0.5, 0.5], wings: [0.42, 0.34, 0.4], legs: [[0, 0.1], [0, 0.1]], lean: [0.5, 0], scarf: -0.4 };
const TOUCHES: Pose = { ...POSES.reaches, hand: [-0.5, 0.0, 0.85], lean: [0.4, 0] };
const JOLTS: Pose = { ...LEANS, arm: [0.8, 0.45, 0.2], hand: [-0.7, 0.4, 0.3], lean: [-0.3, 0], wings: [0.1, 0.1, 0.8] };
const PIPS: V3 = [-0.4, 0.27, -0.04];

export const grown = (): Scene => ({
  eye: { at: EYE, to: [0, EYE[1], 0], up: 0.8, upright: true },
  moon: { at: [1.25, 1.75, 0.34], shine: 0.9 },
  over: "#7f66c0", under: "#1d3a64", dim: 0.6, bounce: 0.3,
  skies: { cloud: [0.58, 0.94], swell: 0.06 }, afar: false,
  lamp: { power: 1, spill: [2.6, 0.5] },
  pip: { at: PIPS, tall: 0.86, as: LEANS, look: [30, -26], flip: true },
  marks: { gives: [-1.3, -0.3, 0.5], from: [-1.2, -0.5, 0.5] },
  answers: {
    ride: [{ from: LIFTS.from, ms: LIFTS.ms, to: { at: [PIPS[0], PIPS[1] + LIFTS.high, PIPS[2]], as: "lifts", look: [30, 8] } }, { from: CARRIES.from, ms: CARRIES.ms, to: { at: [PIPS[0] - CARRIES.far, PIPS[1] + LIFTS.high, PIPS[2]] } }],
    sting: [{ from: 0, ms: 340, to: { as: TOUCHES, look: [34, -10] } }, { from: 370, ms: 160, to: { as: JOLTS, at: [PIPS[0] + 0.14, PIPS[1] + 0.06, PIPS[2]] } }, { from: 1000, ms: 500, to: { as: "lifts", at: [PIPS[0] + 0.1, PIPS[1], PIPS[2]] } }],
    ahead: [{ from: 60, ms: 420, to: { as: "lifts", look: [34, 4] } }, { from: 700, ms: 2300, to: { at: [PIPS[0] - 0.9, PIPS[1], PIPS[2]] } }],
  },
  pieces: [
    under((now, into) => { const { at, much, flash } = is(now); into.set(at[0], at[1] + 0.3, at[2], WIDE * 1.05); return much * (1 + flash); }),
    skiff, great(WIDE, is), arm(lies, is), specks,
    (it) => ridges(it, [[-58, 4.6, "#38244c", -58, -8], [-74, 3.6, "#301f45", 2, 66]]),
  ],
});
