// What a scene's place is made of: its sky, its ground and grass, blocks and pipes, smoke, a string of lamps, and a
// painted figure stood among them.

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { drawing } from "./boards.ts";
import type { Figure } from "./cutout.ts";
import type { Solid, Vec } from "./solids.ts";
import { ball, limb, skin } from "./solids.ts";
import type { Paint, Stage } from "./stage.ts";

/** The same every time it is drawn: a picture rendered twice is one picture. */
export function dice(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const block = (w: number, h: number, d: number, round = 0.012): THREE.BufferGeometry => new RoundedBoxGeometry(w, h, d, 3, Math.min(round, w / 2.01, h / 2.01, d / 2.01));

export function pipe(points: readonly Vec[], r: number, bend = 0): THREE.BufferGeometry {
  const v = points.map((p) => new THREE.Vector3(...p));
  const line = bend > 0 ? new THREE.CatmullRomCurve3(v, false, "catmullrom", bend) : null;
  if (line !== null) return new THREE.TubeGeometry(line, points.length * 12, r, 12);
  const path = new THREE.CurvePath<THREE.Vector3>();
  for (let i = 0; i + 1 < v.length; i++) path.add(new THREE.LineCurve3(v[i]!, v[i + 1]!));
  return new THREE.TubeGeometry(path, Math.max(1, (points.length - 1) * 2), r, 12);
}

const mix = (a: readonly number[], b: readonly number[], t: number): number[] => a.map((x, i) => x + (b[i]! - x) * t);
const rgb = (hex: string): number[] => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

/** The night behind everything: its colours from the top of the picture down to the horizon, long clouds in it, and stars. */
export function sky(stage: Stage, s: { readonly colors: readonly (readonly [at: number, color: string])[]; readonly cloud: string; readonly clouds: number; readonly stars: number; readonly seed: number; readonly off?: number }): void {
  const [w, h] = [1672, 941];
  const roll = dice(s.seed);
  const map = drawing(w, h, (pen) => {
    const page = pen.createImageData(w, h);
    const table = Array.from({ length: 4096 }, () => roll());
    const at = (i: number, j: number): number => table[((i * 73856093) ^ (j * 19349663)) & 4095]!;
    const soft = (x: number, y: number): number => {
      const [i, j] = [Math.floor(x), Math.floor(y)];
      const [u, v] = [x - i, y - j].map((f) => f * f * (3 - 2 * f)) as [number, number];
      return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
    };
    const colors = s.colors.map(([a, c]) => [a, rgb(c)] as const);
    const cloud = rgb(s.cloud);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const t = y / h;
        const k = Math.max(1, colors.findIndex(([a]) => a >= t) === -1 ? colors.length - 1 : colors.findIndex(([a]) => a >= t));
        const [a, b] = [colors[k - 1]!, colors[k]!];
        let c = mix(a[1], b[1], Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))));
        const lean = y + x * 0.06;
        const n = soft(x / 330, lean / 70) * 0.55 + soft(x / 140 + 9, lean / 34) * 0.3 + soft(x / 60, lean / 15) * 0.15;
        for (const [edge, much] of [[0.5, 0.45], [0.6, 0.35], [0.69, 0.3]] as const) c = mix(c, cloud, Math.max(0, Math.min(1, (n - edge) / 0.035)) * much * s.clouds);
        for (let i = 0; i < 3; i++) page.data[(y * w + x) * 4 + i] = c[i]!;
        page.data[(y * w + x) * 4 + 3] = 255;
      }
    pen.putImageData(page, 0, 0);
    pen.fillStyle = "#fff4d8";
    for (let i = 0; i < s.stars; i++) {
      const [x, y, r] = [roll() * w, roll() * h * 0.45, 0.8 + roll() * 1.3];
      pen.beginPath();
      pen.moveTo(x, y - r * 2.4), pen.lineTo(x + r * 0.6, y - r * 0.6), pen.lineTo(x + r * 2.4, y), pen.lineTo(x + r * 0.6, y + r * 0.6);
      pen.lineTo(x, y + r * 2.4), pen.lineTo(x - r * 0.6, y + r * 0.6), pen.lineTo(x - r * 2.4, y), pen.lineTo(x - r * 0.6, y - r * 0.6);
      pen.fill();
    }
  }, 1);
  const off = s.off ?? 90;
  const [mx, my, mz] = stage.spot(0.5, 0.5, off);
  stage.thing();
  stage.put(new THREE.PlaneGeometry(stage.width(off), (stage.width(off) * h) / w), "#ffffff", [mx, my, mz], { map, glow: 1, ink: 0 });
}

