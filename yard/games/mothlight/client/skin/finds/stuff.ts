// What the things a run finds are made of (skin/finds/), and the few shapes more of them need than a foe does.

import * as THREE from "three";
import type { Build, Finish, Kit, P2, P3, Paint, Part } from "../foes/kit.ts";
import { bronze, clamp, fade, gold, mix, sides } from "../foes/kit.ts";

const { sin, cos, max, PI } = Math;
/** The lamp of the kit that is its fire. */
export const FIRE = 2;
/** A thing a run finds. `light`: the colour it throws on the water; `at`: where that comes from, of its height from the middle up; `aside`: and beside the middle. */
export type Body = { readonly build: Build; readonly light: string; readonly at: number; readonly aside?: number; readonly beams?: "turn" | "one"; /** How wide its fire shows through paper or coloured glass, of its height. */ readonly through?: number };

export const iron: Finish = ["#56658c", 0.62, 0.36, 0.05], darkIron: Finish = ["#27304c", 0.5, 0.42, 0.03], tin: Finish = ["#2fa39b", 0.32, 0.3, 0.07], darkTin: Finish = ["#135a62", 0.34, 0.36, 0.04];
export const wood: Finish = ["#8a5438", 0.08, 0.62, 0.05], darkWood: Finish = ["#4c2b26", 0.08, 0.66, 0.03], slate: Finish = ["#8492b4", 0.12, 0.6, 0.05], paper: Finish = ["#f2e6cc", 0.02, 0.8, 0.12];
export const pane: Finish = ["#bfe3ff", 0.2, 0.08, 0.02], warmPane: Finish = ["#ffe2b0", 0.2, 0.08, 0.02];
export const heart: Finish = ["#fff4cd", 0.05, 0.25, 1.7, FIRE], flameEdge: Finish = ["#ff9b3a", 0.05, 0.3, 1.05, FIRE], cold: Finish = ["#f1fcff", 0.05, 0.2, 1.8, FIRE], coldEdge: Finish = ["#7fd6ff", 0.05, 0.25, 1.1, FIRE];
export const brass = fade(bronze, gold, -90, 40);

/** A house with flat sides, `n` of them, one toward you: half its width at each height. */
export function facets(part: Part, paint: Paint, n: number, profile: readonly P2[]): void {
  const flat = new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r / cos(PI / n), h)), n).rotateY(PI / n).toNonIndexed();
  flat.computeVertexNormals();
  part.shape(flat, paint);
}

/** The bow it is carried by, from its two ends at `foot`: it swings a little by itself. */
export function handle(kit: Kit, paint: Paint, wide: number, foot: number, top: number, thick = 2.8): void {
  const bow = kit.joint(kit.body, 0, foot, 0);
  bow.tube(paint, 28, 10, (t) => [-wide * cos(PI * t), (top - foot) * sin(PI * t) ** 0.8, 0], () => thick);
  for (const side of sides) bow.oval(paint, side * wide, 0, 0, thick * 1.7);
  kit.moves(({ time }) => { bow.rotation.x = 0.2 + 0.07 * sin(time * 1.9); });
}

/** A flame `high`, its foot at the point given: it leans and leaps. */
export function flame(kit: Kit, x: number, y: number, z: number, high: number, seed = 0, edge = flameEdge, core = heart): void {
  const at = kit.joint(kit.body, x, y, z);
  at.plume(edge, 0.9, [0, -high * 0.04, 0, high * 0.05], [0, high * 0.16, 0, high * 0.2], [high * 0.02, high * 0.42, 0, high * 0.17], [-high * 0.04, high * 0.72, 0, high * 0.08], [high * 0.03, high, 0, 0]);
  at.plume(core, 0.9, [0, 0, high * 0.1, high * 0.03], [0, high * 0.13, high * 0.16, high * 0.12], [high * 0.01, high * 0.32, high * 0.14, high * 0.09], [-high * 0.02, high * 0.62, high * 0.1, 0]);
  kit.moves(({ time }) => {
    const up = kit.lamps[FIRE]!, leap = sin(time * 7.3 + seed * 2.1) * 0.05 + sin(time * 12.7 + seed) * 0.035;
    at.scale.set(mix(0.5, 1, clamp(up)) * (1 - leap * 0.6), max(0.05, clamp(up, 0, 1.25) * (1 + leap)), 1);
    at.rotation.z = 0.06 * sin(time * 2.3 + seed) + 0.03 * sin(time * 9.1 + seed);
  });
}

