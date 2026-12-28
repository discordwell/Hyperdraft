// The better finds of the shore and the shop: those somebody made or kept.

import * as THREE from "three";
import type { Build, Finish, P2, P3, Paint } from "../foes/kit.ts";
import { TAU, clamp, dice, fade, gold, ink, ivory, lit, mix, silver, sides, times } from "../foes/kit.ts";
import { FIRE, bar, brass, cloth, cold, coldEdge, cork, darkIron, darkTin, darkWood, flame, foam, hemp, iron, lacquer, paper, sea, slate, slateDark, tin, wheel, wood } from "./stuff.ts";

const { sin, cos, max, sqrt, PI } = Math;
const wax = fade(["#c8a884", 0.03, 0.45, 0.06], ["#fff1d2", 0.03, 0.4, 0.2], -80, 24);

/** Scissors for a wick, with the wick in them. */
const trimmer: Build = (kit) => {
  const { body } = kit, blades = sides.map((s) => {
    const on = kit.joint(body, 4, -4, s * 3);
    on.slab(fade(iron, silver, 0, 70), s > 0 ? [[-6, -6], [7, -4], [12, 30], [8, 62], [-2, 98], [-7, 40]] : [[7, -6], [-7, -4], [-12, 30], [-8, 62], [2, 98], [7, 40]], 0, 4, 1.2);
    on.plume(brass, 0.8, [0, 6, 0, 8], [s * -2, -14, 0, 8], [s * -8, -34, 0, 6]);
    on.tube(brass, 48, 10, (t) => [s * -16 + 23 * sin(t * TAU), -58 + 28 * cos(t * TAU), 0], () => 5.4);
    return on;
  });
  wheel(body, brass, 4, -4, 4, [[10, 0], [11, 3], [9, 6], [0, 7]]);
  body.block(ink, 4, -4, 11, 11, 2, 1, 0.2, 0.6);
  const cut = kit.joint(body, 50, 38, 4);
  cut.rotation.z = -0.42;
  cut.block(fade(["#c98a45", 0.05, 0.7, 0.05], ["#f2c878", 0.05, 0.6, 0.1], -20, 20), 0, 0, 0, 30, 42, 11, 3);
  for (const y of [-9, 2, 13]) cut.block(["#8f5a2e", 0.05, 0.8, 0.04], 0, y, 0, 31, 2.6, 12, 0.5);
  kit.moves(({ time }) => { const snip = 0.3 + 0.1 * max(0, sin(time * 1.6)) ** 6; blades.forEach((b, i) => { b.rotation.z = (i === 0 ? 1 : -1) * snip; }); cut.rotation.z = -0.42 + 0.04 * sin(time * 1.1); });
};

/** A lens from a lighthouse, ring within ring. */
const lens: Build = (kit) => {
  const { body } = kit;
  body.block(brass, 0, -86, 0, 94, 14, 44, 3);
  bar(body, brass, [0, -80, 0], [0, -62, 0], 9, 8);
  const on = kit.joint(body, 0, 12, 0);
  wheel(on, brass, 0, 0, 0, [[70, -9], [78, -8], [81, 0], [78, 8], [70, 9], [67, 0], [70, -9]], 64);
  for (const s of sides) on.oval(gold, s * 85, 0, 0, 8);
  wheel(on, ["#12305c", 0.2, 0.3, 0.06], 0, 0, -6, [[68, 0], [0, 0.3]], 64);
  // Each ring of the glass is a step higher than the one round it.
  for (const [r, z] of [[62, 0], [51, 3], [40, 6], [29, 9]] as const) wheel(on, fade(["#3a78b8", 0.25, 0.14, 0.1], ["#a8e0ff", 0.25, 0.1, 0.3, FIRE], -60, 60), 0, 0, z, [[r, -4], [r, 2], [r - 3, 4], [r - 8, 0], [r - 9, -4]], 64);
  wheel(on, ["#8fd4ff", 0.1, 0.1, 0.7, FIRE], 0, 0, 10, [[20, -4], [19, 1], [12, 5], [0, 7]], 48);
  const star = kit.joint(on, 0, 0, 20);
  star.star(0, 0, 0, 44, cold);
  kit.moves(({ time }) => { on.rotation.y = 0.24 * sin(time * 0.7); star.scale.setScalar(max(0.05, clamp(kit.lamps[FIRE]!) * (0.9 + 0.1 * sin(time * 3.1)))); });
};

