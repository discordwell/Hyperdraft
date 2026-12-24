// A Lit Window: a narrow house on piles, a little out of true, with nobody in it. The candle on its sill is all the light
// there is: it is in the room, and what gets out goes by the window and lies over the planks to where Pip stands.

import * as THREE from "three";
import type { Pose } from "../poses.ts";
import { POSES } from "../poses.ts";
import { LIGHT } from "../night.ts";
import { flames, halo, moths, motes } from "./cove-air.ts";
import { Heap, PI, abs, cos, max, min, mix, ramp, sin, times } from "./cove-stuff.ts";
import type { Stuff, V3 } from "./cove-stuff.ts";
import { THINGS, ridges } from "./cove-things.ts";
import { bollard, quay, town } from "./dark-harbour.ts";
import type { Making, Scene } from "./scene.ts";

const TOP = 0.62;
/** The house in its own measure, 0 in the middle of its threshold and z out to us: half its width, its eaves, its ridge, how deep it goes. */
const HOUSE = { at: [-0.68, TOP, -0.42] as V3, turn: 0.2, size: 1.17, lean: 0.045, wide: 0.86, eaves: 2.02, ridge: 2.96, deep: 1.7 };
/** The hole of the window, and the door's: left, right, foot, head. */
const HOLE = [-0.2, 0.62, 0.74, 1.56] as const, DOOR = [-0.76, -0.36, 0, 1.12] as const;
const SILL = HOLE[2], CANDLE: V3 = [0.36, SILL + 0.205, -0.1];
/** Where its light comes from: from over the sill, or the sill would keep it all in. */
const SHINES: V3 = [0.3, SILL + 0.6, -0.42];
/** From the house's measure into the place's. */
const placed = ([x, y, z]: V3): V3 => { const k = HOUSE.size, c = k * cos(HOUSE.turn), s = k * sin(HOUSE.turn), l = x + HOUSE.lean * y, [a, b, d] = HOUSE.at; return [a + l * c + z * s, b + k * y, d - l * s + z * c]; };

const BOARDS = ["#4a4d55", "#42464f", "#53545a", "#474a50", "#3e434d"] as const;
const roofAt = (x: number): number => mix(HOUSE.ridge, HOUSE.eaves, abs(x) / HOUSE.wide);

