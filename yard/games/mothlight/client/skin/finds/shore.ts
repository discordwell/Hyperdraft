// What lies on the shore, one of these at a time: the plainer half of them.

import * as THREE from "three";
import type { Build, Finish, Paint } from "../foes/kit.ts";
import { TAU, blink, clamp, dice, fade, gold, ink, ivory, lit, mix, sides, times } from "../foes/kit.ts";
import { FIRE, bar, brass, cold, coldEdge, cork, darkIron, darkTin, darkWood, facets, flame, foam, hemp, iron, lacquer, pane, paper, sea, slate, slateDark, tin, warmPane, wheel, wood } from "./stuff.ts";

const { sin, cos, max, sqrt, PI } = Math;
const plum: Finish = ["#9a5cb8", 0.06, 0.62, 0.07], plumDark: Finish = ["#3f1f5e", 0.06, 0.7, 0.03];
const bright: Finish = ["#fff0d0", 0.05, 0.3, 1.5, FIRE], hot: Finish = ["#ff6d2e", 0.05, 0.4, 1.3, FIRE];

/** A purse, and two of the buttons that were in it. */
const fee: Build = (kit) => {
  const { body } = kit;
  const fold = (a: number, h: number) => 1 + 0.05 * sin(a * 9) * clamp((h + 80) / 90);
  const profile = [[0, -90], [40, -89], [60, -74], [66, -46], [56, -12], [36, 18], [19, 30], [17, 34], [26, 44], [40, 66]] as const;
  body.skin(fade(plumDark, plum, -92, -20), 72, 40, (u, v) => {
    const a = u * TAU, at = (1 - v) * (profile.length - 1), i = Math.min(profile.length - 2, Math.floor(at)), k = at - i, s = k * k * (3 - 2 * k);
    const r = mix(profile[i]![0], profile[i + 1]![0], s), h = mix(profile[i]![1], profile[i + 1]![1], k), top = v < 0.12 ? (0.12 - v) * 60 * sin(a * 7) : 0;
    return [-10 + r * fold(a, h) * sin(a), h + top, r * 0.82 * fold(a, h) * cos(a)];
  }, true);
  body.oval(plumDark, -10, 40, 0, 20, 8, 16);
  body.rope(hemp, (t) => [-10 + 20 * sin(t * TAU * 2), 31 + 5 * t, 17 * cos(t * TAU * 2)], 3.6, 250, 90);
  body.rope(hemp, (t) => [6 + 30 * t, 32 + 12 * sin(t * PI) - 30 * t * t, 16 + 20 * t], 3, 60, 30);
  const coin = (x: number, y: number, z: number, r: number, lean: number) => {
    const on = kit.joint(body, x, y, z);
    on.rotation.set(-0.2, lean, 0);
    wheel(on, brass, 0, 0, 0, [[0, -4], [r - 2, -4], [r, -2], [r, 3], [r - 2, 5], [r - 6, 5], [r - 7, 3], [0, 3]]);
    on.plume(fade(gold, ["#fff0b8", 0.5, 0.3, 0.2], -8, 16), 0.4, [0, -r * 0.42, 4, r * 0.16], [0, -r * 0.1, 4, r * 0.3], [r * 0.06, r * 0.24, 4, r * 0.18], [0, r * 0.56, 4, 0]);
    return on;
  };
  coin(66, -72, 28, 19, -0.5);
  const front = coin(36, -58, 58, 31, 0.24);
  kit.moves(({ time }) => { front.rotation.z = 0.07 * sin(time * 1.3); });
};

/** An owl's feather. */
const owl: Build = (kit) => {
  const { body } = kit, on = kit.joint(body, 0, 0, 0);
  on.rotation.z = -0.62;
  const wide = (t: number) => 42 * sin(PI * clamp(t) ** 0.8) ** 0.62;
  for (const side of sides) {
    const bent = (u: number, v: number) => [side * u * wide(v) * (side > 0 ? 0.86 : 1), 94 - 146 * v - u * 16 * (1 - v), -u * u * 13 + 3 * sin(v * 5)] as const;
    // Its bars, one colour after the other from tip to stalk.
    times(11, (i) => { const a = i / 11, b = (i + 1) / 11; on.skin(i % 2 === 0 ? ["#ead2a0", 0.04, 0.7, 0.1] : ["#8f5534", 0.04, 0.72, 0.06], 10, 5, (u, v) => bent(side > 0 ? u : 1 - u, mix(a, b, v))); });
  }
  on.tube(ivory, 30, 10, (t) => [1.5 * sin(t * 4), 92 - 192 * t, 3 * sin(t * 4.2) + 1.5], (t) => 0.8 + 3 * t);
  for (const [x, y, z] of [[-10, -58, 2], [9, -62, 3], [-7, -70, -2]] as const) on.plume(["#f7ecd4", 0.02, 0.8, 0.1], 0.4, [0, y, 0, 1], [x, y + 9, z, 3], [x * 1.8, y + 13, z, 0]);
  kit.moves(({ time }) => { on.rotation.z = -0.62 + 0.05 * sin(time * 1.1); on.rotation.y = 0.16 * sin(time * 0.8); });
};

