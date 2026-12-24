// The eight lanterns a run is offered three of, as bodies: what ../relic-art/lanterns.ts draws flat, turned on a lathe and lit
// from within. They come up out of the water one after another and burn on it (wares.ts says where and how brightly), each
// by a fire of its own that it is told by across the water: a spark, a flame, coals, a red glass, a lens that goes round.

import * as THREE from "three";
import type { Build, Finish, Kit, Model, P2, Paint, Part } from "./foes/kit.ts";
import { TAU, assemble, bronze, clamp, fade, gold, ink, lit, mix, sides, times } from "./foes/kit.ts";

const { sin, cos, abs, max, PI } = Math;
/** The lamp of the kit that is its fire. */
export const FIRE = 2;

const iron: Finish = ["#56658c", 0.62, 0.36, 0.05], darkIron: Finish = ["#27304c", 0.5, 0.42, 0.03], tin: Finish = ["#2fa39b", 0.32, 0.3, 0.07], darkTin: Finish = ["#135a62", 0.34, 0.36, 0.04];
const wood: Finish = ["#8a5438", 0.08, 0.62, 0.05], darkWood: Finish = ["#4c2b26", 0.08, 0.66, 0.03], slate: Finish = ["#8492b4", 0.12, 0.6, 0.05], paper: Finish = ["#f2e6cc", 0.02, 0.8, 0.12];
const pane: Finish = ["#bfe3ff", 0.2, 0.08, 0.02], warmPane: Finish = ["#ffe2b0", 0.2, 0.08, 0.02];
const heart: Finish = ["#fff4cd", 0.05, 0.25, 1.7, FIRE], flameEdge: Finish = ["#ff9b3a", 0.05, 0.3, 1.05, FIRE], cold: Finish = ["#f1fcff", 0.05, 0.2, 1.8, FIRE], coldEdge: Finish = ["#7fd6ff", 0.05, 0.25, 1.1, FIRE];
const brass = fade(bronze, gold, -90, 40);

/** A house with flat sides, `n` of them, one toward you: half its width at each height. */
function facets(part: Part, paint: Paint, n: number, profile: readonly P2[]): void {
  const flat = new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r / cos(PI / n), h)), n).rotateY(PI / n).toNonIndexed();
  flat.computeVertexNormals();
  part.shape(flat, paint);
}

/** The bow it is carried by, from its two ends at `foot`: it swings a little by itself. */
function handle(kit: Kit, paint: Paint, wide: number, foot: number, top: number, thick = 2.8): void {
  const bow = kit.joint(kit.body, 0, foot, 0);
  bow.tube(paint, 28, 10, (t) => [-wide * cos(PI * t), (top - foot) * sin(PI * t) ** 0.8, 0], () => thick);
  for (const side of sides) bow.oval(paint, side * wide, 0, 0, thick * 1.7);
  kit.moves(({ time }) => { bow.rotation.x = 0.2 + 0.07 * sin(time * 1.9); });
}

/** A flame `high`, its foot at the point given: it leans and leaps. */
function flame(kit: Kit, x: number, y: number, z: number, high: number, seed = 0, edge = flameEdge, core = heart): void {
  const at = kit.joint(kit.body, x, y, z);
  at.plume(edge, 0.9, [0, -high * 0.04, 0, high * 0.05], [0, high * 0.16, 0, high * 0.2], [high * 0.02, high * 0.42, 0, high * 0.17], [-high * 0.04, high * 0.72, 0, high * 0.08], [high * 0.03, high, 0, 0]);
  at.plume(core, 0.9, [0, 0, high * 0.05, high * 0.03], [0, high * 0.13, high * 0.09, high * 0.13], [high * 0.01, high * 0.32, high * 0.07, high * 0.1], [-high * 0.02, high * 0.62, high * 0.02, 0]);
  kit.moves(({ time }) => {
    const up = kit.lamps[FIRE]!, leap = sin(time * 7.3 + seed * 2.1) * 0.05 + sin(time * 12.7 + seed) * 0.035;
    at.scale.set(mix(0.5, 1, clamp(up)) * (1 - leap * 0.6), max(0.05, clamp(up, 0, 1.25) * (1 + leap)), 1);
    at.rotation.z = 0.06 * sin(time * 2.3 + seed) + 0.03 * sin(time * 9.1 + seed);
  });
}

