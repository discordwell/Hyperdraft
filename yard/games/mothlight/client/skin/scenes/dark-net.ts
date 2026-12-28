// The Stinging Net, from within: a net hangs from its boom over the water with live jellyfish in it, and we are in it with
// them. Pip has pulled a mesh wide and puts his hand through, for what lies at the bottom.

import * as THREE from "three";
import type { Pose } from "../poses.ts";
import { POSES } from "../poses.ts";
import { hotness } from "./cove-air.ts";
import { Heap, PI, TAU, abs, cos, exp, hypot, max, min, mix, ramp, sin, times } from "./cove-stuff.ts";
import type { Stuff, V3 } from "./cove-stuff.ts";
import { button } from "./dark-gold.ts";
import type { Jelly } from "./dark-jelly.ts";
import { jelly } from "./dark-jelly.ts";
import { softly } from "./dark-soft.ts";
import type { Making, Scene } from "./scene.ts";

const EYE: V3 = [0.02, 1.0, 3.1], NEAR = 1.5;
/** The point `z` toward us that is seen there on the glass: across from the middle of what is free, and up. */
const seen = (x: number, y: number, z: number): V3 => { const k = (EYE[2] - z) / (5 * NEAR); return [EYE[0] + x * k, EYE[1] + y * k, z]; };

/** The mesh he has pulled wide, and how wide. */
const HAND = { x: -0.28, y: 0.8, r: 0.165 };
const MESH = { wide: 0.27, high: 0.31, x: 0.088, y: 0.07 };
/** Where the net is that would hang flat: it comes toward us at its sides and its foot, as a bag does, and goes round his hand. */
function hangs(x: number, y: number): V3 {
  const dx = x - HAND.x, dy = (y - HAND.y) * 0.9, d = hypot(dx, dy) || 1e-3, k = (d ** 3 + HAND.r ** 3 * exp(-d * d * 3)) ** (1 / 3) / d, u = HAND.x + dx * k, v = HAND.y + dy * k / 0.9;
  const z = 0.6 + 0.045 * sin(x * 3.1 + y * 2) + 0.03 * sin(y * 5 - x * 4) + 0.62 * ramp(abs(x - 0.1), 0.75, 1.5) + 0.75 * ramp(y, 0.42, -0.1);
  return [u + 0.012 * sin(y * 9 + x * 5), v - 0.02 * sin(x * 4 + 1), z];
}

export const HEMP: Stuff = { color: "#6d6455", under: "#2c2a28", of: "wool", rough: 0.8 };
/** Two strands laid round each other, as one skin. */
export function cord(heap: Heap, at: (t: number) => V3, long: number, r: number, fine: number, s = HEMP): void {
  const rows = max(3, Math.round(long / fine)), up = new THREE.Vector3(), way = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), here = new THREE.Vector3(), light = new THREE.Color(s.color), dark = new THREE.Color("#2e2b28");
  const rings = Array.from({ length: rows + 1 }, (_, j) => { const t = j / rows; here.set(...at(t)); way.set(...at(Math.min(1, t + 0.01))).sub(up.set(...at(max(0, t - 0.01)))).normalize(); a.set(0.2, 0.1, 1).addScaledVector(way, -a.dot(way)).normalize(); b.crossVectors(way, a); return [here.clone(), a.clone(), b.clone()] as const; });
  const turn = (v: number) => (v * long) / (r * 7);
  heap.sheet(s, 6, rows, (u, v) => { const [p, c, d] = rings[Math.round(v * rows)]!, w = u * TAU, k = r * (1 + 0.24 * cos(2 * (w - turn(v)))), x = k * cos(w), y = k * sin(w); return [p.x + x * c.x + y * d.x, p.y + x * c.y + y * d.y, p.z + x * c.z + y * d.z]; }, (_x, _y, _z, u, v) => [v * long * 3, u * 0.2, 0.2], true, (u, v) => light.clone().lerp(dark, 0.5 - 0.5 * cos(2 * (u * TAU - turn(v)))));
}

