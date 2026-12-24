// Whoever keeps the trading boat: broad, in oilskin and a sou'wester, no more of a face than two eyes. He is paid in
// buttons, and has sewn them to his coat. He looks at what is pointed at, lifts his hat for a sale, shakes his head at a
// purse too small, and turns from the fire when it leaps.

import * as THREE from "three";
import type { Making, Now } from "./shop.ts";
import type { Stuff, V3 } from "./cove-stuff.ts";
import { Heap, PI, TAU, abs, clamp, cos, exp, floor, max, min, mix, ramp, sin, times } from "./cove-stuff.ts";
import { smoke } from "./cove-air.ts";
import { deckHigh, on } from "./shop-plan.ts";

const Z = -1.62, HEAD = 1.39, SIZE = 1.13;
const COAT: Stuff = { color: "#36556a", under: "#16202e", of: "cloth", rough: 0.85, thin: 0.04 };
const CAPE: Stuff = { color: "#2c4658", under: "#121a28", of: "cloth", rough: 0.8, thin: 0.05 };
const HAT: Stuff = { color: "#c2923a", under: "#6d4420", of: "cloth", rough: 0.62, thin: 0.2 };
const WOOL: Stuff = { color: "#a5422f", under: "#52201c", of: "wool", rough: 0.95 };
const MITT: Stuff = { color: "#8a5a3c", under: "#3c241a", of: "wool", rough: 0.95 };
const DARK: Stuff = { color: "#0b080d", rough: 1 };
const BUTTONS = ["#e9a9a0", "#f0e0bc", "#d9a441", "#7fa6c4", "#c65a44", "#e9a9a0", "#b9c7a0", "#f3efe2"] as const;

/** How far out his coat stands at `v`, 0 at his collar to 1 at its hem, `a` round him from his left, his front at PI / 2. */
const coat = (v: number, a: number): V3 => {
  const r = mix(0.2, 0.5, ramp(v, 0, 0.42)) + 0.05 * v + 0.03 * sin(PI * clamp((v - 0.45) * 1.8)), belly = 1 + 0.12 * max(0, sin(a)) * sin(PI * ramp(v, 0.15, 1));
  const fold = (0.035 * sin(a * 9 + 1) + 0.022 * sin(a * 17 + v * 3)) * ramp(v, 0.45, 1);
  return [(r + fold) * cos(a), mix(1.16, 0, v), (r * 0.86 * belly + fold) * sin(a)];
};

