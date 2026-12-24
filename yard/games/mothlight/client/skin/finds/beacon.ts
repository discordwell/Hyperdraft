// What stands on the sea after a beacon is lit, three of these at a time: the bodies of ../../relic-art/beacon.ts and of the
// larger things in shore.ts and lamps.ts there.

import type { Build, Finish, Paint } from "../foes/kit.ts";
import { TAU, bronze, clamp, fade, gold, ink, ivory, lit, mix, silver, sides, times } from "../foes/kit.ts";
import { FIRE, bar, barnacle, brass, cold, coldEdge, cork, darkIron, darkWood, embers, facets, flame, flameEdge, foam, handle, heart, hemp, iron, lacquer, leaf, leafy, pane, paper, sea, slate, slateDark, spike, warmPane, wheel, wood } from "./stuff.ts";

const { sin, cos, abs, max, PI } = Math;
const redEdge: Finish = ["#f0404a", 0.05, 0.3, 1, FIRE], glow: Finish = ["#ffd98a", 0.05, 0.3, 1.2, FIRE];

/** A lantern shut but for a sickle of blue. */
const dark: Build = (kit) => {
  const { body } = kit, blue: Paint = fade(["#0f1d44", 0.35, 0.36, 0.03], ["#2c4a94", 0.35, 0.32, 0.06], -80, 30);
  handle(kit, iron, 40, 52, 98);
  facets(body, fade(darkIron, iron, -92, -76), 4, [[0, -92], [58, -92], [60, -87], [57, -78], [0, -77]]);
  facets(body, blue, 4, [[48, -78], [48, 22], [0, 23]]);
  facets(body, fade(darkIron, iron, 14, 60), 4, [[0, 20], [62, 20], [62, 25], [30, 54], [0, 55]]);
  body.vessel(iron, 0, 0, 0, [[24, 52], [25, 64], [28, 66], [14, 76], [0, 77]]);
  for (const x of [-27, 0, 27]) body.oval(lit(coldEdge, FIRE), x, 33, 53 - abs(x) * 0.02, 4, 4, 3);
  for (const x of [-12, 12]) body.oval(lit(coldEdge, FIRE), x, 60, 22, 3, 3, 2.4);
  wheel(body, iron, 0, -28, 46, [[42, 0], [43, 6], [38, 10], [34, 9], [33, 4]]);
  wheel(body, ["#101b3f", 0.3, 0.3, 0.03], 0, -28, 46, [[34, 3], [34, 5], [0, 5.5]]);
  body.crescent(lit(cold, FIRE, 1.4), 0, -28, 55, 32, 0.2, 0, 4);
  body.crescent(lit(coldEdge, FIRE, 0.9), 0, -28, 53, 32, 0.32, 0, 3);
  body.oval(gold, 17, -28, 54, 5.5);
  body.block(brass, 50, -28, 0, 9, 30, 20, 2);
};

/** The star that does not move. */
const star: Build = (kit) => {
  const { body } = kit, rose = kit.joint(body, 0, 0, 0);
  wheel(body, brass, 0, 0, 0, [[62, -5], [68, -5], [70, 0], [68, 5], [62, 5], [60, 0], [62, -5]]);
  times(4, (i) => spike(rose, silver, slate, PI / 4 + (i * PI) / 2, 58, 13, 8));
  times(4, (i) => spike(rose, lit(["#ffe3a0", 0.4, 0.3, 0.5], FIRE, 0.5), bronze, (i * PI) / 2, 97, 26, 16));
  rose.oval(silver, 0, 0, 12, 12, 12, 9);
  rose.oval(lit(cold, FIRE, 1.2), 0, 0, 19, 5.5);
  kit.moves(({ time }) => { rose.rotation.z = 0.035 * sin(time * 1.4); });
};