/** The front: boards on end, silvered by the salt, sawn round the window and the door. */
function front(it: Making): void {
  const { roll, far, stuff } = it, heap = new Heap(), all = room(far), dark: Stuff = { color: "#15151b", of: "wood", rough: 1 };
  for (let x = -HOUSE.wide, i = 0; x < HOUSE.wide - 0.01; i++) {
    const w = min(0.105 + 0.03 * roll(), HOUSE.wide - x), c = x + w / 2, s: Stuff = { color: BOARDS[i % 5]!, under: "#1d1c22", of: "wood", rough: 0.82 }, out = 0.006 * (roll() - 0.5);
    const cuts: [number, number][] = [[i % 3 === 1 ? 0.03 : 0, roofAt(c) - 0.03]];
    for (const [l, r, low, high] of [HOLE, DOOR]) if (c > l && c < r) { const [from, to] = cuts.pop()!; if (low > from + 0.02) cuts.push([from, low]); cuts.push([high, to]); }
    for (const [a, b] of cuts) heap.within([c, (a + b) / 2, out], [0, 0, PI / 2]).board(s, b - a, w - 0.008, 0.03, i * 1.3 + a);
    x += w;
  }
  // Behind the gaps it is shut: no light gets through but where it should.
  heap.within([0, 0, -0.03]);
  const shape = new THREE.Shape([[-HOUSE.wide, 0], [HOUSE.wide, 0], [HOUSE.wide, HOUSE.eaves], [0, HOUSE.ridge], [-HOUSE.wide, HOUSE.eaves]].map(([x, y]) => new THREE.Vector2(x, y)));
  for (const [l, r, low, high] of [HOLE, DOOR]) shape.holes.push(new THREE.Path([[l, low], [l, high], [r, high], [r, low]].map(([x, y]) => new THREE.Vector2(x, y))));
  heap.add(new THREE.ShapeGeometry(shape), dark);
  heap.within([0, 0, 0]);
  // The posts at its corners, and a string of nail heads.
  for (const s of [-1, 1]) heap.within([s * (HOUSE.wide + 0.005), HOUSE.eaves / 2, 0.012], [0, 0, PI / 2]).board({ color: "#5a5b61", under: "#232228", of: "wood", rough: 0.8 }, HOUSE.eaves, 0.1, 0.07, s * 3);
  const m = heap.mesh(stuff());
  all.add(m);
}
/** What is in the room is close to the light, and would burn out where the planks before it are lit right; with the candle out it is seen by what is left. */
const LIT = 0.2;
const shaded = ({ stuff, onFrame }: Making, k: number, sways = false): THREE.Material => { const m = stuff({ sways }) as THREE.MeshStandardMaterial; onFrame(({ burn }) => { m.color.setScalar(k * mix(1, LIT, min(1, burn))); }); return m; };
/** All of the house hangs in one group, that stands a little askew. */
function room(far: THREE.Group): THREE.Group {
  const known = far.getObjectByName("house");
  if (known !== undefined) return known as THREE.Group;
  const all = new THREE.Group();
  all.name = "house";
  all.matrixAutoUpdate = false;
  all.matrix.makeRotationY(HOUSE.turn).scale(new THREE.Vector3(HOUSE.size, HOUSE.size, HOUSE.size)).setPosition(...HOUSE.at).multiply(new THREE.Matrix4().set(1, HOUSE.lean, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1));
  far.add(all);
  return all;
}
/** Its other walls, its floor and what they are papered with; and the roof over it, out over the front. */
function shell(it: Making): void {
  const { far, stuff } = it;
  const heap = new Heap(), inner = new Heap(), { wide: w, eaves: e, ridge: r, deep: d } = HOUSE, paper: Stuff = { color: "#7d5636", under: "#5c3a26", of: "cloth", rough: 0.95 };
  const sheet = (s: Stuff, a: V3, b: V3, c: V3, n = 6) => inner.sheet(s, n, n, (u, v): V3 => [mix(a[0], b[0], u) + (c[0] - a[0]) * v, mix(a[1], b[1], u) + (c[1] - a[1]) * v, mix(a[2], b[2], u) + (c[2] - a[2]) * v], (_x, _y, _z, u, v) => [u * 2, v * 2, 0]);
  sheet(paper, [-w, e, -d], [w, e, -d], [-w, 0, -d]);
  for (const s of [-1, 1]) sheet(paper, [s * w, e, -d], [s * w, e, -0.035], [s * w, 0, -d]);
  sheet({ color: "#5b4030", under: "#2c1c15", of: "wood", rough: 0.8 }, [-w, 0.01, -d], [w, 0.01, -d], [-w, 0.01, 0]);
  sheet({ color: "#6a4a34", under: "#33211a", of: "wood", rough: 0.85 }, [-w, e, -d], [w, e, -d], [-w, e, 0]);
  // Without, on the side that is seen: boards along it.
  times(11, (i) => heap.within([-w - 0.02, 0.1 + i * 0.185, -d / 2], [0, PI / 2, 0.0]).board({ color: BOARDS[(i * 2) % 5]!, under: "#1d1c22", of: "wood", rough: 0.82 }, d, 0.18, 0.03, i * 2.1));
  heap.within([0, 0, 0]);
  const long = Math.hypot(w, r - e), tilt = Math.atan2(r - e, w), out = 0.3, eave = 0.34;
  for (const s of [-1, 1]) {
    // Under the eaves, and the board that edges the gable; shingles over it, that stand out beyond.
    const mid = (k: number): [number, number] => [s * k * w * (1 + eave / long), r - k * (r - e) * (1 + eave / long)];
    const [mx, my] = mid(0.5);
    heap.within([mx, my + 0.03, (out - d) / 2], [0, 0, -s * tilt]).add(new THREE.BoxGeometry(long + eave, 0.03, d + out, 6, 1, 6), { color: "#33302f", under: "#17151a", of: "wood", rough: 0.9 });
    heap.within([mx, my + 0.0, out + 0.012], [0, 0, -s * tilt]).board({ color: "#5c5f69", under: "#24242c", of: "wood", rough: 0.75 }, long + eave + 0.02, 0.17, 0.035, s * 5);
    times(13, (i) => { const [x, y] = mid((i + 0.45) / 13); heap.within([x, y + 0.085, (out - 0.3) + 0.02 * sin(i * 5)], [0.02 * sin(i * 3), 0, -s * tilt + s * 0.13]).board({ color: ["#3a4250", "#333b49", "#424a58"][i % 3]!, under: "#171a22", of: "wood", rough: 0.86 }, 0.15, 0.024 + 0, 0.62, i + s * 7); });
  }
  // The chimney, off straight.
  heap.within([0.46, r - 0.28, -0.7], [0, 0, -0.045]);
  for (let c = 0; c < 9; c++) for (const [x, z, a] of [[-0.075, 0.13, 0], [0.075, 0.13, 0], [0, -0.13, 0], [-0.15, 0, 1], [0.15, 0, 1]] as const) heap.add(new THREE.BoxGeometry(0.142, 0.066, 0.075).rotateY(a * PI / 2).translate(x + (c % 2) * 0.012, c * 0.075, z), { color: ["#5e4a48", "#6a514b", "#534345"][(c * 5 + (a ? 1 : 0)) % 3]!, under: "#2a2024", of: "stone", rough: 0.95 });
  heap.add(new THREE.BoxGeometry(0.4, 0.05, 0.36).translate(0, 0.68, 0), { color: "#6b6265", of: "stone", rough: 0.9 });
  room(far).add(heap.mesh(stuff()), inner.mesh(shaded(it, 0.42), false));
}

