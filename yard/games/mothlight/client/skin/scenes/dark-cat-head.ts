// The harbour cat's head for the places she turns up in later: the skull and the eyes she has on her quay (dark-cat.ts),
// with lids that shut over them, ears that turn, and her red collar with the bell.

import * as THREE from "three";
import { Heap, PI, abs, cos, max, ramp, sin, times } from "./cove-stuff.ts";
import type { Stuff, V3 } from "./cove-stuff.ts";
import { THINGS } from "./cove-things.ts";
import { EYE_R, eyes, skull } from "./dark-cat.ts";
import { fuzz, sculpt } from "./dark-clay.ts";

export type CatHead = {
  /** 0 in the middle of her skull; she looks along z. */
  readonly root: THREE.Group;
  /** Round her neck, 0 in the middle of it, the bell in front. */
  readonly collar: THREE.Group;
  readonly eyes: THREE.ShaderMaterial;
  /** Her lids are down, or she sees. */
  sleeps(on: boolean): void;
  /** How far each ear is turned out, in radians: the one at -x and the one at x. */
  ears(left: number, right: number): void;
};

/** In the water, that breaks every line, she is drawn as roughly as she throws her shadow, and her hairs are left out. */
export function plainBelow(m: THREE.Mesh): THREE.Mesh {
  const g = m.geometry, all = g.index!.count, fine = Math.min(all, g.drawRange.count);
  m.onBeforeRender = () => { if (m.matrixWorld.determinant() < 0) g.setDrawRange(fine, all - fine); else g.setDrawRange(0, fine); };
  return m;
}

/** A point of an eye: `u` across and `v` up it, -1 to 1, `out` from it. */
function onEye(s: number, u: number, v: number, out: number): V3 {
  const x = u * EYE_R * 1.12, z = 0.42 * Math.sqrt(max(0, 1 - 0.5 * (u * u + v * v))) * EYE_R + out;
  return [s * 0.135 + x * cos(0.42) + s * z * sin(0.42), 0.012 + v * EYE_R, 0.262 - s * x * sin(0.42) + z * cos(0.42)];
}

/** Where an ear goes into her head, and the way it stands up from there. */
const ROOT: V3 = [0.19, 0.2, -0.03], STANDS = new THREE.Vector3(0.075, 0.32, -0.09).normalize();
/** Has what lies on her ears turn with them. */
function turning(all: readonly THREE.Mesh[]): (left: number, right: number) => void {
  const parts = all.map(({ geometry }) => {
    const p = geometry.getAttribute("position"), n = geometry.getAttribute("normal"), of = [-1, 1].map((s) => { const own: number[] = []; times(p.count, (i) => { if (s * p.getX(i) > 0.03 && p.getY(i) > 0.21) own.push(i); }); return own; });
    return { p, n, of, p0: Float32Array.from(p.array), n0: Float32Array.from(n.array) };
  });
  const had = [0, 0], v = new THREE.Vector3(), way = new THREE.Vector3(), root = new THREE.Vector3();
  return (...to) => [-1, 1].forEach((s, k) => {
    if (abs(to[k]! - had[k]!) < 0.002) return;
    had[k] = to[k]!;
    way.copy(STANDS).setX(s * STANDS.x);
    root.set(s * ROOT[0], ROOT[1], ROOT[2]);
    for (const { p, n, of, p0, n0 } of parts) {
      for (const i of of[k]!) {
        const a = s * to[k]! * ramp(p0[i * 3 + 1]!, 0.21, 0.32);
        v.fromArray(p0, i * 3).sub(root).applyAxisAngle(way, a).add(root); p.setXYZ(i, v.x, v.y, v.z);
        v.fromArray(n0, i * 3).applyAxisAngle(way, a); n.setXYZ(i, v.x, v.y, v.z);
      }
      p.needsUpdate = n.needsUpdate = true;
    }
  });
}

