// The cove of the last act: a hole in a cliff of black columns, high enough over the swell to be dry. He sits at its edge
// with his feet over the water; his cot and his bench stand behind him, and the boat he came in lies at the foot of a ladder.

import * as THREE from "three";
import type { Cove, Making } from "./cove.ts";
import { Heap, PI, TAU, abs, clamp, cos, makeStuff, max, min, mix, ramp, sin, sqrt, times } from "./cove-stuff.ts";
import type { Stuff, V3 } from "./cove-stuff.ts";
import { FLAME_DOWN, THINGS, barrel, cot, lantern, lanternGlass, ridges, seated, stoveAt, tools, wings } from "./cove-things.ts";

/** The cliff's face, the floor of the hole over the water, how far in it goes and half as wide as it is. */
const FACE = -0.9, FLOOR = 0.5, DEEP = -3.1, WIDE = 2.06;
/** A column's radius, corner to middle. */
const R = 0.17;

const BASALT = /* glsl */ `
  // Each has its own tone, the joints it broke along across it, and long streaks where the rain runs.
  float own = fine.z, y = fine.y, rough_ = fibre(vec3(fine.x * 9., y * 5., own * 40.)), grain_ = mix(.5, knit(vec3(fine.x * 60., y * 44., own * 9.)), SEEN(60.));
  float at_ = y * (1.1 + own) + own * 17., joint = abs(fract(at_ + .06 * sin(fine.x * 9.)) - .5) * 2., cut = mix(.8, smoothstep(.985, .95, joint), SEEN(26.)), step_ = hash3(vec3(floor(at_), own * 100., 2.));
  diffuseColor.rgb = mix(lower, diffuseColor.rgb, .25 + .5 * rough_ + .35 * step_) * (.8 + .4 * grain_) * mix(.35, 1., cut);
  height = cut * .005 + rough_ * .016 + grain_ * .003;
  // Pale crust under the edge of a top, weed at the foot and the wet the swell leaves over it.
  float salt = smoothstep(.55, .75, fibre(vec3(fine.x * 6., y * 2.2, own * 30.))) * .5; diffuseColor.rgb *= 1. + 1.1 * salt;
  float reach = .30 + .10 * sin(clock * .9 + own * 5.) + .16 * (rough_ - .5), damp = smoothstep(reach + .16, reach - .05, y);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.018, .030, .024), damp * .85); wet = damp * .8;
  // What the swell breaks into round its foot.
  float lace = knit(vec3(fine.x * 14., y * 16. - clock * .5, own * 20. + clock * .4)), foam = smoothstep(.13, .02, abs(y - reach * .35 + .10 * lace)) * smoothstep(.38, .7, lace); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .38, .48), foam * .8);
`;
const hash = (a: number, b: number): number => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/** The hole's roof over the water at a point of the cliff; under FLOOR where there is none. */
function roof(x: number, z: number): number {
  const in_ = clamp((FACE - z) / (FACE - DEEP)), w = WIDE * (1 - 0.2 * ramp(in_, 0.35, 1)), k = abs(x + 0.04) / w;
  return k >= 1 || z < DEEP ? -1 : FLOOR + (2.32 - 0.5 * in_) * (1 - k ** 3.2) ** 0.75;
}
/** How high the cliff stands: over the picture's edge on the right, and going down in steps to the sea on the left. */
const topAt = (x: number, z: number): number => {
  const down = mix(5.6, 0.35, ramp(-x, 1.0, 5.6)) + 0.75 * (hash(x * 3.1, z) - 0.5) - 0.55 * max(0, z - FACE);
  return max(0.12, down);
};

/** What is left of a column that stood before the face; 0 for none. */
const stump = (x: number, own: number): number => (abs(x) > 1.7 && own > 0.35 ? 0.06 + 0.42 * own * hash(x, 3) : 0);

