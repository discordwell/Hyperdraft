// The cove of the second act: what stands of a drowned choir. The sea is its floor and comes in by three tall windows, with
// the moon in one of them; the bed and the bench are on what the water has left dry of the flags, and he sits between them
// on the step of the font, under the lamp that hung there.

import * as THREE from "three";
import type { Cove, Making } from "./cove.ts";
import { Heap, PI, TAU, abs, cos, makeStuff, max, min, mix, ramp, sin, sqrt, times } from "./cove-stuff.ts";
import type { Stuff, V3 } from "./cove-stuff.ts";
import { flames, shafts } from "./cove-air.ts";
import { FLAME_DOWN, THINGS, bedclothes, brazier, curtains, hullAt, lantern, lanternGlass, ridges, seated, tools, wings } from "./cove-things.ts";

const stone: Stuff = { color: "#7d7f92", under: "#3f4258", of: "stone", rough: 0.88 }, flag: Stuff = { color: "#9a8f84", under: "#5b5560", of: "stone", rough: 0.82 };
const wood: Stuff = { color: "#7d5a44", under: "#3b2520", of: "wood", rough: 0.7 };

/** Courses of cut stone, green and black where the water has stood on them. */
export const COURSES = /* glsl */ `
  vec2 at = fine.xy / vec2(.86, .43); float row = floor(at.y); at.x += .5 * mod(row, 2.) + .13 * sin(row * 7.); vec2 in_ = fract(at), one = vec2(floor(at.x), row);
  float tone = hash3(vec3(one, 3.)), joint = min(min(in_.x, 1. - in_.x) * .86, min(in_.y, 1. - in_.y) * .43), rough_ = fibre(vec3(fine.xy * 2.6, fine.z * 2.6));
  float cut = smoothstep(.012, .045, joint + .010 * (rough_ - .5));
  diffuseColor.rgb = mix(lower, diffuseColor.rgb, .30 + .45 * tone + .35 * rough_) * (.55 + .45 * cut);
  height = cut * .030 + rough_ * .022;
  float tide = smoothstep(.95, .10, fine.y + .35 * (rough_ - .5)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.030, .055, .050), tide * .8); wet = tide * .5;
`;
/** Where a thing seen at `x` on the glass stands, `z` deep. */
const over = (x: number, z: number): number => (x * (5 - z)) / 5;
const WALL = -7.6, WINDOWS = [-1.62, 0.04, 1.7].map((x) => over(x, WALL)), WIDE = 1.12, SILL = 0.72, SPRINGS = 4.3, APEX = 6.2;
/** Half as wide as a window is, at a height of it. */
const half = (y: number): number => (y <= SPRINGS ? WIDE : WIDE * sqrt(max(0, 1 - ((y - SPRINGS) / (APEX - SPRINGS)) ** 1.7)));