/** The window: its frame, a shelf of a sill, one side of it shut and the other open to the night. */
function casement({ far, stuff, onFrame }: Making): void {
  const heap = new Heap(), wood: Stuff = { color: "#4c342c", under: "#22161a", of: "wood", rough: 0.6 }, [l, r, b, t] = HOLE, all = room(far), mid = (l + r) / 2;
  const bar = (h: Heap, x: number, y: number, long: number, up: boolean, broad = 0.055, z = 0.012, thick = 0.06) => h.within([x, y, z], [0, 0, up ? PI / 2 : 0]).board(wood, long, broad, thick, x * 3 + y);
  for (const x of [l, r]) bar(heap, x, (b + t) / 2, t - b + 0.12, true, 0.075, 0.03);
  bar(heap, mid, t + 0.02, r - l + 0.2, false, 0.085, 0.035);
  heap.within([mid, b - 0.02, 0.075], [PI / 2, 0, 0]).board({ ...wood, color: "#6a4838" }, r - l + 0.28, 0.25, 0.045, 4);
  const leaf = (h: Heap, from: number, to: number): void => {
    const w = to - from;
    for (const x of [from + 0.022, to - 0.022]) bar(h, x, (b + t) / 2, t - b - 0.05, true, 0.042, 0, 0.034);
    for (const y of [b + 0.045, t - 0.03]) bar(h, (from + to) / 2, y, w, false, 0.042, 0, 0.034);
    bar(h, (from + to) / 2, mix(b, t, 0.55), w, false, 0.026, 0, 0.024);
  };
  leaf(heap, l + 0.03, mid);
  all.add(heap.mesh(stuff()));
  const open = new Heap(), hinge = new THREE.Group();
  leaf(open, -(r - 0.03 - mid), 0);
  hinge.position.set(r - 0.03, 0, 0.03);
  hinge.add(open.mesh(stuff()));
  all.add(hinge);
  onFrame(({ time }) => { hinge.rotation.y = 2.02 + 0.05 * sin(time * 0.7) + 0.02 * sin(time * 1.9); });
  // Panes, that have the night and the candle in them.
  const pane = (w: number, h: number) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: "#9fc4d8", transparent: true, opacity: 0.1, roughness: 0.08, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide }));
  const one = pane(mid - l, t - b), two = pane(r - mid, t - b);
  one.position.set((l + mid) / 2, (b + t) / 2, 0.012); two.position.set(-(r - mid) / 2, (b + t) / 2, 0);
  all.add(one); hinge.add(two);
}