/** The ground, from just before us to where the haze has it. */
export function ground(stage: Stage, color: string, grain = 0.2): void {
  stage.thing();
  const g = new THREE.PlaneGeometry(1, 1, 1, 60);
  const at = g.attributes["position"] as THREE.BufferAttribute;
  for (let i = 0; i < at.count; i++) {
    const off = 1.2 * 130 ** (0.5 - at.getY(i));
    at.setXYZ(i, at.getX(i) * off * 3, 0, -off);
  }
  g.computeVertexNormals();
  stage.put(g, color, [0, 0, 0], { ink: 0.6, rim: 0, grain });
}

/** A painted figure, flat to us: the point `foot` of it (shares of its own picture) stands at `at`, and it is `tall` metres high. */
export function stand(stage: Stage, f: Figure, at: Vec, tall: number, foot: readonly [number, number] = [0.5, 1], paint: Paint = {}): THREE.Mesh {
  stage.thing();
  const wide = (tall * f.w) / f.h;
  return stage.put(new THREE.PlaneGeometry(wide, tall), "#ffffff", [at[0] + (0.5 - foot[0]) * wide, at[1] + (foot[1] - 0.5) * tall, at[2]], { ink: 0.3, rim: 0, ...paint, map: f.map });
}

/** Smoke that rolls off to one side: round heads on heads, larger as they go. */
export function smoke(stage: Stage, from: Vec, to: Vec, r0: number, r1: number, color: string, seed: number, paint: Paint = {}): void {
  const roll = dice(seed);
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const heads: Solid[] = [];
  for (let went = 0; went < long; ) {
    const t = went / long;
    const r = r0 + (r1 - r0) * t;
    const at: Vec = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * Math.sqrt(t), from[2] + (to[2] - from[2]) * t];
    heads.push(ball(at, r, r * 0.3));
    for (let i = 0; i < 4; i++) {
      const [a, s] = [roll() * Math.PI * 2, r * (0.45 + roll() * 0.3)];
      heads.push(ball([at[0] + Math.cos(a) * r * 0.85, at[1] + Math.sin(a) * r * 0.75, at[2] + roll() * r * 0.8], s, s * 0.14));
    }
    went += r * 0.75;
  }
  stage.thing();
  stage.put(skin(heads, Math.max(r0, r1) / 16), color, [0, 0, 0], { ink: 0.35, ...paint });
}

