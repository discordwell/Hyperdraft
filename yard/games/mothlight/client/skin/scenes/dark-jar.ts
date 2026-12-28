// A Moth in a Jar: somebody hung a big glass jar from the line over the quay, for a lamp, and what burns in it is a small
// moth that beats against the glass. Pip stands before it with his lantern and looks in; the harbour behind it is seen a
// second time in the glass, small and bent, and so is he.

import * as THREE from "three";
import type { Pose, V3 } from "../poses.ts";
import { POSES } from "../poses.ts";
import { Heap, PI, abs, cos, exp, floor, mix, ramp, sin, times } from "./cove-stuff.ts";
import type { Stuff } from "./cove-stuff.ts";
import { ridges } from "./cove-things.ts";
import { JAR, glassJar } from "./dark-glass.ts";
import { quay, town } from "./dark-harbour.ts";
import { alight, oneMoth } from "./dark-moth.ts";
import type { Making, Now, Scene } from "./scene.ts";

const TOP = 0.5, BIG = 1.28;
/** Where the line has the jar's wire, and where the jar's middle is then. */
const HOOK: V3 = [0.33, 1.86, 0.5], HANGS: V3 = [HOOK[0], HOOK[1] - JAR.hook * BIG, HOOK[2]];
/** Where he sets it down once he has it. */
const STANDS: V3 = [0.2, TOP + 0.302 * BIG, 0.52];

const chance = (n: number): number => { const x = sin(n * 91.7 + 3.1) * 4375.5; return x - floor(x); };
/** How long she is on her way from one try at the glass to the next, in s, and at what share of it she is there. */
const TRY = 1.5, HITS = 0.3;
/** The place of her `n`th try: round the jar, from the side away from us, and how high. */
const tries = (n: number): readonly [round: number, high: number] => [PI + 1.5 * (chance(n) - 0.5) + (n % 2 ? 0.35 : -0.35), 0.12 * (chance(n + 40) - 0.2)];

