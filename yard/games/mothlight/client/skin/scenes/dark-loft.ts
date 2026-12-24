// The Choir Loft: inside the drowned nave. The choir stands in its stalls, row over row, hooded and singing, the moon in
// the windows behind it; one place is empty, with its linen folded ready in it, and Pip's lantern is what lights it.

import * as THREE from "three";
import { LIGHT } from "../night.ts";
import type { Pose, V3 } from "../poses.ts";
import { POSES } from "../poses.ts";
import { shafts } from "./cove-air.ts";
import { COURSES, pillar, tracery, wall } from "./cove-choir.ts";
import { Heap, PI, TAU, abs, cos, exp, max, min, mix, ramp, sin, sqrt, times } from "./cove-stuff.ts";
import type { Stuff } from "./cove-stuff.ts";
import type { Making, Scene } from "./scene.ts";

/** The stalls stand round a middle before them, each row further back and higher than the one before it. */
const MID = { x: 0.05, z: 2.35 };
const ROWS = [{ r: 3.25, y: 0.3, step: 0.192 }, { r: 4.1, y: 0.9, step: 0.166 }, { r: 4.95, y: 1.5, step: 0.147 }] as const;
const at = (r: number, a: number, y = 0): V3 => [MID.x + r * sin(a), y, MID.z - r * cos(a)];
/** Where the empty place is, round the front row, and half as wide as it is. */
const EMPTY = 0.185, GAP = 0.105;
const FROM = -1.2, TO = 1.95;
/** Behind the boards all of it goes dark. */
const shade = (x: number): number => mix(1, 0.05, ramp(x, 1.5, 3.0));
/** The hoods: where each stands, and how far along the song it is. */
type Hood = { readonly at: V3; readonly turn: number; readonly tall: number; readonly row: number; readonly lag: number };
const HOODS: readonly Hood[] = ROWS.flatMap(({ r, y, step }, row) => {
  const out: Hood[] = [], shift = row === 1 ? 0.5 : row === 2 ? 0.2 : 0;
  for (let k = -9; k < 9; k++) { const a = EMPTY + (k + shift) * step; if (a < FROM + 0.12 || a > 0.98 || (row === 0 && k === 0)) continue; const n = out.length + row * 5; out.push({ at: at(r + 0.06 * sin(n * 2.7), a, y), turn: -a, tall: 1 + 0.07 * sin(n * 1.9 + row), row, lag: n * 0.43 + row }); }
  return out;
});

