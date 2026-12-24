// The trading boat herself: her tarred side with its laid planks, the rail worn pale, the deck, the hold with straw to its
// edge, her masts, shrouds and rolled sail, and what lies about on her. All of it stands still in `she`.

import * as THREE from "three";
import type { Making } from "./shop.ts";
import type { Stuff, V3 } from "./cove-stuff.ts";
import { Heap, PI, TAU, abs, clamp, cos, hypot, max, min, mix, ramp, sin, times } from "./cove-stuff.ts";
import { THINGS } from "./cove-things.ts";
import { HOLD, ROUND, deckEnds, deckHigh, farRail, long, nearRail, on, side } from "./shop-plan.ts";

const TAR: Stuff = { color: "#3a2c36", under: "#120d18", of: "wood", rough: 0.55 };
const DECK: Stuff = { color: "#a87c50", under: "#432a1c", of: "wood", rough: 0.92 };
const WORN: Stuff = { color: "#a07a58", under: "#4a3024", of: "wood", rough: 0.6 };
const SPAR: Stuff = { color: "#6d5040", under: "#2c1c1a", of: "wood", rough: 0.6 };
export const ROPE = THINGS.rope;

const STRAKES = 9;
/** Her near side: planks laid over one another from her foot up, each standing out over the one under it. */
export function sideOf({ wet, stuff }: Making): void {
  const heap = new Heap(), tones = ["#40303a", "#352832", "#3d2e39", "#33262f", "#3b2c35"];
  times(STRAKES, (i) => {
    const top = i / STRAKES, low = min(1, (i + 1) / STRAKES + 0.018), s: Stuff = i === 1 ? { color: "#5d3230", under: "#1d1118", of: "wood", rough: 0.6 } : { ...TAR, color: tones[i % 5]! };
    const grain = (_x: number, _y: number, _z: number, u: number, v: number): V3 => [u * 9.6 + i * 3.7, v * 0.2 + i * 1.7, 0.3];
    heap.sheet(s, 72, 2, (u, v) => side(u, mix(top, low, v), 0.012 + 0.036 * v), grain);
    heap.sheet(s, 72, 1, (u, v) => side(u, low, 0.048 * (1 - v)), (_x, _y, _z, u, v) => [u * 9.6 + i * 3.7, v * 0.04 + i, 0.3]);
    // Where one length of plank ends and the next begins, and the heads of the bolts.
    for (const k of [0.13, 0.31, 0.5, 0.68, 0.86]) {
      const u = k + 0.05 * sin(i * 2.7 + k * 9), at = (v: number, by: number): V3 => side(u + by, mix(top + 0.01, low - 0.006, v), 0.018 + 0.034 * v);
      heap.sheet({ color: "#0b0710", rough: 1 }, 1, 2, (a, v) => { const [x, y, z] = at(v, 0); return [x + (a - 0.5) * 0.012, y, z + 0.003]; });
      for (const by of [-0.007, 0.007]) for (const v of [0.3, 0.72]) { const [x, y, z] = at(v, by); heap.add(new THREE.CircleGeometry(0.012, 6).rotateX(-0.3).translate(x, y, z + 0.006), THINGS.iron); }
    }
  });
  // A wale under the rail, and her stem.
  heap.limb({ ...WORN, color: "#5f4538" }, Array.from({ length: 25 }, (_, i) => side(i / 24, 0.115, 0.06)), 0.035, 72, 6);
  const post = (u: number, by: number, from: V3): Heap => heap.limb({ ...WORN, color: "#6b4f42" }, [from, ...[0.02, 0.25, 0.5, 0.75, 1].map((s) => side(u, s, by))], (t) => 0.085 - 0.03 * t, 26, 8);
  post(0.0015, 0.01, on(10, 462, -1.36));
  post(0.998, 0.012, on(1705, 519, -0.62));
  wet.add(heap.mesh(stuff.plain, false));
}