function jarAndMoth({ near, stuff, light, onFrame, roll }: Making): void {
  const hand = { value: new THREE.Vector3() }, burns = { value: 1 }, metal = stuff(), jar = glassJar(light, metal, hand), moth = oneMoth(alight(burns), roll), hung = new THREE.Group(), twig = new Heap();
  // Whoever put her there meant well by her: a twig and two leaves.
  const bark: Stuff = { color: "#6b4a34", under: "#2f1d14", of: "wood", rough: 0.9 }, leaf: Stuff = { color: "#8a7a3c", under: "#4b3f1e", of: "cloth", rough: 0.8, thin: 0.7 };
  twig.limb(bark, [[-0.13, -0.27, 0.05], [-0.04, -0.245, 0.0], [0.07, -0.2, -0.05], [0.165, -0.12, -0.08]], (t) => 0.0085 * (1 - 0.5 * t), 20, 6).limb(bark, [[0.03, -0.215, -0.03], [0.06, -0.16, 0.03], [0.09, -0.12, 0.06]], (t) => 0.005 * (1 - 0.6 * t), 10, 5);
  for (const [x, y, z, turn, size] of [[0.095, -0.115, 0.065, 0.6, 1], [-0.09, -0.268, 0.09, 2.6, 1.15]] as const) twig.sheet(leaf, 8, 10, (u, v): V3 => { const w = (u - 0.5) * 0.075 * sin(PI * v ** 0.8) * size, l = 0.12 * v * size; return [x + l * cos(turn) - w * sin(turn), y + 0.02 * sin(v * 3) + 0.35 * abs(w), z + l * 0.3 * sin(turn) + w * cos(turn)]; }, (_x, _y, _z, u, v) => [v * 0.4, u * 0.2, 0]);
  const sprig = twig.mesh(stuff(), false);
  // All that is in the glass is drawn after its far side and before its near one.
  (sprig.material as THREE.Material).transparent = true;
  for (const o of [sprig, moth.root]) o.traverse((m) => { m.renderOrder = 64; });
  jar.root.add(sprig);
  jar.root.scale.setScalar(BIG);
  hung.add(jar.root);
  near.add(hung, moth.root);
  const axis = new THREE.Vector3(), rest = new THREE.Vector3(), away = new THREE.Vector3(), before = new THREE.Vector3(), q = new THREE.Quaternion(), to = new THREE.Quaternion(), turn = new THREE.Euler(0, 0, 0, "YXZ");
  /** Her way out: over the rim, round him, and off into the night. */
  const out = new THREE.CatmullRomCurve3(([[HANGS[0], HANGS[1], HANGS[2]], [HANGS[0] - 0.02, HANGS[1] + 0.5, HANGS[2]], [-0.06, 1.72, 0.72], [-0.56, 1.52, 0.6], [-0.78, 1.42, 0.05], [-0.34, 1.62, -0.3], [0.16, 1.62, 0.1], [-0.02, 1.86, 0.5], [-0.5, 2.0, 0.2], [-0.9, 2.5, -1.6], [-1.6, 3.6, -5]] as const).map((p) => new THREE.Vector3(...p)));
  const wanders = (f: Now): number => {
    const { time, did } = f, n = floor(time / TRY), u = time / TRY - n, [a0, y0] = tries(n - 1), [a1, y1] = tries(n), k = ramp(u, 0, HITS), since = (u - HITS) * TRY, calm = did("sit", 200, 900);
    // She flies at it, is thrown back a little, and comes down along it beating.
    const back = since > 0 ? 0.3 * exp(-since * 5) * abs(sin(since * 9)) : 0.55 * sin(k * PI), slips = 0.05 * ramp(u, HITS, 1), a = mix(a0, a1, k) + 0.12 * sin(time * 2.3), r = 0.135 * (1 - back), y = mix(y0 - 0.05, y1 - slips, k) + 0.012 * sin(time * 7);
    axis.set(sin(a) * r, y, cos(a) * r);
    turn.set(-0.12 + 0.2 * back, a - PI, 0.5 * sin(n * 2.1) * k + 0.5 * sin((n - 1) * 2.1) * (1 - k) + 0.08 * sin(time * 5));
    q.setFromEuler(turn);
    if (calm > 0) { axis.lerp(rest.set(-0.098, 0.0, -0.1), calm); q.slerp(to.setFromEuler(turn.set(-0.06, 0.62, 0.16 + 0.02 * sin(time * 0.9))), calm); }
    const hit = since > 0 ? exp(-since * 2.6) * sin(since * 8) : 0;
    hung.rotation.set(0.012 * sin(time * 0.9) + 0.03 * cos(a1) * hit * (1 - calm), 0, 0.016 * sin(time * 0.7 + 1) - 0.035 * sin(a1) * hit * (1 - calm));
    return calm;
  };
  onFrame((f) => {
    const { time, did, since, flame, pip } = f, calm = wanders(f), taken = did("take", 300, 820), opens = did("open", 130, 380), drops = did("open", 420, 900), ms = since("open");
    // On the line, or on the planks beside his lantern.
    hung.position.set(mix(HOOK[0], STANDS[0], taken), mix(HOOK[1], STANDS[1] + JAR.hook * BIG, taken) + 0.12 * sin(taken * PI), mix(HOOK[2], STANDS[2], taken));
    if (taken > 0) hung.rotation.z = hung.rotation.z * (1 - taken) + 0.22 * sin(taken * PI);
    jar.root.position.set(0, -JAR.hook * BIG, 0);
    jar.bail.rotation.x = 1.5 * did("take", 760, 1150);
    // The lid goes up and off, and lies on the planks before him.
    jar.lid.position.set(-0.06 * opens, 0.2 * opens, 0.05 * opens);
    jar.lid.rotation.set(0.3 * opens, 0, 0.4 * opens);
    if (drops > 0) { jar.lid.position.lerp(rest.set(-0.02 - HOOK[0], TOP - HOOK[1], 0.62 - HOOK[2]).divideScalar(BIG).setY((TOP - HOOK[1]) / BIG + JAR.hook - 0.25), drops); jar.lid.position.x -= 0.1 * sin(drops * PI); jar.lid.rotation.set(0.3 * (1 - drops), 0, 0.4 * (1 - drops) + 0.5 * sin(drops * PI)); }
    hung.updateMatrixWorld(true);
    const goes = ms < 0 ? 0 : 0.92 * ramp(ms, 220, 2400) ** 0.85;
    if (goes > 0) {
      out.getPoint(goes, rest);
      out.getPoint(Math.max(0, goes - 0.02), before);
      away.copy(rest).sub(before);
      moth.root.position.copy(axis.applyMatrix4(jar.root.matrixWorld)).lerp(rest, ramp(goes, 0, 0.06));
      moth.root.quaternion.setFromEuler(turn.set(-0.5, 0.35 * sin(time * 1.3), Math.atan2(-away.x, abs(away.y) + 0.004)));
    } else {
      moth.root.position.copy(axis).applyMatrix4(jar.root.matrixWorld);
      moth.root.quaternion.copy(q);
    }
    moth.root.scale.setScalar(0.2);
    const beats = 0.42 + 0.62 * sin(time * 19) * (0.6 + 0.4 * sin(time * 2.7));
    moth.wings(mix(beats, 0.2 + 0.14 * sin(time * 1.4), calm));
    burns.value = (1 + 0.1 * sin(time * 19) * (1 - calm)) * (1 + 0.35 * did("take", 380, 700)) * (1 - 0.92 * f.dark);
    // She is the light: a little before her, or she would stand in it.
    flame.copy(moth.root.position).add(rest.set(0, 0.02, 0.06).applyQuaternion(moth.root.quaternion));
    hand.value.set(pip.x - 0.26, pip.y - 0.2, pip.z + 0.4);
  });
}
/** The line over the quay, down with the weight of the jar; without it, it springs up. */
function line({ near, stuff, onFrame }: Making): void {
  const [x, y, z] = HOOK, hemp: Stuff = { color: "#a88f64", under: "#5a4630", of: "wool", rough: 0.95 };
  const shape = (low: number): THREE.Mesh => { const heap = new Heap(); heap.rope(hemp, [[-3.2, 2.62, z - 0.5], [-1.6, 2.3 - 0.1 * low, z - 0.25], [x - 0.5, y + 0.18 + 0.2 * (1 - low), z - 0.06], [x, y + 0.012 + 0.34 * (1 - low), z], [x + 0.5, y + 0.17 + 0.2 * (1 - low), z], [2.2, 2.44 - 0.1 * low, z], [3.4, 2.8, z]], 0.017, 260); return heap.mesh(stuff(), false); };
  const m = shape(1), up = shape(0);
  m.geometry.morphAttributes["position"] = [up.geometry.getAttribute("position")];
  m.updateMorphTargets();
  near.add(m);
  onFrame(({ since }) => { const ms = since("take"), k = ms < 0 ? 0 : ramp(ms, 300, 420) * (1 - 0.6 * exp(-(ms - 360) / 260) * cos((ms - 360) / 55)); m.morphTargetInfluences![0] = ms < 300 ? 0 : k; });
}
/** The quay he stands on. What is under it is behind it from here, and has no picture in the water before us. */
const planks = (it: Making): void => quay({ ...it, put: (heap, how) => it.put(heap, { ...how, near: true }), stuff: (how) => { const wood = it.stuff({ ...how, bounce: 0.12 }) as THREE.MeshStandardMaterial; wood.color.setScalar(0.72); return wood; } }, { top: TOP, from: -3.6, to: 4.2, front: 0.78, back: -0.62 });