/** A chart of the sky on two rollers. */
const chart: Build = (kit) => {
  const { body } = kit;
  for (const y of [68, -62]) {
    bar(body, paper, [-66, y, 0], [66, y, 0], 9);
    for (const side of sides) { bar(body, brass, [side * 64, y, 0], [side * 78, y, 0], 5.5); body.oval(gold, side * 79, y, 0, 6.5); }
  }
  const bow = (u: number, v: number) => 5 * sin(v * PI) + 3 * sin(u * PI * 2 + 1) * sin(v * PI) + 5;
  body.skin(fade(["#152a66", 0.1, 0.55, 0.05], ["#2f56a8", 0.1, 0.5, 0.08], -60, 60), 26, 26, (u, v) => [-58 + 116 * u, 66 - 126 * v, bow(u, v)]);
  const on = (x: number, y: number, up: number) => [x, y, bow((x + 58) / 116, (66 - y) / 126) + up] as const;
  const edge = [[-51, 55], [51, 55], [51, -50], [-51, -50], [-51, 55]] as const;
  edge.slice(1).forEach(([x, y], i) => times(6, (k) => { const [ax, ay] = edge[i]!; bar(body, coldEdge, on(mix(ax, x, k / 6), mix(ay, y, k / 6), 0.6), on(mix(ax, x, (k + 1) / 6), mix(ay, y, (k + 1) / 6), 0.6), 0.9); }));
  const sky = [[-38, 36], [-14, 12], [14, 24], [40, 42], [14, 24], [28, -8], [2, -26], [-34, -22], [-14, 12]] as const;
  sky.slice(1).forEach(([x, y], i) => bar(body, gold, on(sky[i]![0], sky[i]![1], 1.2), on(x, y, 1.2), 1.1));
  for (const [x, y] of sky) { const [, , z] = on(x, y, 3); body.glint(x, y, z, x === 14 ? 17 : 10, x === 14 ? glow : cold); }
  const cord = kit.joint(body, 46, -66, 6);
  cord.tube(lacquer, 12, 8, (t) => [4 * sin(t * 5), -28 * t, 3 * t], (t) => 2.6 + 1.2 * t);
  kit.moves(({ time }) => { cord.rotation.z = 0.16 * sin(time * 1.7); });
};

/** A clock with the tide in it. */
const clock: Build = (kit) => {
  const { body } = kit;
  const arch = (w: number, foot: number, spring: number) => [[w, foot] as const, ...Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * PI; return [w * cos(a), spring + w * sin(a)] as const; }), [-w, foot] as const];
  body.block(fade(darkWood, wood, -92, -74), 0, -83, 0, 146, 17, 62, 3);
  body.slab(fade(darkWood, ["#a86a42", 0.1, 0.5, 0.06], -80, 80), arch(58, -76, 30), 24, 48, 3);
  wheel(body, brass, 0, 26, 24, [[47, 0], [48, 5], [42, 8], [38, 6], [38, 1]]);
  wheel(body, ivory, 0, 26, 24, [[39, 0], [39, 3], [0, 3.4]]);
  times(12, (i) => { const a = (i / 12) * TAU, r = i % 3 === 0 ? 27 : 30; bar(body, darkWood, [r * sin(a), 26 + r * cos(a), 28], [35 * sin(a), 26 + 35 * cos(a), 28], i % 3 === 0 ? 1.9 : 1.1); });
  const hand = kit.joint(body, 0, 26, 29), slow = kit.joint(body, 0, 26, 28.4);
  bar(hand, ink, [0, -4, 0], [0, 24, 0], 1.9);
  hand.slab(ink, [[-5.5, 20], [0, 32], [5.5, 20]], 1.2, 2.4, 0.4);
  bar(slow, ink, [0, 0, 0], [0, 16, 0], 2.4);
  hand.oval(lacquer, 0, 0, 1.5, 5.5, 5.5, 3.5);
  // The tide behind its pane.
  body.block(paper, 0, -46, 21, 88, 34, 10, 2);
  body.block(["#0d1c33", 0.1, 0.5, 0.03], 0, -46, 24, 80, 27, 6, 1);
  const tide = kit.joint(body, 0, -46, 27.6);
  tide.skin(sea, 40, 3, (u, v) => [-39.5 + 79 * u, mix(-1 + 6.5 * sin(u * TAU * 1.5), -13, v), 0.5], false);
  tide.tube(foam, 40, 6, (t) => [-39.5 + 79 * t, -1 + 6.5 * sin(t * TAU * 1.5), 0.8], () => 1.3);
  kit.moves(({ time }) => { hand.rotation.z = -0.75 - 0.18 * time; slow.rotation.z = 1.9 - 0.02 * time; tide.scale.y = 1 + 0.12 * sin(time * 1.5); tide.position.y = -46 + 1.2 * sin(time * 0.9); });
};