/** A stone that is still warm. */
const stone: Build = (kit) => {
  const { body } = kit;
  body.oval(fade(slateDark, ["#a8b6d2", 0.1, 0.55, 0.06], -70, 30), 0, -28, 0, 78, 56, 50);
  const on = (x: number, y: number, up: number) => [x, y - 28, up + 50 * sqrt(max(0, 1 - (x / 78) ** 2 - (y / 56) ** 2))] as const;
  const curl = (t: number) => { const a = 0.4 + t * TAU * 1.85, r = 5 + 33 * t; return [r * 1.2 * cos(a), r * 0.95 * sin(a)] as const; };
  body.tube(hot, 90, 10, (t) => { const [x, y] = curl(t); return on(x, y, -0.5); }, (t) => 6.4 - 1.4 * Math.abs(2 * t - 1) ** 6);
  body.tube(bright, 90, 8, (t) => { const [x, y] = curl(0.01 + t * 0.98); return on(x, y, 3.6); }, () => 2.6);
  const steam = [-32, 0, 32].map((x, i) => { const s = kit.joint(kit.glass(body, 0, 0, 0), x, 36 + (i === 1 ? 6 : 0), 0); s.tube(["#ffd9a0", 0, 0.9, 0.5, FIRE], 24, 8, (t) => [6 * sin(t * 7), 44 * t, 0], (t) => 3.4 * sin(PI * clamp(t * 0.96 + 0.02)) ** 0.6 + 0.2); return s; });
  kit.moves(({ time }) => { steam.forEach((s, i) => { const k = (time * 0.35 + i * 0.31) % 1; s.position.y = 30 + 14 * k; s.scale.set(1, max(0.05, sin(PI * k)), 1); }); });
};

/** A limpet on its rock. */
const shell: Build = (kit) => {
  const { body } = kit, rose: Finish = ["#f3b7a6", 0.08, 0.42, 0.09], rosy: Finish = ["#b9657a", 0.08, 0.5, 0.05];
  body.rock(fade(slateDark, slate, -94, -60), 0, -74, 0, 86, 22, 62, 21, 0.18);
  // A limpet's: low, its top behind its middle, and its ribs run out past its edge.
  const rib = (a: number, v: number) => 1 + 0.09 * v * v * Math.abs(cos(a * 8)) ** 0.6, wide = (v: number) => 76 * (1 - (1 - v) ** 1.7) ** 0.86, high = (v: number) => 34 - 92 * v ** 1.25, back = (v: number) => -14 * (1 - v);
  body.skin(fade(rose, rosy, 4, 36), 96, 26, (u, v) => { const a = u * TAU, r = wide(v) * rib(a, v); return [back(v) + r * sin(a), high(v), r * 0.8 * cos(a)]; }, true);
  times(16, (i) => { const a = (i / 16) * TAU; body.tube(["#fbe0d2", 0.1, 0.35, 0.12], 16, 6, (t) => { const v = 0.05 + 0.95 * t, r = wide(v) * rib(a, v); return [back(v) + r * sin(a), high(v), r * 0.8 * cos(a)]; }, (t) => 0.9 + 2.4 * t); });
  for (const v of [0.45, 0.74]) body.tube(["#ef7f68", 0.06, 0.45, 0.1], 96, 6, (t) => { const a = t * TAU, r = wide(v) * rib(a, v) * 1.005; return [back(v) + r * sin(a), high(v), r * 0.8 * cos(a)]; }, () => 1.6);
  body.oval(rosy, -14, 33, 0, 6, 4, 5);
};

/** A kite, and its tail. */
const kite: Build = (kit) => {
  const { body } = kit, on = kit.joint(body, 0, 16, 0);
  on.rotation.z = -0.24;
  const top = [0, 80], left = [-56, 18], right = [56, 18], low = [0, -62];
  const sail = (paint: Paint, a: readonly number[], b: readonly number[]) => on.skin(paint, 10, 10, (u, v) => { const x = mix(a[0]!, b[0]!, u) * v, y = 18 + mix(a[1]! - 18, b[1]! - 18, u) * v; return [x, y, 12 * sin(u * PI) * v * (1 - 0.4 * v)]; });
  sail(lacquer, left, top); sail(paper, top, right); sail(["#c9413c", 0.1, 0.5, 0.06], right, low); sail(paper, low, left);
  bar(on, wood, [0, 86, 1], [0, -68, 1], 2.6); bar(on, wood, [-61, 18, 1], [61, 18, 1], 2.6);
  const rim = [top, right, low, left, top] as const;
  rim.slice(1).forEach(([x, y], i) => bar(on, ["#d8c39a", 0.02, 0.7, 0.08], [rim[i]![0]!, rim[i]![1]!, 0], [x!, y!, 0], 1.2));
  on.oval(gold, 0, 18, 3, 6, 6, 4);
  const tail = kit.joint(on, 0, -66, 0), way = (t: number) => [-60 * t + 10 * sin(t * 9), -44 * t + 5 * sin(t * 6), 6 * sin(t * 4)] as const;
  tail.tube(ivory, 40, 6, way, () => 1.3);
  for (const [t, paint] of [[0.24, lacquer], [0.56, tin], [0.88, lacquer]] as const) for (const side of sides) { const [x, y, z] = way(t); tail.plume(paint, 0.35, [x, y, z, 1], [x + side * 10, y + 6 * side, z, 7], [x + side * 15, y + 9 * side, z, 5]); }
  kit.moves(({ time }) => { on.rotation.z = -0.24 + 0.07 * sin(time * 1.6); on.rotation.y = 0.2 * sin(time * 1.1); on.position.y = 16 + 3 * sin(time * 2.1); tail.rotation.z = 0.22 * sin(time * 1.6 - 1); });
};