const WOOD: Stuff = { color: "#6b5a72", under: "#2c2238", of: "wood", rough: 0.62 };
/** One row's front: a carved desk they stand behind, in bays, and the step it stands on. The water shows the first, and what is behind it is made with less. */
const stalls = (row: 0 | 1 | 2) => ({ put }: Making): void => {
  const heap = new Heap(), { r, y } = ROWS[row], front = r - 0.34, top = y + 0.47, tones = [1, 0.8, 0.66][row]!, wood: Stuff = { ...WOOD, color: new THREE.Color(WOOD.color).multiplyScalar(tones) }, pale: Stuff = { ...wood, color: new THREE.Color("#8d7a8c").multiplyScalar(tones) };
  const bays = (a0: number, a1: number) => {
    const n = max(1, Math.round((a1 - a0) / 0.105)), fine = row === 0 ? 3 : 2, on = (a: number, y_: number, out: number): V3 => at(front - out, a, y_);
    heap.sheet(wood, n * fine, 1, (u, v) => on(mix(a0, a1, u), mix(top, y - 0.34, v), 0), (_x, _y, _z, u, v) => [v * 0.9 + 3, u * (a1 - a0) * front, 0.2], false, (_u, _v, x) => new THREE.Color(wood.color).multiplyScalar(shade(x)));
    // The rail over it, broad enough for a book, and a foot under it.
    for (const [h, w, d] of [[top, 0.075, 0.03], [top - 0.075, 0.03, 0.016], [y - 0.28, 0.05, 0.03]] as const) heap.sheet(pale, n * fine, fine + 2, (u, v) => { const c = v * TAU; return on(mix(a0, a1, u), h + d * sin(c), 0.03 + w * cos(c)); }, (_x, _y, _z, u, v) => [u * (a1 - a0) * front, v * 0.1, 0.4], true, (_u, _v, x) => new THREE.Color(pale.color).multiplyScalar(shade(x)));
    times(n, (i) => {
      const a = mix(a0, a1, (i + 0.5) / n), carved: Stuff = { ...pale, color: new THREE.Color(pale.color).multiplyScalar(shade(on(a, 0, 0)[0])) }, w = ((a1 - a0) / n) * 0.40, low = y - 0.23, spring = top - 0.26, high = top - 0.12;
      const arch = (k: number): V3 => { const q = abs(k), h = q > 0.62 ? mix(spring, low, (q - 0.62) / 0.38) : spring + (high - spring) * sqrt(max(0, 1 - (q / 0.62) ** 1.8)); return on(a + w * (q > 0.62 ? 1 : (q / 0.62) ** 0.8) * Math.sign(k), h, 0.018); };
      heap.limb(carved, Array.from({ length: 13 }, (_, j) => arch(-1 + j / 6)), 0.013, row === 0 ? 14 : 12, row === 0 ? 5 : 3);
      heap.limb(carved, [on(a + w * 1.24, y - 0.26, 0.022), on(a + w * 1.24, top - 0.08, 0.022)], 0.017, row === 0 ? 2 : 1, row === 0 ? 6 : 4);
    });
  };
  if (row === 0) { bays(FROM, EMPTY - GAP); bays(EMPTY + GAP, TO); } else bays(FROM, TO);
  // What they stand on.
  heap.sheet({ color: new THREE.Color("#6f7290").multiplyScalar(tones), under: "#30334a", of: "stone", rough: 0.85 }, 30, 1, (u, v) => at(mix(front - 0.02, r + 0.45, v), mix(FROM, TO - 0.02, u), y - 0.02), undefined, false, (_u, _v, x) => new THREE.Color("#6f7290").multiplyScalar(tones * shade(x)));
  put(heap, { casts: row === 0, near: row > 0 });
};