/** The knot that parts when one is cut loose. */
const PARTS = [7, 9] as const;
/** The net, and in it, `swings`, whoever hangs in it: all of it goes to and fro from its boom. */
const mesh = (swings: THREE.Group) => ({ stuff, onFrame, near }: Making): void => {
  const heap = new Heap(), four = new Heap(), ends = new Heap(), LOW = -2, HIGH = 14, LEFT = -8, RIGHT = 15, all = new THREE.Group();
  const is = (m: number, n: number) => m === PARTS[0] && n === PARTS[1], odd = (k: number) => ((k % 2) + 2) % 2 === 1;
  const on = (m: number, n: number): V3 => hangs(MESH.x + (m * MESH.wide) / 2, MESH.y + (n * MESH.high) / 2);
  // Each cord goes right through, corner to corner.
  for (const way of [1, -1] as const) for (let start = LEFT - HIGH; start <= RIGHT + HIGH; start++) {
    if (odd(start)) continue;
    let run: (readonly [number, number])[] = [];
    const lay = (): void => {
      const its = run, N = its.length - 1;
      if (N > 0) cord(heap, (t) => { const k = min(N - 1, Math.floor(t * N)), f = t * N - k, a = its[k]!, b = its[k + 1]!; return on(mix(a[0], b[0], f), mix(a[1], b[1], f)); }, N * 0.206, 0.0105, its[0]![0] > 8 && its[N]![0] > 8 ? 0.13 : 0.05);
      run = [];
    };
    for (let n = LOW; n <= HIGH; n++) { const m = way * n + start; if (m < LEFT || m > RIGHT || is(m, n)) lay(); else run.push([m, n]); }
    lay();
  }
  for (let n = LOW; n <= HIGH; n++) for (let m = LEFT; m <= RIGHT; m++) if (!odd(m + n) && !is(m, n)) knot(heap, on(m, n), m * 1.3 + n);
  knot(four, on(...PARTS), 2);
  for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
    cord(four, (t) => on(PARTS[0] + a * t, PARTS[1] + b * t), 0.206, 0.0105, 0.028);
    const [x, y, z] = on(PARTS[0] + a, PARTS[1] + b);
    cord(ends, (t) => [x - a * 0.05 * sin(t * 2.4), y + (b > 0 ? -0.15 * t : 0.05 * sin(t * 2.2) - 0.09 * t * t), z + 0.05 * t], 0.16, 0.0105, 0.02);
  }
  const material = stuff({ rim: 0.8 }), whole = heap.mesh(material, false), tied = four.mesh(material, false), loose = ends.mesh(material, false);
  all.position.set(0, 2.5, 0.6);
  for (const o of [whole, tied, loose, swings]) { o.position.set(0, -2.5, -0.6); all.add(o); }
  near.add(all);
  onFrame(({ time, did, since }) => {
    const ms = since("drag"), jerk = ms < 0 ? 0 : 0.05 * sin((ms - 200) / 130) * exp(-max(0, ms - 200) / 700) * ramp(ms, 200, 300), cut = did("cut", 380, 400) > 0;
    all.rotation.z = 0.012 * sin(time * 0.7) - 0.16 * did("drag", 200, 900) + jerk;
    all.rotation.x = 0.014 * sin(time * 0.53 + 1);
    tied.visible = !cut;
    loose.visible = cut;
  });
};
/** Where two cords go through one another. */
export function knot(heap: Heap, [x, y, z]: V3, seed: number): void {
  heap.within([x, y, z], [0.3 * sin(seed), 0.4 * cos(seed), 0.5 * sin(seed * 2)]);
  heap.ball({ ...HEMP, color: "#7a705f" }, [0, 0, 0], 0.021, 0.018, 0.02, 9);
  heap.add(new THREE.TorusGeometry(0.0165, 0.0085, 5, 10).rotateY(0.9), HEMP).within([0, 0, 0]);
}