/** A black candle, burning red. */
const candle: Build = (kit) => {
  const { body } = kit, wax: Paint = fade(["#1d1030", 0.15, 0.4, 0.03], ["#59327f", 0.15, 0.35, 0.07], -70, 20);
  body.vessel(fade(darkIron, iron, -92, -58), 0, 0, 0, [[0, -92], [44, -91], [62, -80], [70, -62], [66, -60], [57, -74], [40, -82], [0, -83]]);
  const ear = kit.joint(body, 76, -68, 0);
  ear.ring(iron, 0, 0, 0, 13, 3.6);
  body.vessel(wax, 0, 0, 0, [[0, -84], [30, -84], [29, -72], [28, 8], [25, 14], [12, 11], [0, 10]]);
  times(8, (i) => { const a = (i / 8) * TAU + 0.4, long = [44, 20, 58, 30, 16, 50, 24, 36][i]!, x = sin(a), z = cos(a); body.plume(wax, 1, [x * 25, 14, z * 25, 4], [x * 29, 10 - long * 0.5, z * 29, 4.2], [x * 29.5, 12 - long, z * 29.5, 6]); });
  bar(body, ink, [0, 8, 0], [2, 26, 0], 2.2);
  flame(kit, 1, 20, 0, 74, 2, redEdge, ["#ffd9a0", 0.05, 0.25, 1.5, FIRE]);
};

/** A crown of coral. */
const crown: Build = (kit) => {
  const { body } = kit, coral: Paint = fade(["#a8283c", 0.1, 0.45, 0.05], ["#ff8f7a", 0.1, 0.4, 0.14], -40, 70), rim = (a: number) => 5 * cos(a * 4);
  body.skin(fade(["#a12a3e", 0.2, 0.35, 0.05], ["#ef6a5e", 0.2, 0.32, 0.09], -84, -30), 56, 6, (u, v) => { const a = u * TAU, r = mix(66, 58, v); return [r * sin(a), mix(-32 + rim(a), -84, v), r * cos(a)]; }, true);
  for (const [h, r] of [[-33, 66], [-78, 59]] as const) body.tube(gold, 56, 8, (t) => { const a = t * TAU; return [r * sin(a), h + (h > -50 ? rim(a) : 0), r * cos(a)]; }, () => 2.6);
  times(8, (i) => {
    const a = (i / 8) * TAU, x = sin(a), z = cos(a), high = i % 2 === 0 ? 1 : 0.72, r = 58;
    body.oval(silver, x * 63, -56, z * 63, i % 2 === 0 ? 8 : 5.5);
    body.plume(coral, 1, [x * r, -40, z * r, 7], [x * (r + 4), -4, z * (r + 4), 6], [x * (r - 1), 38 * high, z * (r - 1), 5], [x * (r + 5), 82 * high, z * (r + 5), 3.6]);
    for (const [k, side] of [[0.1, 1], [0.45, -1]] as const) { const b = a + side * 0.34, y = -30 + 100 * k * high; body.plume(coral, 1, [x * (r + 2), y, z * (r + 2), 4.4], [sin(b) * (r + 5), y + 14, cos(b) * (r + 5), 4], [sin(b) * (r + 8), y + 34 * high, cos(b) * (r + 8), 2.8]); }
    body.oval(lit(cold, FIRE, 0.7), x * (r + 5), 84 * high, z * (r + 5), 5);
  });
};