/** A whale's tooth with a ship cut in it. */
const whale: Build = (kit) => {
  const { body } = kit, blue: Finish = ["#2c4488", 0.05, 0.6, 0.05];
  body.block(fade(darkWood, wood, -92, -68), 0, -80, 0, 128, 24, 54, 4);
  const mid = (t: number) => [-10 + 10 * t + 62 * t ** 3.4, -72 + 158 * t - 12 * t ** 4, 0] as const, wide = (t: number) => 52 * (1 - t ** 1.7) ** 0.72 + 0.4;
  body.tube(fade(["#b99a72", 0.05, 0.4, 0.06], ["#fff4dc", 0.05, 0.32, 0.14], -90, 10), 50, 40, mid, (t) => wide(t), 0.62);
  // Cut into its face: the hull, the mast, two sails and the water.
  const face = (x: number, y: number): P3 => { const t = clamp((y + 72) / 158), [mx] = mid(t); return [x, y, 0.62 * sqrt(max(0, wide(t) ** 2 - (x - mx) ** 2)) + 0.6]; };
  const cut = (paint: Paint, thick: number, ...points: readonly P2[]) => body.crack(paint, thick, ...points.flatMap(([x, y], i) => { const n = points[i + 1]; return n === undefined ? [face(x, y)] : times5((k) => face(mix(x, n[0], k / 5), mix(y, n[1], k / 5))); }));
  const patch = (a: P2, b: P2, c: P2) => body.skin(blue, 10, 10, (u, v) => { const [x, y, z] = face(mix(a[0], mix(b[0], c[0], u), v), mix(a[1], mix(b[1], c[1], u), v)); return [x, y, z + 0.4]; });
  patch([-6, 26], [-6, -8], [-32, -8]); patch([-1, 18], [20, -8], [-1, -8]);
  body.skin(blue, 14, 5, (u, v) => { const [x, y, z] = face(mix(-34, 24, u) * (1 - 0.32 * v) - 1.6 * v, -16 - 14 * v); return [x, y, z + 0.4]; });
  cut(blue, 1.4, [-3.5, 34], [-3.5, -16]);
  for (const y of [-36, -46]) cut(blue, 1.6, ...Array.from({ length: 13 }, (_, i): P2 => [-42 + i * 6.4, y + 3 * sin(i * 1.9)]));
};
const times5 = (at: (k: number) => P3): P3[] => Array.from({ length: 5 }, (_, k) => at(k));

/** A cocoon in a nest, and it glows. */
const warmnest: Build = (kit) => {
  const { body } = kit, roll = dice(77), twig: readonly Paint[] = [["#8a5438", 0.04, 0.75, 0.05], ["#6b3d2c", 0.04, 0.8, 0.04], ["#b27a4a", 0.04, 0.7, 0.07]];
  body.vessel(fade(darkWood, wood, -90, -30), 0, 0, 0, [[0, -90], [36, -88], [62, -66], [74, -36], [72, -32], [56, -50], [0, -62]]);
  times(120, (i) => {
    const a = roll() * TAU, h = roll(), long = 0.5 + 0.6 * roll(), lean = (roll() - 0.5) * 0.24;
    body.tube(twig[i % 3]!, 10, 5, (t) => { const b = a + (t - 0.5) * long, k = clamp(h + (t - 0.5) * lean), r = 40 + 37 * k ** 0.6 + 2.5 * sin(t * PI) + (i % 3); return [r * sin(b), -86 + 54 * k, r * cos(b)]; }, (t) => 2.3 * sin(PI * clamp(t * 0.9 + 0.05)) ** 0.4);
  });
  for (const [a, up] of [[-1.5, 30], [1.35, 26], [2.4, 18]] as const) bar(body, twig[2]!, [66 * sin(a), -46, 66 * cos(a)], [96 * sin(a), -46 + up, 96 * cos(a)], 3, 1);
  const egg = kit.joint(body, 0, -50, 0), round = (t: number) => 31 * sin(PI * clamp(t)) ** 0.62 * (1 - 0.16 * t);
  egg.tube(["#ffc65a", 0.05, 0.35, 0.75, FIRE], 40, 32, (t) => [0, 112 * t, 0], (t) => max(0.3, round(t)));
  egg.tube(["#fff0c4", 0.04, 0.5, 0.7, FIRE], 260, 6, (t) => { const k = 0.08 + 0.84 * t, a = t * TAU * 5.4, r = round(k) + 0.6; return [r * sin(a), 112 * k, r * cos(a)]; }, (t) => 2.6 + 1.2 * sin(t * 40));
  kit.moves(({ time }) => { const k = 0.02 * sin(time * 2.2); egg.scale.set(1 + k, 1 - k, 1 + k); egg.rotation.z = 0.05 * max(0, sin(time * 0.9)) ** 8 * sin(time * 14); });
};

/** A fisherman's float in its net. */
const float: Build = (kit) => {
  const { body } = kit, on = kit.joint(body, 0, -14, 0), R = 78;
  on.oval(fade(["#17523f", 0.3, 0.12, 0.08, FIRE], ["#5fc08a", 0.3, 0.1, 0.22, FIRE], -60, 60), 0, 0, 0, R);
  on.crescent(["#d8ffe6", 0.05, 0.3, 0.35], -8, 8, 70, 50, 0.07, 2.4, 1.4);
  for (const way of sides) times(6, (i) => on.rope(hemp, (t) => { const h = 1 - 2 * t, r = R * 1.012 * sqrt(max(0.012, 1 - h * h)), a = (i / 6) * TAU + way * t * 2.5; return [r * sin(a), R * h, r * cos(a)]; }, 2.3, 200, 64));
  on.oval(cork, 0, R + 1, 0, 16, 10, 16);
  on.ring(cork, 0, R + 12, 0, 8, 3);
  kit.moves(({ time }) => { on.rotation.z = 0.1 * sin(time * 1.2); on.position.y = -14 + 3 * sin(time * 1.6); });
};