/** Grass: tufts of blades wherever `where` puts one. */
export function tufts(stage: Stage, count: number, where: (roll: () => number) => { readonly at: Vec; readonly size: number }, colors: readonly string[], seed: number): void {
  const roll = dice(seed);
  const by = colors.map(() => ({ pos: [] as number[], normal: [] as number[] }));
  for (let i = 0; i < count; i++) {
    const { at, size } = where(roll);
    const into = by[i % colors.length]!;
    const blades = 5 + Math.floor(roll() * 4);
    for (let b = 0; b < blades; b++) {
      const lean = ((b + 0.5) / blades - 0.5) * 1.9 + (roll() - 0.5) * 0.3;
      const tall = size * (0.6 + roll() * 0.5) * (1 - Math.abs(lean) * 0.25);
      const [x, y, z] = [at[0] + lean * size * 0.22, at[1], at[2] + (roll() - 0.5) * size * 0.2];
      const wide = size * 0.075;
      const mid = [x + lean * tall * 0.28, y + tall * 0.6] as const;
      const tip = [x + lean * tall * 0.75, y + tall * 0.96] as const;
      const tri = (...p: readonly (readonly [number, number])[]): void => {
        for (const [px, py] of p) into.pos.push(px, py, z), into.normal.push(lean * 0.4, 0.75, 0.6);
      };
      tri([x - wide, y], [x + wide, y], [mid[0] + wide * 0.8, mid[1]]);
      tri([x - wide, y], [mid[0] + wide * 0.8, mid[1]], [mid[0] - wide * 0.8, mid[1]]);
      tri([mid[0] - wide * 0.8, mid[1]], [mid[0] + wide * 0.8, mid[1]], tip);
    }
  }
  stage.thing();
  by.forEach((g, i) => {
    const s = new THREE.BufferGeometry();
    s.setAttribute("position", new THREE.BufferAttribute(new Float32Array(g.pos), 3));
    s.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(g.normal), 3));
    s.setAttribute("uv", new THREE.BufferAttribute(new Float32Array((g.pos.length / 3) * 2), 2));
    stage.put(s, colors[i]!, [0, 0, 0], { ink: 0.16, rim: 0 });
  });
}

/** A string of lamps that hangs between two points. */
export function lamps(stage: Stage, from: Vec, to: Vec, sag: number, count: number, glow: number): void {
  const at = (t: number): Vec => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - sag * 4 * t * (1 - t), from[2] + (to[2] - from[2]) * t];
  stage.thing();
  stage.put(pipe(Array.from({ length: 17 }, (_, i) => at(i / 16)), 0.012, 0.5), "#4a3a68", [0, 0, 0], { ink: 0.5 });
  for (let i = 0; i < count; i++) {
    const [x, y, z] = at((i + 0.5) / count);
    stage.put(block(0.05, 0.07, 0.05), "#4a3a68", [x, y - 0.04, z], { ink: 0.6 });
    stage.put(new THREE.SphereGeometry(0.065, 20, 14), "#fff9c9", [x, y - 0.12, z], { glow: 1, ink: 0.6 });
    stage.glow([x, y - 0.12, z], glow, "#f0f08a", 0.55);
  }
}

/** A lantern as his desk and his stations have them, standing at `at`; `s` times half a metre high. */
export function lantern(stage: Stage, at: Vec, s: number, glow: number, c: { readonly glass: string; readonly light: string }): void {
  stage.thing();
  const put = (g: THREE.BufferGeometry, color: string, y: number, paint: Paint = {}, x = 0, z = 0): void => void stage.put(g.scale(s, s, s), color, [at[0] + x * s, at[1] + y * s, at[2] + z * s], paint);
  put(new THREE.CylinderGeometry(0.13, 0.15, 0.06, 8), "#5a5f86", 0.03, { gloss: 1 });
  put(new THREE.CylinderGeometry(0.115, 0.1, 0.24, 8), c.glass, 0.18, { glow: 1, ink: 0.8 });
  put(skin([ball([0, 0.13, 0], [0.035, 0.05, 0.03]), limb([[0, 0.15, 0, 0.028], [0.008, 0.24, 0, 0.005]], 0.03)], 0.006), "#fffff0", 0, { glow: 1, ink: 0 }, 0, 0.12);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    put(pipe([[Math.sin(a) * 0.102, 0.06, Math.cos(a) * 0.102], [Math.sin(a) * 0.118, 0.3, Math.cos(a) * 0.118]], 0.009), "#5a5f86", 0, { gloss: 1, ink: 0.6 });
  }
  put(new THREE.CylinderGeometry(0.05, 0.165, 0.1, 8), "#5a5f86", 0.35, { gloss: 1 });
  put(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 8), "#5a5f86", 0.42, { gloss: 1 });
  put(new THREE.TorusGeometry(0.06, 0.011, 8, 24), "#5a5f86", 0.49, { gloss: 1 });
  stage.glow([at[0], at[1] + 0.18 * s, at[2] + 0.1], glow, c.light, 0.6);
}