/** A bell the sea has had. */
const bell: Build = (kit) => {
  const { body } = kit, bowl = kit.joint(body, 0, 60, 0), metal: Paint = fade(["#2c6b55", 0.45, 0.45, 0.04], ["#8fcf9a", 0.45, 0.4, 0.08], -140, 10);
  bowl.vessel(metal, 0, 0, 0, [[70, -138], [72, -132], [62, -116], [50, -92], [44, -50], [36, -18], [20, -4], [0, 0]]);
  bowl.vessel(["#163c34", 0.3, 0.6, 0.02], 0, 0, 0, [[0, -30], [36, -60], [48, -100], [66, -137], [70, -138]]);
  for (const [y, r] of [[-112, 60.5], [-88, 50.5]] as const) bowl.ring(["#1f5145", 0.45, 0.45, 0.04], 0, y, 0, r, 1.7, true);
  bowl.ring(metal, 0, 12, 0, 13, 4.6);
  bowl.crack(["#12302c", 0.1, 0.8, 0], 2.6, [10, -24, 40], [2, -44, 45], [14, -58, 47], [6, -78, 51]);
  for (const [x, y, s] of [[-34, -34, 7], [-44, -60, 5], [-28, -52, 4.6], [36, -106, 8], [22, -118, 5.5], [48, -120, 5]] as const) barnacle(bowl, x, y, Math.sqrt(max(0, (y < -90 ? 57 : 45) ** 2 - x * x)), s);
  const kelp = (t: number) => [6 + 46 * sin(t * 1.7), 2 - 112 * t, 34 + 22 * sin(t * PI)] as const;
  bowl.tube(leafy, 20, 8, kelp, () => 2.4);
  times(6, (i) => { const [x, y, z] = kelp(0.12 + i * 0.15), side = i % 2 === 0 ? 1 : -1; leaf(bowl, fade(leafy, sea, y - 14, y + 14), [x, y, z], [x + side * 26, y + 12, z + 6], 6.5); });
  const tongue = kit.joint(bowl, 0, -30, 0);
  bar(tongue, darkIron, [0, 0, 0], [0, -104, 0], 3);
  tongue.oval(iron, 0, -114, 0, 13);
  kit.moves(({ time }) => { bowl.rotation.z = 0.12 + 0.05 * sin(time * 1.5); tongue.rotation.z = 0.12 * sin(time * 1.5 - 0.9); });
};

/** Storm glass: frost grows in it before the weather comes. */
const coat: Build = (kit) => {
  const { body } = kit;
  facets(body, fade(darkWood, wood, -92, -70), 4, [[0, -92], [64, -92], [60, -78], [54, -72], [0, -72]]);
  body.vessel(brass, 0, 0, 0, [[0, -73], [46, -73], [48, -68], [46, -62], [0, -61]]);
  body.vessel(brass, 0, 0, 0, [[0, 72], [40, 72], [42, 77], [40, 88], [34, 92], [0, 93]]);
  for (const side of sides) body.plume(brass, 1, [side * 50, -66, 0, 3.4], [side * 51, 0, 0, 3.4], [side * 50, 76, 0, 3.4], [side * 42, 86, 0, 3.4], [side * 30, 84, 0, 3.4]);
  const water = kit.joint(body, 0, 0, 0);
  water.vessel(["#1b4d7c", 0.1, 0.2, 0.3, FIRE], 0, 0, 0, [[26, -62], [26, 28], [0, 28]]);
  water.ring(coldEdge, 0, 28, 0, 27, 1.4, true);
  kit.glass(body, 0, 0, 0).vessel(pane, 0, 0, 0, [[31, -62], [31, 73]]);
  const frost = kit.joint(body, 0, -60, 27);
  for (const [x, high, z] of [[0, 78, 2], [-17, 52, -5], [17, 58, -5]] as const) {
    bar(frost, cold, [x, 0, z], [x, high, z], 1.7, 0.7);
    times(5, (i) => { const y = high * (0.2 + 0.16 * i), long = 13 * (1 - i * 0.14); for (const side of sides) bar(frost, coldEdge, [x, y, z], [x + side * long, y + long * 0.9, z], 1.3, 0.4); });
  }
  frost.glint(-10, 88, 4, 7, cold);
  frost.glint(13, 82, 4, 6, cold);
  kit.moves(({ time }) => { frost.scale.y = 0.94 + 0.06 * sin(time * 0.8); });
};