/** A table of the tides, bound. */
const table: Build = (kit) => {
  const { body } = kit, on = kit.joint(body, 0, 0, 0), cover: Finish = ["#1f9a92", 0.12, 0.5, 0.07];
  on.rotation.z = 0.11;
  on.block(darkTin, 0, 0, -16, 118, 168, 5, 2);
  on.block(paper, 2, -1, 0, 110, 158, 28, 1.5);
  times(5, (i) => on.block(["#cdbb9c", 0.02, 0.85, 0.04], 3, -1, -11 + i * 5.4, 111, 159, 0.8, 0.2));
  on.block(cover, 0, 0, 16, 118, 168, 5, 2);
  on.plume(cloth, 1, [-58, -84, 0, 15], [-58, -83, 0, 18], [-58, 83, 0, 18], [-58, 84, 0, 15]);
  const frame = [[-34, 68], [48, 68], [48, -68], [-34, -68], [-34, 68]] as const;
  frame.slice(1).forEach(([x, y], i) => bar(on, gold, [frame[i]![0], frame[i]![1], 19], [x, y, 19], 2.4));
  on.crescent(lit(["#ffe3a0", 0.3, 0.3, 0.5], FIRE, 0.7), 10, 32, 19, 21, 0.42, -0.4, 4);
  const swell = (x: number, low: number) => low + 9 * sin(x * 0.075 + 1);
  on.skin(foam, 40, 2, (u, v) => { const x = -32 + 78 * u; return [x, mix(swell(x, -20), -65, v), 19]; });
  on.skin(["#3f6fb0", 0.1, 0.45, 0.07], 40, 2, (u, v) => { const x = -32 + 78 * u; return [x, mix(swell(x - 14, -38), -65, v), 20]; });
  on.slab(lacquer, [[24, -80], [38, -80], [38, -104], [31, -98], [24, -104]], 2, 1.4, 0.3);
};

/** Pipes that ring in the wind. */
const chime: Build = (kit) => {
  const { body } = kit;
  body.plume(fade(darkWood, wood, 44, 66), 0.8, [-84, 52, 0, 5], [-50, 57, 0, 9], [0, 53, 0, 8], [50, 58, 0, 9], [84, 55, 0, 5]);
  for (const x of [-52, 52]) body.rope(hemp, (t) => [x * (1 - t), 60 + 32 * t, 0], 2.2, 62, 36);
  body.oval(brass, 0, 94, 0, 7);
  const pipes = [[-66, 88, 1], [-36, 112, 6], [36, 100, 6], [66, 76, 1]].map(([x, long, z], i) => {
    const on = kit.joint(body, x!, 50, z!);
    bar(on, ivory, [0, 2, 0], [0, -24, 0], 1.3);
    on.vessel(brass, 0, 0, 0, [[0, -24 - long!], [7, -24 - long!], [9, -22 - long!], [9, -26], [7, -23], [0, -23]]);
    on.oval(ink, 0, -34, 8.6, 2.4, 2.4, 1);
    return [on, i] as const;
  });
  const clapper = kit.joint(body, 0, 48, 4);
  bar(clapper, ivory, [0, 2, 0], [0, -96, 0], 1.3);
  clapper.oval(lacquer, 0, -46, 0, 15);
  clapper.shape(new THREE.OctahedronGeometry(1, 0).scale(17, 24, 6).translate(0, -112, 0), lit(tin, FIRE, 0.3));
  kit.moves(({ time }) => { for (const [on, i] of pipes) { on.rotation.z = 0.07 * sin(time * 1.9 + i * 1.3); on.rotation.x = 0.06 * sin(time * 1.5 + i * 2.1); } clapper.rotation.z = 0.13 * sin(time * 1.7); });
};

/** A lump of salt with a light in it. */
const lamp: Build = (kit) => {
  const { body } = kit;
  body.block(fade(darkWood, wood, -92, -70), 0, -82, 0, 132, 20, 84, 4);
  body.rock(fade(["#ffd08a", 0.02, 0.45, 0.95, FIRE], ["#ff8f7e", 0.02, 0.4, 0.42, FIRE], -60, 84), 0, 4, 0, 60, 88, 50, 18, 0.2, 1, 0.4);
  body.rock(["#ff9d84", 0.02, 0.42, 0.5, FIRE], 38, -48, 22, 26, 30, 22, 9, 0.2);
  body.rock(["#ffb48c", 0.02, 0.42, 0.6, FIRE], -40, -54, 24, 22, 22, 20, 14, 0.2);
};