/** The empty place: a seat with a carved arch for a back, two steps up to it, and what is to be worn there on its hook. */
function empty({ put, far, stuff, onFrame }: Making): void {
  const heap = new Heap(), gold: Stuff = { color: "#d9a55a", under: "#7a4c28", of: "wood", rough: 0.4 }, dark: Stuff = { color: "#3a2438", under: "#1d1020", of: "cloth", rough: 0.95 }, [x, , z] = at(ROWS[0].r, EMPTY), w = 0.3, foot = 0.26, spring = 1.12, high = 1.55;
  heap.within([x, 0, z], [0, -EMPTY, 0]);
  const arch = (k: number, out: number, deep: number): V3 => { const q = abs(k), s = Math.sign(k) || 1; return q > 0.5 ? [s * (w + out), mix(spring, foot, (q - 0.5) / 0.5), deep] : [s * (w + out) * sin((q / 0.5) * (PI / 2)) ** 0.9, spring + (high + out - spring) * cos((q / 0.5) * (PI / 2)) ** 0.9, deep]; };
  // The lining, and the frame in three mouldings.
  heap.sheet(dark, 24, 8, (u, v): V3 => { const p = arch(u * 2 - 1, 0, -0.06 - 0.1 * sin(PI * u)); return [p[0] * (1 - v), mix(p[1], 0.7, v), p[2] - 0.08 * sin(PI * v * 0.5)]; }, (x_, y) => [x_, y, 0]);
  for (const [out, deep, r, s] of [[0.0, 0.02, 0.022, gold], [0.05, 0.0, 0.034, { ...WOOD, color: "#8a6f78" }], [0.1, -0.02, 0.022, gold]] as const) heap.limb(s, Array.from({ length: 33 }, (_, i) => arch(i / 16 - 1, out, deep)), r, 36, 6);
  for (const s of [-1, 1]) heap.turned(gold, [[0.0, 0], [0.05, 0.01], [0.055, 0.04], [0.025, 0.07], [0.045, 0.11], [0.03, 0.16], [0, 0.2]].map(([a, b]) => [a!, b! + 1.02] as const), s * (w + 0.05), 0, 0.09, 12);
  heap.ball(gold, [0, high + 0.2, 0.0], 0.05, 0.075, 0.05, 12);
  // Two steps, worn in the middle.
  const flag: Stuff = { color: "#a19aa8", under: "#5d5a6d", of: "stone", rough: 0.8 };
  for (const [y0, y1, z0, z1, k] of [[0.12, foot, -0.1, 0.38, 0.36], [-0.2, 0.12, -0.1, 0.72, 0.44]] as const) heap.sheet(flag, 14, 10, (u, v): V3 => { const xx = mix(-k, k, u), t = v * 2, dip = 0.018 * (1 - (u * 2 - 1) ** 2); return t < 1 ? [xx, y1 - dip * t, mix(z0, z1, t)] : [xx, mix(y1 - dip, y0, t - 1), z1 + 0.012 * sin((t - 1) * PI)]; });
  put(heap);
  // What is to be worn there lies folded on the seat, and the book is open at the place.
  const cloth = new Heap(), linen: Stuff = { color: "#c9cbe2", under: "#8a8cab", of: "cloth", rough: 0.9 };
  cloth.add(new THREE.BoxGeometry(0.5, 0.05, 0.3).translate(0, 0.27, -0.06), { ...WOOD, color: "#94788a" }).add(new THREE.BoxGeometry(0.46, 0.27, 0.05).translate(0, 0.12, 0.03), WOOD);
  times(4, (i) => cloth.sheet(linen, 14, 9, (u, v): V3 => { const a = v * TAU, w_ = 0.165 - 0.008 * i; return [mix(-w_, w_, u) + 0.006 * sin(i * 3), 0.318 + i * 0.042 + 0.024 * sin(a) + 0.006 * sin(u * 7 + i * 2), -0.05 + 0.105 * cos(a) * (1 - 0.03 * i)]; }, (_x, _y, _z, u, v) => [u * 0.4, v * 0.4 + i, 0], true));
  const m = cloth.mesh(stuff()), all = new THREE.Group();
  all.add(m);
  all.position.set(...at(ROWS[0].r + 0.02, EMPTY, foot));
  all.rotation.y = -EMPTY;
  far.add(all);
  onFrame(({ did }) => { all.scale.setScalar(1 - 0.999 * did("low", 180, 420)); });
}