export const lacquer: Finish = ["#de5441", 0.28, 0.3, 0.06], slateDark: Finish = ["#3a4668", 0.2, 0.55, 0.03], cloth: Finish = ["#23397a", 0.06, 0.7, 0.06], cork: Finish = ["#c79a63", 0.04, 0.8, 0.05];
export const hemp = fade(["#7d5a3a", 0.02, 0.85, 0.03], ["#e3c391", 0.02, 0.8, 0.06], 0, 1);
export const sea: Finish = ["#2fb3a6", 0.15, 0.2, 0.12], foam: Finish = ["#d8f7f2", 0.08, 0.3, 0.25], leafy: Finish = ["#2f9d8f", 0.12, 0.45, 0.06];

/** A straight rod. */
export const bar = (part: Part, paint: Paint, a: P3, b: P3, thick: number, thin = thick): void => part.plume(paint, 1, [...a, thick], [...b, thin]);
/** Turned on a lathe, but facing you: [radius, how far toward you]. */
export function wheel(part: Part, paint: Paint, x: number, y: number, z: number, profile: readonly P2[], round = 44): void {
  part.shape(new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), round).rotateX(PI / 2).translate(x, y, z), paint);
}
/** A long point of a star, its two sides of two finishes. `a`: which way it points, from straight up to the right. */
export function spike(part: Part, light: Paint, dark: Paint, a: number, long: number, wide: number, deep: number, z = 0): void {
  const at = (r: number, b: number, d: number) => new THREE.Vector3(r * sin(b), r * cos(b), z + d), tip = at(long, a, 0);
  for (const side of sides) for (const face of sides) {
    const three = [at(0, 0, deep * face), tip, at(wide, a + (side * PI) / 4, 0)];
    const n = three[1]!.clone().sub(three[0]!).cross(three[2]!.clone().sub(three[0]!));
    if (n.z * face < 0) three.reverse();
    const g = new THREE.BufferGeometry().setFromPoints(three);
    g.computeVertexNormals();
    part.shape(g, side > 0 ? light : dark);
  }
}
/** A leaf from its stalk to its point. */
export const leaf = (part: Part, paint: Paint, [x, y, z]: P3, [tx, ty, tz]: P3, wide: number): void => part.plume(paint, 0.3, [x, y, z, 0.6], [mix(x, tx, 0.45), mix(y, ty, 0.45), mix(z, tz, 0.45) + 1.5, wide], [tx, ty, tz, 0]);
/** A little cone with a hole in its top, on what faces you. */
export function barnacle(part: Part, x: number, y: number, z: number, size: number): void {
  part.shape(new THREE.CylinderGeometry(size * 0.42, size, size, 7, 1, true).rotateX(PI / 2).translate(x, y, z), ["#cfc6b4", 0.03, 0.85, 0.06]);
  part.shape(new THREE.CircleGeometry(size * 0.42, 7).rotateZ(PI / 14).translate(x, y, z + size * 0.34), ["#6d6672", 0.03, 0.9, 0.02]);
}
/** Hot stones heaped in a basket, each with its own dark side. */
export function embers(part: Part, n: number, at: (i: number) => P3, size: number): void {
  for (let i = 0; i < n; i++) {
    const [x, y, z] = at(i);
    part.rock(fade(["#33141c", 0.05, 0.8, 0.08, FIRE], ["#ff6d2e", 0.05, 0.6, 0.75 + 0.3 * ((i % 5) / 5), FIRE], y - size, y + size * 0.7), x, y, z, size, size * 0.86, size, 40 + i, 0.22, 1, i);
  }
}