/** One candle with two wicks. */
const doublewick: Build = (kit) => {
  const { body } = kit;
  body.vessel(brass, 0, 0, 0, [[0, -92], [54, -92], [76, -76], [84, -58], [80, -55], [68, -72], [48, -82], [0, -83]]);
  body.tube(brass, 24, 9, (t) => [76 + 24 * sin(PI * t), -68 + 11 * cos(PI * t), 0], () => 4.2);
  body.skin(wax, 60, 14, (u, v) => { const a = u * TAU, r = 1 + 0.02 * sin(a * 5); return [54 * r * sin(a), mix(12 + 5 * sin(a * 2 + 1), -84, v), 36 * r * cos(a)]; }, true);
  body.skin(["#fff1d2", 0.03, 0.35, 0.3, FIRE], 60, 6, (u, v) => { const a = u * TAU; return [54 * v * sin(a), 8 + (4 + 5 * sin(a * 2 + 1)) * v * v, 36 * v * cos(a)]; }, true);
  for (const [a, long] of [[-1.1, 30], [-0.5, 46], [0.3, 22], [0.9, 52], [1.5, 34], [2.6, 40], [4, 30]] as const) body.plume(wax, 1, [52 * sin(a), 10, 35 * cos(a), 6], [57 * sin(a), 0, 38 * cos(a), 5.6], [57 * sin(a), 8 - long * 0.8, 38 * cos(a), 4.4], [57.5 * sin(a), 2 - long, 38.5 * cos(a), 6], [57 * sin(a), -4 - long, 38 * cos(a), 0.6]);
  for (const [x, high, seed] of [[-22, 78, 1], [28, 62, 2]] as const) { bar(body, ink, [x, 6, 0], [x + 2, 22, 0], 2.4); flame(kit, x + 1, 16, 0, high, seed); }
};

/** A lamp to read by. */
const reading: Build = (kit) => {
  const { body } = kit;
  body.block(lacquer, 0, -84, 0, 140, 5, 88, 1.5); body.block(lacquer, 0, -66, 0, 140, 5, 88, 1.5);
  body.block(paper, 4, -75, 1, 130, 13, 84, 1); bar(body, lacquer, [-68, -75, -42], [-68, -75, 42], 10);
  body.vessel(brass, 0, 0, 0, [[0, -63], [40, -63], [42, -58], [34, -52], [12, -47], [8, -40], [8, -30], [15, -22], [18, -12], [15, -2], [8, 6], [7, 22], [0, 23]]);
  body.vessel(fade(["#1f6b50", 0.25, 0.22, 0.06], ["#74cf9c", 0.25, 0.2, 0.12], 16, 86), 0, 0, 0, [[76, 14], [78, 18], [76, 26], [58, 52], [38, 78], [30, 84], [0, 85]]);
  body.vessel(["#f4ffe8", 0.05, 0.5, 0.45, FIRE], 0, 0, 0, [[0, 80], [30, 78], [55, 50], [75, 16]]);
  body.vessel(brass, 0, 0, 0, [[0, 84], [15, 84], [17, 88], [15, 96], [0, 98]]);
  body.oval(["#fff2c6", 0.05, 0.25, 1.6, FIRE], 0, 26, 0, 19, 18, 19);
  const cord = kit.joint(body, 44, 18, 40);
  for (let i = 0; i < 7; i++) cord.oval(brass, 0, -5 * i, 0, 2);
  cord.oval(gold, 0, -38, 0, 4.4, 6, 4.4);
  kit.moves(({ time }) => { cord.rotation.z = 0.12 * sin(time * 1.8); });
};

/** A line and its lead, to feel for the bottom. */
const line: Build = (kit) => {
  const { body } = kit;
  for (const x of [-68, 14]) body.block(fade(darkWood, wood, -80, 70), x, 0, 0, 16, 172, 16, 3);
  for (const y of [60, -62]) bar(body, wood, [-76, y, 0], [22, y, 0], 9);
  const at = (t: number): P3 => { const a = t * TAU * 8; return [-27 + 51 * cos(a), 44 - 88 * t, 19 * sin(a)]; };
  times(4, (i) => { const a = i / 4, b = (i + 1) / 4; body.rope(i % 2 === 0 ? hemp : fade(["#a83438", 0.05, 0.8, 0.04], ["#ff8272", 0.05, 0.75, 0.08], 0, 1), (t) => at(mix(a, b, t)), 5.6, 560, 200); });
  body.rope(hemp, (t) => [24 + 34 * sin(t * 1.9), 42 + 26 * sin(t * PI) - 34 * t, 8 * t], 4, 90, 50);
  const lead = kit.joint(body, 57, 6, 8);
  lead.ring(iron, 0, 0, 0, 7, 2.6);
  lead.vessel(fade(slateDark, ["#a9b6d4", 0.55, 0.36, 0.06], -90, 0), 0, 0, 0, [[0, -92], [16, -90], [21, -78], [20, -62], [12, -26], [8, -10], [6, -7], [0, -6]]);
  lead.ring(darkIron, 0, -52, 0, 17.4, 1.8, true);
  kit.moves(({ time }) => { lead.rotation.z = 0.09 * sin(time * 1.3); lead.rotation.x = 0.06 * sin(time * 1.7); });
};