/** A block of stone, roped to be let down. */
const ballast: Build = (kit) => {
  const { body } = kit;
  facets(body, fade(slateDark, slate, -92, 30), 4, [[0, -92], [66, -92], [72, -80], [70, 4], [54, 26], [0, 27]]);
  for (const [x, y, k] of [[-44, -30, 1], [40, -56, -1], [8, -70, 1]] as const) body.crack(["#27324f", 0.1, 0.8, 0], 1.8, [x, y, 72], [x + 7 * k, y - 10, 72], [x + 2 * k, y - 22, 72]);
  for (const x of [-26, 26]) body.rope(hemp, (t) => { const a = t * TAU, c = cos(a), s = sin(a), q = 1 / max(abs(c) ** 6 + abs(s) ** 6, 1e-6) ** (1 / 6); return [x * (1 - 0.18 * max(0, c)), -32 + 62 * c * q, 75 * s * q]; }, 5.4, 420, 90);
  body.rope(hemp, (t) => { const a = t * TAU, c = cos(a), s = sin(a), q = 1 / max(abs(c) ** 6 + abs(s) ** 6, 1e-6) ** (1 / 6); return [75 * s * q, -36, 75 * c * q]; }, 5.4, 480, 100);
  body.oval(cork, 0, -36, 78, 11, 11, 8);
  const ring = kit.joint(body, 0, 46, 4);
  ring.ring(iron, 0, 0, 0, 22, 5.5);
  ring.rope(hemp, (t) => [2 * sin(t * 4), 18 + 34 * t, 0], 5.6, 40, 24);
  body.oval(iron, 0, 26, 4, 12, 8, 12);
  kit.moves(({ time }) => { ring.rotation.z = 0.08 * sin(time * 1.6); });
};

/** A grate with cards for its fuel. */
const grate: Build = (kit) => {
  const { body } = kit;
  const ring = (y: number, w: number, thick: number) => { for (const s of sides) { bar(body, iron, [-w, y, s * w * 0.7], [w, y, s * w * 0.7], thick); bar(body, iron, [s * w, y, -w * 0.7], [s * w, y, w * 0.7], thick); } };
  ring(8, 66, 5.5);
  ring(-66, 48, 5);
  times(6, (i) => { const k = -1 + (2 * i) / 5; for (const s of sides) bar(body, fade(darkIron, iron, -70, 10), [k * 66, 8, s * 46], [k * 48, -66, s * 34], 3.6); });
  for (const s of sides) times(3, (i) => bar(body, fade(darkIron, iron, -70, 10), [s * 66, 8, (i - 1) * 24], [s * 48, -66, (i - 1) * 18], 3.6));
  for (const x of sides) for (const z of sides) bar(body, iron, [x * 40, -66, z * 28], [x * 54, -92, z * 36], 5, 4);
  body.block(["#ff7a35", 0.05, 0.6, 0.8, FIRE], 0, -30, 0, 82, 62, 48, 6);
  embers(body, 22, (i) => { const k = (i % 6) / 5, row = Math.floor(i / 6); return [(-1 + 2 * k) * (44 + 4 * row), -54 + row * 19 + 4 * (i % 2), 30 + 3 * row]; }, 12);
  embers(body, 9, (i) => [-48 + 12 * i, 6 + 4 * sin(i * 3), -8 + 18 * (i % 2)], 13);
  // Two cards on their way to ash.
  for (const [x, turn] of [[-50, 0.5], [50, -0.45]] as const) {
    const card = kit.joint(body, x, 4, -10);
    card.rotation.z = turn;
    card.slab(fade(paper, ["#38201c", 0.05, 0.8, 0.02], 28, 46), [[-16, -14], [16, -14], [16, 34], [9, 42], [4, 33], [-3, 46], [-9, 36], [-16, 41]], 1, 2, 0.4);
    card.crack(lit(flameEdge, FIRE), 1.8, [16, 34, 1.5], [9, 42, 1.5], [4, 33, 1.5], [-3, 46, 1.5], [-9, 36, 1.5], [-16, 41, 1.5]);
  }
  flame(kit, 0, 4, 6, 88, 1, redEdge);
  flame(kit, -27, 4, 12, 50, 2);
  flame(kit, 26, 4, 12, 46, 3);
};