/** Two flints point to point in a tall glass cage, and the cold spark between them. */
const flint: Build = (kit) => {
  const { body } = kit;
  handle(kit, iron, 24, 58, 96);
  facets(body, fade(darkIron, iron, -92, -58), 4, [[0, -92], [44, -92], [45, -80], [54, -78], [55, -66], [50, -63], [0, -63]]);
  facets(body, fade(iron, ["#8795bb", 0.6, 0.32, 0.06], 32, 62), 4, [[0, 33], [48, 33], [50, 37], [24, 57], [17, 58], [17, 62], [0, 63]]);
  for (const a of sides) for (const b of sides) body.plume(iron, 1, [a * 45, -64, b * 45, 3], [a * 40, -14, b * 40, 2.8], [a * 35, 36, b * 35, 3]);
  facets(kit.glass(body, 0, 0, 0), pane, 4, [[43, -62], [33.5, 34]]);
  body.rock(slate, -24, -34, 0, 9, 25, 8, 5, 0.2, 1, -0.62);
  body.rock(slate, 25, 14, 0, 9, 24, 8, 11, 0.2, 1, -0.5);
  const spark = kit.joint(body, 0, -8, 4), far = kit.joint(spark, 0, 0, -2);
  spark.star(0, 0, 0, 34, cold);
  spark.oval(cold, 0, 0, 0, 7);
  far.star(0, 0, 0, 25, coldEdge);
  kit.moves(({ time }) => {
    // Struck again and again: a flash, and what is left of it.
    const beat = (time * 0.9) % 1, k = clamp(kit.lamps[FIRE]!) * (0.72 + 0.5 * Math.exp(-beat * 5));
    spark.scale.setScalar(max(0.02, k));
    spark.rotation.z = 0.08 * sin(time * 3.1);
    far.rotation.z = PI / 4 + 0.1 * sin(time * 2.3);
  });
};

/** A round glass behind wire, the air led to it through the two side tubes: the wind leans on the flame and does not get it. */
const storm: Build = (kit) => {
  const { body } = kit;
  handle(kit, iron, 48, 44, 98);
  body.vessel(fade(darkTin, tin, -90, -50), 0, 0, 0, [[0, -90], [62, -90], [67, -86], [66, -76], [60, -60], [44, -48], [0, -47]]);
  body.ring(darkTin, 0, -76, 0, 65, 1.8, true);
  body.vessel(brass, 0, 0, 0, [[0, -48], [30, -48], [31, -43], [28, -37], [12, -34], [0, -34]]);
  for (const side of sides) body.plume(fade(darkTin, tin, -60, 50), 0.9, [side * 40, -56, 0, 5], [side * 62, -52, 0, 5.6], [side * 69, -28, 0, 5.6], [side * 69, 22, 0, 5.6], [side * 62, 46, 0, 5.6], [side * 34, 52, 0, 5]);
  body.vessel(fade(darkTin, tin, 28, 60), 0, 0, 0, [[0, 30], [31, 30], [32, 36], [27, 44], [17, 50], [17, 66], [20, 68], [16, 73], [0, 76]]);
  times(7, (i) => { const a = (i / 7) * TAU; body.oval(ink, sin(a) * 28, 40, cos(a) * 28, 2.8, 2.8, 2); });
  kit.glass(body, 0, 0, 0).vessel(warmPane, 0, 0, 0, [[25, -40], [40, -28], [49, -8], [47, 10], [36, 25], [24, 32]]);
  for (const y of [14, -18]) body.ring(iron, 0, y, 0, y > 0 ? 47 : 47.5, 1.7, true);
  times(4, (i) => { const a = (i / 4) * TAU + PI / 4, x = sin(a), z = cos(a); body.plume(iron, 1, [x * 27, -41, z * 27, 1.5], [x * 50, -8, z * 50, 1.6], [x * 40, 24, z * 40, 1.5], [x * 27, 33, z * 27, 1.5]); });
  body.oval(gold, 56, -56, 26, 5, 4, 4);
  flame(kit, 0, -36, 0, 60);
};