/** Fishing boats at their moorings, their sails down, a light on one or two of them. */
function moored({ far, stuff, onFrame }: Making): void {
  const hull: Stuff = { color: "#3a6076", under: "#1d3546", of: "wood", rough: 0.9 }, spar: Stuff = { color: "#2a4250", rough: 0.9 }, cloth: Stuff = { color: "#40566a", under: "#22323f", of: "cloth", rough: 0.9 };
  for (const [i, [x, z, size, turn]] of ([[-1.75, -6.2, 1, 0.5], [0.05, -8.4, 1.05, -0.35], [2.0, -7.0, 0.95, 0.25], [-3.9, -9.5, 1.1, -0.2]] as const).entries()) {
    const heap = new Heap(), all = new THREE.Group(), rail = (t: number) => 0.27 + 0.16 * abs(t) ** 2.4, wide = (t: number) => 0.27 * (1 - abs(t) ** 2.6);
    heap.sheet(hull, 18, 4, (u, v): V3 => { const t = u * 2 - 1; return [t * (0.95 + 0.06 * (1 - v)), mix(rail(t), -0.12, v), wide(t) * (1 - 0.35 * v * v)]; }).sheet(hull, 18, 4, (u, v): V3 => { const t = 1 - u * 2; return [t * (0.95 + 0.06 * (1 - v)), mix(rail(t), -0.12, v), -wide(t) * (1 - 0.35 * v * v)]; });
    heap.sheet({ ...hull, color: "#17272f" }, 12, 1, (u, v): V3 => { const t = (u * 2 - 1) * 0.96; return [t, rail(t) - 0.05, wide(t) * (v * 2 - 1)]; });
    heap.within([0.42, 0.33, 0]).add(new THREE.BoxGeometry(0.42, 0.3, 0.3), hull).within([0, 0, 0]);
    // Mast, gaff and boom, and the ropes that hold them.
    heap.limb(spar, [[-0.2, 0.1, 0], [-0.2, 1.0, 0], [-0.22, 1.86, 0]], (t) => 0.024 * (1 - 0.4 * t), 4, 5).limb(cloth, [[-0.18, 0.62, 0.02], [0.24, 0.6, 0.03], [0.72, 0.66, 0.02]], (t) => 0.05 * (1 - 0.5 * abs(t * 2 - 1) ** 2), 8, 6);
    for (const [a, b] of [[[-0.22, 1.8, 0], [-0.98, 0.45, 0]], [[-0.22, 1.8, 0], [0.98, 0.45, 0]], [[-0.21, 1.4, 0], [-0.1, 0.3, 0.26]], [[-0.21, 1.7, 0], [0.72, 0.66, 0.02]]] as const) heap.limb(spar, [a, b], 0.006, 1, 3);
    if (i !== 0) heap.ball({ color: "#ffa64a", glow: 2.4 }, [0.2, i === 1 ? 0.8 : 1.0, 0.14], 0.036, 0.046, 0.036, 8);
    all.add(heap.mesh(stuff(), false));
    all.position.set(x, 0, z);
    all.scale.setScalar(size);
    all.rotation.y = turn;
    far.add(all);
    onFrame(({ time }) => { all.rotation.z = 0.02 * sin(time * 0.8 + i * 2); all.position.y = 0.015 * sin(time * 1.1 + i); });
  }
}