/** A dial for the moon's hours. */
const dial: Build = (kit) => {
  const { body } = kit;
  body.block(fade(slateDark, slate, -92, -74), 0, -84, 0, 104, 16, 76, 3);
  body.vessel(fade(slateDark, slate, -78, -20), 0, 0, 0, [[34, -78], [28, -62], [24, -40], [30, -24], [34, -20]]);
  const on = kit.joint(body, 0, -4, 0);
  on.rotation.x = 0.62;
  on.vessel(fade(slate, ["#dfe8f8", 0.15, 0.4, 0.1], -14, 6), 0, 0, 0, [[0, -16], [74, -14], [86, -6], [87, 4], [80, 7], [73, 5], [72, 2]], 64);
  on.vessel(["#1d3378", 0.2, 0.3, 0.06], 0, 0, 0, [[73, 2], [0, 2.4]], 64);
  // The moon's faces round the far edge, and the hours toward you.
  times(7, (i) => { const a = PI * (0.12 + 0.76 * (i / 6)), x = -58 * cos(a), z = -58 * sin(a); on.oval(ink, x, 3, z, 9, 2, 9); if (i !== 0 && i !== 6) on.oval(lit(ivory, FIRE, 0.9), x + (i - 3) * 2.2, 4, z, 9 - 1.6 * Math.abs(i - 3), 2, 9 - 0.4 * Math.abs(i - 3)); });
  times(5, (i) => { const a = PI * (0.2 + 0.15 * i); bar(on, ["#8fa2d0", 0.2, 0.4, 0.1], [-22 * cos(a), 3, 22 * sin(a)], [-66 * cos(a), 3, 66 * sin(a)], 1.5); });
  const fin = new THREE.ExtrudeGeometry(new THREE.Shape([[-22, 0], [30, 0], [-22, 84]].map(([x, y]) => new THREE.Vector2(x, y))), { depth: 5, bevelEnabled: true, bevelSize: 1, bevelThickness: 1, bevelSegments: 1 }).translate(0, 0, -2.5).rotateY(-PI / 2);
  on.shape(fin, brass);
  on.oval(lit(cold, FIRE, 1.4), 0, 86, -22, 6);
  const gleam = kit.joint(on, 0, 86, -20);
  gleam.glint(0, 0, 4, 22, coldEdge);
  const shade = kit.joint(on, 0, 4, 0);
  shade.skin(["#0a1230", 0.05, 0.9, 0], 4, 2, (u, v) => [mix(-4, 4, u) * (1 - 0.6 * v), 0, 6 + 58 * v]);
  kit.moves(({ time }) => { shade.rotation.y = 0.9 * sin(time * 0.3); gleam.scale.setScalar(max(0.05, clamp(kit.lamps[FIRE]!) * (0.8 + 0.25 * sin(time * 2.7)))); });
};

/** A jar of fireflies. */
const fireflyjar: Build = (kit) => {
  const { body } = kit;
  kit.glass(body, 0, 0, 0).vessel(["#cfeed8", 0.2, 0.08, 0.02], 0, 0, 0, [[0, -92], [52, -92], [62, -84], [65, -70], [65, 28], [58, 44], [44, 52], [42, 66]]);
  body.vessel(brass, 0, 0, 0, [[46, 60], [50, 62], [50, 84], [46, 90], [0, 91]]);
  times(12, (i) => body.oval(["#a9742f", 0.55, 0.4, 0.05], 50 * sin((i / 12) * TAU), 73, 50 * cos((i / 12) * TAU), 2, 9, 2));
  for (const [x, z] of [[-18, 4], [4, 14], [22, -6]] as const) body.oval(ink, x, 91, z, 4.6, 1.4, 4.6);
  for (const [x, z, lean] of [[-14, 6, -10], [8, -10, 12], [24, 14, 20]] as const) body.plume(["#3f8f5a", 0.04, 0.6, 0.06], 0.4, [x, -90, z, 3], [x + lean * 0.4, -62, z, 4], [x + lean, -34, z, 0]);
  const flies = [[-26, 14, 6, 0.5], [30, -4, -8, -0.6], [-8, -42, 14, 0.2], [16, 30, 12, 2.6]].map(([x, y, z, turn], i) => {
    const on = kit.joint(body, x!, y!, z!), wings = sides.map((s) => { const w = kit.joint(on, 2, 6, s * 3); w.plume(["#e8fff2", 0.05, 0.3, 0.3], 0.2, [0, 0, 0, 1], [8, 12, s * 6, 9], [14, 24, s * 10, 3]); return w; });
    on.oval(lit(["#d8ff5a", 0.05, 0.3, 1], FIRE, 1.7), -9, 0, 0, 13, 9, 9);
    on.oval(ink, 7, 1, 0, 8, 7, 7);
    on.oval(["#d9793a", 0.1, 0.5, 0.1], 13, 2, 0, 5);
    return { on, wings, x: x!, y: y!, z: z!, turn: turn!, i };
  });
  kit.moves(({ time }) => { for (const f of flies) { const k = time * 0.8 + f.i * 1.9; f.on.position.set(f.x + 10 * sin(k), f.y + 9 * sin(k * 1.4 + 1), f.z + 9 * cos(k)); f.on.rotation.set(0, f.turn + 0.5 * sin(k * 0.7), 0.3 * sin(k * 1.4)); f.wings.forEach((w, j) => { w.rotation.x = (j === 0 ? -1 : 1) * (0.3 + 0.5 * Math.abs(sin(time * 19 + f.i))); }); } });
};