/** One column, from `low` to `high`, with its six sides, its worn corners and its two ends. */
function column(heap: Heap, x: number, z: number, low: number, high: number, own: number, ends: readonly [under: boolean, over: boolean]): void {
  const rock: Stuff = { color: ["#554d6a", "#48405e", "#5e546f", "#423c5a"][Math.floor(own * 4)]!, under: "#1a1629", of: "ground", rough: 0.86 }, turn = 0.08 * (own - 0.5), lean = 0.012 * (own - 0.5);
  const ring = (u: number, r: number): readonly [number, number] => {
    const i = Math.round(u * 12) % 12, side = Math.floor(i / 2), a = (side * TAU) / 6 + turn, c = ((side + 1) * TAU) / 6 + turn, k = i % 2 === 0 ? 0.1 : 0.9;
    return [r * mix(sin(a), sin(c), k), r * mix(cos(a), cos(c), k)];
  };
  // The further from the lantern, the blacker: the night there has only its edges.
  const tone = (color: string) => (_u: number, _v: number, px: number, y: number): THREE.Color => new THREE.Color(color).multiplyScalar(mix(1, 0.1, ramp(sqrt(px * px + (y - 1.5) ** 2 * 0.8), 1.5, 3.8)));
  // The two sides it turns to the rock are never seen.
  heap.sheet(rock, 8, high - low > 2 ? 4 : 1, (u, v): V3 => { const [a, b] = ring((u * 8 + 8) / 12, R * 0.985), y = mix(high - 0.014, low + 0.014, v); return [x + a + lean * y, y, z + b]; }, (_x, y, _z, u) => [u * 0.7 + own * 9, y, own], false, tone(rock.color as string));
  const cap = (y: number, way: 1 | -1): void => {
    const out = way > 0 && abs(x) > WIDE, pale: Stuff = way > 0 ? { ...rock, color: out ? "#d9bccb" : "#7d6c74", under: out ? "#6d5668" : "#3d3340" } : rock;
    heap.sheet(pale, 12, 2, (u, v): V3 => { const [a, b] = ring(way > 0 ? u : 1 - u, R * [0.985, 0.93, 0][Math.round(v * 2)]!); return [x + a + lean * y, y + way * [-0.014, 0, 0.008][Math.round(v * 2)]!, z + b]; }, (px) => [px * 0.6 + own * 9, way > 0 ? 3 : y, own], true);
  };
  // Nor is the top of one that is higher than the eye: there the moon is on its worn edge alone.
  if (ends[1] && high < 1.6) cap(high, 1);
  else if (ends[1]) heap.sheet({ ...rock, color: "#d9bccb", under: "#6d5668", glow: 0.3 }, 8, 1, (u, v): V3 => { const [a, b] = ring((u * 8 + 8) / 12, R * mix(0.96, 1.0, v)), y = high + 0.012 - 0.05 * v; return [x + a + lean * y, y, z + b]; }, (px, y) => [px * 0.6 + own * 9, y, own]);
  if (ends[0]) cap(low, -1);
}
/** Each column of the rows from the face's own, 0, inward. */
function rows(from: number, to: number, each: (x: number, z: number, own: number) => void): void {
  const across = R * sqrt(3), deep = R * 1.5;
  for (let j = from; j <= to; j++) for (let i = -24; i <= 24; i++) { const x = (i + (abs(j) % 2) * 0.5) * across, z = FACE - j * deep; each(x, z, hash(i + 0.37, j + 0.71)); }
}
/** All of it follows its hole, which stands where the lantern does. */
const stands = (it: Making): THREE.Group => {
  const known = it.far.getObjectByName("cliff");
  if (known !== undefined) return known as THREE.Group;
  const g = new THREE.Group();
  g.name = "cliff";
  it.far.add(g);
  it.onFrame(({ plan }) => { g.position.x = at(plan.lamp); });
  return g;
};
const at = (x: number): number => (x * (5 - FACE)) / 5;

function face(it: Making): void {
  const heap = new Heap();
  rows(-1, 2, (x, z, own) => {
    const high = topAt(x, z) + (own - 0.5) * 0.3, r = roof(x, z);
    // Before the face only stumps stand, broken off at the foot of it.
    if (z > FACE + 0.1) { if (stump(x, own) > 0) column(heap, x, z, -0.5, stump(x, own), own, [false, true]); return; }
    // Behind the first of them the rest is only seen where that is low, or by the hole.
    if (r < FLOOR) { if (z > FACE - 0.1 || high < 4 || abs(x) < 2.8) column(heap, x, z, -0.5, high, own, [false, high < 5]); return; }
    column(heap, x, z, r + (own - 0.5) * 0.22, high, own, [true, false]);
    column(heap, x, z, -0.5, FLOOR + (own - 0.5) * 0.035 - (z > FACE - 0.1 ? 0.10 * hash(own, 5) : 0), own, [false, true]);
  });
  stands(it).add(heap.mesh(makeStuff(it.light, { ground: BASALT }), false));
}
function hollow(it: Making): void {
  const heap = new Heap();
  rows(3, 10, (x, z, own) => {
    const r = roof(x, z);
    if (r >= FLOOR) { column(heap, x, z, r + (own - 0.5) * 0.24, r + 0.8, own, [true, false]); column(heap, x, z, FLOOR - 0.4, FLOOR + (own - 0.5) * 0.03, own, [false, true]); }
    else if (abs(x) < 2.35) column(heap, x, z, FLOOR - 0.3, 3.4, own, [false, false]);
  });
  stands(it).add(heap.mesh(makeStuff(it.light, { ground: BASALT }), false));
}