/** His hand to the glass, his lantern in the other, held up beside his face. */
const PEERS: Pose = { ...POSES.reaches, arm: [0.92, 0.26, 0.3], hand: [-0.42, -0.16, 0.9], lean: [0.14, -0.04], wings: [1.2, 0.5, 0.2] };
/** Up to the lid of it with both. */
const UP: Pose = { ...PEERS, arm: [0.8, 0.62, 0.3], lean: [0.06, -0.02], wings: [0.6, 0.3, 0.34], legs: [[0.3, 0.1], [-0.3, 0.12]] };
/** He looks after her. */
const AFTER: Pose = { ...POSES.lifts, swaps: true, arm: [0.8, 0.5, 0.4], hand: [-0.42, -0.2, 0.9], wings: [0.7, 0.4, 0.24] };
const BESIDE: Pose = { ...POSES.sits, wings: [1.12, 0.8, -0.05], tilt: -0.1, lean: [0.04, -0.1] };

export const jar = (): Scene => ({
  eye: { at: [0.05, 0.86, 2.7], to: [0, 1.3, 0], up: 0.08, near: 1.37, upright: true },
  tight: { near: 1.27, up: 0.04 },
  low: { near: 1.36 },
  moon: { at: [-1.75, 1.75, 0.24], shine: 0.9 },
  over: "#4f7fc0", under: "#101c30", dim: 0.32, bounce: 0.24, bare: true,
  skies: { cloud: [0.46, 0.84], swell: 0.04, upper: "#0f2f57", zenith: "#040a20" },
  lamp: { power: 0.7, spill: [2.2, 0.3] },
  fire: { at: HANGS, color: "#ffb45e", power: 0.85, burns: ({ did }) => 0.55 * (1 + 0.5 * did("take", 380, 760)) * (1 - 0.15 * did("sit", 300, 900)) * (1 - 0.7 * did("open", 1500, 2500)) },
  pip: { at: [-0.35, TOP, 0.2], tall: 1.0, as: PEERS, look: [46, 14], awake: true },
  marks: { gives: [-0.15, 0, -5.8], from: [HANGS[0], HANGS[1] + 0.42, HANGS[2]], flame: HANGS },
  answers: {
    open: [{ from: 0, ms: 300, to: { at: [-0.26, TOP + 0.3, 0.26], as: UP, look: [48, 24], beats: 1 } }, { from: 620, ms: 560, to: { at: [-0.42, TOP, 0.24], as: AFTER, look: [22, 24], beats: 0 } }],
    take: [{ from: 0, ms: 280, to: { at: [-0.26, TOP + 0.28, 0.26], as: UP, look: [48, 20], beats: 1 } }, { from: 320, ms: 480, to: { at: [-0.36, TOP, 0.26], as: PEERS, look: [42, -4], beats: 0 } }],
    sit: [{ from: 60, ms: 460, to: { at: [-0.42, TOP, 0.34], as: BESIDE, look: [46, 17] }, over: 0.06 }],
  },
  pieces: [
    planks, line, jarAndMoth, moored, (it) => town(it, -24, [[-15, -7.4, 1.7], [-7.1, -1.6, 1.35], [-1.3, 4.2, 1.6], [4.4, 10, 2.0]], "#1d4254"),
    (it) => ridges(it, [[-60, 3.4, "#24505f", -46, 44], [-74, 5.4, "#224a5c", -30, 74]]), ({ mist }) => { mist([-1, 0.5, -11], 18, 1.4, "#4a8794", 0.3); },
  ],
});