/** Who else is in it: where on the glass, how far off, how large there, how it hangs; which are drawn first. */
type Lies = { readonly at: V3; readonly r: number; readonly turn: V3; readonly long: number; readonly free?: true };
const THERE: readonly Lies[] = [
  { at: seen(2.05, -0.55, 0.1), r: 0.2, turn: [0.2, 0, 0.5], long: 2.4 },
  { at: seen(0.55, 2.35, 0.85), r: 0.2, turn: [0.15, 0, -0.1], long: 2.6 },
  { at: seen(-2.15, 0.1, 1.05), r: 0.18, turn: [0.3, 0, 0.55], long: 2 },
  { at: seen(1.85, 1.0, 1.1), r: 0.22, turn: [0.35, 0, -0.5], long: 2.2, free: true },
  { at: seen(2.0, -2.0, 1.35), r: 0.17, turn: [0.5, 0, -0.35], long: 1.8 },
  { at: seen(-1.15, -2.0, 1.4), r: 0.165, turn: [0.55, 0, 0.3], long: 1.6 },
  { at: seen(-2.35, -1.2, 1.5), r: 0.2, turn: [0.5, 0, 0.6], long: 1.8 },
  { at: seen(-1.45, 1.75, 1.6), r: 0.28, turn: [0.6, 0, 0.75], long: 1.8 },
];
const crowd = (swings: THREE.Group) => ({ light, onFrame }: Making): void => {
  const all: Jelly[] = [];
  THERE.forEach(({ at, r, turn, long }, i) => { const one = jelly(light, i * 1.7 + 0.4, 40 + i, long, i === 0 ? "#125a86" : "#1f86c4", i === 0 ? "#5fa6c4" : "#a9e6ff"); one.root.position.set(...at); one.root.rotation.set(...turn); one.root.scale.setScalar(r); swings.add(one.root); all.push(one); });
  onFrame(({ time, did, since, dark }) => all.forEach((one, i) => {
    const { at, turn, r, free } = THERE[i]!, id = i * 1.7, ms = since("drag"), lag = ms < 0 ? 0 : 0.10 * sin((ms - 320 - i * 40) / 170) * exp(-max(0, ms - 320) / 900) * ramp(ms, 320, 460), off = free ? did("cut", 420, 2300) : 0;
    one.root.position.set(at[0] + 0.012 * sin(time * 0.6 + id) + lag * r * 3 + 0.5 * off, at[1] + 0.018 * sin(time * 0.8 + id * 2) + 0.9 * off * off + 0.12 * off, at[2] + 0.25 * off);
    one.root.rotation.set(turn[0] + 0.05 * sin(time * 0.5 + id), turn[1], turn[2] + 0.06 * sin(time * 0.43 + id * 3) + lag * 2 + 0.5 * off);
    one.flash.value = Math.max(did("reach", 260 + i * 35, 360 + i * 35) * (1 - did("reach", 480, 1100)), 0.7 * did("drag", 360, 460) * (1 - did("drag", 600, 1300)), free ? 0.8 * did("cut", 380, 440) * (1 - did("cut", 500, 1000)) : 0);
    one.much.value = 1 - 0.85 * dark;
  }));
};

/** What lies at the bottom, under them: more of it than he can hold. */
const gold = (swings: THREE.Group) => ({ stuff, roll, onFrame, near }: Making): void => {
  const heap = new Heap(), [x, y, z] = seen(0.05, -2.08, 1.02);
  times(46, (i) => { const k = Math.sqrt((i + 0.4) / 46), a = i * 2.39996 + 0.4, dx = 0.52 * k * cos(a), dz = 0.24 * k * sin(a); button(heap, [x + dx, y + 0.16 * (1 - k * k) + 0.014 * roll(), z + dz], [0.8 + 0.8 * (roll() - 0.5) + dz * 1.2, 0, -dx * 0.7 + 0.5 * (roll() - 0.5)], 0.07 + 0.016 * roll(), i, 16, 0.24, 0.42); });
  const m = heap.mesh(stuff({ rim: 0.2 }), false), much = { value: 1 };
  swings.add(m);
  near.add(hotness([x, y + 0.05, z - 0.12], 1.3, much));
  onFrame(({ did, dark }) => { m.position.y = -0.05 * did("reach", 420, 760); much.value = (0.5 + 0.5 * did("reach", 240, 420) * (1 - did("reach", 700, 1400))) * (1 - dark); });
};