const cotAt = (it: Making): void => cot(it, [-0.24, FLOOR, -1.62], [0, 0.2, 0], 0.76, ["#5a4a8c", "#b0603f", "#3f6f7c", "#cf9a4a", "#7c4568", "#38456f", "#c9b6a0", "#8c3f48"]);
const fire = (it: Making): void => stoveAt(it, [0.12, FLOOR, -2.5], 0.4);

/** The lantern on its chain, from the end of a spar wedged into the roof; and what lies about him. */
function lamp({ lamp: at_, light, hang, seats }: Making): void {
  const stuff = makeStuff(light), heap = new Heap(), all = new THREE.Group(), cage = new Heap(), down = 0.3;
  heap.limb({ color: "#6d5442", under: "#33241c", of: "wood", rough: 0.85 }, [[0.5, 0.42, -1.5], [0.46, 1.2, -1.42], [0.36, 1.95, -1.24], [0.16, 2.36, -0.86], [-0.05, 2.46, -0.5]], (t) => 0.066 - 0.034 * t, 40, 10, 0.12);
  cage.within([0, -down, 0]);
  lantern(cage);
  cage.within([0, 0, 0]);
  times(6, (i) => cage.add(new THREE.TorusGeometry(0.03, 0.0095, 6, 14).scale(0.72, 1.3, 1).rotateY(i % 2 === 0 ? 0 : PI / 2).translate(0, -down + 0.02 + i * 0.05, 0), THINGS.iron));
  const glass = lanternGlass(light.power, light.clock);
  glass.position.y = -down;
  all.add(cage.mesh(stuff, false), glass);
  hang([-0.05, 2.44, -0.5], down + FLAME_DOWN, all);
  // A folded blanket he sits on, at the very edge.
  heap.sheet({ color: "#8a3f4c", under: "#4f2130", of: "cloth", rough: 0.9 }, 24, 20, (u, v): V3 => { const y = FLOOR + 0.05 - 0.34 * ramp(v, 0.62, 1) ; return [-0.12 + mix(-0.3, 0.3, u) + 0.01 * sin(v * 9), y + 0.012 * sin(u * 11), mix(-1.35, -0.70, min(1, v * 1.35)) + 0.02 * sin(u * 14) * ramp(v, 0.7, 1)]; }, (_x, _y, _z, u, v) => [u * 0.6, v * 0.8, 0]);
  at_.add(heap.mesh(stuff));
  seated(seats.sits, at_, [-0.12, FLOOR + 0.42, -0.92], [0, 0.08, 0], 1.1);
}

const TOP = 0.86, K = 0.62;
function bench(it: Making): void {
  const { bench: b, light, seats } = it, heap = new Heap();
  b.scale.setScalar(K);
  b.position.y = FLOOR;
  b.position.z = -1.12;
  barrel(heap, -0.95, 0, -0.78, 0.3, TOP - 0.07, 0.4);
  // The other end of it lies on a stump that was left standing.
  heap.within([1.0, 0, -0.78]).stone({ color: "#5b4f63", under: "#2c2438", of: "stone", rough: 0.85 }, [0, 0.36, 0], 0.32, 0.42, 0.3, 5, 3).within([0, 0, 0]);
  const wood: Stuff = { color: "#8a6040", under: "#472a1b", of: "wood", rough: 0.7 };
  for (const [z, seed] of [[-0.95, 3], [-0.6, 6]] as const) heap.within([0.015 * (seed - 4), TOP - 0.035, z], [-PI / 2, 0, 0]).board({ ...wood, color: seed === 3 ? "#8f6440" : "#9b6f49" }, 2.8, 0.33, 0.07, seed);
  heap.within([0.06, TOP + 0.66, -1.0], [-0.17, -0.03, 0]).board({ color: "#6a4a3d", under: "#35221d", of: "wood", rough: 0.8 }, 2.2, 1.26, 0.05, 8).within([0, 0, 0]);
  tools(heap, TOP, "#c98a5a");
  b.add(heap.mesh(makeStuff(light)));
  seated(seats.works, b, [-0.62, TOP + 0.62, -0.34], [0.05, 0.8, 0], 1.4);
}
const silks = (it: Making): void => wings(it, [0.06, TOP + 0.67, -0.96], [-0.17, -0.03, 0], ["#3a1f5c", "#8a55b8", "#f0c9e6"]);