/** A flat wick in its burner, just out. */
const wick: Build = (kit) => {
  const { body } = kit;
  body.vessel(brass, 0, 0, 0, [[0, -92], [52, -92], [56, -88], [54, -76], [46, -72], [44, -60], [58, -56], [64, -46], [64, -30], [56, -22], [46, -18], [40, 0], [30, 4], [0, 5]]);
  times(14, (i) => { const a = (i / 14) * TAU; body.oval(ink, 63 * sin(a), -40, 63 * cos(a), 5, 7, 5); });
  bar(body, brass, [60, -40, 0], [88, -40, 0], 3);
  const key = kit.joint(body, 90, -40, 0);
  wheel(key, brass, 0, 0, -2, [[13, 0], [14, 2], [13, 5], [0, 5]], 12);
  key.rotation.y = 1.2;
  // Woven, and black at its end.
  body.block(paper, 0, 34, 0, 54, 66, 11, 2);
  times(4, (i) => body.crack(["#8a6a4c", 0.02, 0.85, 0.03], 1.7, ...Array.from({ length: 9 }, (_, k) => [-25 + k * 6.25, 14 + i * 12 + (k % 2 === 0 ? -3 : 3), 6] as const)));
  body.slab(["#171226", 0.05, 0.9, 0.01], [[-28, 62], [28, 62], [28, 84], [20, 78], [14, 92], [6, 80], [-2, 94], [-10, 80], [-18, 88], [-28, 78]], 0, 12, 1);
  times(7, (i) => body.oval(hot, -24 + i * 8, 64 + 2 * (i % 2), 7, 1.8));
  const smoke = [-10, 12].map((x) => { const s = kit.joint(kit.glass(body, 0, 0, 0), x, 88, 0); s.tube(["#8fa0c4", 0, 0.9, 0.25], 20, 7, (t) => [5 * sin(t * 6), 26 * t, 0], (t) => 2.6 * sin(PI * clamp(t * 0.96 + 0.02)) ** 0.6 + 0.2); return s; });
  kit.moves(({ time }) => { smoke.forEach((s, i) => { const k = (time * 0.4 + i * 0.5) % 1; s.position.y = 84 + 12 * k; s.scale.y = max(0.05, sin(PI * k)); }); key.rotation.x = 0.1 * sin(time); });
};

/** A spyglass, drawn right out. */
const spyglass: Build = (kit) => {
  const { body } = kit, on = kit.joint(body, 0, 0, 0);
  on.rotation.set(0.12, 0, -0.95);
  const leather = fade(darkWood, ["#a5623c", 0.06, 0.5, 0.06], -30, 30);
  on.vessel(leather, 0, 0, 0, [[25, -4], [26, 0], [32, 56], [32, 62]]);
  on.vessel(brass, 0, 0, 0, [[31, 56], [38, 58], [40, 64], [40, 88], [43, 90], [43, 97], [38, 99], [35, 95], [35, 90]]);
  on.vessel(brass, 0, 0, 0, [[0, -100], [15, -100], [15, -48], [21, -46], [22, -40], [22, -10], [28, -8], [30, -4], [30, 4], [26, 6]]);
  on.vessel(brass, 0, 0, 0, [[17, -52], [24, -50], [24, -44], [17, -42]]);
  on.vessel(darkIron, 0, 0, 0, [[0, -110], [18, -110], [20, -106], [19, -96], [14, -94]]);
  on.vessel(["#17305a", 0.3, 0.2, 0.05], 0, 0, 0, [[36, 89], [0, 90]]);
  kit.glass(on, 0, 0, 0).oval(pane, 0, 90, 0, 35, 6, 35);
  on.oval(lit(cold, FIRE, 0.9), -14, 95, 10, 9, 1.6, 5);
  kit.moves(({ time }) => { on.rotation.z = -0.95 + 0.035 * sin(time * 0.9); });
};

