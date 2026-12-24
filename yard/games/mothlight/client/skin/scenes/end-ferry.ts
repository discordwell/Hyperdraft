// The ferry that comes in once three beacons burn, with whoever Pip has carried his light for on her foredeck. She is ten
// long in measures of her own, her bow toward +x, the water at 0. All that shines on her is one list: it lights her planks
// as she is built (end-kit.ts), and is drawn as lamps with a glow about them.

import * as THREE from "three";
import { LIGHT } from "../night.ts";
import { Clay, dice } from "../paint.ts";
import type { P3, Shine } from "./end-kit.ts";
import { abs, built, cos, hue, line, max, min, mix, paint, PI, plan, rise, sin, skin, sqrt, steps, TAU } from "./end-kit.ts";

const NAVY = "#152a44", NAVY_LIT = "#1d3754", RED = "#7c2b2a", WHITE = "#e6dfce", CREAM = "#d9cdb4", TEAK = "#7b4a2b", OAK = "#9c6b42", DARK = "#141a26", BRASS = "#c9973f", IRON = "#2b3342", SAIL = "#c9c2ae", GOLD = "#e8b04c";
/** What burns aboard: a bulb's own amber, the paper round some of them, her side lights, the white one at her masthead. */
const AMBER = "#ffb551", LAMPS = [AMBER, "#ffc46a", "#ff8f5c", AMBER, "#8fe0c8", AMBER, "#ffc46a", "#f58aa0"] as const;

/** Her rail's height over the water, and her deck's under it. */
const sheer = (x: number): number => 1 + 0.56 * max(0, (x + 0.5) / 5.5) ** 2 + 0.2 * max(0, (-x - 1.5) / 3.5) ** 2;
const deck = (x: number): number => sheer(x) - 0.3;
/** Her side at `u` from the stern to the bow, `h` from under the water (0) to the rail (1). */
function side(u: number, h: number): P3 {
  const a = 0.17 + 0.07 * (1 - h), t = u < 0.22 ? a * (1 - cos((u / 0.22) * (PI / 2))) : mix(a, 1, (u - 0.22) / 0.78), x = mix(-4.3 - 0.7 * h ** 0.7, 4.42 + 0.58 * h ** 1.3, t);
  const stern = t < a ? sqrt(max(0, 1 - ((a - t) / a) ** 2)) : 1, bow = t > 0.5 ? 1 - ((t - 0.5) / 0.5) ** (1.65 + 1.05 * h) : 1;
  const top = sheer(x), y = h < 0.36 ? mix(-0.42, 0.09, h / 0.36) : mix(0.09, top, (h - 0.36) / 0.64);
  return [x, y, 1.42 * (0.88 + 0.12 * h) * stern * bow];
}
/** How far out she goes at `x`, at the height `h` of her side: her rail's, if none is said. */
const beam = (x: number, h = 1): number => { let lo = 0, hi = 1; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (side(m, h)[0] < x) lo = m; else hi = m; } return side(lo, h)[2]; };
/** Where on her side her deck lies. */
const planks = (x: number): number => 0.36 + (0.64 * (deck(x) - 0.09)) / (sheer(x) - 0.09);

type Bulb = { readonly at: P3; readonly color: string; readonly size: number; readonly power: number; /** Hers comes alight late. */ readonly late?: boolean };