/** His own boat on her line, and the ladder down to her. */
function dinghy(it: Making): void {
  const { light, onFrame } = it, cliff = stands(it), heap = new Heap(), rungs = new Heap(), all = new THREE.Group(), pale: Stuff = { color: "#a98560", under: "#5a3f2b", of: "wood", rough: 0.7 }, N = 28;
  for (const way of [-1, 1] as const) times(4, (i) => heap.sheet({ ...pale, color: i === 3 ? "#7a3f4c" : i % 2 === 0 ? "#a98560" : "#997651" }, N, 2, (u, v): V3 => {
    const t = mix(-1, 1, u), b = 0.2 * (1 - abs(t) ** 2.4 * (t < 0 ? 1 : 0.45)), s = (i + 1 - v) / 4, rail = 0.17 + 0.1 * t * t;
    return [t * 0.55, mix(-0.07, rail, s ** 1.3), way * (b * sqrt(s) + 0.006 * (1 - v))];
  }, (x, y, _z) => [x, y, i]));
  heap.sheet(pale, 12, 4, (u, v): V3 => { const t = mix(-0.85, 0.95, u); return [t * 0.55, 0.0, mix(-1, 1, v) * 0.15 * (1 - abs(t) ** 2.4)]; }, (x, _y, z) => [x, z, 0]);
  for (const x of [-0.2, 0.18]) heap.within([x, 0.12, 0], [-PI / 2, 0, PI / 2]).board(pale, 0.36, 0.09, 0.02, x * 9);
  heap.within([0, 0, 0]).limb(pale, [[-0.42, 0.2, 0.05], [0.0, 0.17, 0.08], [0.5, 0.26, 0.05]], 0.012, 12, 6);
  heap.sheet(pale, 2, 6, (u, v): V3 => [-0.42 - 0.18 * (1 - u), 0.2 + 0.012 * sin(v * PI), 0.05 + mix(-0.045, 0.045, v)], (x, _y, z) => [x, z, 2]);
  all.add(heap.mesh(makeStuff(light)));
  const lx = 1.18, foot: V3 = [lx + 0.06, -0.1, FACE + 0.52], head: V3 = [lx, FLOOR + 0.28, FACE + 0.2];
  for (const s of [-0.1, 0.1]) rungs.limb(pale, [[foot[0] + s, foot[1], foot[2]], [mix(foot[0], head[0], 0.5) + s, mix(foot[1], head[1], 0.5), mix(foot[2], head[2], 0.5)], [head[0] + s, head[1], head[2]]], 0.018, 8, 7, 0.08);
  times(5, (i) => { const k = (i + 0.7) / 5.4, x = mix(foot[0], head[0], k), y = mix(foot[1], head[1], k), z = mix(foot[2], head[2], k); rungs.limb(pale, [[x - 0.13, y + 0.004, z + 0.015], [x, y, z + 0.018], [x + 0.13, y - 0.004, z + 0.015]], 0.013, 4, 6); });
  cliff.add(all, rungs.mesh(makeStuff(light)));
  onFrame(({ time }) => { all.position.set(lx + 0.62, 0.03 + 0.03 * sin(time * 0.9), FACE + 0.72); all.rotation.set(0.05 * sin(time * 1.13 + 1), 0.22 + 0.04 * sin(time * 0.4), 0.04 * sin(time * 0.83)); });
}