/** Where the water laps at her: a little foam along her side, that comes and goes. */
export function laps({ wet, light }: Making): void {
  const at: number[] = [], q: number[] = [], index: number[] = [], N = 90;
  times(N + 1, (i) => {
    const u = i / N, high = side(u, 0)[1], low = side(u, 1)[1], [x, , z] = side(u, high / (high - low), 0.03), [x1, , z1] = side(min(1, u + 0.01), high / (high - low), 0.03), [x0, , z0] = side(max(0, u - 0.01), high / (high - low), 0.03), long = hypot(x1 - x0, z1 - z0);
    for (const out of [-0.02, 0.19]) at.push(x - ((z1 - z0) / long) * out, 0.012, z + ((x1 - x0) / long) * out);
    q.push(u * 9.4, 0, u * 9.4, 1);
    if (i < N) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); g.setAttribute("q", new THREE.Float32BufferAttribute(q, 2)); g.setIndex(index);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { clock: light.clock, tint: light.moon }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: "attribute vec2 q; varying vec2 p; void main() { p = q; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: /* glsl */ `uniform float clock; uniform vec3 tint; varying vec2 p;
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
      void main() {
        float reach = .30 + .34 * n(vec2(p.x * 1.6 - clock * .25, clock * .35)) + .16 * n(vec2(p.x * 7., clock * .8));
        float line = smoothstep(reach + .10, reach, p.y) * smoothstep(reach - .30, reach - .04, p.y), old = smoothstep(.45, .8, n(vec2(p.x * 9. - clock * .2, p.y * 3. + clock * .3))) * smoothstep(reach + .5, reach, p.y) * .4;
        gl_FragColor = vec4(mix(vec3(.42, .50, .60), tint, .35), min(1., line * .62 + old) * (1. - p.y));
        #include <colorspace_fragment>
      }`,
  }));
  m.renderOrder = 6;
  wet.add(m);
}

/** The rail all round her, broad and worn pale by whoever leans on it. */
export function rails({ she, stuff }: Making): void {
  const heap = new Heap(), cap = (at: readonly V3[], broad: number, high: number, rows: number, s: Stuff): void => {
    const curve = new THREE.CatmullRomCurve3(at.map((p) => new THREE.Vector3(...p))), up = new THREE.Vector3(0, 1, 0), mid = Array.from({ length: rows + 1 }, (_, i) => ({ p: curve.getPointAt(i / rows), out: curve.getTangentAt(i / rows).cross(up).normalize() }));
    // A flat board with its edges rounded off.
    heap.sheet(s, 10, rows, (u, v) => { const a = u * TAU, { p, out } = mid[Math.round(v * rows)]!, x = Math.sign(cos(a)) * abs(cos(a)) ** 0.45 * broad, y = Math.sign(sin(a)) * abs(sin(a)) ** 0.6 * high; return [p.x + out.x * x, p.y + y, p.z + out.z * x]; }, (_x, _y, _z, u, v) => [v * curve.getLength(), abs(u - 0.5) * 0.4, 0.2], true);
  };
  const near = Array.from({ length: 49 }, (_, i) => nearRail(i / 48)), far = Array.from({ length: 33 }, (_, i) => farRail(1 - i / 32));
  cap([...near, ...ROUND.slice(1, 4)], 0.085, 0.036, 110, WORN);
  cap([...ROUND.slice(3, 4), ...far], 0.075, 0.034, 60, { ...WORN, color: "#87664c" });
  // Her far side from within, and the posts that hold its rail.
  heap.sheet({ ...DECK, color: "#523a30" }, 60, 3, (u, v) => { const [x, y, z] = farRail(u); return [x, mix(y, deckHigh(x, z) - 0.05, v), z + 0.05 * v]; }, (_x, _y, _z, u, v) => [u * 9, v * 0.4, 0.4]);
  heap.sheet({ ...DECK, color: "#523a30" }, 20, 3, (u, v) => { const p = new THREE.CatmullRomCurve3(ROUND.map((q) => new THREE.Vector3(...q))).getPoint(u); return [p.x - 0.03, mix(p.y, deckHigh(p.x, p.z) - 0.05, v), p.z]; }, (_x, _y, _z, u, v) => [u * 3, v * 0.4, 0.4]);
  times(15, (i) => { const [x, y, z] = farRail(0.03 + i * 0.066), low = deckHigh(x, z) - 0.03; heap.within([x, (y + low) / 2, z + 0.05]).add(new THREE.BoxGeometry(0.075, y - low, 0.07), WORN, (px, py, pz) => [py, px, pz]); });
  heap.within([0, 0, 0]);
  she.add(heap.mesh(stuff.plain, false));
}

/** Her deck, in boards along her, with the mouth of the hold left out of it. */
export function deck({ she, stuff, roll }: Making): void {
  const heap = new Heap(), BOARDS = 17, z = (i: number): number => mix(-0.02, -2.68, i / BOARDS);
  type Edge = (at: number) => number;
  const laid = (i: number, from: Edge, to: Edge, n: number): void => {
    const color = new THREE.Color(DECK.color).multiplyScalar(mix(0.84, 1.12, roll())), seam = color.clone().multiplyScalar(0.2), y = (x: number, at: number): number => deckHigh(x, at), across = (u: number, at: number): number => mix(from(at), to(at), u);
    // Dark at both its edges, and with a strip under the far one: seen so flat, a gap between two would be a row of dashes.
    heap.sheet({ ...DECK, color: seam }, n, 1, (u, v) => { const at = z(i + 1) + mix(-0.04, 0.04, v), x = across(u, at); return [x, y(x, at) - 0.012, at]; });
    heap.sheet({ ...DECK, color }, n, 3, (u, v) => { const at = mix(z(i + 1), z(i), [0, 0.12, 0.9, 1][Math.round(v * 3)]!), x = across(u, at); return [x, y(x, at), at]; }, (x, _y, at) => [x + i * 3.1, at + i, 0.2], false, (_u, v) => (v < 0.1 || v > 0.9 ? seam : color));
  };
  const bow: Edge = (at) => deckEnds(at)[0] + 0.03, stern: Edge = (at) => deckEnds(at)[1] - 0.03;
  times(BOARDS, (i) => {
    const mid = (z(i) + z(i + 1)) / 2;
    if (mid < HOLD.z0 && mid > HOLD.z1) { laid(i, bow, () => HOLD.x0, 7); laid(i, () => HOLD.x1, stern, 9); } else laid(i, bow, stern, 26);
  });
  she.add(heap.mesh(stuff.deck, false));
}

/** The hold: its raised edge, its walls, and the straw it is filled with, up to the feet of what is for sale. */
export function hold({ she, stuff, roll }: Making): void {
  const heap = new Heap(), { x0, x1, z0, z1 } = HOLD, y = (x: number, z: number): number => deckHigh(x, z), edge: Stuff = { ...WORN, color: "#94694a" }, D = 0.62;
  const beam = (from: V3, to: V3, r: number): void => { const n = 26; heap.sheet(edge, 8, n, (u, v) => { const a = u * TAU + PI / 4, k = 1 / max(abs(cos(a)), abs(sin(a))) ** 0.8, along = hypot(to[0] - from[0], to[2] - from[2]), ox = (to[2] - from[2]) / along, oz = -(to[0] - from[0]) / along, x = mix(from[0], to[0], v), z = mix(from[2], to[2], v); return [x + ox * r * k * cos(a), y(x, z) + 0.05 + 0.075 * k * sin(a), z + oz * r * k * cos(a)]; }, (_x, _y, _z, u, v) => [v * 6, u * 0.4, 0.3], true); };
  beam([x0, 0, z1], [x1, 0, z1], 0.05); beam([x0, 0, z0], [x0, 0, z1], 0.06); beam([x1, 0, z1], [x1, 0, z0], 0.06); beam([x1, 0, z0], [x0, 0, z0], 0.045);
  const wall: Stuff = { color: "#4d3529", under: "#1a1013", of: "wood", rough: 0.8 };
  times(3, (i) => heap.sheet({ ...wall, color: ["#553a2c", "#48312a", "#523829"][i]! }, 40, 1, (u, v) => { const x = mix(x0, x1, u); return [x, y(x, z1) - mix(i, i + 1, v) * (D / 3), z1 + 0.012 * i]; }, (_x, _y, _z, u, v) => [u * 6 + i * 2, v * 0.2 + i, 0.3]));
  for (const x of [x0, x1]) heap.sheet(wall, 8, 1, (u, v) => { const z = mix(z0, z1, u); return [x, y(x, z) - v * D, z]; }, (_x, _y, _z, u, v) => [u * 2, v * 0.6, 0.3]);
  times(9, (i) => { const x = mix(x0, x1, (i + 0.5) / 9); heap.limb({ ...WORN, color: "#6d4d39" }, [[x, y(x, z1), z1 + 0.04], [x + 0.01, y(x, z1) - 0.3, z1 + 0.05], [x + 0.03, y(x, z1) - 0.6, z1 + 0.1]], 0.036, 6, 6); });
  she.add(heap.mesh(stuff.plain));

  // The straw: a bed of it, and single stalks over that, which catch the light one by one.
  const straw = new Heap(), nests = [470, 790, 1110].map((px) => on(px, 632, -0.42));
  const bed = (x: number, z: number): number => {
    const v = clamp((z0 - z) / (z0 - z1)), rise = mix(-0.05, -0.2, v ** 0.8) + 0.05 * sin(x * 2.3 + z * 2) + 0.035 * sin(x * 5.1 - z * 3.7) + 0.02 * sin(x * 11 + z * 7);
    let dent = 0;
    for (const [nx, , nz] of nests) dent += 0.05 * Math.exp(-(((x - nx) / 0.42) ** 2 + ((z - nz) / 0.2) ** 2));
    return y(x, z) + rise * ramp(v, -0.1, 0.12) - dent - 0.04;
  };
  straw.sheet({ color: "#8f6428", under: "#2c1a0e", of: "ground", rough: 1 }, 80, 22, (u, v) => { const x = mix(x0, x1, u), z = mix(z1, z0, v); return [x, bed(x, z), z]; }, (x, _y, z) => [x, z, 0]);
  const at: number[] = [], out: number[] = [], index: number[] = [], uv: number[] = [], N = 2300;
  times(N, () => {
    const x = mix(x0 + 0.05, x1 - 0.05, roll()), z = mix(z1 + 0.04, z0 - 0.02, roll() ** 0.8), a = roll() * TAU, l = mix(0.08, 0.24, roll()), w = 0.0075, lift = mix(0, 0.09, roll() ** 3), dx = cos(a) * l, dz = sin(a) * l * 0.8, first = at.length / 3, bend = mix(0, 0.03, roll()), high = 0.012 + 0.02 * roll();
    for (const [k, h] of [[0, 0], [0.5, bend], [1, lift]] as const) for (const s of [-1, 1]) { const px = x + dx * k, pz = z + dz * k; at.push(px - (sin(a) * w + 0) * s, bed(min(x1, max(x0, px)), min(z0, max(z1, pz))) + high + h, pz + (abs(cos(a)) * w + 0.004) * s); out.push(0.25 * sin(a), 0.9, 0.35); uv.push(k, s); }
    index.push(first, first + 1, first + 2, first + 1, first + 3, first + 2, first + 2, first + 3, first + 4, first + 3, first + 5, first + 4);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(out, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(index);
  let n = 0, tone = new THREE.Color();
  straw.add(g, { color: "#d9ab5e", rough: 0.75, metal: 0 }, undefined, () => { if (n++ % 6 === 0) tone = new THREE.Color(["#e3b768", "#c79a52", "#f0cf8a", "#b08243", "#d6a95c"][Math.floor(roll() * 5)]!); return tone; });
  she.add(straw.mesh(stuff.straw, false));
}

/** Her two masts, what holds them up, her sail rolled on its spar, and the line the cards hang on. */
export function rig({ she, stuff }: Making): void {
  const heap = new Heap(), iron = THINGS.iron;
  const mast = (px: number, z: number, w: number): void => {
    const [x, , ] = on(px, 78, z), r = long(w, z) / 2, low = deckHigh(x, z), top = 5.6;
    heap.limb(SPAR, [[x, low - 0.02, z], [x, 1.8, z], [x, 3.6, z], [x, top, z]], (t) => r * (1.06 - 0.3 * t), 26, 14, 0.02);
    for (const y of [low + 0.03, 2.35, 3.5]) heap.turned(iron, [[r * 1.02, -0.04], [r * 1.16, -0.035], [r * 1.16, 0.035], [r * 1.0, 0.04]], x, y, z, 16);
    // The line's end, taken three times round.
    const tie = on(px, 80, z)[1];
    times(4, (i) => heap.limb(ROPE, Array.from({ length: 13 }, (_, k): V3 => { const a = (k / 12) * TAU; return [x + (r + 0.012) * cos(a), tie - i * 0.036 + 0.012 * sin(a), z + (r + 0.012) * sin(a)]; }), 0.018, 18, 6));
    heap.rope(ROPE, [[x + (px < 800 ? -1 : 1) * r, tie - 0.08, z + 0.05], [x + (px < 800 ? -1.7 : 1.7) * r, tie - 0.32, z + 0.08], [x + (px < 800 ? -1.2 : 1.4) * r, tie - 0.62, z + 0.07]], 0.013);
  };
  mast(74, -0.55, 27); mast(1398, -0.6, 36);
  // Shrouds from the mainmast to her stern, with a ladder between, and stays to the far rail.
  const top: V3 = [on(1398, 78, -0.6)[0], 5.2, -0.62], stay = (to: V3, r: number, color = "#2a2026"): Heap => heap.limb({ color, of: "wool", rough: 1 }, [top, [(top[0] + to[0]) / 2, (top[1] + to[1]) / 2 - 0.02, (top[2] + to[2]) / 2], to], r, 6, 5);
  const feet: V3[] = [on(1462, 588, -0.42), on(1504, 580, -0.46)].map(([x, y, z]) => [x, y + 0.02, z]);
  feet.forEach((f) => stay(f, 0.014));
  times(9, (i) => { const t = 0.22 + i * 0.082, p = feet.map((f): V3 => [mix(top[0], f[0], t), mix(top[1], f[1], t), mix(top[2], f[2], t)]), [a, b] = [p[0]!, p[1]!]; heap.limb({ color: "#3a2c2a", of: "wool", rough: 1 }, [[a[0] - 0.03, a[1], a[2]], [(a[0] + b[0]) / 2, a[1] - 0.012, a[2]], [b[0] + 0.03, b[1], b[2]]], 0.009, 4, 5); });
  stay(on(1580, 478, -2.62), 0.01); stay(on(1190, 496, -2.6), 0.012); stay(on(1246, 492, -2.6), 0.012);
  const fore: V3 = [on(74, 78, -0.55)[0], 5.2, -0.57];
  for (const to of [on(26, 498, -1.35), on(206, 494, -2.3), on(262, 496, -2.4)]) heap.limb({ color: "#2a2026", of: "wool", rough: 1 }, [fore, [(fore[0] + to[0]) / 2, (fore[1] + to[1]) / 2, (fore[2] + to[2]) / 2], to], 0.012, 6, 5);
  // The sail, rolled up on its spar and tied.
  const from = on(1412, 226, -0.85), to = on(1716, 140, -1.35), at = (t: number): V3 => [mix(from[0], to[0], t), mix(from[1], to[1], t), mix(from[2], to[2], t)];
  heap.limb(SPAR, [at(-0.05), at(0.5), at(1.12)], (t) => 0.05 - 0.018 * t, 14, 8);
  const TIES = 7, fat = (t: number): number => (0.05 + 0.13 * sin(PI * min(1, 0.1 + t * 0.92)) ** 0.7) * (1 - 0.34 * Math.exp(-(((0.5 - abs(((t * TIES) % 1) - 0.5)) / 0.16) ** 2)));
  heap.sheet({ color: "#8f97a6", under: "#4a5064", of: "cloth", rough: 0.95, thin: 0.12 }, 22, 84, (u, v) => { const a = u * TAU, r = fat(v) * (1 + 0.1 * sin(a * 5 + v * 9) + 0.06 * sin(a * 9 - v * 31)), [x, y, z] = at(v); return [x + 0.02 * sin(v * 40), y - 0.07 - 0.05 * sin(PI * v) + r * 1.1 * sin(a), z + r * cos(a)]; }, (_x, _y, _z, u, v) => [v * 2.4, u * 0.8, 0], true);
  times(TIES + 1, (i) => { const t = min(0.985, max(0.02, i / TIES)), [x, y, z] = at(t), r = fat(t) + 0.012; heap.limb(ROPE, Array.from({ length: 11 }, (_, k): V3 => { const a = (k / 10) * TAU; return [x, y - 0.07 - 0.05 * sin(PI * t) + r * 1.12 * sin(a), z + r * cos(a)]; }), 0.014, 14, 5); });
  she.add(heap.mesh(stuff.plain));
}

/** What lies about on her, and hangs over her side. */
export function gear({ she, stuff }: Making): void {
  const heap = new Heap(), { iron } = THINGS;
  // Bitts and a coil in her bow.
  for (const [px, z] of [[150, -0.75], [196, -0.72]] as const) { const x = on(px, 540, z)[0], y = deckHigh(x, z); heap.turned({ ...WORN, color: "#6f5140" }, [[0.06, 0], [0.056, 0.3], [0.07, 0.31], [0.07, 0.38], [0, 0.4]], x, y, z, 12); }
  { const a = on(140, 540, -0.74), b = on(208, 540, -0.72), y = deckHigh(a[0], -0.74) + 0.2; heap.limb({ ...WORN, color: "#6f5140" }, [[a[0], y, -0.74], [b[0], y, -0.72]], 0.036, 4, 8); }
  { const [x, , z] = on(236, 560, -0.95), y = deckHigh(x, z); times(5, (i) => heap.rope(ROPE, Array.from({ length: 17 }, (_, k): V3 => { const a = (k / 16) * TAU + i, r = 0.2 - 0.012 * i; return [x + r * cos(a), y + 0.03 + i * 0.045, z + r * sin(a)]; }), 0.026, 34)); }
  // Old rope fenders over her side.
  for (const [px, high] of [[1256, 0.46], [1690, 0.4]] as const) {
    const u = (px - 22) / 1680, a = side(u, 0, 0.06), b = side(u, 0.24, 0.13);
    heap.rope(ROPE, [[a[0], a[1] + 0.04, a[2] - 0.05], [a[0], a[1] + 0.04, a[2] + 0.02], [b[0], b[1], b[2]]], 0.014);
    heap.limb({ ...ROPE, color: "#a08a66" }, [[b[0], b[1], b[2]], [b[0], b[1] - high * 0.5, b[2]], [b[0], b[1] - high, b[2] - 0.01]], (t) => 0.085 * (0.55 + 0.45 * sin(PI * min(1, 0.12 + t * 0.8))) * (1 + 0.07 * sin(t * 62)), 44, 12);
  }
  // Iron plates over old wounds.
  for (const [px, s, w, turn] of [[384, 0.79, 0.52, 0.02], [1232, 0.74, 0.6, -0.04]] as const) {
    const [x, y, z] = side((px - 22) / 1680, s, 0.075);
    heap.within([x, y, z], [0.42, 0, turn]).add(new THREE.BoxGeometry(w, 0.19, 0.012), { ...iron, color: "#3d3640", rough: 0.6 });
    for (const [a, b] of [[-0.44, 0.34], [0.44, 0.34], [-0.44, -0.34], [0.44, -0.34], [0, 0.34], [0, -0.34]] as const) heap.ball(iron, [a * w, b * 0.19, 0.01], 0.014, 0.014, 0.01, 6);
  }
  heap.within([0, 0, 0]);
  // What was her name, in what is left of its paint.
  const paint: Stuff = { color: "#8d93a4", rough: 0.9 }, letters: readonly (readonly (readonly [number, number])[])[][] = [
    [[[0, 0], [0, 1]], [[0, 1], [0.5, 0.92], [0.55, 0.62], [0, 0.5]]], [[[0, 1], [0, 0], [0.5, 0.02]]], [[[0, 0], [0.32, 1], [0.62, 0]], [[0.12, 0.36], [0.5, 0.36]]], [[[0, 0], [0, 1]]], [[[0.55, 0.9], [0.1, 0.95], [0, 0.45], [0.15, 0.02], [0.55, 0.1]]], [[[0.5, 1], [0, 1], [0, 0], [0.5, 0]], [[0, 0.52], [0.38, 0.52]]],
  ];
  letters.forEach((letter, i) => { for (const line of letter) heap.limb(paint, line.map(([a, b]): V3 => side((1412 + i * 27 + a * 20 - 22) / 1680, 0.79 - b * 0.085 - i * 0.004, 0.052)), 0.0075, 8, 4); });
  she.add(heap.mesh(stuff.plain, false));
}