export type Ferry = ReturnType<typeof makeFerry>;
export function makeFerry() {
  const root = new THREE.Group(), matte = paint(0.72, 0.04), random = dice(61);
  const flip = ([x, y, z]: P3, s: number): P3 => [x, y, z * s];
  const SIDES = [-1, 1] as const;

  // Under the promenade a lamp by every second post, and the strings from her bow over both masts to her stern.
  const gallery = SIDES.flatMap((s) => [-3.7, -2.55, -1.4, -0.25, 0.9, 2.05].map((x): P3 => [x, 1.7, 1.17 * s]));
  const MAST = 3.05, AFT = -3.25;
  const TOP: P3 = [MAST - 0.16, 5.25, 0], BACK: P3 = [AFT - 0.12, 4.55, 0];
  const hung = (a: P3, b: P3, sag: number, n: number): P3[] => steps(n).map((u) => [mix(a[0], b[0], u), mix(a[1], b[1], u) - sag * 4 * u * (1 - u), mix(a[2], b[2], u)]);
  const strings = [hung([4.9, 1.72, 0], TOP, 0.24, 13), hung(TOP, BACK, 0.42, 22), hung(BACK, [-4.86, 2.3, 0], 0.16, 9)];
  const bulbs: Bulb[] = [
    ...gallery.map((at): Bulb => ({ at, color: "#ffc987", size: 0.24, power: 0.2 })),
    ...strings.flatMap((s, k) => s.slice(1, -1).map(([x, y, z], i): Bulb => ({ at: [x, y - 0.09, z], color: LAMPS[(i * 3 + k) % LAMPS.length]!, size: 0.36, power: 0.05 }))),
    { at: [MAST + 0.02, 4.72, 0], color: "#fff0cf", size: 0.95, power: 0.4 },
    { at: [0.72, 3.02, -0.86], color: "#ff4b3a", size: 0.5, power: 0.09 }, { at: [0.72, 3.02, 0.86], color: "#4dffa5", size: 0.5, power: 0.09 },
    { at: [-4.98, 1.62, 0], color: "#fff0cf", size: 0.42, power: 0.12 },
    { at: [2.36, 1.62, 0], color: "#ffc987", size: 0.34, power: 0.3 },
  ];
  const HERS: P3 = [4.08, 2.52, -0.46], hers: Shine = { at: HERS, power: 0.9, color: hue("#ffc470") };
  const windows: Shine[] = SIDES.flatMap((s) => [...steps(5, -3, 1.4).map((x): Shine => ({ at: [x, 1.25, 1.02 * s], to: [0, -0.3, s], power: 0.32, color: hue("#ffb258") })), ...steps(2, -1.8, 0.4).map((x): Shine => ({ at: [x, 2.3, 0.7 * s], to: [0, -0.4, s], power: 0.26, color: hue("#ffb258") }))]);
  const shines: Shine[] = [...bulbs.map(({ at, power, color }): Shine => ({ at, power, color: hue(color) })), ...windows, { at: [1.6, 3.1, 0], to: [1, -0.3, 0], power: 0.2, color: hue("#ffb258") }];
  const put = (clay: Clay, into = root) => into.add(built(clay, matte, shines, [hers]));
  /** Rails, rings and passengers. */
  const small = new THREE.Group();
  root.add(small);

  /** Where glass is: its middle, the way it looks, its size, which of the pictures lies behind it, and how bright. */
  const panes: { at: P3; out: P3; w: number; h: number; cell: number; power: number; round?: boolean }[] = [];
  /** A window in a wall that looks straight to one side: its frame, its sill, its bars. */
  function pane(clay: Clay, at: P3, turn: number, w: number, h: number, frame: string, cell: number, power = 1, bars = true) {
    const out: P3 = [sin(turn), 0, cos(turn)], along: P3 = [cos(turn), 0, -sin(turn)], t = 0.035;
    const p = (a: number, y: number, d: number): P3 => [at[0] + along[0] * a + out[0] * d, at[1] + y, at[2] + along[2] * a + out[2] * d];
    const slab = (a: number, y: number, bw: number, bh: number, d: number) => { const q = p(a, y, d / 2); clay.box(frame, q[0], q[1], q[2], bw, bh, d, turn); };
    for (const s of SIDES) { slab(s * (w / 2 + t / 2), 0, t, h + 2 * t, 0.04); slab(0, s * (h / 2 + t / 2), w, t, s < 0 ? 0.075 : 0.045); }
    if (bars) slab(0, h * 0.14, w, 0.018, 0.022);
    panes.push({ at: p(0, 0, 0.006), out, w, h, cell, power });
  }

  function hull() {
    const clay = new Clay(), us = [...steps(9, 0, 0.22), ...steps(30, 0.22, 1).slice(1)], hs = [0, 0.2, 0.36, 0.385, 0.5, 0.62, 0.72, 0.8, 0.825, 0.9, 1];
    const color = (_: number, h: number) => (h < 0.36 ? RED : h < 0.385 ? WHITE : h > 0.825 ? WHITE : h > 0.8 ? GOLD : h > 0.72 ? NAVY_LIT : NAVY);
    for (const s of SIDES) {
      skin(clay, (u, h) => flip(side(u, h), s), us, hs, color, s < 0);
      // Within the rail she is white, and her deck is planks.
      skin(clay, (u, v) => { const [x, y, z] = side(u, 1 - 0.3 * v); return [x * 0.985, y, max(0, z - 0.05) * s]; }, us, [0, 0.5, 1], (_, v) => (v > 0.5 ? CREAM : WHITE), s < 0);
      line(clay, TEAK, us.map((u) => { const [x, y, z] = side(u, 1); return [x, y + 0.02, (z - 0.02) * s] as P3; }), 0.045, 6);
      line(clay, BRASS, us.slice(4).map((u) => { const [x, y, z] = side(u, 0.8125); return [x, y, (z + 0.015) * s] as P3; }), 0.026, 4);
      // Her round windows, a ring of brass about each.
      for (let i = 0; i < 9; i++) {
        const u = 0.27 + i * 0.066, [x, y, z] = side(u, 0.62), [x2, , z2] = side(u + 0.01, 0.62), turn = Math.atan2(-(z2 - z), x2 - x), n: P3 = [sin(turn), 0, cos(turn) * s];
        clay.add(new THREE.TorusGeometry(0.105, 0.024, 5, 14).rotateY(Math.atan2(n[0], n[2])).translate(x + n[0] * 0.01, y, z * s + n[2] * 0.01), BRASS);
        panes.push({ at: [x + n[0] * 0.014, y, z * s + n[2] * 0.014], out: n, w: 0.19, h: 0.19, cell: 7, power: i === 3 || i === 7 ? 0.12 : 0.85, round: true });
      }
      // Rope fenders, and the anchor at her bow.
      for (const u of [0.36, 0.52, 0.68]) { const [x, y, z] = side(u, 0.72), top = side(u, 1); clay.add(new THREE.CapsuleGeometry(0.075, 0.24, 4, 8).translate(x, y - 0.08, (z + 0.09) * s), "#8d7a5c"); line(clay, "#6d5c43", [[x, y + 0.1, (z + 0.09) * s], [top[0], top[1], top[2] * s]], 0.012, 3); }
      const [ax, ay, az] = side(0.955, 0.66);
      line(clay, IRON, [[ax, ay + 0.2, (az + 0.05) * s], [ax - 0.02, ay - 0.16, (az + 0.06) * s]], 0.026, 5);
      line(clay, IRON, [[ax - 0.16, ay - 0.05, (az + 0.09) * s], [ax - 0.02, ay - 0.18, (az + 0.06) * s], [ax + 0.13, ay - 0.05, (az + 0.02) * s]], 0.026, 5);
    }
    skin(clay, (u, v) => { const x = mix(-4.86, 4.76, u), b = max(0.01, beam(x, planks(x)) - 0.05), z = mix(-b, b, v); return [x, deck(x) + 0.03 * (1 - (z / 1.42) ** 2), z]; }, steps(34), steps(16), (u, v) => (Math.floor(v * 16) % 2 === 0 ? OAK : Math.floor(u * 9 + v * 3) % 2 === 0 ? "#8d5f3a" : "#a4754a"), true);
    // A star at her bow, in brass.
    for (const s of SIDES) { const [x, y, z] = side(0.88, 0.64), [x2, , z2] = side(0.89, 0.64), turn = Math.atan2(-(z2 - z), x2 - x); star(clay, [x + sin(turn) * 0.012, y, (z + cos(turn) * 0.012) * s], s > 0 ? turn : PI - turn, 0.2, GOLD); }
    put(clay);
  }
  /** The four-pointed star that is on Pip's wings. */
  function star(clay: Clay, at: P3, turn: number, r: number, color: string) {
    const p: number[] = [], m: number[] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU, b = ((i + 1) / 8) * TAU, ra = i % 2 === 0 ? r : r * 0.3, rb = i % 2 === 0 ? r * 0.3 : r;
      p.push(0, 0, 0.02, ra * cos(a), ra * sin(a), 0, rb * cos(b), rb * sin(b), 0);
      for (let k = 0; k < 3; k++) m.push(0, 0, 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)).setAttribute("normal", new THREE.Float32BufferAttribute(m, 3));
    clay.add(g.rotateY(turn).translate(...at), color);
  }

  function cabins() {
    const clay = new Clay();
    // The saloon: teak to the sills, cream above.
    const saloon = plan(-3.55, 1.85, 1, 0.16, 0.16);
    rise(clay, saloon, [[0.6, 0, TEAK], [0.98, 0, TEAK], [0.99, -0.025, OAK], [1.03, -0.025, OAK], [1.035, 0, OAK], [1.82, 0, CREAM]]);
    for (const s of SIDES) {
      for (let i = 0; i < 9; i++) if (i !== 6) pane(clay, [-3.15 + i * 0.57, 1.33, s], s > 0 ? 0 : PI, 0.37, 0.42, i === 8 ? OAK : WHITE, [0, 2, 1, 0, 3, 2, 0, 4, 2][i]!, 1);
      // A door between two of them, open: light falls out of it.
      pane(clay, [0.27, 1.19, s], s > 0 ? 0 : PI, 0.36, 0.98, TEAK, 6, 1.1, false);
      for (let i = 0; i < 9; i++) clay.box(i % 2 === 0 ? "#6d4126" : "#87532f", -3.15 + i * 0.57 + 0.285, 0.8, s * 1.004, 0.03, 0.34, 0.02);
    }
    for (const z of [-0.52, 0, 0.52]) pane(clay, [2.0 - 0.13 * (z / 0.52) ** 2 + 0.005, 1.33, z], PI / 2, 0.34, 0.42, WHITE, z === 0 ? 3 : 1, 1);
    // The promenade over it, its edge white, a lip under it.
    const prom = plan(-4.25, 2.45, 1.34, 0.5, 0.34);
    rise(clay, prom, [[1.8, 0.04, TEAK], [1.8, 0, WHITE], [1.9, 0, WHITE], [1.905, 0.05, WHITE]], "#8a603b");
    rise(clay, plan(-4.25, 2.45, 1.34, 0.5, 0.34).map(([x, z]) => [x, -z]), [[1.8, 0.0, CREAM]], undefined);
    const under = new THREE.ShapeGeometry(new THREE.Shape(prom.map(([x, z]) => new THREE.Vector2(x, z)))).rotateX(PI / 2).translate(0, 1.8, 0);
    clay.add(under, CREAM);
    // The upper cabin, and the boat deck that is its roof.
    rise(clay, plan(-2.35, 0.95, 0.7, 0.14, 0.12), [[1.9, 0, TEAK], [2.08, 0, TEAK], [2.085, -0.02, OAK], [2.12, -0.02, OAK], [2.125, 0, OAK], [2.74, 0, CREAM]]);
    for (const s of SIDES) for (let i = 0; i < 6; i++) pane(clay, [-2.0 + i * 0.52, 2.43, 0.7 * s], s > 0 ? 0 : PI, 0.32, 0.36, WHITE, [2, 0, 5, 2, 0, 3][i]!, i === 1 ? 0.35 : 0.95);
    for (const z of [-0.33, 0.33]) pane(clay, [1.065, 2.43, z], PI / 2, 0.34, 0.36, WHITE, 1, 0.95);
    const boats = plan(-2.65, 1.4, 0.88, 0.3, 0.2);
    rise(clay, boats, [[2.73, 0.03, TEAK], [2.73, 0, WHITE], [2.8, 0, WHITE], [2.805, 0.04, WHITE]], "#7f5836");
    // The wheelhouse, all glass from its middle up, its roof a little too large for it.
    rise(clay, plan(0.02, 1.02, 0.5, 0.12, 0.1), [[2.8, 0, TEAK], [3.1, 0, TEAK], [3.105, -0.02, OAK], [3.13, -0.02, OAK], [3.135, 0, OAK], [3.56, 0, TEAK]]);
    for (const s of SIDES) for (const x of [0.29, 0.7]) pane(clay, [x, 3.32, 0.5 * s], s > 0 ? 0 : PI, 0.31, 0.3, TEAK, x > 0.5 ? 5 : 3, 0.7, false);
    for (const z of [-0.29, 0, 0.29]) pane(clay, [1.115, 3.32, z], PI / 2, 0.235, 0.3, TEAK, z === 0 ? 5 : 3, 0.7, false);
    skin(clay, (u, v) => { const x = mix(-0.16, 1.32, u), z = mix(-0.66, 0.66, v); return [x, 3.58 + 0.1 * (1 - (z / 0.66) ** 2) * (1 - 0.3 * (2 * u - 1) ** 2), z]; }, steps(4), steps(8), () => "#3c4c5c", true);
    rise(clay, plan(-0.16, 1.32, 0.66, 0.1, 0.02), [[3.53, 0.05, WHITE], [3.53, 0, WHITE], [3.585, 0, WHITE]]);
    // Its wings, a side light at the end of each, boarded off from the deck so the helmsman is not blinded.
    for (const s of SIDES) { clay.box(TEAK, 0.72, 2.83, 0.72 * s, 0.5, 0.05, 0.34); clay.box(s < 0 ? "#6e1d1b" : "#174b36", 0.66, 3.02, 0.8 * s, 0.34, 0.24, 0.03); clay.box(DARK, 0.52, 3.02, 0.86 * s, 0.03, 0.22, 0.12); }
    put(clay);
  }

  function works() {
    const clay = new Clay();
    // The funnel leans: red, a band of gold with the star in it, black where the smoke comes out.
    const F = { x: -1.12, foot: 2.78, high: 2.02, lean: -0.24 }, at = (a: number, v: number): P3 => { const r = 0.36 - 0.025 * v; return [F.x + F.lean * v + r * cos(a), F.foot + F.high * v, r * sin(a)]; };
    skin(clay, (u, v) => at(-u * TAU, v), steps(24), [0, 0.03, 0.3, 0.56, 0.575, 0.76, 0.775, 0.93, 1], (_, v) => (v < 0.03 ? DARK : v < 0.56 ? "#a8342d" : v < 0.575 ? WHITE : v < 0.76 ? GOLD : v < 0.775 ? WHITE : "#12151d"), true);
    skin(clay, (u, v) => { const [x, y, z] = at(-u * TAU, 1), cx = F.x + F.lean; return [mix(x, cx + (x - cx) * 0.8, v), y - 0.5 * v * v, z * (1 - 0.2 * v)]; }, steps(24), steps(3), () => "#090a0e", true);
    for (const v of [0.035, 0.45, 0.985]) line(clay, v > 0.9 ? DARK : "#7d2521", steps(24).map((u) => { const [x, y, z] = at(u * TAU, v), cx = F.x + F.lean * v; return [cx + (x - cx) * 1.03, y, z * 1.03] as P3; }), v > 0.9 ? 0.034 : 0.014, 5);
    for (const s of SIDES) star(clay, [F.x + F.lean * 0.665, F.foot + F.high * 0.665, 0.356 * s], s > 0 ? 0 : PI, 0.135, "#8c2b26");
    line(clay, BRASS, [[F.x - 0.47, 2.78, 0.1], [F.x - 0.66, 4.55, 0.1], [F.x - 0.6, 4.7, 0.1]], 0.04, 7);
    clay.add(new THREE.CylinderGeometry(0.06, 0.04, 0.2, 8).translate(F.x + 0.25, 4.0, 0), BRASS);
    for (const s of SIDES) for (const x of [0.62, -0.95]) line(clay, IRON, [[F.x + F.lean * 0.86 + 0.2 * Math.sign(x), F.foot + F.high * 0.86, 0.26 * s], [F.x + x, 2.8, 0.78 * s]], 0.009, 3);
    // Cowls that drink the wind.
    const cowl = (x: number, z: number, y: number, h: number, r: number) => {
      const way = (v: number): P3 => { const a = max(0, (v - 0.55) / 0.45) * (PI / 2); return [x + (1 - cos(a)) * r * 1.4, y + h * min(1, v / 0.55) + sin(a) * r * 1.4, z]; };
      skin(clay, (u, v) => { const a = -u * TAU, c = way(v), t = max(0, (v - 0.55) / 0.45) * (PI / 2), w = r * (1 + 0.75 * max(0, (v - 0.6) / 0.4) ** 1.5); return [c[0] + w * cos(a) * cos(t), c[1] - w * cos(a) * sin(t), c[2] + w * sin(a)]; }, steps(12), [0, 0.3, 0.55, 0.65, 0.75, 0.85, 0.94, 1], (_, v) => (v > 0.93 ? BRASS : CREAM), true);
      const e = way(1);
      clay.add(new THREE.CircleGeometry(r * 1.72, 14).rotateY(PI / 2).translate(e[0] - 0.02, e[1], e[2]), "#8e2f28");
    };
    cowl(-0.42, -0.52, 2.8, 0.42, 0.1);
    cowl(-0.42, 0.52, 2.8, 0.42, 0.1);
    cowl(-2.05, -0.45, 2.8, 0.34, 0.11);
    cowl(-2.05, 0.45, 2.8, 0.34, 0.11);
    cowl(2.55, 0.72, 0.8, 0.62, 0.12);
    // Two boats on their davits, sheeted down.
    for (const s of SIDES) {
      const cx = -3.18, cy = 2.36, cz = 1.02 * s, long = 0.72;
      const boat = (u: number, v: number): P3 => { const x = 2 * u - 1, w = 0.24 * (1 - abs(x) ** 2.6), a = PI * v; return [cx + long * x, cy + 0.06 * x * x + 0.13 - 0.29 * sin(a) * (1 - 0.35 * x * x), cz + w * cos(a)]; };
      skin(clay, boat, steps(14), steps(8), (_, v) => (abs(v - 0.5) > 0.36 ? OAK : WHITE), true);
      skin(clay, (u, v) => { const x = 2 * u - 1, w = 0.25 * (1 - abs(x) ** 2.6), z = 2 * v - 1; return [cx + long * x, cy + 0.06 * x * x + 0.14 + 0.09 * (1 - z * z) * (1 - x * x) + 0.012 * cos(x * 19), cz + w * z]; }, steps(20), steps(4), () => SAIL, true);
      for (const x of [-0.5, 0.5]) {
        const arc = steps(8).map((u): P3 => [cx + x, 1.92 + 1.05 * sin(min(1, u * 1.15) * PI * 0.52) - 0.02, (0.74 + 0.36 * u ** 2.2) * s]);
        line(clay, WHITE, arc, 0.026, 6);
        line(clay, "#8d7a5c", [arc[8]!, [cx + x, cy + 0.2, cz]], 0.008, 3);
      }
    }
    // Her masts, each tapering, with the yard, the crow's foot and all that holds them up.
    const mast = (x: number, y: number, top: P3, r: number) => skin(clay, (u, v) => { const a = -u * TAU, w = mix(r, r * 0.45, v); return [mix(x, top[0], v) + w * cos(a), mix(y, top[1] + 0.22, v), w * sin(a)]; }, steps(9), [0, 0.12, 0.13, 0.86, 1], (_, v) => (v < 0.12 ? WHITE : v > 0.86 ? WHITE : OAK), true);
    mast(MAST, 0.7, TOP, 0.075);
    mast(AFT, 1.9, BACK, 0.055);
    clay.add(new THREE.SphereGeometry(0.055, 8, 6).translate(TOP[0], TOP[1] + 0.25, 0), GOLD).add(new THREE.SphereGeometry(0.045, 8, 6).translate(BACK[0], BACK[1] + 0.25, 0), GOLD);
    line(clay, OAK, [[MAST - 0.13, 4.36, -0.62], [MAST - 0.13, 4.36, 0.62]], 0.024, 5);
    clay.box(OAK, MAST - 0.02, 4.56, 0, 0.22, 0.04, 0.2);
    // The boom over her foredeck.
    line(clay, OAK, [[MAST + 0.08, 1.35, 0], [4.42, 2.75, 0]], 0.035, 6);
    line(clay, IRON, [[4.4, 2.74, 0], [TOP[0], 4.9, 0]], 0.009, 3);
    line(clay, IRON, [[4.38, 2.7, 0], [4.3, 2.02, 0]], 0.009, 3);
    clay.add(new THREE.TorusGeometry(0.035, 0.012, 4, 8).translate(4.3, 1.98, 0), IRON);
    for (const s of SIDES) {
      const foot = (x: number): P3 => [x, sheer(x), (beam(x) - 0.03) * s];
      for (const x of [2.5, 2.82, 3.35]) line(clay, "#4a4238", [foot(x), [MAST - 0.13, 4.4, 0.04 * s]], 0.01, 3);
      // Rungs between the shrouds.
      for (let i = 1; i < 9; i++) { const v = i / 10, p = (x: number): P3 => { const f = foot(x); return [mix(f[0], MAST - 0.13, v), mix(f[1], 4.4, v), mix(f[2], 0.04 * s, v)]; }; line(clay, "#4a4238", [p(2.5), p(2.82)], 0.007, 3); }
      line(clay, "#4a4238", [[AFT - 0.75, 1.92, 1.2 * s], [BACK[0], BACK[1] - 0.2, 0]], 0.009, 3);
      line(clay, "#4a4238", [[AFT + 0.7, 1.92, 1.26 * s], [BACK[0], BACK[1] - 0.2, 0]], 0.009, 3);
    }
    for (const s of strings) line(clay, "#2a2622", s, 0.01, 3);
    line(clay, WHITE, [[-4.86, 1.1, 0], [-4.98, 2.36, 0]], 0.022, 5);
    put(clay);
  }

  function fittings() {
    const clay = new Clay();
    // Posts from the rail to the promenade, a bracket at the head of each.
    for (const s of SIDES) for (let i = 0; i <= 8; i++) {
      const x = -3.98 + i * 0.77, z = min(1.27, beam(x) - 0.05) * s;
      line(clay, WHITE, [[x, sheer(x) - 0.02, z], [x, 1.8, z]], 0.024, 6);
      for (const d of [-1, 1]) line(clay, WHITE, [[x, 1.62, z], [x + 0.14 * d, 1.79, z]], 0.012, 4);
    }
    // Rails round both decks.
    const rail = (points: readonly (readonly [number, number])[], y: number, high: number, bars: number) => {
      const ring = [...points, points[0]!].map(([x, z]) => [x, z] as const);
      let since = 9;
      for (let i = 1; i < ring.length; i++) {
        const [a, b] = [ring[i - 1]!, ring[i]!], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = max(1, Math.round(l / 0.42));
        for (let k = 1; k <= bars; k++) line(clay, k === bars ? TEAK : WHITE, [[a[0], y + (high * k) / bars, a[1]], [b[0], y + (high * k) / bars, b[1]]], k === bars ? 0.022 : 0.009, k === bars ? 5 : 3);
        for (let k = 0; k < n; k++) { since += l / n; if (since < 0.34) continue; since = 0; const x = mix(a[0], b[0], k / n), z = mix(a[1], b[1], k / n); line(clay, WHITE, [[x, y, z], [x, y + high, z]], 0.014, 4); }
      }
    };
    rail(plan(-4.18, 2.39, 1.28, 0.46, 0.33, 5), 1.9, 0.36, 3);
    rail(plan(-2.6, 1.34, 0.83, 0.27, 0.2, 4), 2.8, 0.26, 2);
    // Life rings hang on them.
    for (const s of SIDES) for (const [x, y, z] of [[-1.7, 2.1, 1.31], [1.1, 2.1, 1.31], [-0.65, 0.98, 1.47]] as const) for (let q = 0; q < 8; q++) clay.add(new THREE.TorusGeometry(0.125, 0.042, 6, 4, TAU / 8).rotateZ((q * TAU) / 8 + 0.2).translate(x, y, z * s), q % 2 === 0 ? WHITE : "#b23a30");
    // Her foredeck: a hatch, a winch with its rope, the bell, a coil, a box to stand on, a few cases for the far shore.
    const d = (x: number) => deck(x) + 0.03;
    clay.box(TEAK, 3.62, d(3.62) + 0.08, 0.06, 0.5, 0.16, 0.6).box(SAIL, 3.62, d(3.62) + 0.17, 0.06, 0.46, 0.03, 0.56);
    clay.add(new THREE.CylinderGeometry(0.1, 0.1, 0.46, 10).rotateX(PI / 2).translate(2.86, d(2.86) + 0.2, -0.42), "#8d7a5c").box(IRON, 2.86, d(2.86) + 0.13, -0.68, 0.24, 0.26, 0.04).box(IRON, 2.86, d(2.86) + 0.13, -0.16, 0.24, 0.26, 0.04);
    line(clay, WHITE, [[4.58, d(4.58), 0], [4.58, d(4.58) + 0.62, 0], [4.7, d(4.58) + 0.66, 0]], 0.022, 5);
    clay.add(new THREE.CylinderGeometry(0.03, 0.075, 0.12, 10).translate(4.7, d(4.58) + 0.58, 0), BRASS);
    for (let i = 0; i < 3; i++) clay.add(new THREE.TorusGeometry(0.15 - i * 0.02, 0.028, 5, 14).rotateX(PI / 2).translate(4.0, d(4) + 0.03 + i * 0.05, 0.36), "#a8906a");
    clay.box(OAK, 3.98, d(3.98) + 0.13, -0.14, 0.4, 0.26, 0.38).box("#5d3a24", 3.98, d(3.98) + 0.13, -0.14, 0.42, 0.05, 0.4);
    clay.box("#6b4a30", 2.72, d(2.7) + 0.13, 0.36, 0.3, 0.26, 0.34, 0.3).box("#83603e", 2.7, d(2.7) + 0.35, 0.33, 0.24, 0.18, 0.26, -0.2);
    // A bench along the promenade, and its awning's furled roll.
    for (const s of SIDES) { clay.box(OAK, -0.7, 2.08, 0.86 * s, 1.5, 0.03, 0.2).box(OAK, -0.7, 2.24, 0.77 * s, 1.5, 0.12, 0.025); for (const x of [-1.35, -0.7, -0.05]) clay.box(IRON, x, 1.98, 0.86 * s, 0.03, 0.18, 0.18); }
    // Who came with her, at the rails.
    const folk: readonly (readonly [x: number, y: number, z: number, turn: number, tall: number, cloak: string, wing: string])[] = [
      [2.3, 1.9, -0.62, 1.2, 0.62, "#5a3550", "#b98aa4"], [2.42, 1.9, -0.1, 1.5, 0.5, "#a0622f", "#e0b069"], [1.72, 1.9, -1.02, 2.7, 0.64, "#28495a", "#7fb0b0"], [0.2, 1.9, -1.05, 3.0, 0.6, "#574a7a", "#aba0d8"], [-0.18, 1.9, -1.03, 3.3, 0.44, "#8c3d34", "#e2a07a"],
      [-2.05, 0.72, -1.17, 3.1, 0.6, "#314a3c", "#94b48c"], [1.45, 0.72, -1.15, 2.8, 0.6, "#6a4a2c", "#d8b483"], [3.26, deck(3.26) + 0.03, -0.62, 2.2, 0.62, "#3a3f66", "#9aa6dc"], [0.45, 2.85, 0.02, 1.57, 0.5, "#1e2b40", "#5d7392"], [1.5, 1.9, 1.0, 0.4, 0.6, "#5a3550", "#b98aa4"],
    ];
    for (const [x, y, z, turn, tall, cloak, wing] of folk) moth(clay, [x, y, z], turn, tall, cloak, wing);
    put(clay, small);
  }
  /** One of the moth-folk, seen small: a cloak to the ground, wings folded down it, a pale head and two feelers. `turn` 0 looks to +z. */
  function moth(clay: Clay, [x, y, z]: P3, turn: number, tall: number, cloak: string, wing: string) {
    const out = (g: THREE.BufferGeometry) => g.scale(tall, tall, tall).rotateY(turn).translate(x, y, z);
    clay.add(out(new THREE.LatheGeometry([[0.25, 0], [0.22, 0.14], [0.17, 0.4], [0.16, 0.56], [0.11, 0.66], [0.001, 0.68]].map(([r, h]) => new THREE.Vector2(r, h)), 10)), cloak);
    clay.add(out(new THREE.TorusGeometry(0.12, 0.05, 5, 10).rotateX(PI / 2).translate(0, 0.66, 0)), wing);
    clay.add(out(new THREE.SphereGeometry(0.17, 10, 8).translate(0, 0.82, 0.01)), "#e9dcc0").add(out(new THREE.SphereGeometry(0.125, 8, 6).scale(1, 0.72, 0.6).translate(0, 0.81, 0.11)), "#1b1a22");
    for (const s of SIDES) {
      clay.add(out(new THREE.SphereGeometry(0.03, 5, 4).translate(0.05 * s, 0.82, 0.19)), "#ffd98a");
      clay.add(out(new THREE.CylinderGeometry(0.01, 0.014, 0.24, 3).rotateZ(-0.5 * s).translate(0.1 * s, 1.05, 0)), cloak).add(out(new THREE.SphereGeometry(0.032, 5, 4).translate(0.16 * s, 1.16, 0)), wing);
      clay.add(out(new THREE.SphereGeometry(1, 8, 6).scale(0.17, 0.34, 0.045).rotateZ(0.24 * s).rotateY(0.45 * s).translate(0.13 * s, 0.36, -0.15)), wing);
    }
  }

  // Whoever Pip looks for, at the very front, on a box, so that she is seen: a moth as he is, her wings the colour his are not.
  const sister = new THREE.Group(), wings: THREE.Mesh[] = [], arm = new THREE.Group();
  function kin() {
    const x = 3.98, z = -0.16, tall = 0.96, y = deck(x) + 0.29, clay = new Clay();
    sister.position.set(x, y, z);
    sister.rotation.y = 2.35;
    sister.scale.setScalar(tall);
    clay.add(new THREE.LatheGeometry([[0.001, 0.09], [0.24, 0.07], [0.235, 0.1], [0.2, 0.2], [0.155, 0.42], [0.15, 0.56], [0.1, 0.65], [0.001, 0.66]].map(([r, h]) => new THREE.Vector2(r!, h!)), 16), "#2c5a5e");
    clay.add(new THREE.TorusGeometry(0.236, 0.014, 4, 18).rotateX(PI / 2).translate(0, 0.085, 0), GOLD);
    for (const s of SIDES) clay.add(new THREE.CapsuleGeometry(0.05, 0.06, 3, 6).translate(0.08 * s, 0.04, 0.03), "#3b2a2a");
    clay.add(new THREE.TorusGeometry(0.115, 0.055, 6, 14).rotateX(PI / 2).rotateZ(0.12).translate(0, 0.655, 0.01), "#e8dcc4").add(new THREE.CapsuleGeometry(0.04, 0.2, 3, 6).rotateZ(-0.9).translate(-0.2, 0.6, -0.1), "#e8dcc4");
    clay.add(new THREE.SphereGeometry(0.19, 16, 12).scale(1, 0.95, 0.95).translate(0, 0.83, 0), "#f0e6d0").add(new THREE.SphereGeometry(0.15, 12, 8).scale(1, 0.72, 0.5).translate(0, 0.82, 0.115), "#17161e");
    for (const s of SIDES) {
      clay.add(new THREE.SphereGeometry(0.038, 8, 6).scale(0.8, 1.2, 0.5).translate(0.062 * s, 0.83, 0.188), "#ffe2a0");
      line(clay, "#3f7f80", [[0.06 * s, 0.99, 0.02], [0.13 * s, 1.14, 0.05], [0.23 * s, 1.21, 0.1]], 0.011, 4);
      clay.add(new THREE.SphereGeometry(0.036, 6, 5).scale(1.4, 0.8, 0.8).translate(0.25 * s, 1.215, 0.11), "#7fd0c4");
    }
    line(clay, "#2c5a5e", [[0.13, 0.56, 0.03], [0.21, 0.42, 0.12], [0.14, 0.38, 0.24]], 0.04, 6);
    const lit: Shine = { ...hers, at: [-0.4, 1.16, 0.32], power: 0.42 };
    sister.add(built(clay, matte, [{ at: [-0.2, 1.6, 0.9], power: 0.3, color: hue(AMBER) }], [lit]));
    for (const s of SIDES) {
      const w = new Clay(), petal = (cx: number, cy: number, a: number, long: number, wide: number, color: string, deep: number) => skin(w, (u, v) => { const t = u * TAU, r = v, px = long * (r * cos(t) * 0.5 + 0.5), py = wide * r * sin(t) * 0.5 * (0.55 + 0.45 * (r * cos(t) * 0.5 + 0.5) * 1.3); return [(cx + px * cos(a) - py * sin(a)) * s, cy + px * sin(a) + py * cos(a), -0.05 - deep + 0.05 * r * r]; }, steps(16), [0, 0.34, 0.78, 1], (u, v) => (v > 0.78 ? "#12303a" : v < 0.34 ? "#e8dfb8" : Math.floor(u * 16) % 4 === 0 ? "#2b7a78" : color), s > 0);
      petal(0.06, 0.6, 0.85, 0.78, 0.5, "#4fb3a6", 0.02);
      petal(0.05, 0.45, -0.5, 0.52, 0.42, "#3a8f92", 0);
      const mesh = built(w, wingcloth, [{ at: [-0.2, 1.6, 0.9], power: 0.25, color: hue(AMBER) }], [lit]);
      wings.push(mesh);
      sister.add(mesh);
    }
    // Her lamp, held up.
    const a = new Clay();
    line(a, "#2c5a5e", [[0, 0, 0], [-0.14, 0.15, 0.05], [-0.25, 0.4, 0.09]], 0.04, 6);
    a.add(new THREE.SphereGeometry(0.045, 6, 5).translate(-0.255, 0.43, 0.09), "#e8dcc4");
    line(a, IRON, [[-0.255, 0.46, 0.09], [-0.27, 0.5, 0.09]], 0.012, 4);
    a.add(new THREE.CylinderGeometry(0.07, 0.074, 0.03, 8).translate(-0.27, 0.51, 0.09), BRASS).add(new THREE.ConeGeometry(0.08, 0.075, 8).translate(-0.27, 0.69, 0.09), BRASS);
    arm.position.set(-0.13, 0.56, 0.02);
    arm.add(built(a, matte, [], [{ at: [-0.2, 0.6, 0.16], power: 0.12, color: hue(AMBER) }]));
    arm.add(flame);
    flame.position.set(-0.27, 0.59, 0.09);
    sister.add(arm);
    root.add(sister);
  }
  const wingcloth = paint(0.6, 0, THREE.DoubleSide), flame = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), new THREE.MeshBasicMaterial({ color: "#3a2a18", fog: false }));

  // What is behind the glass: one picture for each kind of window, all on one sheet.
  function glass() {
    const image = document.createElement("canvas"), S = 128;
    [image.width, image.height] = [S * 4, S * 2];
    const pen = image.getContext("2d")!;
    for (let i = 0; i < 8; i++) {
      pen.save();
      pen.translate((i % 4) * S, Math.floor(i / 4) * S);
      pen.beginPath();
      pen.rect(0, 0, S, S);
      pen.clip();
      const light = pen.createRadialGradient(S * 0.5, S * 0.3, 4, S * 0.5, S * 0.42, S * 0.85);
      for (const [at, c] of [[0, "#fff0c4"], [0.22, "#ffce7c"], [0.6, "#f09a42"], [1, "#a8561f"]] as const) light.addColorStop(at, c);
      pen.fillStyle = light;
      pen.fillRect(0, 0, S, S);
      pen.fillStyle = "#7a3a1866";
      pen.fillRect(0, S * 0.78, S, S * 0.22);
      const curtain = (x: number, w: number, c: string) => { for (let k = 0; k < 4; k++) { pen.fillStyle = k % 2 === 0 ? c : `${c}cc`; pen.fillRect(x + (k * w) / 4, 0, w / 4 + 1, S); } };
      const person = (x: number, h: number, c: string) => { pen.fillStyle = c; pen.beginPath(); pen.arc(x, S - h, S * 0.13, 0, 7); pen.fill(); pen.beginPath(); pen.ellipse(x, S + 6, S * 0.24, h - S * 0.08, 0, 0, 7); pen.fill(); pen.lineWidth = 3; pen.strokeStyle = c; pen.beginPath(); pen.moveTo(x - 6, S - h - 12); pen.lineTo(x - 16, S - h - 32); pen.moveTo(x + 6, S - h - 12); pen.lineTo(x + 16, S - h - 32); pen.stroke(); };
      if (i === 0) { curtain(0, 30, "#a33f2c"); curtain(S - 30, 30, "#a33f2c"); }
      if (i === 1) person(S * 0.62, S * 0.5, "#5e2c17");
      if (i === 2) { pen.strokeStyle = "#8a4a1e"; pen.lineWidth = 3; pen.beginPath(); pen.moveTo(S / 2, 0); pen.lineTo(S / 2, S * 0.26); pen.stroke(); pen.fillStyle = "#fffbe6"; pen.beginPath(); pen.arc(S / 2, S * 0.33, 11, 0, 7); pen.fill(); }
      if (i === 3) { curtain(0, 22, "#8a5a2a"); person(S * 0.7, S * 0.42, "#6b3218"); }
      if (i === 4) { person(S * 0.32, S * 0.48, "#5e2c17"); person(S * 0.72, S * 0.36, "#743a1d"); }
      if (i === 5) { person(S * 0.4, S * 0.52, "#4a2514"); }
      if (i === 6) { pen.fillStyle = "#9c5a28"; pen.fillRect(0, S * 0.86, S, S * 0.14); person(S * 0.3, S * 0.4, "#5e2c17"); }
      pen.restore();
    }
    const map = new THREE.CanvasTexture(image);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    const p: number[] = [], uv: number[] = [], c: number[] = [], index: number[] = [];
    for (const { at, out, w, h, cell, power, round } of panes) {
      const base = p.length / 3, n = round === true ? 14 : 4, along = [out[2], 0, -out[0]] as const, u0 = (cell % 4) / 4, v0 = 1 - (Math.floor(cell / 4) + 1) / 2, warm = power * (0.92 + 0.16 * random());
      for (let i = 0; i < n; i++) {
        const [a, b] = round === true ? [0.5 * cos((i / n) * TAU), 0.5 * sin((i / n) * TAU)] : ([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]] as const)[i]!;
        p.push(at[0] + along[0] * a * w, at[1] + b * h, at[2] + along[2] * a * w);
        uv.push(u0 + (0.03 + 0.94 * (a + 0.5)) / 4, v0 + (0.03 + 0.94 * (b + 0.5)) / 2);
        c.push(warm, warm, warm);
      }
      for (let i = 2; i < n; i++) index.push(base, base + i - 1, base + i);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)).setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)).setAttribute("color", new THREE.Float32BufferAttribute(c, 3)).setIndex(index);
    root.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, vertexColors: true, fog: false })));
  }

  // The lamps themselves, all in one: a bright point and the glow about it, turned to the eye, never smaller than a far light is seen.
  const glow = { on: { value: 1 }, hers: { value: 0 }, clock: { value: 0 }, held: { value: new THREE.Vector3(...HERS) } };
  function lamps() {
    const all: Bulb[] = [...bulbs, { at: HERS, color: "#ffd08a", size: 1.5, power: 1, late: true }, ...windows.map(({ at }): Bulb => ({ at: [at[0], at[1], at[2] * 1.06], color: "#ff9a3c", size: 1.15, power: -0.2 }))];
    const p: number[] = [], corner: number[] = [], c: number[] = [], told: number[] = [], index: number[] = [];
    all.forEach(({ at, color, size, power, late }, i) => {
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) { p.push(...at); corner.push(a, b); const h = hue(color); c.push(h.r, h.g, h.b); told.push(size, i * 1.7, late === true ? 1 : 0, power < 0 ? 0 : 1); }
      index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)).setAttribute("corner", new THREE.Float32BufferAttribute(corner, 2)).setAttribute("tint", new THREE.Float32BufferAttribute(c, 3)).setAttribute("told", new THREE.Float32BufferAttribute(told, 4)).setIndex(index);
    const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: glow, ...LIGHT,
      vertexShader: /* glsl */ `
        attribute vec2 corner; attribute vec3 tint; attribute vec4 told; uniform float on, hers, clock; uniform vec3 held; varying vec2 at; varying vec4 lamp;
        void main() {
          vec4 v = modelViewMatrix * vec4(mix(position, held, told.z), 1.);
          float s = max(told.x * length(modelMatrix[0].xyz) * .5, -v.z * .0032);
          at = corner;
          float beat = 1. + .07 * sin(clock * 9. + told.y * 3.) * sin(clock * 4.3 + told.y);
          lamp = vec4(tint * mix(on, hers, told.z) * beat * mix(.3, 1., told.w), told.w);
          v.xy += corner * s;
          v.z += min(.35, s * .6);
          gl_Position = projectionMatrix * v;
        }`,
      fragmentShader: /* glsl */ `
        varying vec2 at; varying vec4 lamp;
        void main() {
          float d = length(at), soft = max(0., 1. - d);
          vec3 c = lamp.rgb * (soft * soft * .32 + pow(soft, 5.) * .5) + mix(lamp.rgb, vec3(1., .96, .86), .55) * smoothstep(.17, .08, d) * lamp.a;
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }`,
    }));
    mesh.frustumCulled = false;
    mesh.renderOrder = 42;
    root.add(mesh);
  }

  // Her flag: the star on a red field, streaming aft.
  const wave = { clock: { value: 0 } };
  function flag() {
    const image = document.createElement("canvas");
    [image.width, image.height] = [128, 80];
    const pen = image.getContext("2d")!;
    pen.fillStyle = "#a02f2b"; pen.fillRect(0, 0, 128, 80);
    pen.fillStyle = "#e8dcc4"; pen.fillRect(0, 0, 128, 9); pen.fillRect(0, 71, 128, 9);
    pen.fillStyle = "#f2c25e"; pen.beginPath();
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, r = i % 2 === 0 ? 27 : 8; pen.lineTo(56 + r * cos(a), 40 + r * sin(a)); }
    pen.fill();
    const map = new THREE.CanvasTexture(image);
    map.colorSpace = THREE.SRGBColorSpace;
    const cloth = new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: 0.85, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 0.1 });
    cloth.customProgramCacheKey = () => "end-flag";
    cloth.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, wave);
      shader.vertexShader = `uniform float clock;\n${shader.vertexShader}`
        .replace("#include <beginnormal_vertex>", "float way = -position.x, k = way * 5.4 - clock * 5.2 + position.y * 1.6; vec3 objectNormal = normalize(vec3(.09 * 5.4 * cos(k) * smoothstep(0., .5, way) * 1.6, 0., 1.));")
        .replace("#include <begin_vertex>", "vec3 transformed = position + vec3(0., -.10 * way * way + .02 * sin(clock * 2.1 - way * 3.), .11 * sin(k) * smoothstep(0., .5, way));");
    };
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.6, 22, 5).translate(-0.51, 0, 0), cloth);
    mesh.position.set(-4.95, 2.02, 0);
    root.add(mesh);
  }

  const parts = [hull, cabins, works, fittings, kin, glass, () => { lamps(); flag(); }];
  return {
    root, small,
    /** Where the smoke leaves her, and where her sister's lamp is held. */
    funnel: new THREE.Vector3(-1.36, 4.85, 0), lamp: new THREE.Vector3(...HERS),
    grows(): boolean { parts.shift()?.(); return parts.length > 0; },
    /** `on`: how far she is lit; `hers`: how far the lamp at her bow is. */
    set(time: number, on: number, hers: number) {
      for (const m of [matte, wingcloth]) { m.told.on.value = on; m.told.hers.value = hers * (1 + 0.05 * sin(time * 10.7)); }
      glow.on.value = on; glow.hers.value = hers; glow.clock.value = time; wave.clock.value = time;
      (flame.material as THREE.MeshBasicMaterial).color.setRGB(0.05 + 1.6 * hers, 0.04 + 1.1 * hers, 0.03 + 0.55 * hers);
      const beat = 0.35 + 0.13 * sin(time * 2.3) + 0.08 * hers * sin(time * 7);
      wings.forEach((w, i) => { w.rotation.y = beat * (i === 0 ? -1 : 1); });
      arm.rotation.set(0, 0, 1.5 * (1 - min(1, hers)) + 0.1 * min(1, hers) * sin(time * 2.6));
      // The glow goes where her hand takes the lamp.
      sister.updateMatrix(); arm.updateMatrix();
      glow.held.value.copy(flame.position).applyMatrix4(arm.matrix).applyMatrix4(sister.matrix);
      sister.position.y = deck(3.98) + 0.29 + 0.012 * sin(time * 2.9);
    },
  };
}