/** What gets out is seen in the damp air as well, on its way from the window down to the planks. */
function falls({ near, far, light }: Making): void {
  const N = 16, [l, r, b, t] = HOLE, [sx, sy, sz] = SHINES, at: number[] = [], of: number[] = [], index: number[] = [];
  times(N, (i) => { const z = 0.03 + 1.05 * (i / (N - 1)) ** 1.2, k = (z - sz) / -sz, on = (x: number, y: number): V3 => [sx + (x - sx) * k, max(0.02, sy + (y - sy) * k), z]; for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]] as const) { at.push(...on(mix(l, r, u), mix(b, t, v))); of.push(u, v, i / (N - 1)); } index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); g.setAttribute("of", new THREE.Float32BufferAttribute(of, 3)); g.setIndex(index);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { warmth: light.warm, power: light.power, clock: light.clock }, ...LIGHT, side: THREE.DoubleSide,
    vertexShader: "attribute vec3 of; varying vec3 q, p; void main() { q = of; p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `uniform vec3 warmth; uniform float power, clock; varying vec3 q, p; void main() { float soft = .05 + .12 * q.z, edge = smoothstep(0., soft, q.x) * smoothstep(1., 1. - soft, q.x) * smoothstep(0., soft, q.y) * smoothstep(1., 1. - soft, q.y);
      float bars = 1. - (1. - .6 * q.z) * max(smoothstep(.05, .02, abs(q.x - .5)), step(q.x, .5) * smoothstep(.04, .015, abs(q.y - .55))), haze = .75 + .25 * sin(p.x * 5. + p.z * 3. + clock * .35) * sin(p.y * 7. - clock * .22);
      gl_FragColor = vec4(warmth * edge * bars * haze * power * .011 * pow(1. - q.z, 1.1), 1.);
      #include <colorspace_fragment>
    }`,
  }));
  m.renderOrder = 57;
  const all = new THREE.Group(), house = room(far);
  all.matrixAutoUpdate = false;
  all.matrix.copy(house.matrix);
  all.add(m);
  near.add(all);
}

/** The glow about the candle: no more than leaves the room behind it to be seen. */
function air({ near, light, onFrame }: Making): void {
  const glow = halo(light), power = { value: 0 };
  (glow.material as THREE.ShaderMaterial).uniforms["power"] = power;
  onFrame(({ burn }) => { power.value = 0.2 * burn; });
  near.add(glow, motes(light, 70, [2.2, 1.3, 1.2]), moths(light, 3));
}

/** The door, not quite shut. */
function door({ far, stuff }: Making): void {
  const heap = new Heap(), [l, r, , t] = DOOR, all = room(far), leaf = new THREE.Group(), w = r - l, blue: Stuff = { color: "#3d6b78", under: "#16303a", of: "wood", rough: 0.7 };
  times(4, (i) => heap.within([-(i + 0.5) * (w / 4), t / 2, 0], [0, 0, PI / 2]).board(blue, t - 0.02, w / 4 - 0.008, 0.034, i * 2.7));
  for (const y of [0.2, 0.9]) heap.within([-w / 2, y, 0.026]).board(THINGS.iron, w * 0.9, 0.035, 0.012, y);
  heap.within([0, 0, 0]).ball(THINGS.brass, [-w + 0.05, 0.52, 0.05], 0.026, 0.026, 0.024, 14).turned(THINGS.brass, [[0.014, 0], [0.014, 0.02]], -w + 0.05, 0.5, 0.03);
  leaf.position.set(r, 0, 0.0);
  leaf.rotation.y = 0.34;
  leaf.add(heap.mesh(stuff()));
  all.add(leaf);
  const frame = new Heap(), pale: Stuff = { color: "#5a4a44", under: "#241b1d", of: "wood", rough: 0.75 };
  for (const x of [l, r]) frame.within([x, t / 2, 0.03], [0, 0, PI / 2]).board(pale, t + 0.05, 0.07, 0.05, x * 5);
  frame.within([(l + r) / 2, t + 0.035, 0.035]).board(pale, w + 0.18, 0.09, 0.06, 3);
  // A step up to it.
  frame.within([(l + r) / 2, 0.035, 0.19], [PI / 2, 0, 0]).board({ color: "#6a5749", under: "#2b211d", of: "wood", rough: 0.8 }, w + 0.2, 0.26, 0.07, 8);
  all.add(frame.mesh(stuff(), false));
}

/** The room: a made bed under the far wall, and what somebody left on the shelf over it. */
function within(it: Making): void {
  const { far } = it;
  const heap = new Heap(), pine: Stuff = { color: "#8a5a38", under: "#4d2d1c", of: "wood", rough: 0.7 }, { deep } = HOUSE, y = 0.8, z0 = -deep + 0.1, z1 = -0.72;
  for (const [x, h] of [[-0.62, 1.24], [0.8, 0.98]] as const) { for (const z of [z0, z1]) heap.limb(pine, [[x, 0, z], [x, h / 2, z], [x, h, z]], 0.034, 6, 9).ball(pine, [x, h + 0.02, z], 0.046, 0.046, 0.046, 10); times(3, (i) => heap.within([x, h - 0.1 - i * 0.15, (z0 + z1) / 2], [0, PI / 2, 0]).board(pine, z1 - z0, 0.13, 0.025, i + x)); heap.within([0, 0, 0]); }
  // The straw bed, the sheet turned back over a red blanket, a pillow with a dent in it.
  const lies = (u: number, k: number): number => y + 0.12 * Math.sqrt(max(0, 1 - k ** 6)) + 0.014 * sin(u * 13 + k * 4);
  heap.sheet({ color: "#efe0c2", under: "#c7b18d", of: "cloth", rough: 0.95 }, 20, 12, (u, v): V3 => { const k = mix(-1, 1, v); return [mix(-0.58, 0.76, u), lies(u, k), mix(z0, z1, v)]; }, (x, _y, z) => [x, z, 0]);
  heap.sheet({ color: "#a83a2c", under: "#6d1f1c", of: "cloth", rough: 0.92 }, 30, 22, (u, v): V3 => { const k = mix(-1, 1, min(1, v * 1.35)), drop = max(0, v - 0.74) * 1.2; return [mix(-0.12, 0.78, u), lies(u + 0.4, k) + 0.03 + 0.02 * sin(u * 17 + v * 6) - drop, mix(z0, z1, min(1, v * 1.35)) + (drop > 0 ? 0.05 + 0.02 * sin(u * 26) : 0)]; }, (_x, _y, _z, u, v) => [u, v, 0], false, (u, v) => (abs(((v * 5) % 1) - 0.5) < 0.1 ? "#e6b25a" : u < 0.09 ? "#f3e6cb" : "#a83a2c"));
  heap.sheet({ color: "#fff2da", under: "#d8c4a0", of: "cloth", rough: 0.9, thin: 0.2 }, 18, 14, (u, v): V3 => { const a = mix(-1, 1, u), b = mix(-1, 1, v), full = (max(0, 1 - a ** 4) * max(0, 1 - b ** 4)) ** 0.45; return [-0.37 + 0.2 * a, y + 0.12 + 0.13 * full * (1 - 0.35 * Math.exp(-(a * a + b * b) * 4)), (z0 + z1) / 2 + 0.3 * b]; }, (_x, _y, _z, u, v) => [u, v, 0]);
  // The shelf: a bottle, a jar, books that lean; and a picture of a boat.
  heap.within([0.05, 1.62, -deep + 0.1], [PI / 2, 0, 0]).board(pine, 1.1, 0.17, 0.03, 6);
  heap.within([0, 0, 0]);
  heap.turned({ color: "#3c6e5a", rough: 0.15 }, [[0, 0], [0.045, 0], [0.047, 0.11], [0.02, 0.15], [0.018, 0.2], [0.022, 0.205]], -0.32, 1.635, -deep + 0.1, 14).turned({ color: "#c9b48a", rough: 0.4 }, [[0, 0], [0.05, 0], [0.056, 0.06], [0.04, 0.1], [0.044, 0.115]], -0.15, 1.635, -deep + 0.1, 14);
  times(6, (i) => heap.within([0.08 + i * 0.05, 1.735, -deep + 0.1], [0, 0, i === 5 ? 0.3 : 0.02 * sin(i * 4)]).add(new THREE.BoxGeometry(0.038, 0.17 + 0.03 * sin(i * 3), 0.11), { color: ["#7c2f2a", "#35586a", "#b98a3e", "#5a3a55", "#8c4a2a", "#39604c"][i]!, rough: 0.7 }));
  heap.within([0.2, 1.27, -deep + 0.03]).board(pine, 0.44, 0.32, 0.03, 9);
  heap.within([0.2, 1.27, -deep + 0.05]).add(new THREE.PlaneGeometry(0.36, 0.24), { color: "#33617a", rough: 0.9 }).add(new THREE.PlaneGeometry(0.36, 0.09).translate(0, -0.075, 0.004), { color: "#1c3a50", rough: 0.9 }).add(new THREE.ShapeGeometry(new THREE.Shape([[-0.1, -0.03], [0.09, -0.03], [0.06, -0.065], [-0.07, -0.065]].map(([x, y]) => new THREE.Vector2(x, y)))).translate(0, 0, 0.008), { color: "#d6b26a", rough: 0.9 }).add(new THREE.ShapeGeometry(new THREE.Shape([[-0.005, -0.025], [-0.005, 0.09], [0.075, -0.02]].map(([x, y]) => new THREE.Vector2(x, y)))).translate(0, 0, 0.008), { color: "#f0e2c0", rough: 0.9 });
  room(far).add(heap.mesh(shaded(it, 0.4), false));
}

/** Curtains of thin red stuff, tied back, that the candle shines through. */
function curtains(it: Making): void {
  const { far } = it;
  const heap = new Heap(), [l, r, b, t] = HOLE;
  for (const s of [-1, 1] as const) heap.sheet({ color: "#b5402f", under: "#7a2320", of: "cloth", rough: 0.9, thin: 0.55 }, 34, 18, (u, v): V3 => { const tie = Math.exp(-(((v - 0.66) / 0.16) ** 2)), in_ = 0.2 * (1 - 0.62 * ramp(v, 0.05, 0.62)) + 0.035 * ramp(v, 0.7, 1), x = s < 0 ? l - 0.03 : r + 0.03; return [x - s * u * in_, mix(t + 0.05, b + 0.02, v), -0.14 - 0.018 * sin(u * 26 + v * 2) * (1 - 0.6 * tie) - 0.02 * u]; }, (_x, _y, _z, u, v) => [u * 0.5, v, max(0, v - 0.7)]);
  heap.within([(l + r) / 2, t + 0.05, -0.13]).board({ color: "#6b4a34", of: "wood" }, r - l + 0.1, 0.02, 0.02, 2);
  room(far).add(heap.mesh(shaded(it, 0.55, true), false));
}

/** The candle, in its dish on the sill; the book beside it. */
const BOOK: V3 = [0.02, SILL + 0.018, 0.05];
function candle({ far, stuff, light, onFrame }: Making): void {
  const all = room(far), dish = new Heap(), wax = new Heap(), stick = new THREE.Group(), [cx, , cz] = CANDLE, pale: Stuff = { color: "#f6e6c4", under: "#dcbf8c", rough: 0.45, glow: 0.16 }, flame = flames(light, [[0, 0, 0, 0.19]]);
  dish.turned(THINGS.brass, [[0, 0], [0.075, 0], [0.09, 0.02], [0.094, 0.022], [0.07, 0.008], [0.036, 0.008], [0.036, 0.03], [0.03, 0.03]], cx, SILL + 0.004, cz, 22).add(new THREE.TorusGeometry(0.026, 0.006, 6, 16).translate(cx - 0.11, SILL + 0.024, cz), THINGS.brass);
  all.add(dish.mesh(stuff(), false));
  wax.turned(pale, [[0, 0], [0.029, 0], [0.028, 0.12], [0.03, 0.142], [0.024, 0.148], [0.008, 0.14], [0, 0.139]], 0, 0, 0, 16);
  for (const [a, h] of [[0.4, 0.09], [2.2, 0.05], [4.4, 0.105]] as const) wax.limb(pale, [[0.028 * cos(a), 0.142, 0.028 * sin(a)], [0.032 * cos(a), 0.142 - h / 2, 0.032 * sin(a)], [0.031 * cos(a), 0.142 - h, 0.031 * sin(a)]], (t) => 0.006 + 0.004 * t, 6, 6);
  wax.limb({ color: "#1a1010" }, [[0, 0.138, 0], [0.002, 0.155, 0], [0.006, 0.168, 0]], 0.0028, 3, 4);
  stick.position.set(cx, SILL + 0.012, cz);
  stick.add(wax.mesh(stuff(), false));
  flame.position.set(0.003, 0.188, 0);
  all.add(stick, flame);
  // Read by till dawn it is burnt down; paid for, its flame is gone to Pip.
  onFrame(({ did }) => { const down = did("read", 420, 2600); stick.scale.y = 1 - 0.62 * down; flame.position.set(cx + 0.003, SILL + 0.012 + 0.176 * stick.scale.y, cz); flame.visible = did("candle", 420, 560) < 0.9 && did("sleep", 560, 760) < 0.9; });
}
/** What he reads: it lies on the sill, and he has it open on his knees. */
function book({ far, stuff, onFrame }: Making): void {
  const shut = new Heap(), open = new Heap(), all = new THREE.Group(), cover: Stuff = { color: "#2f5c74", under: "#16303e", of: "cloth", rough: 0.8 }, page: Stuff = { color: "#f7ead0", under: "#d6c19a", rough: 0.9, thin: 0.2 };
  shut.within([0, 0.02, 0]).add(new THREE.BoxGeometry(0.16, 0.034, 0.12), page).add(new THREE.BoxGeometry(0.17, 0.006, 0.128).translate(0, 0.02, 0), cover).add(new THREE.BoxGeometry(0.17, 0.006, 0.128).translate(0, -0.02, 0), cover).add(new THREE.BoxGeometry(0.008, 0.045, 0.128).translate(-0.083, 0, 0), cover);
  for (const s of [-1, 1]) { open.sheet(page, 12, 2, (u, v): V3 => [s * u * 0.15, 0.028 * sin(u * PI * 0.75) + 0.004, (v - 0.5) * 0.19]); open.sheet(cover, 6, 2, (u, v): V3 => [s * u * 0.158, 0.012 * u - 0.006, (v - 0.5) * 0.202]); times(7, (i) => open.add(new THREE.PlaneGeometry(0.1, 0.004).rotateX(-PI / 2).translate(s * 0.075, 0.034, -0.065 + i * 0.021), { color: "#6d5b48" })); }
  const a = shut.mesh(stuff(), false), b = open.mesh(stuff(), false);
  all.add(a, b);
  far.add(all);
  const rests = placed(BOOK), lap = placed([0.2, SILL + 0.27, 0.26]);
  onFrame(({ did, time }) => { const up = did("read", 260, 520); a.visible = up < 0.5; b.visible = !a.visible; all.position.set(mix(rests[0], lap[0], up), mix(rests[1], lap[1], up) + 0.1 * sin(up * PI), mix(rests[2], lap[2], up)); all.rotation.set(0.75 * up, HOUSE.turn + 0.35 * (1 - up), 0.02 * sin(time) * up, "YXZ"); });
}

/** A ladder down to the water, a lobster pot, and a line of floats on the corner. */
function clutter({ put }: Making): void {
  const heap = new Heap(), wood: Stuff = { color: "#4b392e", under: "#1d1411", of: "wood", rough: 0.8 }, x = 1.22, z = 0.95;
  for (const s of [-0.16, 0.16]) heap.limb(wood, [[x + s, -0.4, z], [x + s, 0.3, z - 0.02], [x + s, TOP + 0.3, z - 0.05]], 0.026, 8, 8);
  times(5, (i) => heap.limb(wood, [[x - 0.17, 0.02 + i * 0.16, z - 0.01], [x + 0.17, 0.025 + i * 0.16, z - 0.01]], 0.018, 2, 7));
  // The pot: hoops, laths, and net between them.
  const wicker: Stuff = { color: "#8a6a44", under: "#43301f", of: "wood", rough: 0.85 };
  heap.within([-1.86, TOP, 0.44], [0, 0.4, 0]);
  for (const k of [-0.24, 0, 0.24]) heap.limb(wicker, Array.from({ length: 11 }, (_, i): V3 => { const a = (i / 10) * PI; return [0.19 * cos(a), 0.27 * sin(a), k]; }), 0.013, 18, 6);
  times(9, (i) => { const a = (i / 8) * PI; heap.limb(wicker, [[0.195 * cos(a), 0.275 * sin(a) + 0.005, -0.27], [0.195 * cos(a), 0.275 * sin(a) + 0.005, 0.27]], 0.009, 2, 5); });
  times(3, (i) => heap.limb(wicker, [[-0.19 + i * 0.19, 0.015, -0.27], [-0.19 + i * 0.19, 0.015, 0.27]], 0.014, 2, 5));
  put(heap, { casts: false });
}

/** On the sill with his back to the frame and the book on his knees. */
const READS: Pose = { ...POSES.perches, arm: [0.5, -0.5, 0.7], hand: [-0.4, -0.5, 0.8], down: { at: [0.42, 0.37, -0.05], roll: 0 }, nod: 0.25 };
const at = (x: number, y: number, z: number): V3 => placed([x, y, z]);

export const window = (): Scene => ({
  eye: { at: [0.35, 1.62, 5], to: [0, 1.98, 0], up: 0, upright: true },
  moon: { at: [1.42, 1.72, 0.29], way: [0.5, 0.6, -0.55], shine: 1 },
  over: "#5a86c8", under: "#0f1a2d", dim: 0.6, bounce: 0.5,
  skies: { cloud: [0.5, 0.9], swell: 0.04, shine: 0.8 }, bare: true,
  fire: { at: placed(SHINES), power: 2.1, burns: ({ did }) => (1 - did("candle", 420, 620)) * (1 - 0.94 * did("sleep", 560, 900)) },
  lamp: { spill: [2.6, 0.5] },
  pip: { at: [0.68, TOP, 0.56], tall: 0.8, as: "lifts", look: [46, 14], flip: true },
  marks: { gives: [0.95, 0, 1.5], from: at(0.05, SILL + 0.3, 0.1), flame: placed(CANDLE) },
  answers: {
    sleep: [{ from: 0, ms: 380, to: { at: at(0.42, SILL + 0.03, 0.06), as: "sails", look: [150, 0], tall: 0.7 }, over: 0.2 }, { from: 380, ms: 420, to: { at: at(0.02, 1.0, -1.02), as: "dozes", look: [6, 0], flip: true, tall: 0.72 }, over: 0.18 }],
    read: [{ from: 0, ms: 420, to: { at: at(0.24, SILL + 0.03, 0.13), as: READS, look: [-14, -10], flip: false, tall: 0.74 }, over: 0.3 }],
    candle: [{ from: 0, ms: 400, to: { at: at(0.72, 0.58, 0.5), as: "reaches", look: [64, 6], beats: 1 } }],
  },
  pieces: [
    (it) => quay(it, { top: TOP, from: -2.2, to: 1.5, front: 0.9, back: -2.5 }), (it) => bollard(it, [-1.62, TOP, 0.6], 0.72), front, shell, casement, falls, air, door, within, curtains, candle, book, clutter,
    (it) => town(it, -26, [[-20, -11.5, 2.3], [-11.2, -6.2, 1.6]], "#1d4254"), (it) => ridges(it, [[-60, 3.4, "#24505f", -46, 44], [-74, 5.4, "#224a5c", -30, 74]]),
    ({ mist }) => { mist([-1, 0.5, -9], 16, 1.5, "#4a8794", 0.28); },
  ],
});