/** Where a hood is open: how far a point of it, round it and up it, is into the face. */
const facing = (a: number, y: number): number => { const d = Math.hypot((((a + PI) % TAU) - PI) / 0.62, (y - 0.735) / 0.145); return 1 - ramp(d, 0.72, 1); };
function choir({ far, near, stuff, onFrame }: Making): void {
  // A shroud with somebody in it: its folds fall from the shoulders, and the hood stands open on the dark.
  const line = new THREE.CatmullRomCurve3(([[0.015, 1.0], [0.085, 0.965], [0.135, 0.88], [0.154, 0.76], [0.16, 0.65], [0.19, 0.55], [0.235, 0.43], [0.262, 0.28], [0.275, 0.12], [0.29, -0.02]] as const).map(([r, y]) => new THREE.Vector3(r, y, 0))), linen: Stuff = { color: "#ffffff", of: "wool", rough: 0.92, thin: 0.12 };
  const shroud = (round: number, rows: number, sleeves: boolean): THREE.BufferGeometry => {
    const hood = new Heap();
    hood.sheet(linen, round, rows, (u, v): V3 => {
      const a = u * TAU, p = line.getPoint(v), y = p.y, low = ramp(y, 0.62, 0.1), f = facing(a, y), lip = exp(-(((f - 0.22) / 0.16) ** 2));
      const r = p.x * (1 + 0.10 * low * sin(a * 7 + 1.2) + 0.05 * low * sin(a * 13 + y * 6)) + 0.016 * lip * (y > 0.6 && cos(a) > 0 ? 1 : 0);
      return [r * sin(a) * 0.98, y + 0.05 * ramp(y, 0.8, 1) * cos(a), r * cos(a) * 1.05 + 0.035 * ramp(y, 0.6, 0.9) - f * 0.15];
    }, (x, y, z) => [x * 0.5, y * 0.5, z * 0.5], true, (u, _v, _x, y) => { const f = facing(u * TAU, y); return new THREE.Color("#ffffff").lerp(new THREE.Color("#01020a"), ramp(f, 0.2, 0.55)); });
    // The sleeves, that meet before it.
    if (sleeves) for (const s of [-1, 1]) hood.sheet(linen, 9, 4, (u, v): V3 => { const a = u * TAU, r = mix(0.06, 0.05, v) * (1 + 0.12 * sin(a * 3 + 1)); return [s * mix(0.2, 0.0, v) + r * 0.4 * sin(a), mix(0.44, 0.40, v) + r * cos(a) * 1.2, mix(0.08, 0.25, v) + r * 0.8 * sin(a) * s]; }, (_x, _y, _z, u, v) => [u * 0.3, v * 0.3, 0], true);
    return hood.mesh(stuff(), false).geometry;
  };
  const plain = new THREE.ConeGeometry(0.2, 1.05, 7, 1).translate(0, 0.5, 0), n = HOODS.length;
  const cloth = stuff(), first = HOODS.filter((h) => h.row === 0).length, before = new THREE.InstancedMesh(shroud(22, 17, true), cloth, first), behind = new THREE.InstancedMesh(shroud(18, 14, false), cloth, n - first), shades = new THREE.InstancedMesh(plain, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), n);
  const shine = new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false }), eyes = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 4), shine, n * 2), mouths = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 9, 5), shine, n);
  before.receiveShadow = behind.receiveShadow = true;
  shades.castShadow = true;
  far.add(before, eyes, mouths);
  near.add(behind, shades);
  for (const m of [before, behind, shades, eyes, mouths]) m.frustumCulled = false;
  const hood = (i: number): readonly [THREE.InstancedMesh, number] => (i < first ? [before, i] : [behind, i - first]);
  const tones = ["#b9b6dc", "#8f97d0", "#737fc0"], m = new THREE.Matrix4(), one = new THREE.Matrix4(), q = new THREE.Quaternion(), turn = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), tint = new THREE.Color();
  HOODS.forEach((h, i) => { const [all, at_] = hood(i); all.setColorAt(at_, tint.set(tones[h.row]!).multiplyScalar((0.85 + 0.22 * abs(sin(h.lag * 3))) * shade(h.at[0]))); });
  onFrame((f) => {
    const { time } = f, low = f.did("low", 260, 700), high = f.did("high", 200, 620), hears = f.did("listen", 330, 700), live = 1 - 0.8 * f.dark;
    HOODS.forEach((h, i) => {
      // They breathe together and sway together, each a little after the one beside it.
      const beat = sin(time * 1.15 - h.lag * 0.16), swell = 0.5 + 0.5 * sin(time * 1.9 - h.lag * 0.5), more = 1 + 1.4 * high;
      const to = Math.atan2(at(ROWS[0].r, EMPTY)[0] - h.at[0], 6.2 + h.at[2]) * 0.8;
      q.setFromEuler(turn.set(0.03 * sin(time * 0.8 + h.lag), h.turn + 0.05 * sin(time * 0.6 + h.lag * 2) + low * to * 0.6, 0.045 * beat * more, "YXZ"));
      m.compose(p.set(h.at[0], h.at[1] - 0.02 + 0.012 * beat, h.at[2]), q, s.set(1, h.tall, 1));
      const [all, at_] = hood(i);
      all.setMatrixAt(at_, m);
      shades.setMatrixAt(i, m);
      const wide = 0.35 + 0.65 * swell, song = min(1.25, wide * (0.85 + 0.35 * high + 0.3 * hears));
      mouths.setMatrixAt(i, one.compose(p.set(0, 0.672, 0.045), q.identity(), s.set(0.017 + 0.008 * song, 0.012 + 0.026 * song, 0.008)).premultiply(m));
      for (const e of [0, 1]) eyes.setMatrixAt(i * 2 + e, one.compose(p.set(e === 0 ? -0.045 : 0.045, 0.765, 0.045), q.identity(), s.set(0.0125, 0.0125 * (sin(time * 0.7 + h.lag * 5) > 0.985 ? 0.1 : 1), 0.008)).premultiply(m));
      const far_ = (1 - 0.2 * h.row) * shade(h.at[0]), on = live * far_ * (0.62 + 0.5 * hears + 0.25 * high);
      mouths.setColorAt(i, tint.set("#9fc0ff").multiplyScalar(on * (0.5 + 0.5 * song)));
      for (const e of [0, 1]) eyes.setColorAt(i * 2 + e, tint.set("#cfe2ff").multiplyScalar(on));
    });
    for (const x of [before, behind, shades, eyes, mouths]) x.instanceMatrix.needsUpdate = true;
    for (const x of [eyes, mouths]) x.instanceColor!.needsUpdate = true;
  });
}