/** A small boat on her blocks, with her line. */
const plimsoll: Build = (kit) => {
  const { body } = kit, half = (t: number) => 34 * sin(PI * clamp(0.1 + 0.86 * t)) ** 0.55;
  for (const x of [-38, 40]) body.slab(fade(darkWood, wood, -92, -56), [[x - 18, -92], [x + 18, -92], [x + 9, -52], [x - 9, -52]], 0, 60, 2);
  const hull = (t: number, v: number, s: number): P3 => { const k = sin((v * PI) / 2) ** 0.7, x = mix(-90, 88, t) * (1 - 0.34 * v * v), deck = 26 + 20 * (2 * t - 1) ** 2 + 6 * t; return [x, mix(deck, -66, v), s * half(t) * (1 - k * 0.86) * 1.02]; };
  const band = (paint: Paint, from: number, to: number, out = 0) => { for (const s of sides) body.skin(paint, 40, 8, (u, v) => { const [x, y, z] = hull(s > 0 ? u : 1 - u, mix(from, to, v), s); return [x, y, z + s * out]; }); };
  band(fade(["#1c2f6e", 0.2, 0.35, 0.05], ["#3f62ae", 0.2, 0.32, 0.08], -20, 40), 0, 0.5); band(ivory, 0.5, 0.56); band(lacquer, 0.56, 1);
  body.skin(["#6b4330", 0.05, 0.7, 0.04], 40, 4, (u, v) => { const [x, y, z] = hull(u, 0.06, 1); return [x, y - 3, mix(z, -z, v)]; });
  for (const s of sides) body.tube(gold, 40, 8, (t) => { const [x, y, z] = hull(t, 0, s); return [x, y + 1, z]; }, () => 3.2);
  // Its mark lies on the side, which leans in: found again for each point of it.
  const on = (x: number, y: number, s: number): P3 => { let t = 0.5, v = 0.3; times(4, () => { v = clamp((26 + 20 * (2 * t - 1) ** 2 + 6 * t - y) / (92 + 20 * (2 * t - 1) ** 2 + 6 * t)); t = (x / (1 - 0.34 * v * v) + 90) / 178; }); const p = hull(t, v, s); return [x, y, p[2] + s * 1.2]; };
  for (const s of sides) { body.tube(ivory, 40, 8, (t) => on(-2 + 17 * sin(t * TAU), 2 + 17 * cos(t * TAU), s), () => 2.5); body.tube(ivory, 20, 8, (t) => on(-30 + 56 * t, 2, s), () => 2.5); }
  bar(body, wood, [-8, 20, 0], [-8, 94, 0], 4, 3.2);
  const flag = kit.joint(body, -5, 72, 0);
  flag.skin(lacquer, 14, 4, (u, v) => [50 * u, (1 - u) * mix(17, -17, v), 3 * sin(u * 6) * u]);
  flag.skin(lacquer, 14, 4, (u, v) => [50 * u, (1 - u) * mix(-17, 17, v), 3 * sin(u * 6) * u - 0.8]);
  kit.moves(({ time }) => { flag.rotation.y = 0.35 * sin(time * 1.9); });
};