/** An iron basket of coals, red through its bars. */
const coal: Build = (kit) => {
  const { body } = kit, ember = (k: number): Paint => fade(["#33141c", 0.05, 0.8, 0.08, FIRE], ["#ff6d2e", 0.05, 0.6, 0.75 + 0.3 * k, FIRE], -30 + 40 * k, 14);
  handle(kit, iron, 63, 6, 98);
  times(10, (i) => { const a = (i / 10) * TAU + 0.31, x = sin(a), z = cos(a); body.plume(fade(darkIron, iron, -80, 0), 1, [x * 64, 0, z * 64, 3], [x * 60, -34, z * 60, 3], [x * 42, -66, z * 42, 3], [x * 16, -78, z * 16, 3]); });
  body.ring(iron, 0, -34, 0, 60, 2.4, true);
  body.ring(iron, 0, 2, 0, 65, 4.4, true);
  body.vessel(darkIron, 0, 0, 0, [[0, -92], [30, -92], [32, -87], [20, -80], [18, -74], [0, -72]]);
  // The heart of the heap, and the coals on it, each with its own dark side.
  body.oval(["#ff8a3a", 0.05, 0.6, 0.8, FIRE], 0, -34, 0, 48, 34, 48);
  times(17, (i) => { const a = i * 2.399, r = 46 * Math.sqrt((i + 0.6) / 17); body.rock(ember((i % 5) / 5), sin(a) * r, 2 - 0.004 * r * r + 5 * sin(i * 5.1), cos(a) * r, 14, 12, 14, 40 + i, 0.22, 1, i); });
  times(11, (i) => { const a = (i / 11) * TAU; body.rock(ember((i % 3) / 3), sin(a) * 47, -26 - 8 * (i % 2), cos(a) * 47, 13, 12, 10, 70 + i, 0.22, 1, i); });
  flame(kit, 0, 6, 4, 52, 1);
  flame(kit, -25, 4, 8, 32, 2);
  flame(kit, 26, 4, 6, 28, 3);
};

/** A round jar of honey-coloured oil, its flame afloat on it. */
const jar: Build = (kit) => {
  const { body } = kit;
  handle(kit, brass, 33, 40, 96);
  const oil = kit.joint(body, 0, 0, 0);
  oil.vessel(fade(["#a4581c", 0.1, 0.16, 0.35, FIRE], ["#ffc24a", 0.1, 0.12, 0.8, FIRE], -86, -26), 0, 0, 0, [[0, -88], [24, -87], [46, -78], [60, -52], [62, -28], [0, -28]]);
  kit.glass(body, 0, 0, 0).vessel(warmPane, 0, 0, 0, [[0, -92], [27, -91], [50, -81], [65, -54], [67, -30], [60, -4], [44, 16], [29, 24], [28, 40]]);
  body.vessel(brass, 0, 0, 0, [[0, 36], [36, 36], [39, 39], [39, 55], [36, 59], [0, 60]]);
  for (const y of [42, 47, 52]) body.ring(bronze, 0, y, 0, 39, 1, true);
  const cork = kit.joint(body, 0, -27, 0);
  cork.vessel(brass, 0, 0, 0, [[0, -4], [10, -4], [15, 1], [11, 4], [0, 4]], 20);
  flame(kit, 0, -22, 0, 52, 4);
  kit.moves(({ time }) => { cork.position.y = -27 + 1.2 * sin(time * 1.9); });
};

/** A red paper ball on its ribs, hung from a cord, a tassel under it. */
const paperBall: Build = (kit) => {
  const { body } = kit, waist = (v: number) => 24 + 35 * sin(PI * clamp(v * 0.96 + 0.02)) ** 0.62;
  body.rope(fade(["#7d5a3a", 0.02, 0.8, 0.03], ["#e3c391", 0.02, 0.8, 0.06], 0, 1), (t) => [0, 60 + 38 * t, 0], 2.4, 38);
  body.vessel(fade(darkWood, wood, 48, 62), 0, 0, 0, [[0, 48], [27, 48], [29, 51], [28, 60], [24, 62], [0, 62]]);
  // Lit through: brightest where the flame is, darker over each rib.
  body.skin(fade(["#8c2430", 0.02, 0.85, 0.24, FIRE], ["#ff6656", 0.02, 0.8, 0.95, FIRE], 0, 1), 44, 50, (u, v) => { const r = waist(v) + 1.5 * abs(sin(v * PI * 7)), a = u * TAU; return [r * sin(a), 50 - 100 * v, r * cos(a)]; }, true, (_, v) => (0.25 + 0.75 * sin(PI * clamp(v * 1.05 - 0.02)) ** 1.6) * (0.5 + 0.5 * abs(sin(v * PI * 7)) ** 0.5));
  body.vessel(fade(darkWood, wood, -62, -48), 0, 0, 0, [[0, -62], [23, -62], [27, -59], [27, -50], [0, -49]]);
  const tassel = kit.joint(body, 0, -62, 0);
  tassel.tube(["#e3c391", 0.02, 0.8, 0.06], 4, 8, (t) => [0, -9 * t, 0], () => 1.8);
  tassel.oval(gold, 0, -10, 0, 4.4, 3.6);
  times(9, (i) => { const a = (i / 9) * TAU; tassel.plume(paper, 0.8, [sin(a) * 2, -11, cos(a) * 2, 1.6], [sin(a) * 5, -20, cos(a) * 5, 1.9], [sin(a) * 7, -31, cos(a) * 7, 1.1]); });
  kit.moves(({ time }) => { tassel.rotation.z = 0.12 * sin(time * 1.6); });
};