export function keeper(it: Making): void {
  const { she, stuff, light, onFrame } = it, [x] = on(1656, 400, Z), foot = deckHigh(x, Z);
  const group = (parent: THREE.Object3D, at: V3): THREE.Group => { const g = new THREE.Group(); g.position.set(...at); parent.add(g); return g; };
  const all = group(she, [x, foot, Z]), body = group(all, [0, 0, 0]), head = group(body, [0, HEAD, 0.03]), hat = group(head, [0, 0.1, 0]), eyes = group(head, [0, 0.03, 0.185]);
  all.scale.setScalar(SIZE);
  const arms = ([-1, 1] as const).map((s) => { const shoulder = group(body, [s * 0.33, 0.98, 0.06]), elbow = group(shoulder, [0, -0.36, 0]); return { s, shoulder, elbow }; });

  // His coat, open from the belt down, and the cape over his shoulders.
  const torso = new Heap(), grain = (_x: number, _y: number, _z: number, u: number, v: number): V3 => [u * 3, v * 1.2, 0];
  torso.sheet(COAT, 48, 22, (u, v) => coat(v, u * TAU), grain, true);
  for (const s of [-1, 1]) torso.limb({ ...COAT, color: "#456a80" }, Array.from({ length: 12 }, (_, i): V3 => { const v = mix(0.05, 0.99, i / 11), [px, py, pz] = coat(v, PI / 2 + s * mix(0.02, 0.09, v)); return [px, py, pz + 0.012]; }), 0.014, 24, 5);
  torso.sheet(CAPE, 48, 8, (u, v) => { const a = u * TAU, r = mix(0.15, 0.47, v ** 0.75) + 0.02 * sin(a * 11 + 2) * v, hem = 0.03 * abs(sin(a * 5.5)) * v; return [r * cos(a), 1.22 - 0.36 * v ** 1.6 - hem, r * 0.86 * sin(a) + 0.02]; }, grain, true);
  torso.limb({ ...CAPE, color: "#4c7189" }, Array.from({ length: 49 }, (_, i): V3 => { const a = (i / 48) * TAU, r = 0.475 + 0.02 * sin(a * 11 + 2); return [r * cos(a), 0.86 - 0.03 * abs(sin(a * 5.5)), r * 0.86 * sin(a) + 0.02]; }), 0.011, 96, 5);
  torso.limb({ color: "#5a3a26", rough: 0.6 }, Array.from({ length: 25 }, (_, i): V3 => { const [px, py, pz] = coat(0.47, (i / 24) * TAU); return [px * 1.02, py, pz * 1.02]; }), 0.022, 48, 6);
  // The buttons he was paid with, no two rows alike.
  const button = (p: V3, a: number, k: number, up: number): void => {
    const r = 0.026 + 0.012 * abs(sin(k * 2.3)), color = BUTTONS[k % BUTTONS.length]!;
    torso.within(p, [up, PI / 2 - a, 0]).add(new THREE.CylinderGeometry(r, r * 0.92, 0.014, 11).rotateX(PI / 2), { color, rough: 0.3 });
    for (const [hx, hy] of [[-0.3, 0.3], [0.3, 0.3], [-0.3, -0.3], [0.3, -0.3]] as const) torso.add(new THREE.CircleGeometry(r * 0.15, 5).translate(hx * r, hy * r, 0.0085), { color: "#2a1a1c", rough: 1 });
  };
  times(46, (k) => { const row = k % 7, v = 0.34 + row * 0.092 + 0.018 * sin(k * 3.7), a = PI / 2 + mix(-1.25, 1.25, ((k * 0.618) % 1)) + 0.04, [px, py, pz] = coat(v, a); if (abs(a - PI / 2) > 0.14 && abs(v - 0.47) > 0.03) button([px + 0.012 * cos(a), py, pz + 0.012 * sin(a)], a, k, -0.05); });
  times(5, (k) => { const v = 0.36 + k * 0.05 * 2.2, [px, py, pz] = coat(v, PI / 2 + 0.06); button([px, py, pz + 0.026], PI / 2, k * 3 + 1, 0); });
  torso.within([0, 0, 0]);
  // A scarf, twice round, with one end down his front.
  for (const [y, r, thick] of [[1.17, 0.2, 0.062], [1.235, 0.185, 0.058]] as const) torso.limb(WOOL, Array.from({ length: 17 }, (_, i): V3 => { const a = (i / 16) * TAU; return [r * cos(a), y + 0.018 * sin(a * 2 + y * 40), r * 0.95 * sin(a) + 0.03]; }), thick, 40, 8, 0.08);
  torso.sheet(WOOL, 6, 12, (u, v) => { const w = mix(0.13, 0.17, v); return [-0.12 + (u - 0.5) * w - 0.05 * v + 0.01 * sin(v * 9), 1.16 - 0.5 * v, 0.27 + 0.13 * sin(PI * min(1, v * 0.8)) + 0.05 * v + 0.018 * sin(u * PI)]; }, (_x, _y, _z, u, v) => [u * 0.17, v * 0.5, 0], false, (_u, v) => (v > 0.72 && v < 0.8) || v > 0.9 ? "#e6c489" : WOOL.color);
  times(7, (i) => { const u = (i + 0.5) / 7; torso.limb({ ...WOOL, color: "#e6c489" }, [[-0.17 + (u - 0.5) * 0.17, 0.665, 0.41], [-0.175 + (u - 0.5) * 0.18, 0.59, 0.415]], 0.009, 2, 4); });
  body.add(torso.mesh(stuff.plain));

  // No face under the hat but the dark, a tuft of white beard, and a pipe between.
  const skull = new Heap();
  skull.ball(DARK, [0, 0, 0], 0.2, 0.215, 0.2, 18);
  const WHITE: Stuff = { color: "#cfc4b2", under: "#7d7062", of: "wool", rough: 1 }, tuft = (from: V3, by: V3, to: V3, r: number): Heap => skull.limb({ ...WHITE, color: ["#d8cdba", "#c2b6a5", "#e3dac8"][floor(abs(from[0]) * 97) % 3]! }, [from, by, to], (t) => r * (1 - t) ** 0.6 * (0.7 + 1.2 * t * (1 - t)) + 0.003, 7, 7);
  skull.sheet(WHITE, 24, 7, (u, v) => { const a = mix(-1.45, 1.45, u), r = 0.205 + 0.045 * sin(PI * v), long = 0.27 * cos(a * 0.8) + 0.015 * sin(a * 14); return [r * sin(a) * (1 - 0.35 * v), -0.055 - 0.03 * a * a * (1 - v) - long * v, r * cos(a) * (1 - 0.12 * v) + 0.02 * v]; }, (px, py) => [px, py, 0]);
  times(26, (i) => { const row = i % 2, a = mix(-1.3, 1.3, (i + 0.5) / 26), r = 0.225 + 0.02 * row, long = (0.2 + 0.08 * row) * cos(a * 0.9) + 0.02 * sin(i * 3.1); tuft([r * sin(a), -0.09 - 0.05 * row, r * cos(a)], [r * 1.12 * sin(a), -0.13 - long * 0.5, r * 1.12 * cos(a) + 0.01], [r * 0.72 * sin(a + 0.06 * sin(i)), -0.1 - long * 1.05, r * 1.0 * cos(a)], 0.036); });
  for (const s of [-1, 1]) for (const k of [0, 1]) tuft([s * 0.008, -0.05 - 0.014 * k, 0.215], [s * (0.08 + 0.02 * k), -0.055 - 0.03 * k, 0.225], [s * (0.165 - 0.02 * k), -0.1 - 0.035 * k, 0.15], 0.034);
  const brown: Stuff = { color: "#5a3322", under: "#23120e", of: "wood", rough: 0.4 };
  skull.limb(brown, [[-0.05, -0.075, 0.2], [-0.13, -0.1, 0.3], [-0.2, -0.115, 0.37]], (t) => 0.011 + 0.005 * t, 10, 7);
  skull.turned(brown, [[0.0, -0.045], [0.03, -0.042], [0.042, 0], [0.04, 0.048], [0.03, 0.05], [0.028, 0.03]], -0.22, -0.09, 0.375, 14);
  skull.ball({ color: "#ff7a2a", glow: 1.4 }, [-0.22, -0.056, 0.375], 0.028, 0.012, 0.028, 8);
  head.add(skull.mesh(stuff.plain));
  const eye = new Heap();
  for (const s of [-1, 1]) eye.ball({ color: "#ffc966", glow: 0.62, rough: 1 }, [s * 0.072, 0, 0], 0.03, 0.036, 0.016, 12);
  eyes.add(eye.mesh(stuff.plain, false));

  // The sou'wester: a crown in six gores, its brim turned up before and long behind.
  const cap = new Heap();
  cap.sheet(HAT, 48, 9, (u, v) => { const a = u * TAU, t = v * PI * 0.5, gore = 1 + 0.022 * abs(cos(a * 3)); return [0.225 * sin(t) ** 0.85 * gore * cos(a), 0.235 * cos(t) ** 0.8, 0.235 * sin(t) ** 0.85 * gore * sin(a)]; }, grain, true);
  const brim = (a: number, w: number): V3 => { const back = max(0, -sin(a)), front = max(0, sin(a)), wide = 0.13 + 0.17 * back ** 1.5 + 0.02 * front, r = 0.222 + wide * w; return [r * cos(a) * (1 + 0.03 * w), 0.004 - (0.05 + 0.15 * back - 0.05 * front ** 2) * w ** 1.3 + 0.012 * sin(a * 5) * w, r * 1.03 * sin(a)]; };
  cap.sheet(HAT, 56, 6, (u, v) => brim(u * TAU, v), grain, true);
  for (const w of [0.02, 0.5, 1]) cap.limb({ ...HAT, color: w === 0.02 ? "#7a4a24" : "#a87a30" }, Array.from({ length: 57 }, (_, i) => { const [px, py, pz] = brim((i / 56) * TAU, w); return [px, py + 0.004, pz] as V3; }), w === 0.02 ? 0.016 : w === 1 ? 0.012 : 0.004, 112, 5);
  times(6, (i) => { const a = (i / 6) * TAU + PI / 6; cap.limb({ ...HAT, color: "#a87a30" }, Array.from({ length: 6 }, (_, k): V3 => { const t = (k / 5) * PI * 0.5; return [0.23 * sin(t) ** 0.85 * cos(a), 0.238 * cos(t) ** 0.8, 0.24 * sin(t) ** 0.85 * sin(a)]; }), 0.007, 8, 4); });
  cap.ball({ ...HAT, color: "#7a4a24" }, [0, 0.238, 0], 0.024, 0.016, 0.024, 8);
  hat.add(cap.mesh(stuff.plain));

  // Two arms in wide sleeves, a mitten on each.
  const upper = new Heap(), lower = new Heap();
  upper.sheet(COAT, 16, 8, (u, v) => { const a = u * TAU, r = mix(0.135, 0.118, v) * (v < 0.12 ? (v / 0.12) ** 0.5 : 1) + 0.008 * sin(v * 20 + a); return [r * cos(a), 0.06 - 0.44 * v, r * sin(a)]; }, grain, true);
  lower.ball(COAT, [0, 0, 0], 0.118, 0.118, 0.118, 14);
  lower.sheet(COAT, 16, 7, (u, v) => { const a = u * TAU, r = mix(0.116, 0.142, v ** 1.5) + 0.008 * sin(v * 16 + a * 2); return [r * cos(a), -0.32 * v, r * sin(a)]; }, grain, true);
  lower.limb({ ...COAT, color: "#456a80" }, Array.from({ length: 13 }, (_, i): V3 => { const a = (i / 12) * TAU; return [0.14 * cos(a), -0.315, 0.14 * sin(a)]; }), 0.02, 26, 6);
  lower.ball(MITT, [0, -0.41, 0.01], 0.082, 0.1, 0.062, 14).ball(MITT, [0.0, -0.355, 0], 0.075, 0.03, 0.065, 12).ball(MITT, [0.06, -0.385, 0.045], 0.032, 0.058, 0.032, 10);
  const parts = [upper.mesh(stuff.plain), lower.mesh(stuff.plain)] as const;
  arms.forEach(({ s, shoulder, elbow }) => { const [a, b] = s === -1 ? parts : [parts[0].clone(), parts[1].clone()]; shoulder.add(a); elbow.add(b); });

  // The tiller, under his hand.
  const helm = new Heap(), { z } = { z: Z + 0.34 };
  helm.limb({ color: "#7a563c", under: "#2f1d18", of: "wood", rough: 0.5 }, [[x + 0.02, foot + 0.72, z], [x + 0.4, foot + 0.74, z - 0.02], [x + 0.9, foot + 0.66, z - 0.12]], (t) => 0.03 + 0.016 * t, 12, 8);
  she.add(helm.mesh(stuff.plain));
  const puffs = { value: 0.55 }, reek = smoke(light, [-0.22, 0, 0.375], puffs, "#7d8ea0", 0.9, 0.13);
  head.add(reek);

  const to = new THREE.Vector3(), now = { yaw: -0.3, nod: 0 }, at = { last: -9 };
  onFrame((f: Now) => {
    const { time } = f, dt = abs(time - at.last), eased = dt > 0.5 ? 1 : 1 - exp(-6 * dt), breath = sin(time * 1.25);
    at.last = time;
    const { tips, shakes, shies } = f.keeper;
    // What he looks at; left to himself, at the fire, at the cards, at Pip, by turns.
    to.copy(f.gaze).sub(all.position);
    to.y -= HEAD * SIZE;
    const yaw = clamp(Math.atan2(to.x, max(0.6, to.z + 1.1)), -1.05, 0.55), nod = clamp(-Math.atan2(to.y, Math.hypot(to.x, to.z + 1.1)), -0.3, 0.42);
    now.yaw = mix(now.yaw, yaw, eased);
    now.nod = mix(now.nod, nod * (1 - tips), eased);
    body.scale.set(1 + 0.006 * breath, 1 + 0.01 * breath, 1 + 0.012 * breath);
    body.rotation.set(0.03 * f.keen + 0.12 * tips - 0.06 * shies, now.yaw * 0.35 + 0.3 * shies, 0.02 * sin(time * 0.6) + 0.05 * f.keen - 0.1 * shies);
    head.rotation.set(now.nod + 0.12 * tips + 0.02 * breath, now.yaw * 0.65 + 0.34 * shakes + 0.4 * shies, 0.05 * sin(time * 0.47) - 0.04 * f.keen);
    // His eyes go there before his head does, and close now and then.
    const blink = max(0, cos(time * 1.7 + 0.8)) ** 420;
    eyes.position.set(clamp(yaw - now.yaw, -0.4, 0.4) * 0.09, 0.03 - clamp(nod - now.nod, -0.3, 0.3) * 0.08, 0.185);
    eyes.scale.set(1, max(0.08, (1 - blink) * (1 + 0.25 * f.keen) * (1 - 0.75 * tips) * (1 - 0.45 * shies)), 1);
    // One hand on the tiller; the other hangs, lifts his hat, or keeps the heat from his face.
    const [left, right] = [arms[0]!, arms[1]!], heat = 0.8 * shies, does = (hangs: number, hides: number, lifts: number): number => mix(mix(hangs, hides, heat), lifts, tips);
    left.shoulder.rotation.set(does(-0.25 - 0.16 * f.keen, -2.2, -2.8), 0, does(-0.16 - 0.1 * f.keen, -0.5, -0.68));
    left.elbow.rotation.set(does(-0.95 + 0.04 * breath, -1.35, -0.13), 0, does(0.5, 0.35, 1.05));
    right.shoulder.rotation.set(-0.5, 0, 0.12);
    right.elbow.rotation.set(-0.85 + 0.03 * breath, 0, -0.55);
    hat.position.set(-0.05 * tips, 0.1 + 0.2 * tips, 0);
    hat.rotation.set(-0.14 - 0.12 * tips, 0, 0.05 + 0.3 * tips);
    puffs.value = 0.5 + 0.2 * sin(time * 0.8);
    reek.rotation.copy(head.rotation).x *= -1;
  });
}