/** A cap of brass on its long handle, just lifted off a flame. */
const snuffer: Build = (kit) => {
  const { body } = kit, on = kit.joint(body, 0, 0, 0), cap = kit.joint(on, -38, -46, 0), soot: Finish = ["#1a1424", 0.05, 0.9, 0.01];
  cap.rotation.set(-0.42, 0, -0.22);
  cap.vessel(fade(["#b87330", 0.7, 0.3, 0.06], ["#ffd77a", 0.7, 0.22, 0.12], -44, 40), 0, 0, 0, [[42, -40], [47, -39], [48, -34], [43, -31], [31, -4], [18, 24], [9, 42], [0, 46]], 56);
  cap.vessel(soot, 0, 0, 0, [[42, -39], [36, -25], [24, 0], [10, 26], [0, 34]]);
  cap.ring(gold, 0, -2, 0, 31, 2.2, true);
  cap.oval(gold, 0, 49, 0, 8);
  // Wrought like a barley stalk between its two plain ends.
  const rod = new THREE.CatmullRomCurve3([[-26, -8, 20], [-10, 2, 22], [14, 8, 18], [46, 28, 10], [72, 52, 0]].map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  on.tube(fade(["#a8642c", 0.7, 0.34, 0.05], ["#ffd77a", 0.7, 0.24, 0.1], -10, 50), 90, 16, (t) => { const p = rod.getPoint(t); return [p.x, p.y, p.z]; }, (t, a) => 5.2 + (t > 0.3 && t < 0.86 ? 1.7 * cos(2 * a + t * 46) : 0));
  on.oval(gold, 72, 52, 0, 8);
  on.ring(brass, 84, 65, 0, 15, 5);
  // What is left of the flame: it comes from under the rim and curls over at its end.
  const smoke = kit.joint(kit.glass(body, 0, 0, 0), -66, -66, 24), way = new THREE.CatmullRomCurve3([[0, 0, 0], [-18, 26, 0], [-12, 56, -8], [10, 82, -14], [12, 112, -18], [-10, 134, -20], [-34, 128, -20], [-34, 108, -20], [-20, 106, -20]].map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  smoke.tube(["#d3def8", 0, 0.9, 0.5], 90, 10, (t) => { const p = way.getPoint(t); return [p.x, p.y, p.z]; }, (t) => 7 * sin(PI * clamp(t * 0.93 + 0.05)) ** 0.8 + 0.4);
  kit.moves(({ time }) => { smoke.scale.set(1 + 0.12 * sin(time * 1.1), 1 + 0.04 * sin(time * 1.7), 1); smoke.rotation.z = 0.05 * sin(time * 0.9); on.rotation.z = 0.035 * sin(time * 1.2); });
};

/** A cork out of a bottle, long in the water: the salt stands on it where the water stood. */
const stopper: Build = (kit) => {
  const { body } = kit, roll = dice(41), on = kit.joint(body, 0, 6, 0), R = 43, wine: Finish = ["#a33a55", 0.05, 0.66, 0.08], pit: Finish = ["#a8743f", 0.03, 0.9, 0.03], stamp: Finish = ["#6b3a2a", 0.03, 0.85, 0.03];
  const round = (a: number, y: number, out = 0): P3 => [(R + out) * sin(a), y, (R + out) * cos(a)];
  on.rotation.set(0.34, 0, -0.36);
  on.vessel(fade(["#c08d54", 0.04, 0.82, 0.06], ["#f0cb92", 0.04, 0.76, 0.12], -60, 50), 0, 0, 0, [[0, -76], [R - 6, -76], [R - 1, -71], [R, -20], [R, 40], [R - 1, 70], [R - 6, 75], [0, 75]], 56);
  // The end that was in the wine, and how far it drank.
  on.vessel(wine, 0, 0, 0, [[R - 0.6, 64], [R - 0.7, 70.2], [R - 5.8, 75.5], [0, 76]], 56);
  on.skin(wine, 72, 3, (u, v) => { const a = u * TAU; return round(a, mix(68, 60 + 3 * sin(a * 3) + 2 * sin(a * 8 + 1), v), 0.4); }, true);
  times(46, () => { const [x, y, z] = round(roll() * TAU, mix(-4, 56, roll()), -0.5); on.oval(pit, x, y, z, 1.4 + 2 * roll(), 0.9 + 0.7 * roll(), 1.5); });
  // What the maker burned into it: an anchor, large enough to be read as one on the shop's shelf.
  on.tube(stamp, 24, 6, (t) => round(0.02 + 0.09 * sin(t * TAU), 47 + 3.8 * cos(t * TAU), 0.2), () => 1.7);
  for (const [a, b] of [[[0.02, 12], [0.02, 43]], [[-0.2, 36], [0.24, 36]], [[-0.36, 25], [-0.2, 15]], [[-0.2, 15], [0.02, 11]], [[0.4, 25], [0.24, 15]], [[0.24, 15], [0.02, 11]]] as const) on.tube(stamp, 8, 6, (t) => round(mix(a[0]!, b[0]!, t), mix(a[1]!, b[1]!, t), 0.2), () => 2.2);
  // The salt.
  const salt: Finish = ["#f7fbff", 0.02, 0.6, 0.34], crust = (a: number) => -20 + 3 * sin(a * 3) + 1.8 * sin(a * 7 + 2);
  on.tube(salt, 120, 8, (t) => round(t * TAU, crust(t * TAU), 1), (t) => 6 + 2.2 * sin(t * 61) * sin(t * 23));
  times(30, (i) => { const a = (i / 30) * TAU + 0.12 * roll(), size = 3 + 4.2 * roll(), [x, y, z] = round(a, crust(a) + 8 * (roll() - 0.4), 3); on.rock(salt, x, y, z, size, size, size, 60 + i, 0.2, 0); });
  // And the water it is in now.
  body.vessel(fade(["#12707a", 0.15, 0.2, 0.1], sea, -74, -62), 0, 0, 0, [[0, -74], [80, -72], [93, -68], [88, -64], [0, -62]], 64);
  const rings = [60, 80].map((r) => { const at = kit.joint(body, 0, -61.5, 0); at.shape(new THREE.TorusGeometry(r, 1.7, 8, 64).rotateX(PI / 2), foam); return at; });
  kit.moves(({ time }) => { on.position.y = 6 + 5 * sin(time * 1.8); on.rotation.z = -0.36 + 0.09 * sin(time * 1.3); rings.forEach((r, i) => { const k = 1 + 0.05 * sin(time * 1.8 - 0.8 - i); r.scale.set(k, 1, k); }); });
};

/** A bag of oilskin tied with cord, and a card that looks out of it. */
const bag: Build = (kit) => {
  const { body } = kit, yellow = fade(["#d98c12", 0.08, 0.3, 0.06], ["#ffd23c", 0.08, 0.24, 0.14], -60, 40), black: Finish = ["#20243c", 0.25, 0.28, 0.04];
  const profile = [[0, -92], [48, -92], [66, -82], [72, -52], [68, -14], [50, 14], [26, 28], [22, 33], [32, 44], [46, 60]] as const, top = profile.length - 1;
  const wide = (h: number): number => { const i = Math.max(1, profile.findIndex(([, y], n) => n > 0 && y >= h)), [r0, h0] = profile[i - 1]!, [r1, h1] = profile[i]!, k = clamp((h - h0) / Math.max(1, h1 - h0)); return mix(r0, r1, k * k * (3 - 2 * k)); };
  const fold = (a: number, h: number) => 1 + 0.075 * sin(a * 8 + 0.6) * clamp((h + 40) / 70);
  const hide = (paint: Paint, low: number, high: number, out = 0) => body.skin(paint, 80, 30, (u, v) => { const a = u * TAU, h = mix(high, low, v), r = (wide(h) + out) * fold(a, h), lip = h > 44 ? (h - 44) * 0.3 * sin(a * 5) : 0; return [r * sin(a), h + lip, 0.8 * r * cos(a)]; }, true);
  hide(yellow, -56, profile[top]![1]);
  hide(black, -91.9, -54, 1);
  body.oval(black, 0, 40, 0, 27, 5, 20);
  // Sewn where the two meet, and one patch.
  times(26, (i) => { const a = (i / 26) * TAU, r = wide(-50) + 1.6; body.tube(ivory, 4, 6, (t) => [r * sin(a + 0.09 * t), -50, 0.8 * r * cos(a + 0.09 * t)], () => 1.5); });
  body.skin(black, 8, 8, (u, v) => { const a = mix(-0.75, -0.2, u), h = mix(-8, -36, v), r = wide(h) * fold(a, h) + 1.4; return [r * sin(a), h, 0.8 * r * cos(a)]; });
  for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) { const a = mix(-0.7, -0.25, x), h = mix(-11, -33, y), r = wide(h) * fold(a, h) + 2.4; body.oval(ivory, r * sin(a), h, 0.8 * r * cos(a), 1.8); }
  body.rope(hemp, (t) => [(25 + 1.5 * t) * sin(t * TAU * 3), 27 + 9 * t, 0.84 * (25 + 1.5 * t) * cos(t * TAU * 3)], 4, 470, 130);
  for (const [x, long] of [[7, 40], [-5, 30]] as const) { body.rope(hemp, (t) => [x + (x > 0 ? 16 : -10) * t, 30 - long * t, 22 + 26 * sin(t * PI * 0.62)], 3.4, long + 14, 30); body.oval(hemp, x + (x > 0 ? 16 : -10), 29 - long, 46, 5.4, 6, 5.4); }
  const card = kit.joint(body, 17, 52, -2);
  card.rotation.set(-0.06, 0.1, -0.36);
  card.block(paper, 0, 0, 0, 50, 74, 4, 2);
  card.block(["#1c2f6e", 0.1, 0.5, 0.08], 0, 12, 1.6, 38, 36, 3, 0.8);
  card.oval(["#ffdf8a", 0.1, 0.4, 0.7], 6, 18, 3.4, 6.4, 6.4, 1.4);
  kit.moves(({ time }) => { card.position.y = 52 + 5 * max(0, sin(time * 0.9)) ** 4; card.rotation.z = -0.36 + 0.03 * sin(time * 1.4); });
};

export const kept = {
  trimmer: { build: trimmer, light: "#ffd98a", at: 0 }, lens: { build: lens, light: "#8fd8ff", at: 0.06 }, whale: { build: whale, light: "#ffe6bc", at: 0 }, warmnest: { build: warmnest, light: "#ffc65a", at: 0 }, float: { build: float, light: "#7fe0b0", at: 0 }, table: { build: table, light: "#7fe0d0", at: 0 },
  chime: { build: chime, light: "#ffd98a", at: 0 }, lamp: { build: lamp, light: "#ff9a7a", at: 0 }, doublewick: { build: doublewick, light: "#ffb75a", at: 0.24 }, reading: { build: reading, light: "#ffe9a8", at: 0.1 }, line: { build: line, light: "#ffcf9a", at: 0 }, dial: { build: dial, light: "#9fd4ff", at: 0.2 },
  fireflyjar: { build: fireflyjar, light: "#d0ff6a", at: -0.1 }, plimsoll: { build: plimsoll, light: "#ff9a86", at: 0 },
  snuffer: { build: snuffer, light: "#ffd98a", at: 0 }, cork: { build: stopper, light: "#8fe6da", at: 0 }, bag: { build: bag, light: "#ffd45a", at: 0 },
} as const;