/** A pan of ash with three live sparks in it. */
const ashpan: Build = (kit) => {
  const { body } = kit;
  const four = (w: number, d: number, h: number) => [[-w, h, d], [w, h, d], [w, h, -d], [-w, h, -d]] as const;
  const wall = (a: ReturnType<typeof four>, b: ReturnType<typeof four>, paint: Paint) => times(4, (i) => { const j = (i + 1) % 4; body.skin(paint, 2, 2, (u, v) => [mix(mix(a[i]![0], a[j]![0], u), mix(b[i]![0], b[j]![0], u), v), mix(a[i]![1], b[i]![1], v), mix(mix(a[i]![2], a[j]![2], u), mix(b[i]![2], b[j]![2], u), v)]); });
  wall(four(76, 46, -16), four(54, 32, -90), fade(darkIron, iron, -92, -20));
  body.block(darkIron, 0, -90, 0, 106, 5, 62, 1);
  for (const s of sides) { bar(body, iron, [-80, -15, s * 49], [80, -15, s * 49], 4.6); bar(body, iron, [s * 80, -15, -49], [s * 80, -15, 49], 4.6); }
  for (const x of [-38, 0, 36]) body.oval(ink, x, -52, 40, 6, 6, 3);
  body.rock(fade(["#8d9ab8", 0.02, 0.9, 0.05], ["#eef3fb", 0.02, 0.9, 0.12], -20, 34), -14, -6, 0, 50, 38, 34, 31, 0.13, 2);
  body.rock(fade(["#8d9ab8", 0.02, 0.9, 0.05], ["#eef3fb", 0.02, 0.9, 0.12], -20, 24), 30, -10, 6, 38, 28, 28, 12, 0.13, 2);
  for (const [x, y, z] of [[-34, 4, 34], [2, 20, 32], [30, 6, 34], [-12, -2, 36]] as const) body.oval(hot, x, y, z, 3.8);
  bar(body, iron, [70, -10, -8], [84, 18, -8], 5);
  body.plume(fade(darkWood, wood, 10, 60), 1, [84, 16, -8, 7], [90, 38, -8, 9], [100, 56, -8, 8], [106, 62, -8, 5]);
  const smoke = [-22, 10].map((x) => { const s = kit.joint(kit.glass(body, 0, 0, 0), x, 40, 0); s.tube(["#aab7d4", 0, 0.9, 0.2], 20, 7, (t) => [6 * sin(t * 6), 40 * t, 0], (t) => 3.2 * sin(PI * clamp(t * 0.96 + 0.02)) ** 0.6 + 0.2); return s; });
  kit.moves(({ time }) => { smoke.forEach((s, i) => { const k = (time * 0.3 + i * 0.5) % 1; s.position.y = 36 + 18 * k; s.scale.y = max(0.05, sin(PI * k)); }); });
};

/** A coil of slow match, burning at one end. */
const rope: Build = (kit) => {
  const { body } = kit;
  times(3, (i) => body.rope(hemp, (t) => { const a = t * TAU; return [-10 + (66 - i * 3) * cos(a), -34 + 9 * i + (40 + i * 2) * sin(a), 12 * sin(a + i) - 4 + i * 8]; }, 8.5, 340, 150));
  const end = (t: number) => [48 + 14 * sin(t * 2.2), -26 + 92 * t, 26 - 10 * t] as const;
  body.rope(hemp, end, 8.5, 90, 50);
  body.tube(["#1a1526", 0.05, 0.9, 0.01], 14, 12, (t) => { const [x, y, z] = end(0.72 + 0.28 * t); return [x, y, z]; }, () => 9.6);
  for (const y of [-8, 0]) body.tube(lacquer, 20, 8, (t) => [-76 + 14 * cos(t * TAU), -34 + y, 4 + 16 * sin(t * TAU)], () => 3);
  const [x, y, z] = end(1), tip = kit.joint(body, x, y, z);
  tip.rock(hot, 0, 4, 0, 9, 10, 9, 5, 0.3);
  tip.oval(bright, 0, 6, 3, 5);
  const spark = kit.joint(tip, 0, 8, 0);
  spark.glint(0, 0, 6, 24, lit(["#ffd98a", 0, 0.3, 1], FIRE, 1.1));
  const s = kit.joint(kit.glass(body, 0, 0, 0), x, y + 12, z);
  s.tube(["#aab7d4", 0, 0.9, 0.2], 20, 7, (t) => [6 * sin(t * 6), 26 * t, 0], (t) => 3 * sin(PI * clamp(t * 0.96 + 0.02)) ** 0.6 + 0.2);
  kit.moves(({ time }) => { spark.rotation.z = time * 0.8; spark.scale.setScalar(max(0.05, clamp(kit.lamps[FIRE]!) * (0.8 + 0.3 * sin(time * 9.7)))); s.scale.y = 0.8 + 0.2 * sin(time * 1.4); });
};