/** The deck he stands on. */
function deck({ put, stuff, roll }: Making): void {
  const heap = new Heap();
  for (let x = -2.2, i = 0; x < 3.4; i++) { const w = 0.2 + 0.06 * roll(); heap.within([x + w / 2, -0.03 + 0.008 * roll(), -1.6], [PI / 2, 0, PI / 2]).board({ color: ["#6a5342", "#5c4839", "#765c49"][i % 3]!, under: "#2a1d18", of: "wood", rough: 0.8 }, 4.2, w - 0.012, 0.055, i * 1.7); x += w; }
  put(heap, { of: stuff({ rim: 0.1 }), casts: false });
}

/** The light the jellyfish give. */
function cold({ near, onFrame }: Making): void {
  const l = new THREE.PointLight("#4db4ff", 1, 0, 2.2);
  l.position.set(-0.95, 1.95, 1.0);
  near.add(l);
  onFrame(({ time, dark, did }) => { l.intensity = (6.5 + 0.9 * sin(time * 1.3)) * (1 - dark) * (1 + 1.6 * did("reach", 260, 380) * (1 - did("reach", 480, 1000)) + 0.8 * did("drag", 360, 460) * (1 - did("drag", 600, 1300))); });
}

const GROPES: Pose = { ...POSES.gropes, hand: [-0.12, 0.04, 0.99], arm: [0.86, 0.16, 0.42], wings: [0.42, 0.34, 0.1], lean: [0.06, 0] };
const DEEPER: Pose = { ...GROPES, hand: [-0.05, -0.42, 0.9], lean: [0.2, 0], nod: 0.16 };
const HAULS: Pose = { ...GROPES, hand: [-0.5, 0.1, 0.86], lean: [-0.06, 0.16], wings: [0.2, 0.2, 0.36] };
const CUTS: Pose = { ...GROPES, arm: [0.86, 0.4, 0.5], hand: [0.35, 0.3, 0.88], nod: -0.08 };

export function net(): Scene {
  const swings = new THREE.Group();
  return {
    eye: { at: EYE, to: [EYE[0], EYE[1], 0], up: 0, near: NEAR, upright: true }, tight: { near: 1.27, up: -0.2 },
    moon: { way: [-0.55, 0.6, -0.55], color: "#a9d8ee", shine: 1.4 },
    over: "#2f6a9c", under: "#141523", dim: 0.34, bounce: 0.3,
    skies: { stars: 0 }, sea: false, bare: true,
    lamp: { power: 1.1 },
    pip: { at: [-0.12, 0, 0], tall: 1.74, as: GROPES, look: [2, 4], awake: true },
    marks: { gives: seen(-0.4, -1.5, 1.0), from: seen(0.1, -1.7, 1.0) },
    answers: {
      reach: [{ from: 0, ms: 330, to: { at: [-0.08, 0.0, 0.16], as: DEEPER, look: [6, -8] } }, { from: 760, ms: 620, to: { at: [-0.14, 0, -0.06], as: GROPES, look: [0, 6] } }],
      drag: [{ from: 0, ms: 300, to: { as: { ...HAULS, lean: [0.1, 0] } } }, { from: 300, ms: 760, to: { at: [-0.46, 0, -0.1], as: HAULS, look: [-24, 4] } }],
      cut: [{ from: 0, ms: 360, to: { as: CUTS, look: [26, 14] } }],
    },
    pieces: [(it) => softly(it, 0.7), deck, mesh(swings), crowd(swings), gold(swings), cold],
  };
}