/** A ship's port light: a broad drum of red glass behind brass bars. */
const port: Build = (kit) => {
  const { body } = kit;
  handle(kit, brass, 32, 58, 98);
  body.vessel(fade(darkWood, wood, -92, -78), 0, 0, 0, [[0, -92], [62, -92], [64, -88], [63, -80], [0, -79]]);
  body.vessel(brass, 0, 0, 0, [[0, -80], [54, -80], [56, -75], [55, -68], [68, -66], [71, -61], [69, -54], [0, -53]]);
  body.skin(fade(["#5c0e18", 0.1, 0.18, 0.25, FIRE], ["#ff4a34", 0.08, 0.14, 0.95, FIRE], 0, 1), 48, 34, (u, v) => { const r = 54 + 2 * abs(sin(v * PI * 6)), a = u * TAU; return [r * sin(a), 28 - 82 * v, r * cos(a)]; }, true, (u, v) => (0.2 + 0.8 * sin(v * PI)) * (0.55 + 0.45 * cos(u * TAU)));
  const eye = kit.joint(body, 0, -12, 49);
  eye.oval(["#ffd9a0", 0.05, 0.25, 1.15, FIRE], 0, 0, 0, 17, 20, 8);
  eye.oval(heart, 0, 0, 5, 8, 10, 5);
  times(8, (i) => { const a = (i / 8) * TAU + PI / 8, x = sin(a), z = cos(a); body.plume(brass, 1, [x * 61, -54, z * 61, 2.8], [x * 61, -14, z * 61, 2.6], [x * 61, 28, z * 61, 2.8]); });
  body.ring(brass, 0, -13, 0, 61, 1.7, true);
  body.vessel(brass, 0, 0, 0, [[0, 26], [70, 26], [72, 30], [66, 40], [46, 50], [24, 55], [17, 56], [17, 68], [13, 72], [0, 73]]);
  kit.moves(({ time }) => { eye.scale.setScalar(max(0.05, clamp(kit.lamps[FIRE]!) * (1 + 0.05 * sin(time * 4.7)))); });
};

/** The light of a lighthouse made small: a lens that goes round on a clock's works, with the key in its side. */
const turning: Build = (kit) => {
  const { body } = kit;
  facets(body, fade(darkWood, wood, -92, -46), 4, [[0, -92], [52, -92], [53, -86], [48, -82], [39, -46], [0, -46]]);
  body.vessel(brass, 0, 0, 0, [[0, -47], [44, -47], [47, -43], [46, -35], [0, -34]]);
  const face = kit.joint(body, 0, -66, 46), hand = kit.joint(face, 0, 0, 3.4);
  face.rotation.x = -0.24;
  face.oval(brass, 0, 0, 0, 15, 15, 3);
  face.oval(paper, 0, 0, 1.6, 11.5, 11.5, 2.4);
  hand.block(ink, 0, 4, 0, 1.8, 9, 0.8, 0.2);
  hand.block(ink, 2.6, 0, 0, 6, 1.8, 0.8, 0.2);
  const key = kit.joint(body, 47, -66, 0);
  key.tube(brass, 3, 8, (t) => [12 * t - 4, 0, 0], () => 2.2);
  for (const side of sides) key.ring(brass, 14, side * 6, 0, 5, 1.8);
  const lens = kit.joint(body, 0, 12, 0), bulge = (v: number) => 13 + 27 * sin(PI * v) ** 0.75;
  lens.skin(fade(["#b8862e", 0.12, 0.12, 0.35, FIRE], ["#fff0bd", 0.08, 0.1, 1.05, FIRE], 0, 1), 40, 44, (u, v) => { const r = bulge(v) + 1.6 * abs(sin(v * PI * 8)), a = u * TAU; return [r * sin(a), 47 - 94 * v, r * cos(a)]; }, true, (_, v) => 0.3 + 0.7 * abs(sin(v * PI * 8)) ** 0.6 * sin(PI * v));
  for (const side of sides) {
    lens.oval(heart, 0, 0, side * 39, 15, 15, 6);
    lens.ring(brass, 0, 0, side * 40, 18, 3);
    lens.ring(bronze, 0, 0, side * 42, 10, 0.9);
  }
  for (const x of sides) for (const z of sides) body.plume(brass, 1, [x * 32, -36, z * 32, 2.6], [x * 35, 12, z * 35, 2.4], [x * 30, 58, z * 30, 2.6]);
  body.vessel(brass, 0, 0, 0, [[0, 56], [44, 56], [46, 60], [38, 72], [20, 82], [6, 87], [0, 88]]);
  body.oval(gold, 0, 92, 0, 6);
  kit.moves(({ time }) => { lens.rotation.y = turnsAt(time); hand.rotation.z = -time * 0.5; key.rotation.x = time * 0.8; });
};
/** How far round the Turning Lamp's lens is: its two beams go over the water with it (wares.ts). */
export const turnsAt = (time: number): number => time * 0.7;