/** A leech, very pleased. */
const gaff: Build = (kit) => {
  const { body } = kit, hide = fade(["#4a2470", 0.18, 0.3, 0.04], ["#a86ccb", 0.18, 0.26, 0.08], -90, 50);
  const up = kit.joint(body, -14, -40, 0);
  up.tube(hide, 44, 40, (t) => [2 - 5 * t, 126 - 176 * t, 0], (t) => (47 + 10 * t) * (t < 0.27 ? sqrt(max(0.0004, 1 - (1 - t / 0.27) ** 2)) : 1), 0.86);
  body.plume(hide, 0.86, [-16, -64, 0, 44], [24, -66, 4, 36], [62, -62, 4, 23], [84, -38, 2, 14], [84, -18, 0, 7], [83, -11, 0, 0.5]);
  for (const y of [-50, 78, 92]) up.tube(plumDark, 40, 6, (t) => { const a = t * TAU, r = y < 0 ? 57 : 47 - (y - 78) * 0.3; return [-1 + r * sin(a), y + 3 * cos(a), r * 0.87 * cos(a)]; }, () => 1.6);
  // The mouth, ringed with teeth, and what it is thinking of.
  const mouth = kit.joint(up, 0, 22, 41);
  mouth.oval(plumDark, 0, 0, 0, 38, 34, 12);
  mouth.oval(["#5a0f22", 0.05, 0.4, 0.05], 0, 0, 5, 33, 29, 10);
  mouth.oval(["#e0404a", 0.05, 0.35, 0.12], 0, -14, 11, 19, 12, 6);
  times(12, (i) => { const a = (i / 12) * TAU, x = sin(a), y = cos(a); mouth.plume(ivory, 1, [x * 33, y * 29, 11, 6], [x * 26, y * 22, 15, 4], [x * 17, y * 15, 15, 0]); });
  const eyes = sides.map((s) => { const e = kit.joint(up, -1 + s * 21, 74, 34); e.oval(ivory, 0, 0, 0, 14, 16, 10); e.oval(ink, 2, -2, 8, 6, 7, 4); e.oval(cold, 4, 2, 11.4, 2); return e; });
  const drop = kit.joint(up, 2, -14, 56);
  drop.plume(["#e02f42", 0.15, 0.14, 0.18], 1, [0, -20, 0, 9], [0, -13, 0, 12], [0, 0, 0, 6], [0, 12, 0, 0]);
  kit.moves(({ time }) => { const k = 0.03 * sin(time * 2.1); up.scale.set(1 - k, 1 + k, 1 - k); up.rotation.z = 0.05 * sin(time * 1.2); mouth.scale.y = 0.94 + 0.08 * sin(time * 2.1); drop.position.y = -14 - 2 * sin(time * 2.1); for (const e of eyes) e.scale.y = max(0.08, 1 - blink(time)); });
};

/** A picture pegged up to dry. */
const hook: Build = (kit) => {
  const { body } = kit;
  body.rope(hemp, (t) => [-96 + 192 * t, 26 - 14 * sin(t * PI), 0], 3.4, 200, 100);
  const hung = kit.joint(body, 0, 14, 0);
  hung.block(["#f4ead2", 0.02, 0.6, 0.12], 2, -58, 0, 122, 88, 4, 2, -0.08);
  const print = kit.joint(hung, 2, -58, 2.6);
  print.rotation.z = -0.08;
  print.block(["#1c3576", 0.05, 0.4, 0.06], 0, 10, 0, 98, 46, 1.4, 0.4);
  print.skin(["#0f2350", 0.05, 0.4, 0.04], 24, 2, (u, v) => [-48 + 96 * u, mix(-3 + 4 * sin(u * 9), -12.5, v), 1], false);
  print.block(["#b7a58c", 0.02, 0.8, 0.05], 0, -29, 0, 84, 6, 1, 0.4);
  print.oval(lit(["#ffe9b0", 0, 0.3, 1], FIRE, 1.2), 26, 14, 1, 8, 8, 2);
  const peg = kit.joint(hung, 0, 18, 6);
  for (const s of sides) { const half = kit.joint(peg, 0, 0, s * 3); half.rotation.z = s * -0.2; half.block(fade(darkWood, ["#d0a06a", 0.04, 0.6, 0.06], -46, 40), s * 10, 14, 0, 15, 96, 9, 2); }
  peg.ring(iron, 0, 2, 9, 11, 3.6);
  bar(peg, iron, [0, 2, -10], [0, 2, 12], 5);
  kit.moves(({ time }) => { hung.rotation.z = 0.05 * sin(time * 1.5); hung.rotation.x = 0.1 * sin(time * 1.1); });
};