/** The song: small cold lights that leave their mouths and go up past the windows. As he hums, some of his own go with them. */
function song({ near, light, onFrame }: Making): void {
  const N = 150, g = new THREE.BufferGeometry(), from = new Float32Array(N * 3), who = new Float32Array(N * 2);
  times(N, (i) => { const h = HOODS[(i * 7) % HOODS.length]!, his = i % 5 === 0; from.set(his ? [-0.55, 0.75, 0.75] : [h.at[0], h.at[1] + 0.7, h.at[2] + 0.1], i * 3); who.set([(i * 0.618034) % 1, his ? 1 : 0], i * 2); });
  g.setAttribute("position", new THREE.BufferAttribute(from, 3));
  g.setAttribute("who", new THREE.BufferAttribute(who, 2));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { clock: light.clock, warmth: light.warm, high: { value: 900 }, much: { value: 1 }, hums: { value: 0 } }, ...LIGHT,
    vertexShader: "attribute vec2 who; uniform float clock, high, much, hums; varying float lit, warm; void main() { float t = fract(clock * (.07 + .04 * fract(who.x * 7.)) + who.x * 9.), a = who.x * 50.; warm = who.y; vec3 p = position + vec3(.22 * sin(a + t * 5.) * t, 1.7 * t, .5 * t + .12 * sin(a * 3. + t * 4.)); lit = smoothstep(0., .1, t) * pow(1. - t, 1.4) * (who.y > .5 ? hums : much); vec4 e = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * e; gl_PointSize = high * (.020 + .024 * fract(who.x * 13.)) / -e.z; }",
    fragmentShader: `uniform vec3 warmth; varying float lit, warm; void main() { float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(mix(vec3(.45, .62, 1.), warmth, warm) * lit * (exp(-r * r * 9.) + .22 * exp(-r * r * 2.)) * max(0., 1. - r), 1.);
      #include <colorspace_fragment>
    }`,
  }));
  m.onBeforeRender = (renderer) => { m.material.uniforms["high"]!.value = renderer.getDrawingBufferSize(new THREE.Vector2()).y; };
  m.frustumCulled = false;
  m.renderOrder = 58;
  near.add(m);
  onFrame((f) => {
    m.material.uniforms["much"]!.value = (0.75 + 0.9 * f.did("listen", 300, 900) + 0.7 * f.did("high", 200, 700)) * (1 - 0.8 * f.dark);
    m.material.uniforms["hums"]!.value = 1.4 * f.did("high", 200, 700) * (1 - f.dark);
    // It goes over the water in rings from where they stand.
    const u = (f.time * 0.28) % 1;
    f.rings.push({ x: 0.3, z: -0.6, r: 0.6 + 2.6 * u, power: 0.45 * (1 - u) * (1 + f.did("high", 200, 700)) });
  });
}