/** A watchman's lamp, all tin but for one thick round lens that sends the light one way. */
const bullseye: Build = (kit) => {
  const { body } = kit;
  handle(kit, brass, 24, 58, 98);
  body.vessel(fade(darkTin, tin, -92, -70), 0, 0, 0, [[0, -92], [54, -92], [56, -88], [54, -78], [0, -76]]);
  body.vessel(fade(darkTin, tin, -80, 30), 0, 0, 0, [[0, -78], [44, -78], [44, 30], [0, 31]]);
  body.vessel(fade(darkTin, tin, 24, 66), 0, 0, 0, [[0, 28], [52, 28], [54, 32], [34, 50], [21, 53], [21, 66], [24, 68], [15, 73], [0, 74]]);
  times(6, (i) => { const a = (i / 6) * TAU; body.oval(lit(flameEdge, FIRE, 0.9), sin(a) * 20.5, 60, cos(a) * 20.5, 2.8, 2.8, 2); });
  body.plume(tin, 0.7, [42, 8, 0, 4.4], [66, 4, 0, 4.4], [73, -26, 0, 4.4], [66, -54, 0, 4.4], [42, -58, 0, 4.4]);
  const eye = kit.joint(body, -4, -24, 38);
  const collar = new THREE.LatheGeometry(([[36, -10], [48, -8], [50, 0], [50, 8], [46, 12], [40, 12], [38, 6]] as const).map(([r, h]) => new THREE.Vector2(r, h)), 48).rotateX(PI / 2);
  eye.shape(collar, fade(bronze, gold, -50, 20));
  eye.oval(["#ffcf6e", 0.06, 0.12, 0.85, FIRE], 0, 0, 2, 39, 39, 14);
  eye.oval(heart, 0, 0, 9, 19, 19, 9);
  for (const r of [17, 28]) eye.ring(["#d98f34", 0.1, 0.2, 0.5, FIRE], 0, 0, r > 20 ? 11.5 : 16, r, 1);
};

type Lantern = { readonly build: Build; /** What it throws on the water, and where its fire is, of its height from the middle up. */ readonly light: string; readonly at: number; /** And beside the middle, where it is not in it. */ readonly aside?: number; readonly beams?: "turn" | "one"; /** How wide its fire shows through paper or coloured glass, of its height. */ readonly through?: number };
export const LANTERNS: Readonly<Record<string, Lantern>> = {
  moth_flint: { build: flint, light: "#8fd8ff", at: -0.04 }, moth_storm: { build: storm, light: "#ffb75a", at: -0.06 }, moth_coal: { build: coal, light: "#ff7a3a", at: -0.1 },
  moth_jar: { build: jar, light: "#ffb545", at: -0.12 }, moth_paper: { build: paperBall, light: "#ff8a5c", at: -0.06, through: 0.5 }, moth_port: { build: port, light: "#ff4a3a", at: -0.06, through: 0.4 },
  moth_turning: { build: turning, light: "#ffd68a", at: 0.06, beams: "turn" }, moth_bullseye: { build: bullseye, light: "#ffcf78", at: -0.12, aside: -0.12, beams: "one" },
};
/** Whether a thing offered has a body, by its picture's name ("relic/moth_flint"). */
export const lanternOf = (art: string): Lantern | null => (art.startsWith("relic/") ? LANTERNS[art.slice(6)] ?? null : null);

export function makeLantern(art: string): Model {
  const of = lanternOf(art)!;
  return assemble(art, 1, (kit) => {
    of.build(kit);
    kit.rest = { light: 1 };
    // Afloat: it rocks as the water does, a little turned so that its side is seen.
    kit.stance = ({ time, tell }) => {
      kit.body.rotation.set(0.1 + 0.02 * sin(time * 1.3), -0.34 + 0.05 * sin(time * 0.6), 0.03 * sin(time * 1.1));
      kit.lamps[FIRE] = max(0, tell("light")) * (1 + 0.035 * sin(time * 8.3) + 0.03 * sin(time * 13.1));
    };
  }, { inside: true });
}