/** A fish that turns with the wind. */
const vane: Build = (kit) => {
  const { body } = kit;
  facets(body, fade(slateDark, slate, -92, -60), 4, [[0, -92], [56, -92], [6, -62], [0, -61]]);
  bar(body, iron, [0, -70, 0], [0, 40, 0], 4, 3.4);
  body.oval(brass, 0, 20, 0, 12);
  for (const [x, z] of [[1, 0], [0, 1]] as const) { bar(body, iron, [-56 * x, -24, -56 * z], [56 * x, -24, 56 * z], 3); for (const s of sides) body.oval(brass, s * 58 * x, -24, s * 58 * z, 9); }
  const fish = kit.joint(body, 0, 62, 0), scale: Paint = fade(["#1f5a50", 0.45, 0.38, 0.04], ["#7ccf98", 0.45, 0.34, 0.09], -26, 24);
  fish.plume(scale, 0.42, [80, 0, 0, 2], [58, 2, 0, 18], [18, 3, 0, 29], [-24, 2, 0, 18], [-48, 4, 0, 7]);
  for (const s of sides) fish.plume(scale, 0.25, [-44, 4, 0, 6], [-66, 4 + s * 16, 0, 9], [-88, 6 + s * 30, 0, 0]);
  fish.plume(scale, 0.25, [26, 28, 0, 8], [4, 42, 0, 7], [-14, 40, 0, 0]);
  for (const s of sides) {
    fish.oval(ivory, 56, 8, s * 6.6, 6, 6, 3); fish.oval(ink, 57, 8, s * 9, 3, 3, 1.6);
    times(3, (i) => fish.crack(["#174a42", 0.3, 0.5, 0.03], 1.8, [22 - i * 18, 18, s * 11], [12 - i * 18, 2, s * 13], [22 - i * 18, -13, s * 11]));
    fish.crack(["#174a42", 0.3, 0.5, 0.03], 1.8, [44, 20, s * 9], [38, 2, s * 12], [43, -14, s * 9]);
  }
  kit.moves(({ time }) => { fish.rotation.y = 0.5 * sin(time * 0.7) + 0.12 * sin(time * 2.3); });
};

/** The lamp by a front door. */
const porch: Build = (kit) => {
  const { body } = kit;
  body.block(fade(darkWood, wood, -40, 70), -80, 12, -6, 28, 118, 20, 3);
  body.block(iron, -64, 14, 2, 8, 50, 22, 2);
  body.tube(iron, 40, 10, (t) => { return t < 0.35 ? [-62 + 24 * (t / 0.35) ** 1.6, 2 + 50 * (t / 0.35), 4] : [mix(-38, 26, (1 - cos(PI * ((t - 0.35) / 0.65))) / 2), 52 + 36 * sin(PI * ((t - 0.35) / 0.65)), 4]; }, () => 4.6);
  const hung = kit.joint(body, 26, 52, 4);
  hung.vessel(iron, 0, 0, 0, [[17, -10], [18, 4], [14, 9], [0, 10]]);
  hung.vessel(fade(darkTin, tin, -58, -8), 0, 0, 0, [[66, -58], [70, -57], [68, -50], [46, -38], [28, -22], [18, -8], [0, -7]]);
  hung.vessel(["#dff4e8", 0.1, 0.5, 0.25, FIRE], 0, 0, 0, [[0, -14], [26, -30], [46, -44], [66, -57.4]]);
  hung.oval(["#fff0c0", 0.05, 0.25, 1.5, FIRE], 0, -72, 0, 16, 22, 16);
  kit.glass(hung, 0, 0, 0).vessel(warmPane, 0, 0, 0, [[0, -116], [12, -113], [26, -96], [33, -70], [34, -54]]);
  times(6, (i) => { const a = (i / 6) * TAU; hung.tube(darkIron, 14, 7, (t) => { const r = [34.6, 34, 31, 26, 17, 3], k = t * 5, j = Math.min(4, Math.floor(k)); return [mix(r[j]!, r[j + 1]!, k - j) * sin(a), -54 - 63 * t, mix(r[j]!, r[j + 1]!, k - j) * cos(a)]; }, () => 1.9); });
  hung.ring(darkIron, 0, -78, 0, 33.4, 1.9, true);
  hung.oval(darkIron, 0, -118, 0, 5);
  kit.moves(({ time }) => { hung.rotation.z = 0.06 * sin(time * 1.4); });
};

/** A blue flame in a little lamp. */
const flameOf: Build = (kit) => {
  const { body } = kit;
  body.vessel(brass, 0, 0, 0, [[0, -92], [44, -92], [46, -88], [42, -83], [22, -80], [14, -72], [14, -62], [30, -54], [54, -40], [62, -26], [60, -22], [52, -27], [30, -36], [0, -38]]);
  body.tube(brass, 26, 9, (t) => [50 + 32 * sin(PI * t), -46 + 16 * cos(PI * t), 0], () => 4.4);
  const blueEdge: Finish = ["#2c62ff", 0.05, 0.3, 1.1, FIRE];
  flame(kit, 0, -34, 0, 122, 1, blueEdge, ["#63c2ff", 0.05, 0.25, 1.3, FIRE]);
  flame(kit, -23, -36, -10, 66, 3, blueEdge, coldEdge);
  flame(kit, 24, -36, -10, 74, 4, blueEdge, coldEdge);
};