export function wall({ far, light }: Pick<Making, "far" | "light">): void {
  const face = new THREE.Shape([[-17, -0.6], [27, -0.6], [27, 9], [-17, 9]].map(([x, y]) => new THREE.Vector2(x, y))), heap = new Heap();
  for (const x of WINDOWS) {
    const hole = new THREE.Path([new THREE.Vector2(x - WIDE, SILL), new THREE.Vector2(x + WIDE, SILL)]);
    times(25, (i) => { const y = mix(SPRINGS, APEX, i / 24); hole.lineTo(x + half(y), y); });
    times(25, (i) => { const y = mix(APEX, SPRINGS, i / 24); hole.lineTo(x - half(y), y); });
    face.holes.push(hole);
  }
  heap.add(new THREE.ExtrudeGeometry(face, { depth: 0.8, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, WALL - 0.8), { ...stone, color: "#6f7596", under: "#363a58", of: "ground" }, (x, y, z) => [x + z, y, 0.3]);
  far.add(heap.mesh(makeStuff(light, { ground: COURSES }), false));
}
/** What is left in the windows: their stone, the bars, and here and there a pane. */
/** `clear`: the window that has no glass left at all. */
export function tracery({ far, light, roll }: Pick<Making, "far" | "light" | "roll">, clear = -1): void {
  const heap = new Heap(), pale: Stuff = { ...stone, color: "#8f95b4" }, bar: Stuff = { color: "#23233a", rough: 0.7, metal: 0.4 }, z = WALL - 0.35, panes = ["#4a7fc8", "#7a5ac0", "#3f9f9a", "#c08aa8", "#d8b46a"];
  for (const x of WINDOWS) {
    const round: V3[] = [[x - WIDE, SILL, WALL], [x - WIDE, 2, WALL], [x - WIDE, SPRINGS, WALL], ...Array.from({ length: 7 }, (_, i): V3 => { const y = mix(SPRINGS, APEX, (i + 1) / 8); return [x - half(y), y, WALL]; }), [x, APEX + 0.1, WALL]];
    heap.limb(pale, round, 0.11, 40, 8).limb(pale, round.map(([a, y, b]): V3 => [2 * x - a, y, b]), 0.11, 40, 8);
    heap.within([x, SILL - 0.06, WALL + 0.1], [-PI / 2, 0, 0]).board(pale, WIDE * 2.4, 0.5, 0.16, x + 4).within([0, 0, 0]);
    for (const k of [-0.34, 0.34]) heap.limb(bar, [[x + k * WIDE, SILL, z], [x + k * WIDE, 3, z], [x + k * WIDE, SPRINGS + 1.35, z]], 0.034, 6, 6);
    for (let y = SILL + 0.72; y < APEX - 0.3; y += 0.72) heap.limb(bar, [[x - half(y), y, z], [x, y, z], [x + half(y), y, z]], 0.026, 4, 5);
    // Most of the glass is gone.
    for (let y = SILL + 0.72; y < SPRINGS + 1; y += 0.72) for (const k of [-1, 0, 1]) if (x !== WINDOWS[clear] && roll() < (y > 3 ? 0.42 : 0.1)) {
      const w = 0.33 * WIDE, top = min(half(y + 0.7), half(y)), a = max(-top, (k - 0.5) * 2 * w) + 0.03, b = min(top, (k + 0.5) * 2 * w) - 0.03, broken = roll();
      if (b > a) for (const [k0, k1] of [[0, 0.47], [0.53, 1]] as const) heap.sheet({ color: panes[Math.floor(roll() * 5)]!, rough: 0.3, glow: 0.2 + 0.2 * roll() }, 4, 2, (u, v): V3 => [x + mix(a, b, u), y + 0.03 + mix(k0, k1, 1 - v) * 0.66 * (broken < 0.45 || k0 === 0 ? 1 : mix(0.75, 1, abs(sin(u * 9 + y * 3)))), z + 0.02 * sin(u * 5 + v * 3)]);
    }
  }
  far.add(heap.mesh(makeStuff(light), false));
}

/** A pillar of eight shafts in one, its foot in the water. */
export function pillar(heap: Heap, x: number, z: number, r: number, high: number): void {
  const shaft: Stuff = { ...stone, color: "#777c9c", under: "#3a3e5e", of: "ground" };
  heap.sheet(shaft, 48, 10, (u, v): V3 => { const a = u * TAU, k = r * (0.86 + 0.16 * abs(cos(a * 4)) ** 0.7); return [x + k * sin(a), high * (1 - v) - 0.2 * v, z + k * cos(a)]; }, (_x, y, _z, u) => [u * r * 6 + x, y, 0.3], true);
  for (const [y, k, h] of [[0.22, 1.35, 0.16], [0.40, 1.2, 0.12], [high - 0.08, 1.16, 0.10], [high + 0.12, 1.42, 0.2]] as const) heap.turned({ ...stone, color: "#8a8fae" }, [[r * k * 0.9, y - h / 2], [r * k, y - h / 4], [r * k, y + h / 4], [r * k * 0.88, y + h / 2]], x, 0, z, 24);
}
function nave({ far, light }: Making): void {
  const heap = new Heap();
  for (const s of [-1, 1]) {
    pillar(heap, s * over(3.45, -3.4), -3.4, 0.42, 4.1); pillar(heap, s * over(2.9, -6.0), -6.0, 0.42, 4.1);
    // The ribs that sprang from them.
    for (const [gx, z] of [[3.45, -3.4], [2.9, -6]] as const) { const x = over(gx, z); heap.limb({ ...stone, color: "#8086a6" }, [[s * x, 4.2, z], [s * x * 0.93, 5.2, z], [s * x * 0.66, 6.2, z], [s * x * 0.3, 6.9, z], [0, 7.2, z]], 0.17, 30, 8); }
    heap.sheet({ ...stone, color: "#5d6286", under: "#2b2f4c", of: "ground" }, 1, 1, (u, v): V3 => [s * over(4.7, -3.4 - 4 * u) * 1.02, mix(8, -0.4, v), mix(-1.5, -7.7, u)], (_x, y, z) => [z, y, 0.4]);
  }
  // It stands round the lamp, and has nothing behind it that its shadow would fall on.
  far.add(heap.mesh(makeStuff(light, { ground: COURSES }), false));
}

/** What is dry of the floor: flags laid in rows, their edge broken. */
function flags(heap: Heap, x0: number, x1: number, z0: number, z1: number, roll: () => number): void {
  const rows = 4, deep = (z1 - z0) / rows;
  times(rows, (j) => {
    let x = x0 + 0.22 * roll() - 0.1;
    const end = x1 - 0.22 * roll();
    while (x < end) {
      const w = min(0.42 + 0.4 * roll(), end + 0.14 - x), z = z0 + (j + 0.5) * deep;
      heap.within([x + w / 2, 0.02 + 0.018 * roll(), z], [-PI / 2 + 0.012 * (roll() - 0.5), 0.02 * (roll() - 0.5), 0]).board({ ...flag, color: ["#a19588", "#8f867f", "#978a7a", "#857f80"][Math.floor(roll() * 4)]! }, w - 0.018, deep - 0.018, 0.3, 0);
      x += w;
    }
  });
  heap.within([0, 0, 0]);
}
const DRY = 0.18;
function floors({ bed, lamp, bench, light, roll }: Making): void {
  const [a, b, c] = [new Heap(), new Heap(), new Heap()], stuff = makeStuff(light);
  flags(a, -1.72, 1.62, -1.25, 0.42, roll);
  flags(c, -1.62, 1.66, -1.3, 0.12, roll);
  // The step of the font, and what was laid into it.
  b.turned(flag, [[1.12, -0.2], [1.12, 0.09], [1.09, 0.12], [0.86, 0.125], [0.85, 0.22], [0.82, 0.25], [0, 0.25]], -0.05, 0, -0.5, 56);
  for (const [r, w, color] of [[0.73, 0.05, "#3f7f86"], [0.62, 0.025, "#c9a35c"], [0.42, 0.13, "#355f80"], [0.2, 0.1, "#c9a35c"]] as const) b.turned({ color, under: "#27405a", of: "stone", rough: 0.42 }, [[r + w, 0.2515], [r + w - 0.004, 0.256], [r, 0.256]], -0.05, 0, -0.5, 48);
  times(16, (i) => { const t = (i / 16) * TAU; b.limb({ color: "#4a444c", rough: 1 }, [[-0.05 + 0.87 * cos(t), 0.127, -0.5 + 0.87 * sin(t)], [-0.05 + 1.09 * cos(t), 0.124, -0.5 + 1.09 * sin(t)]], 0.005, 2, 4); });
  bed.add(a.mesh(stuff, false)); lamp.add(b.mesh(stuff, false)); bench.add(c.mesh(stuff, false));
}

const hull = (it: Making): void => hullAt(it, [0.08, 0.37, -0.36], [0.3, 0.2, -0.01], "#4f4a92");
const clothes = (it: Making): void => bedclothes(it, ["#3f7f78", "#5d4f98", "#a9c0a8", "#c79a4e", "#7f5a92", "#3d5590", "#cfd6e2", "#a85f5a"]);

/** The lamp on the chain it always hung by, and a cushion to sit on under it. */
function lamp({ lamp: at, light, hang, seats }: Making): void {
  const all = new THREE.Group(), cage = new Heap(), top = 2.5, stuff = makeStuff(light);
  cage.within([0, -top, 0]);
  lantern(cage);
  cage.within([0, 0, 0]);
  const N = 30;
  times(N, (i) => cage.add(new THREE.TorusGeometry(0.034, 0.0105, 6, 14).scale(0.72, 1.35, 1).rotateY(i % 2 === 0 ? 0 : PI / 2).translate(0, -top + 0.03 + (i * top) / N, 0), { ...THINGS.iron, color: "#5b566a" }));
  const glass = lanternGlass(light.power, light.clock);
  glass.position.y = -top;
  all.add(cage.mesh(stuff, false), glass);
  hang([-0.12, 2.19 + top, -0.12], top + FLAME_DOWN, all);
  const heap = new Heap();
  heap.ball({ color: "#7e3b55", under: "#4a2238", of: "cloth", rough: 0.9 }, [-0.17, 0.31, -0.52], 0.33, 0.085, 0.27, 28);
  heap.limb({ color: "#c9a35c", of: "wool", rough: 0.9 }, Array.from({ length: 25 }, (_, i): V3 => [-0.17 + 0.33 * cos((i / 24) * TAU), 0.31, -0.52 + 0.27 * sin((i / 24) * TAU)]), 0.012, 60, 5);
  // A bowl he drinks from, and the book he was reading.
  heap.turned({ color: "#b9c4d6", rough: 0.4 }, [[0.03, 0.252], [0.05, 0.26], [0.085, 0.30], [0.09, 0.32], [0.08, 0.318], [0.05, 0.272], [0, 0.27]], 0.62, 0, -0.34, 20);
  heap.within([-0.72, 0.27, -0.2], [0, 0.5, 0]).add(new THREE.BoxGeometry(0.2, 0.035, 0.26), { color: "#355f80", of: "cloth", rough: 0.8 }).add(new THREE.BoxGeometry(0.19, 0.026, 0.252).translate(0.008, 0.001, 0.002), { color: "#e9dcc0", rough: 0.9 }).within([0, 0, 0]);
  at.add(heap.mesh(stuff));
  seated(seats.sits, at, [-0.17, 0.74, -0.46], [0, 0.1, 0], 1.24);
}

const TOP = 0.86;
function bench({ bench: at, light }: Making): void {
  const heap = new Heap(), paper: Stuff = { color: "#d8c79c", under: "#a8946a", of: "cloth", rough: 0.9, thin: 0.25 }, sepia: Stuff = { color: "#8f7a58", rough: 1 };
  // Two drums of a fallen pillar carry a door.
  for (const [x, k] of [[-0.95, 0], [1.0, 1]] as const) {
    heap.sheet({ ...flag, color: "#8d8893" }, 48, 6, (u, v): V3 => { const a = u * TAU, r = 0.29 * (0.88 + 0.13 * abs(cos(a * 5)) ** 0.7); return [x + r * sin(a + k), mix(TOP - 0.07, DRY - 0.03, v), -0.76 + r * cos(a + k)]; }, undefined, true);
    for (const y of [DRY + 0.03, TOP - 0.1]) heap.turned(flag, [[0.31, y - 0.05], [0.335, y - 0.03], [0.335, y + 0.03], [0.3, y + 0.05]], x, 0, -0.76, 32);
  }
  for (const [z, seed] of [[-0.96, 2], [-0.76, 5], [-0.56, 7]] as const) heap.within([0.01 * seed - 0.05, TOP - 0.03, z], [-PI / 2, 0, 0]).board({ ...wood, color: ["#7d5a44", "#8a6549", "#755240"][seed % 3]! }, 2.9, 0.195, 0.06, seed);
  for (const x of [-1.05, 1.08]) heap.within([x, TOP + 0.004, -0.76], [-PI / 2, 0, PI / 2]).board({ ...THINGS.iron, color: "#3b3847" }, 0.56, 0.06, 0.014, 0);
  // The sheet his pattern is drawn on, pinned to a board that leans.
  const lean = -0.24;
  heap.within([0.06, TOP + 0.65, -1.0], [lean, -0.03, 0]).board(wood, 2.3, 1.32, 0.045, 4);
  heap.sheet(paper, 40, 24, (u, v): V3 => { const x = mix(-1.08, 1.08, u), y = mix(0.6, -0.61, v), curl = ramp(abs(x), 0.92, 1.08) * ramp(abs(y), 0.42, 0.61); return [x + 0.006 * sin(y * 30), y, 0.03 + 0.09 * curl + 0.004 * sin(x * 5 + y * 3)]; }, (_x, _y, _z, u, v) => [u * 0.8, v * 0.5, 0]);
  times(10, (i) => heap.limb(sepia, [[-0.9 + i * 0.2, 0.56, 0.037], [-0.9 + i * 0.2, -0.57, 0.037]], 0.0022, 2, 4));
  times(6, (i) => heap.limb(sepia, [[-1.02, 0.5 - i * 0.2, 0.037], [1.02, 0.5 - i * 0.2, 0.037]], 0.0022, 2, 4));
  heap.within([0, 0, 0]);
  // His measure, over the edge.
  heap.sheet({ color: "#e4c04e", rough: 0.6 }, 2, 60, (u, v): V3 => { const s = v * 1.25, on = min(s, 0.72), drop = max(0, s - 0.72); return [-0.36 + on * 0.62 + 0.035 * sin(s * 9), TOP + 0.012 - drop * 0.98 - 0.012 * (drop > 0 ? 1 : 0) + 0.02 * max(0, sin(s * 11)) * (drop > 0 ? 0 : 1), mix(-0.62, -0.43, min(1, s / 0.72)) + 0.05 * (u - 0.5) + 0.01 * (drop > 0 ? 1 : 0)]; }, undefined, false, (u, v) => (abs(((v * 25) % 1) - 0.5) > 0.42 && u < 0.6 ? "#5a3a22" : "#e4c04e"));
  at.add(heap.mesh(makeStuff(light)));
}
function silks(it: Making): void {
  seated(it.seats.works, it.bench, [-1.12, TOP + 0.62, -0.42], [0.05, 0.95, 0], 1.1);
  wings(it, [0.06, TOP + 0.68, -0.955], [-0.24, -0.03, 0], ["#24508f", "#6fb4ea", "#eaf6ff"]);
}
function work({ bench: at, light }: Making): void { const heap = new Heap(); tools(heap, TOP + 0.004, "#8d7ac0"); at.add(heap.mesh(makeStuff(light), false)); }
const fire = (it: Making): void => brazier(it, [1.4, DRY - 0.01, -1.3], 1.35);

/** Candles, wherever there was a dry place for one. */
function candles({ bed, lamp: middle, bench: at, light }: Making): void {
  const wax: Stuff = { color: "#efe2c4", rough: 0.55, glow: 0.12 };
  for (const [group, base, all] of [[bed, DRY, [[1.38, -1.05, 0.2], [1.5, -0.96, 0.13], [1.28, -0.92, 0.1], [1.42, 0.1, 0.09]]], [middle, 0.125, [[0.93, -0.75, 0.12], [-0.98, -0.62, 0.09]]], [at, DRY, [[-1.4, -0.22, 0.16], [-1.28, -0.12, 0.1], [-1.5, -0.1, 0.08], [1.52, -0.3, 0.13]]]] as const) {
    const heap = new Heap();
    for (const [x, z, high] of all) heap.turned(wax, [[0.05, base], [0.055, base + 0.008], [0.034, base + 0.02], [0.031, base + high], [0.02, base + high + 0.004], [0, base + high - 0.006]], x, 0, z, 14).limb({ color: "#2b2228", rough: 1 }, [[x, base + high - 0.01, z], [x + 0.003, base + high + 0.018, z]], 0.003, 2, 4);
    group.add(heap.mesh(makeStuff(light), false), flames(light, all.map(([x, z, high]) => [x, base + high + 0.035, z, 0.105])));
  }
}
const cloth = (it: Making): void => curtains(it, ["#4a4377", "#2b2950", "#332f5c", "#8a5a52"], -0.03);
function light_({ far, light }: Making): void {
  far.add(shafts(light, WINDOWS.map((x, i) => ({ from: [x, 4.7, WALL + 0.1], to: [x * 0.62 + 0.9, 0.02, -1.9 - 0.3 * i], wide: 2.0, ends: 2.6 })), 0.17));
}
/** A small fish that leaves the water now and then, between the bed and the font. */
function fish({ far, light, onFrame }: Making): void {
  const heap = new Heap(), all = new THREE.Group(), silver: Stuff = { color: "#a9bfdc", rough: 0.25, metal: 0.5 };
  heap.ball(silver, [0, 0, 0], 0.1, 0.034, 0.02, 14).sheet(silver, 2, 2, (u, v): V3 => [-0.09 - 0.07 * u, 0.045 * (v - 0.5) * (0.3 + 1.6 * u), 0], undefined);
  all.add(heap.mesh(makeStuff(light), false));
  far.add(all);
  onFrame(({ time, plan }) => { const n = Math.floor(time / 6.5), u = ((time % 6.5) / 0.85), side = n % 2 === 0 ? -1 : 1; all.visible = u < 1; all.position.set(side < 0 ? mix(plan.bed, plan.lamp, 0.56) + 0.3 * (u - 0.5) : mix(plan.lamp, plan.bench, 0.62) - 0.3 * (u - 0.5), 0.34 * 4 * u * (1 - u) - 0.06, 0.1); all.rotation.set(0, side < 0 ? 0 : PI, 1.0 - 2.0 * u); });
}

export const choir = (): Cove => ({
  skies: { zenith: "#06071b", upper: "#1a2256", haze: "#4560a4", moon: "#c8e4ff", at: [-1.72, 1.3], size: 0.3, shine: 0.85, deep: "#050819", swell: 0.035, stars: 0.4, band: 0, cloud: [0.4, 0.8], fog: 1, shore: [0.12, 1] },
  water: -1.24,
  moon: { color: "#a9c0ff", way: [-0.32, 0.6, -0.78], shine: 0.5 }, over: "#4a5cb0", under: "#0b0d22", dim: 0.34, along: 0.55, spill: [4.6, 0.8],
  pieces: [wall, tracery, nave, floors, hull, clothes, lamp, bench, silks, work, fire, candles, cloth, light_, fish, (it) => ridges(it, [[-60, 3.6, "#33477c", -50, 40]])],
});