/** A burning glass, and the point it burns. */
const glass: Build = (kit) => {
  const { body } = kit;
  wheel(body, fade(bronze, gold, -40, 70), -10, 28, 0, [[54, -7], [62, -6], [65, 0], [62, 6], [54, 7], [51, 0], [54, -7]], 56);
  kit.glass(body, -10, 28, 0).oval(warmPane, 0, 0, 0, 52, 52, 11);
  body.crescent(lit(["#fff4d8", 0.05, 0.2, 0.4], FIRE, 0.8), -10, 28, 9, 40, 0.09, 2.4, 2);
  bar(body, brass, [-48, -18, 0], [-60, -34, 0], 9, 11);
  body.plume(fade(darkWood, wood, -92, -30), 1, [-58, -32, 0, 10], [-72, -52, 0, 11], [-86, -72, 0, 9.5], [-92, -80, 0, 7]);
  body.oval(gold, -92, -80, 0, 8);
  const point = kit.joint(body, 54, -58, 20);
  point.star(0, 0, 0, 36, heart);
  point.oval(cold, 0, 0, 0, 9);
  kit.glass(body, 0, 0, 0).skin(["#ffdf9a", 0.02, 0.9, 0.12, FIRE], 24, 1, (u, v) => { const a = u * TAU; return [mix(-10 + 40 * cos(a), 54, v), mix(28 + 40 * sin(a), -58, v), mix(4, 20, v)]; }, true);
  kit.moves(({ time }) => { const k = clamp(kit.lamps[FIRE]!) * (0.86 + 0.14 * sin(time * 6.1)); point.scale.setScalar(max(0.05, k)); point.rotation.z = 0.1 * sin(time * 2.3); });
};

/** A lamp hung over the rocks for ships to steer by. */
const wreck: Build = (kit) => {
  const { body } = kit;
  body.rock(fade(slateDark, slate, -92, -30), -34, -74, 0, 44, 30, 34, 4, 0.24);
  body.rock(fade(slateDark, slate, -92, -20), -10, -66, -10, 26, 40, 24, 9, 0.26);
  body.rock(fade(slateDark, slate, -92, -50), 24, -80, 12, 28, 18, 24, 15, 0.24);
  body.plume(fade(darkWood, wood, -90, 60), 1, [-46, -84, 0, 9], [-48, -20, 0, 8], [-46, 44, 0, 7.5], [-26, 84, 0, 7], [10, 90, 0, 6.4], [34, 74, 0, 5.6]);
  // What came to it: her ribs.
  body.plume(wood, 0.7, [18, -88, 16, 7], [50, -80, 16, 8], [84, -62, 16, 6]);
  for (const [x, y, lean] of [[40, -78, -0.2], [58, -72, 0.05], [76, -62, 0.3]] as const) bar(body, fade(darkWood, wood, -80, -30), [x, y, 14], [x + lean * 34, y + 36, 14], 4.6, 3.2);
  const hung = kit.joint(body, 32, 72, 0);
  bar(hung, darkIron, [0, 4, 0], [0, -14, 0], 2.4);
  facets(hung, fade(darkIron, iron, -38, -12), 4, [[0, -36], [30, -36], [31, -30], [14, -14], [0, -13]]);
  facets(hung, fade(darkIron, iron, -100, -84), 4, [[0, -100], [30, -100], [31, -94], [27, -87], [0, -86]]);
  for (const x of sides) for (const z of sides) bar(hung, iron, [x * 25, -88, z * 25], [x * 20, -36, z * 20], 2.2);
  facets(kit.glass(hung, 0, 0, 0), warmPane, 4, [[24, -87], [19, -36]]);
  const burns = kit.joint(hung, 0, -84, 0);
  burns.plume(flameEdge, 0.9, [0, 0, 0, 3], [0, 9, 0, 9], [1, 22, 0, 7], [2, 40, 0, 0]);
  burns.plume(heart, 0.9, [0, 1, 3, 2], [0, 8, 5, 5.5], [0, 18, 4, 3.5], [1, 27, 2, 0]);
  kit.moves(({ time }) => { hung.rotation.z = 0.09 * sin(time * 1.4); burns.scale.y = max(0.05, clamp(kit.lamps[FIRE]!, 0, 1.2) * (1 + 0.07 * sin(time * 8.7))); });
};