/** A wave kept in a ball of glass. */
const tide: Build = (kit) => {
  const { body } = kit;
  const wave = kit.joint(body, 0, -8, 0), half = (y: number) => sqrt(max(0, 68 * 68 - y * y));
  wave.vessel(fade(["#0f5f66", 0.15, 0.25, 0.08], sea, -60, 0), 0, 0, 0, [[0, -68], [26, -63], [48, -48], [62, -28], [67, -12], [0, -12]]);
  // It climbs from the left, breaks to the right and is hollow under its lip.
  const back = [[-60, -14], [-48, 0], [-34, 20], [-16, 36], [6, 42], [26, 37], [39, 22], [41, 6]] as const;
  wave.slab(fade(sea, ["#7fe6d4", 0.15, 0.2, 0.2], -10, 40), [...back, [33, 12], [21, 17], [9, 12], [3, 0], [6, -14]], 0, 40, 7);
  const crest = new THREE.CatmullRomCurve3(back.map(([x, y]) => new THREE.Vector3(x, y + 6, 0)));
  for (const z of [-20, 0, 20]) wave.tube(foam, 50, 8, (t) => { const p = crest.getPoint(0.14 + 0.86 * t); return [p.x + (t > 0.8 ? 5 : 0) * (t - 0.8) * 5, p.y, z]; }, (t) => 3 + 1.8 * sin(t * 26 + z) * t);
  wave.tube(foam, 60, 6, (t) => { const a = t * TAU; return [half(-12) * 0.98 * sin(a), -11 + 2 * sin(a * 5), half(-12) * 0.98 * cos(a)]; }, () => 1.8);
  for (const [x, y, r] of [[42, 30, 4], [48, 18, 5.4], [36, 42, 2.6]] as const) wave.oval(foam, x, y, 10, r);
  kit.glass(body, 0, 0, 0).oval(pane, 0, -8, 0, 74);
  for (const a of [0.25, PI / 2 + 0.25]) body.rope(hemp, (t) => [76 * sin(t * TAU) * cos(a), -8 + 76 * cos(t * TAU), 76 * sin(t * TAU) * sin(a)], 3, 460, 150);
  body.rope(hemp, (t) => [76 * sin(t * TAU), -14, 76 * cos(t * TAU)], 3, 460, 150);
  body.oval(cork, 0, 70, 0, 13, 10, 13);
  body.ring(brass, 0, 86, 0, 9, 2.8);
  body.oval(cork, 0, -85, 0, 9, 6, 9);
  kit.moves(({ time }) => { wave.rotation.z = 0.11 * sin(time * 1.3); wave.position.y = -8 + 1.5 * sin(time * 2.2); });
};

/** Honey, running over. */
const honey: Build = (kit) => {
  const { body } = kit, sweet: Finish = ["#ffab2e", 0.1, 0.12, 0.5, FIRE], clay = fade(["#5a2e28", 0.05, 0.45, 0.03], ["#a8643e", 0.05, 0.4, 0.06], -92, 20);
  body.vessel(clay, 0, 0, 0, [[0, -92], [40, -92], [56, -78], [69, -44], [68, -10], [56, 18], [50, 26], [58, 30], [60, 38], [56, 44], [44, 45]]);
  body.vessel(paper, 0, 0, 0, [[70, -36], [71, -34], [71, -20], [70, -18]]);
  body.tube(lacquer, 120, 6, (t) => { const a = t * TAU; return [72 * sin(a), -27 + 4 * (Math.abs(((t * 22) % 1) * 2 - 1) * 2 - 1), 72 * cos(a)]; }, () => 1.6);
  body.vessel(sweet, 0, 0, 0, [[60, 34], [64, 40], [60, 49], [40, 54], [0, 55]]);
  const runs = [[-0.7, 34], [-0.12, 62], [0.5, 40], [1.2, 24], [-1.4, 26], [2.4, 40], [3.6, 30]] as const;
  for (const [a, long] of runs) body.plume(sweet, 1, [59 * sin(a), 42, 59 * cos(a), 8], [64 * sin(a), 26, 64 * cos(a), 7], [68 * sin(a), 40 - long * 0.72, 68 * cos(a), 5], [71 * sin(a), 38 - long, 71 * cos(a), 6.5], [71 * sin(a), 32 - long, 71 * cos(a), 1]);
  const stick = kit.joint(body, 24, 50, -4);
  stick.rotation.z = -0.42;
  bar(stick, fade(darkWood, wood, 0, 50), [0, -10, 0], [0, 54, 0], 4.4);
  stick.oval(wood, 0, 56, 0, 7, 6, 7);
  const drop = kit.joint(body, 71 * sin(-0.12), -24, 71 * cos(-0.12));
  drop.plume(sweet, 1, [0, -8, 0, 4], [0, -4, 0, 5], [0, 6, 0, 1]);
  kit.moves(({ time }) => { const k = (time * 0.28) % 1; drop.scale.setScalar(k < 0.7 ? max(0.05, k / 0.7) : max(0.05, 1 - (k - 0.7) / 0.3)); drop.position.y = -24 - (k < 0.7 ? 0 : 220 * (k - 0.7) ** 2); });
};