/** `skin` and `hair`: what she and her hairs are drawn with; `fur`: the stuff of her; `fine`: less than 1 where she is small on the glass. */
export function* catHead(skin: THREE.Material, hair: THREE.Material, roll: () => number, fur: Stuff, fine = 1): Generator<void, CatHead> {
  const root = new THREE.Group(), collar = new THREE.Group(), face = yield* sculpt(skull, [-0.46, -0.3, -0.38], [0.46, 0.6, 0.42], 0.0235 / fine);
  const heap = new Heap(), over = new Heap(), bits = new Heap(), nose: Stuff = { color: "#b0646c", rough: 0.35 }, line: Stuff = { color: "#07060b", rough: 0.6 };
  fuzz(over, face, 5200 * fine ** 3, 0.042 / fine, "#38354e", [0, -0.5, -0.75], roll, (x, y, z) => (z > 0.24 ? 0 : y > 0.26 ? 0.55 : z > 0.1 && abs(x) < 0.2 ? 0.25 : 1));
  heap.add(face, fur, (x, y, z) => [x * 2.6, y * 2.6, z * 2.6]);
  yield;
  bits.ball(nose, [0, -0.066, 0.352], 0.037, 0.024, 0.022, 14).ball(nose, [0, -0.082, 0.349], 0.016, 0.02, 0.018, 10);
  bits.limb(line, [[0, -0.095, 0.352], [0, -0.13, 0.345], [0, -0.142, 0.332]], 0.0055, 6, 5);
  for (const s of [-1, 1]) {
    bits.limb(line, [[0, -0.14, 0.34], [s * 0.035, -0.166, 0.336], [s * 0.085, -0.166, 0.31], [s * 0.13, -0.14, 0.262]], 0.0055, 12, 5);
    for (const [i, [y, up]] of ([[-0.095, 0.05], [-0.115, 0], [-0.135, -0.07], [-0.1, 0.12]] as const).entries()) bits.limb({ color: "#dfe7f2", rough: 0.4, glow: 0.1 }, [[s * (0.09 + 0.012 * i), y, 0.318 - 0.01 * i], [s * 0.3, y + 0.35 * up + 0.02, 0.33 - 0.03 * i], [s * (0.52 + 0.03 * sin(i * 3)), y + up - 0.03, 0.24 - 0.04 * i]], (t) => 0.0055 * (1 - 0.6 * t), 12, 4);
    // Within her ears.
    bits.sheet({ color: "#8a4f58", under: "#4a2734", of: "wool", rough: 0.9, thin: 0.7 }, 6, 8, (u, v): V3 => { const w = (u - 0.5) * 0.135 * (1 - v) ** 0.8; return [s * (0.2 + 0.052 * v + w), 0.215 + 0.225 * v, 0.03 - 0.035 * v - 0.02 * (1 - (2 * u - 1) ** 2)]; });
    times(9, (i) => bits.limb({ color: "#8d8798", rough: 0.9, thin: 0.6 }, [[s * (0.155 + 0.008 * i), 0.21, 0.05], [s * (0.18 + 0.007 * i), 0.27 + 0.012 * (i % 3), 0.065], [s * (0.195 + 0.008 * i), 0.31 + 0.03 * (i % 3), 0.045]], (t) => 0.004 * (1 - t) + 0.0006, 5, 3));
  }
  // The shadow of a coarser head would lie in her eyes.
  const all = [plainBelow(heap.mesh(skin, 0.045)), plainBelow(over.mesh(hair, false)), bits.mesh(skin, false)];
  root.add(...all);
  yield;
  // Her eyes; and her lids over them, with the line where they meet.
  const seen = eyes(), balls = new THREE.BufferGeometry(), at: number[] = [], uv: number[] = [], sides: number[] = [], index: number[] = [], N = 14, lids = new Heap();
  for (const s of [-1, 1]) {
    const from = at.length / 3;
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const u = (i / N) * 2 - 1, v = (j / N) * 2 - 1; at.push(...onEye(s, u, v, 0)); uv.push(u, v); sides.push(s); }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = from + j * (N + 1) + i, b = a + N + 1; index.push(a, a + 1, b, b, a + 1, b + 1); }
    lids.sheet({ ...fur, glow: 0.1 }, 14, 12, (u, v) => { const a = u * PI * 2, r = v * 1.5; return onEye(s, r * cos(a), r * sin(a) * 1.1, 0.014 - 0.022 * v ** 2); }, undefined, true);
    lids.limb(line, Array.from({ length: 9 }, (_, i): V3 => { const u = (i / 4 - 1) * 1.02; return onEye(s, u, -0.42 * (1 - u * u) + 0.14 * u * s - 0.1, 0.015 - 0.01 * u * u); }), (t) => 0.012 * (0.45 + 0.55 * sin(PI * t)), 18, 5);
    lids.limb({ color: "#6f6883", rough: 0.9, glow: 0.12 }, Array.from({ length: 9 }, (_, i): V3 => { const u = (i / 4 - 1) * 0.94; return onEye(s, u, -0.42 * (1 - u * u) + 0.14 * u * s - 0.26, 0.014 - 0.01 * u * u); }), (t) => 0.006 * sin(PI * t) + 0.001, 18, 4);
  }
  balls.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); balls.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); balls.setAttribute("side", new THREE.Float32BufferAttribute(sides, 1)); balls.setIndex(index);
  const open = new THREE.Mesh(balls, seen), shut = lids.mesh(skin, false);
  shut.receiveShadow = false;
  root.add(open, shut);
  // She is somebody's: a red cord round her neck, and a bell on it.
  const cord = new Heap(), red: Stuff = { color: "#b8382b", under: "#4a1512", of: "cloth", rough: 0.7 }, { brass } = THINGS;
  cord.limb(red, Array.from({ length: 25 }, (_, i): V3 => { const a = (i / 24) * PI * 2; return [0.262 * sin(a), -0.05 * cos(a), 0.01 + 0.275 * cos(a)]; }), 0.026, 48, 8);
  cord.ball(brass, [0, -0.125, 0.315], 0.06, 0.06, 0.06, 18).limb(brass, [[0, -0.075, 0.306], [0, -0.04, 0.288]], 0.015, 3, 8);
  cord.add(new THREE.TorusGeometry(0.0605, 0.006, 6, 24).rotateX(PI / 2 + 0.1).translate(0, -0.127, 0.315), brass).limb(line, [[-0.024, -0.158, 0.366], [0.024, -0.158, 0.366]], 0.005, 2, 5);
  collar.add(cord.mesh(skin, false));
  const sleeps = (on: boolean): void => { shut.visible = on; open.visible = !on; };
  sleeps(true);
  return { root, collar, eyes: seen, sleeps, ears: turning(all) };
}