/** Two pillars between the windows, and the one he stands beside, near and dark. */
function nave({ far, near, light, stuff }: Making): void {
  const heap = new Heap();
  for (const [x, z, r, high] of [[-1.72, -4.6, 0.36, 5.4], [1.86, -4.6, 0.36, 5.4], [-5.4, -4.6, 0.36, 5.4]] as const) pillar(heap, x, z, r, high);
  near.add(heap.mesh(stuff({ ground: COURSES }), false));
  far.add(shafts(light, [{ from: [-2.6, 4.6, -7.4], to: [-1.7, 0.4, -0.6], wide: 1.7, ends: 2.4 }, { from: [0.1, 5.2, -7.4], to: [0.5, 0.3, -0.4], wide: 1.9, ends: 2.6 }, { from: [4.1, 4.6, -7.4], to: [2.7, 0.3, -0.6], wide: 1.7, ends: 2.4 }], 0.15));
}

/** What the floor of it still has over the water: a few flags, and the one he stands on. */
const STAND: V3 = [-0.72, 0.11, 1.14];
function flags({ put, roll }: Making): void {
  const heap = new Heap(), tones = ["#8f8a98", "#7f7d92", "#999099", "#757892"];
  for (const [x, z, w, d, turn, h] of [[STAND[0], STAND[2], 0.86, 0.62, 0.16, 0.11], [-1.6, 0.66, 0.7, 0.56, -0.2, 0.05], [-0.1, 0.34, 0.62, 0.5, 0.3, 0.05], [0.72, 0.9, 0.6, 0.5, -0.1, 0.03], [-1.5, 1.7, 0.8, 0.6, 0.35, 0.03]] as const) heap.within([x, h - 0.1, z], [-PI / 2 + 0.03 * (roll() - 0.5), 0.03 * (roll() - 0.5), turn]).board({ color: tones[Math.floor(roll() * 4)]!, under: "#4c4b60", of: "stone", rough: 0.75 }, w, d, 0.2, 0);
  put(heap);
}

/** With his back to us, and the lantern out toward the place. */
const LIGHTS_IT: Pose = { ...POSES.turns, arm: [-0.94, 0.56, 0.2], wings: [0.72, 0.62, 0.2], legs: [[0.16, 0.14], [-0.12, 0.14]] };
const SINGS: Pose = { arm: [0.86, 0.2, 0.42], hand: [-0.86, 0.1, 0.42], wings: [0.3, 0.24, 0.16], legs: [[0.04, 0.1], [-0.06, 0.1]], tilt: 0.05 };

/** In the empty place there is no room for a wing or an elbow: the lantern is before him. */
const SITS: Pose = { arm: [0.12, -0.3, 0.95], hand: [0.1, -0.2, 0.97], wings: [0.2, 0.16, 0.5], legs: [[0.12, 0.08], [-0.12, 0.08]], lean: [0.02, 0], scarf: -0.1 };

export const loft = (): Scene => ({
  eye: { at: [0, 1.62, 5.2], to: [0, 1.42, 0], up: 0.05, upright: true },
  moon: { at: [0.02, 1.28, 0.36], way: [-0.1, 0.62, -0.78], color: "#b9ccff", shine: 0.75 },
  over: "#4a5cb0", under: "#0f1330", dim: 0.6,
  skies: { stars: 0.4, swell: 0.03, cloud: [0.4, 0.8] },
  air: [7, 40],
  bounce: 0.2,
  lamp: { power: 1.0, spill: [3.4, 0.6] },
  pip: { at: STAND, tall: 0.95, as: LIGHTS_IT, look: [208, 8], flip: true },
  marks: { gives: [-0.15, 0.03, 1.35], from: at(ROWS[0].r, EMPTY, 1.0) },
  answers: {
    low: [{ from: 60, ms: 560, to: { at: at(ROWS[0].r - 0.12, EMPTY, 0.27), as: SITS, look: [6, 4], flip: false }, over: 0.4 }],
    high: [{ from: 60, ms: 420, to: { as: SINGS, look: [24, 22], flip: false }, over: 0.1 }],
    listen: [{ from: 60, ms: 420, to: { as: "sits", look: [30, 14], flip: false }, over: 0.05 }],
  },
  pieces: [wall, (it) => { tracery(it, 1); }, nave, stalls(0), stalls(1), stalls(2), empty, choir, song, flags, ({ mist }) => { mist([0, 0.4, -0.2], 7, 0.9, "#4a5fae", 0.28); }],
});