/** An anchor and what is left of its chain. */
const chain: Build = (kit) => {
  const { body } = kit, old: Paint = fade(darkIron, ["#7f8fb5", 0.6, 0.36, 0.06], -92, 60);
  bar(body, old, [-8, -74, 0], [-8, 62, 0], 8.5, 6.5);
  body.ring(iron, -8, 76, 0, 15, 4.6);
  body.plume(fade(darkWood, wood, 30, 60), 1, [-52, 42, 0, 7], [-8, 43, 0, 8.5], [38, 42, 0, 7]);
  for (const side of sides) body.oval(side > 0 ? lacquer : brass, -8 + side * 45, 42, 0, 7.5);
  for (const side of sides) {
    body.plume(old, 0.8, [-8, -76, 0, 11], [-8 + side * 30, -68, 0, 10], [-8 + side * 54, -42, 0, 7.5], [-8 + side * 62, -14, 0, 5]);
    body.slab(old, [[0, 0], [side * 14, -26], [side * -14, -20]].map(([x, y]) => [-8 + side * 64 + x!, 12 + y!] as const).sort((a, b) => a[0] - b[0]), 5, 10, 2);
  }
  body.oval(old, -8, -78, 0, 12, 10, 9);
  for (const [x, y, s] of [[-2, -20, 5], [18, -72, 6.5], [30, -62, 4.6]] as const) barnacle(body, x, y, 8, s);
  leaf(body, leafy, [-40, 38, 6], [-46, 4, 8], 7);
  kit.chain(body, fade(darkIron, silver, -80, 90), (t) => [6 + 74 * sin(t * 1.9), 82 - 140 * t ** 1.35, 10 + 8 * sin(t * 6)], 9, 12, 3.4);
};

/** By their names: their bodies, what they throw on the water, and where their light is. */
export const beacon = {
  dark: { build: dark, light: "#6fc4ff", at: -0.14 }, star: { build: star, light: "#ffd98a", at: 0 }, chart: { build: chart, light: "#8fb6ff", at: 0 }, clock: { build: clock, light: "#8fe8d8", at: -0.2 }, candle: { build: candle, light: "#ff5a4a", at: 0.3 },
  crown: { build: crown, light: "#ff9a86", at: 0 }, bell: { build: bell, light: "#7fe0b8", at: -0.05 }, coat: { build: coat, light: "#8fd8ff", at: -0.1 }, ballast: { build: ballast, light: "#a9c1e8", at: 0 }, grate: { build: grate, light: "#ff7a3a", at: 0 },
  glass: { build: glass, light: "#ffd98a", at: -0.28, aside: 0.26 }, wreck: { build: wreck, light: "#ffc56a", at: 0.05, aside: 0.16 }, chain: { build: chain, light: "#a9c1e8", at: 0 },
} as const;