/** Gulls that have the ledges, and two that are never still. */
function gulls(it: Making): void {
  /** The middle of the top of the column of the face that is nearest to `x`. */
  const perch = (x: number, row: number): V3 => { let best: V3 = [9, 0, 0]; rows(row, row, (cx, cz, own) => { if (abs(cx - x) < abs(best[0] - x) && (row === 0 || stump(cx, own) > 0)) best = [cx, row === 0 ? topAt(cx, cz) + (own - 0.5) * 0.3 : stump(cx, own), cz]; }); return best; };
  const { light, onFrame } = it, cliff = stands(it), white: Stuff = { color: "#cfc6d6", under: "#8d84a0", rough: 0.8, glow: 0.16 }, dark: Stuff = { color: "#3a3448", rough: 0.8 }, still = new Heap();
  for (const [x, row, way] of [[-4.3, 0, 1], [-4.9, 0, -1], [2.75, -1, -1]] as const) still.within(perch(x, row), [0, way * 0.9 + (way < 0 ? PI : 0), 0], 1.05).ball(white, [0, 0.09, 0], 0.13, 0.068, 0.07, 14).ball(white, [0.12, 0.18, 0], 0.045, 0.045, 0.042, 12).limb(white, [[0.07, 0.1, 0], [0.11, 0.16, 0]], 0.036, 4, 8).ball(dark, [-0.09, 0.115, 0], 0.13, 0.03, 0.062, 12).limb({ color: "#d8963f", rough: 0.6 }, [[0.155, 0.178, 0], [0.205, 0.165, 0]], (t) => 0.012 - 0.008 * t, 3, 6);
  still.within([0, 0, 0]);
  cliff.add(still.mesh(makeStuff(light), false));
  const wing = new Heap(), body = new Heap();
  wing.sheet(white, 8, 3, (u, v): V3 => [0.42 * u, 0.09 * sin(u * PI * 0.8), (v - 0.5) * 0.15 * (1 - u ** 2) - 0.09 * u * u], undefined, false, (u) => (u > 0.75 ? "#3a3448" : "#cfc6d6"));
  body.ball(white, [0, 0, 0], 0.035, 0.032, 0.11, 12);
  const stuff = makeStuff(light), a = wing.mesh(stuff, false), b = body.mesh(stuff, false), birds = [0, 1].map(() => { const g = new THREE.Group(), l = a.clone(), r = a.clone(); r.scale.x = -1; g.add(b.clone(), l, r); it.far.add(g); return { g, l, r }; });
  onFrame(({ time, half }) => birds.forEach(({ g, l, r }, i) => {
    const t = time * (0.17 + 0.05 * i) + i * 2.4, flap = 0.35 * sin(time * (5.2 + i)) * ramp(sin(time * 0.7 + i * 2), -0.2, 0.5) + 0.12;
    g.position.set(-half * 0.62 + (1.3 + 0.5 * i) * cos(t), 2.55 + 0.35 * i + 0.25 * sin(t * 1.7), -2.6 + 1.1 * sin(t));
    g.rotation.set(-0.35, -t + (i === 0 ? 0 : 0.2), 0.35, "YXZ");
    l.rotation.z = flap; r.rotation.z = -flap;
  }));
}
/** Rocks the swell breaks on, before the foot of it. */
function rocks(it: Making): void {
  const heap = new Heap();
  for (const [x, z, r] of [[-3.0, 0.2, 0.34], [-2.55, 0.42, 0.18], [2.7, 0.3, 0.36], [3.3, 0.15, 0.5], [-4.6, -0.2, 0.42]] as const) heap.stone({ color: "#4a4055", under: "#1f1929", of: "stone", rough: 0.6 }, [x, -0.02, z], r * 1.3, r * 0.6, r * 0.8, x * 2 + 1, 3);
  stands(it).add(heap.mesh(makeStuff(it.light)));
}

export const cliff = (): Cove => ({
  skies: { zenith: "#05040f", upper: "#1b1138", haze: "#6a3358", moon: "#ffd3a6", at: [-3.4, 1.5], size: 0.42, shine: 0.85, deep: "#07050f", swell: 0.09, stars: 1.1, band: 1, cloud: [0.56, 0.9], fog: 0.4, shore: [0.06, 1] },
  water: -1.06,
  moon: { color: "#e6b2d0", way: [-0.88, 0.42, -0.1], shine: 1.0 }, over: "#5a4490", under: "#120a1c", dim: 0.3, along: 1, spill: [3.6, 0.6],
  depths: [FACE, FACE, FACE],
  pieces: [face, hollow, cotAt, fire, lamp, bench, silks, dinghy, gulls, rocks, (it) => ridges(it, [[-70, 3.2, "#3a2348", -80, -6]])],
});