/** The end of a harbour wall, and a sea that breaks on it. */
const harbour: Build = (kit) => {
  const { body } = kit, roll = dice(12);
  // Four courses of hewn stone, their joints one over the middle of the other, under a pale coping.
  const courses = [[-78, 0], [-48, 1], [-18, 0], [12, 1]] as const, from = -22, to = 88;
  for (const [y, odd] of courses) for (let i = -1; i < 3; i++) {
    const a = max(from, from + 44 * (i + (odd ? 0.5 : 0))), b = Math.min(to, from + 44 * (i + 1 + (odd ? 0.5 : 0)));
    if (b - a < 6) continue;
    const pale = roll();
    body.block(pale > 0.66 ? ["#a3aecb", 0.1, 0.62, 0.06] : pale > 0.33 ? slate : ["#66749a", 0.12, 0.62, 0.05], (a + b) / 2, y, 0, b - a - 2.4, 27.6, 62 + 5 * roll(), 3.4);
  }
  body.block(slateDark, 33, -34, 0, 104, 116, 54, 1);
  body.block(["#e4e2dc", 0.05, 0.6, 0.12], 33, 33, 0, 122, 13, 74, 3);
  body.vessel(fade(darkIron, iron, 40, 70), 52, 38, 4, [[0, 0], [15, 0], [15, 4], [9, 8], [8, 22], [17, 27], [18, 33], [12, 38], [0, 39]]);
  // The sea climbs from the left, stands against the stone and falls back over itself.
  const sea1 = kit.joint(body, 0, 0, 0), water = fade(["#0f6a70", 0.15, 0.22, 0.1], ["#74e2d2", 0.15, 0.2, 0.24], -90, 50);
  const back = [[-98, -92], [-96, -64], [-86, -34], [-74, -4], [-58, 26], [-40, 50], [-20, 64], [0, 66], [14, 56]] as const;
  sea1.slab(water, [...back, [2, 50], [-12, 40], [-22, 22], [-24, 0], [-20, -28], [0, -56], [40, -72], [92, -78], [94, -92]], 58, 34, 8);
  sea1.slab(fade(["#0c4f5c", 0.15, 0.25, 0.06], sea, -90, 40), [[-90, -92], [-84, -50], [-66, -8], [-44, 24], [-24, 34], [-22, -92]], 24, 60, 8);
  const crest = new THREE.CatmullRomCurve3(back.map(([x, y]) => new THREE.Vector3(x, y + 1, 0)));
  for (const [z, thick] of [[54, 5.4], [40, 6.6], [27, 5]] as const) sea1.tube(foam, 60, 9, (t) => { const p = crest.getPoint(0.3 + 0.7 * t); return [p.x, p.y, z]; }, (t) => thick * (0.5 + 0.7 * t) + 1.8 * sin(t * 24 + z));
  for (const [x, y, z, r] of [[16, 52, 44, 11], [4, 62, 38, 10], [24, 44, 50, 8], [-16, 64, 50, 9]] as const) sea1.oval(foam, x, y, z, r);
  // Where it runs along the foot of the wall.
  sea1.tube(foam, 50, 8, (t) => [mix(-18, 92, t), -60 - 16 * t + 4 * sin(t * 17), 60], (t) => 4.6 - 1.8 * t);
  const spray = ([[-30, 84, 40, 5], [-8, 92, 30, 6.5], [14, 82, 44, 4.6], [30, 68, 50, 4], [-48, 70, 44, 3.8]] as const).map(([x, y, z, r]) => { const on = kit.joint(body, x, y, z); on.oval(foam, 0, 0, 0, r); return [on, x, y] as const; });
  kit.moves(({ time }) => {
    const k = sin(time * 1.7);
    sea1.scale.set(1, 1 + 0.03 * k, 1); sea1.position.y = 2.8 * k;
    spray.forEach(([on, x, y], i) => { const up = max(0, sin(time * 1.7 - 0.5 + i * 0.12)); on.position.set(x + 4 * up, y - 12 + 14 * up, on.position.z); on.scale.setScalar(0.45 + 0.6 * up); });
  });
};

export const shore = {
  fee: { build: fee, light: "#ffce7a", at: 0 }, owl: { build: owl, light: "#ffdca0", at: 0 }, stone: { build: stone, light: "#ff8a4a", at: -0.14 }, shell: { build: shell, light: "#ffb0a0", at: 0 }, kite: { build: kite, light: "#ff9a86", at: 0 }, wick: { build: wick, light: "#ff9a50", at: 0.3 },
  spyglass: { build: spyglass, light: "#9fd4ff", at: 0.2, aside: 0.3 }, ashpan: { build: ashpan, light: "#ff7a3a", at: 0 }, rope: { build: rope, light: "#ff6a3a", at: 0.3, aside: 0.24 }, gaff: { build: gaff, light: "#c79aff", at: 0 }, hook: { build: hook, light: "#ffe0a0", at: -0.2, aside: 0.12 }, vane: { build: vane, light: "#8fe0b4", at: 0.2 },
  porch: { build: porch, light: "#ffd98a", at: -0.08, aside: 0.12 }, flame: { build: flameOf, light: "#5aa4ff", at: 0 }, tide: { build: tide, light: "#7fe6d8", at: 0 }, honey: { build: honey, light: "#ffb84a", at: 0.1 },
  harbour: { build: harbour, light: "#8fe6da", at: 0 },
} as const;
