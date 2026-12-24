// The Little Ones: the roof of a drowned church, its ridge just over the sea, and Pip on it with a hundred small moths about
// his lantern. They come over the water out of the moon, go round it, and never get to it; their shadows go over the tiles.

import * as THREE from "three";
import type { Pose, V3 } from "../poses.ts";
import { Heap, PI, TAU, abs, clamp, cos, exp, hypot, max, min, mix, ramp, sin, sqrt, times } from "./cove-stuff.ts";
import type { Stuff } from "./cove-stuff.ts";
import { ridges } from "./cove-things.ts";
import { LIGHT } from "../night.ts";
import type { Making, Now, Scene } from "./scene.ts";

/** The ridge: how high over the water, how steep the roof falls from it toward us, where it ends, and how far it is turned from us there. */
const RIDGE = 1.0, FALLS = 0.74, ENDS = 1.78, TURNED = 0.44;
/** Where what is put down next is put: in the roof's own measure. */
const roofed = (): Heap => new Heap().within([0, 0, 0], [0, TURNED, 0]);
/** A point of the roof, in its own measure: `x` along the ridge, `s` down from it, `out` from it. It has sagged a little in its years. */
const on = (x: number, s: number, out = 0): V3 => [x, RIDGE - 0.03 * sin(x * 1.3 + 0.6) - 0.025 * sin(x * 3.1) * min(1, s) - s * sin(FALLS) + out * cos(FALLS), s * cos(FALLS) + out * sin(FALLS)];

const SLATE = ["#5d6a8c", "#525f80", "#687496", "#5a6488", "#4c5776", "#737a96"] as const;
const LONG = 0.27, SHOWS = 0.158, WIDE = 0.235;
/** Tiles cut round like a fish's scales, each row lying over the one below it. */
function tiles(first: number, last: number) {
  return ({ put, roll }: Making): void => {
    const heap = roofed();
    for (let row = last; row >= first; row--) for (let k = 0; k < 28; k++) {
      const x = ENDS - 0.02 - (k + (row % 2 ? 1 : 0.5)) * WIDE, s = 0.05 + row * SHOWS, r = roll();
      if (x < -4.6 || (r < 0.035 && row > 1)) continue;
      const askew = r > 0.93 ? 0.16 * (roll() - 0.5) : 0.015 * (roll() - 0.5), slips = r > 0.96 ? 0.05 : 0.008 * roll(), wet = ramp(RIDGE - s * sin(FALLS), 0.32, 0.02);
      const c = new THREE.Color(SLATE[Math.floor(roll() * SLATE.length)]!).multiplyScalar(0.86 + 0.3 * roll()).lerp(new THREE.Color("#2c4038"), 0.6 * wet).multiplyScalar(mix(1, 0.34, ramp(hypot(x - 0.15, s * 1.15), 0.5, 2.5))), stuff: Stuff = { color: c, under: "#39405c", of: "stone", rough: mix(0.72, 0.36, wet) };
      const half = (v: number) => (WIDE / 2 - 0.004) * (v < 0.5 ? 1 : sqrt(max(0, 1 - ((v - 0.5) / 0.53) ** 2)));
      const at = (u: number, v: number, lift: number): V3 => { const a = (u * 2 - 1) * half(v), b = v * LONG; return on(x + a + askew * b, s + b + slips - askew * a, 0.004 + 0.046 * v + 0.012 * (1 - (u * 2 - 1) ** 2) + lift); };
      heap.sheet(stuff, 4, 5, (u, v) => at(u, v, 0), (_x, _y, _z, u, v) => [u * 0.14 + r * 9, v * 0.16 + row, 0.4]);
      // Its edge, that throws the line of shadow on the next.
      heap.sheet(stuff, 10, 1, (u, v) => { const k = u * 2 - 1, w = 0.5 + 0.5 * sqrt(1 - k * k); return at(clamp(0.5 + (0.5 * k * WIDE) / 2 / half(w)), w, -0.013 * v); }, (_x, _y, _z, u, v) => [u * 0.3, v * 0.02 + r, row]);
    }
    put(heap, { near: true, casts: false });
  };
}
/** The boards under them, seen where one is gone; the round tiles the ridge is shut with; and the last board of the gable. */
function ridge({ put, roll }: Making): void {
  const under = roofed(), heap = roofed();
  under.sheet({ color: "#241f33", under: "#15121f", of: "wood", rough: 1 }, 24, 1, (u, v) => on(mix(-5, ENDS - 0.03, u), v * 1.7, -0.008), (x, _y, z) => [x, z, 0]);
  let x = ENDS + 0.04, i = 0;
  while (x > -5) {
    const long = 0.36 + 0.05 * roll(), x1 = x - long, tint = SLATE[i % SLATE.length]!, up = i % 4 === 2 ? 0.012 : 0;
    heap.sheet({ color: new THREE.Color(tint).multiplyScalar(1.12), under: "#454c68", of: "wood", rough: 0.75 }, 12, 4, (u, v): V3 => { const a = mix(-PI * 0.62, PI * 0.62, u), r = 0.088 + 0.018 * (1 - v) ** 3 + 0.01 * sin(v * PI), xx = mix(x + 0.03, x1, v), [, y] = on(xx, 0); return [xx, y - 0.035 + up + r * cos(a), r * 1.1 * sin(a)]; }, (_x, _y, _z, u, v) => [v * 0.4 + i, u * 0.3, 0]);
    heap.limb({ color: "#767089", of: "stone", rough: 0.8 }, Array.from({ length: 9 }, (_, n): V3 => { const a = mix(-PI * 0.6, PI * 0.6, n / 8), r = 0.112, [, y] = on(x, 0); return [x + 0.02, y - 0.035 + up + r * cos(a), r * 1.1 * sin(a)]; }), 0.012, 12, 5);
    x = x1; i++;
  }
  // Down the edge, one over the other, two boards that have gone grey.
  const down = new THREE.Vector3(0, -sin(FALLS), cos(FALLS)), along = new THREE.Vector3(1, 0, 0), over = heap.place.clone(), lies = new THREE.Matrix4();
  for (const [s, long, broad, thick, out, tint] of [[0.86, 1.82, 0.15, 0.05, 0.0, "#746c86"], [0.5, 1.1, 0.07, 0.035, 0.045, "#857d95"], [1.32, 0.5, 0.07, 0.035, 0.045, "#7a728b"]] as const) {
    heap.place.copy(over).multiply(lies.makeBasis(down, along, new THREE.Vector3().crossVectors(down, along)).setPosition(...on(ENDS + 0.05, s, 0.04 + out)));
    heap.board({ color: tint, under: "#3a3348", of: "wood", rough: 0.8 }, long, broad, thick, s * 7);
  }
  put(under, { near: true, casts: false });
  put(heap, { near: true });
}
/** The cross on the end of it, of hammered iron, that has begun to lean. */
function cross({ put }: Making): void {
  const heap = new Heap(), iron: Stuff = { color: "#3c394c", rough: 0.5, metal: 0.6 }, [, y] = on(ENDS - 0.1, 0);
  heap.within([(ENDS - 0.12) * cos(TURNED), y + 0.02, -(ENDS - 0.12) * sin(TURNED)], [0, 0.1, -0.06]);
  heap.turned({ color: "#6d6880", of: "stone", rough: 0.8 }, [[0.13, 0], [0.13, 0.05], [0.09, 0.09], [0.06, 0.13], [0.035, 0.15]], 0, 0, 0, 14);
  heap.add(new THREE.BoxGeometry(0.052, 0.86, 0.034, 1, 6, 1).translate(0, 0.55, 0), iron).add(new THREE.BoxGeometry(0.46, 0.05, 0.034, 4, 1, 1).translate(0, 0.72, 0), iron);
  for (const [a, b] of [[0, 1.0], [-0.25, 0.72], [0.25, 0.72]] as const) heap.ball(iron, [a, b, 0], 0.043, 0.043, 0.034, 10);
  heap.add(new THREE.TorusGeometry(0.13, 0.013, 6, 28).translate(0, 0.72, 0), iron);
  put(heap, { near: true });
}

/** What else of the town stands out of the water: its towers, far off in the haze, and the hills behind it. */
export const town = (towers: readonly (readonly [x: number, z: number, wide: number, high: number, top: number])[]) => ({ far, light, stuff, roll }: Making): void => {
  const heap = new Heap(), wall: Stuff = { color: "#3d4778", of: "stone", rough: 1 }, dark: Stuff = { color: "#2f3866", of: "stone", rough: 1 };
  for (const [x, z, w, high, top] of towers) {
    heap.within([x, -0.2, z], [0, 0.5, 0.03 * sin(x)]);
    heap.add(new THREE.BoxGeometry(w, high, w).translate(0, high / 2, 0), wall).add(new THREE.ConeGeometry(w * 0.82, top, 4).rotateY(PI / 4).translate(0, high + top / 2, 0), dark);
    heap.limb(dark, [[0, high + top - 0.05, 0], [0, high + top + 0.35, 0]], 0.025, 2, 4).limb(dark, [[-0.11, high + top + 0.2, 0], [0.11, high + top + 0.2, 0]], 0.022, 2, 4);
    heap.add(new THREE.BoxGeometry(w * 0.3, high * 0.32, 0.03).translate(0, high * 0.66, w / 2), { color: "#1b2148", rough: 1 });
  }
  far.add(heap.mesh(stuff(), false));
  ridges({ far, light, roll }, [[-60, 3.4, "#33477c", -50, 40]]);
};

/** How many there are; how many of them are only coming; how large the largest is, from wing to wing. */
const MANY = 132, COMING = 48, SPAN = 0.2;
/** The way they come: from before the moon, over the sea, and in over his head. */
const WAY = new THREE.CatmullRomCurve3(([[7.6, 5.6, -13], [3.4, 3.7, -7], [-1.2, 3.3, -3.6], [-2.5, 2.6, -1.0], [-1.6, 2.0, 0.6], [-0.3, 1.9, 0.7]] as const).map((p) => new THREE.Vector3(...p)));
function flock({ near, stuff, onFrame, maps }: Making): void {
  // One wing of one of them, its edge at 0 and its tip to the right; the other is the same one turned over.
  const wing = new Heap(), body = new Heap(), pale: Stuff = { color: "#eef0ff", under: "#c9cbe6", of: "wool", rough: 0.8, thin: 0.45, glow: 0.05 };
  const lobe = (points: readonly (readonly [number, number])[], from: readonly [number, number], z: number) => wing.sheet(pale, points.length - 1, 2, (u, v): V3 => { const [x, y] = points[Math.round(u * (points.length - 1))]!; return [mix(from[0], x, v), mix(from[1], y, v), z + 0.10 * v * v * x]; }, (x, y) => [x * 0.2, y * 0.2, 0], false, (u, v) => (v > 0.9 ? "#a9a4c4" : v < 0.1 ? "#c2bddb" : "#eef0ff"));
  lobe([[0.02, 0.5], [0.45, 0.86], [0.86, 0.98], [1.0, 0.82], [0.86, 0.42], [0.6, 0.12], [0.02, 0.04]], [0, 0.26], 0.02);
  lobe([[0.02, 0.2], [0.56, 0.16], [0.78, -0.12], [0.7, -0.44], [0.42, -0.6], [0.16, -0.36], [0.02, -0.1]], [0, 0.05], 0);
  body.ball({ color: "#cfcbe4", of: "wool", rough: 0.95 }, [0, 0.06, 0.03], 0.11, 0.42, 0.11, 7);
  for (const s of [-1, 1]) body.limb({ color: "#7d5f4a", rough: 0.9 }, [[0, 0.42, 0.04], [s * 0.12, 0.66, 0.08], [s * 0.26, 0.8, 0.06]], 0.018, 3, 3);
  const make = (heap: Heap, n: number) => { const one = heap.mesh(stuff({}), false), all = new THREE.InstancedMesh(one.geometry, one.material, n); all.castShadow = heap === wing; all.frustumCulled = false; near.add(all); return all; };
  const wings = make(wing, MANY * 2), bodies = make(body, MANY), glow = new THREE.PointLight("#ffc987", 0, 0, 2.1);
  const shine = new THREE.Sprite(new THREE.SpriteMaterial({ map: maps.dot, color: "#ffb463", fog: false, opacity: 0, ...LIGHT }));
  shine.renderOrder = 59;
  near.add(glow, shine);
  const at = new THREE.Vector3(), before = new THREE.Vector3(), rest = new THREE.Vector3(), q = new THREE.Quaternion(), turn = new THREE.Euler(), size = new THREE.Vector3(), m = new THREE.Matrix4(), hinge = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), nought = new THREE.Vector3(), about = new THREE.Vector3(0, 1, 0), mid = new THREE.Vector3(), tint = new THREE.Color();
  /** Where the `i`th of them is at `time`. */
  const place = (i: number, time: number, f: Now, into: THREE.Vector3): number => {
    const a = (i * 0.618034) % 1, b = (i * 0.754878) % 1, c = (i * 0.56984) % 1, off = f.did("keep", 260, 700), rises = f.did("give", 330, 1500), goes = f.did("fly", 200, 1500);
    let shown = 1;
    if (i < COMING) {
      const u = (a + time * (0.022 + 0.008 * b)) % 1;
      WAY.getPoint(u, into);
      const wide = 0.1 + 0.62 * u * (1.2 - u) * (0.3 + 1.7 * c);
      into.x += wide * sin(time * (0.9 + b) + i * 2.4); into.y += 0.7 * wide * cos(time * (1.1 + c) + i); into.z += wide * cos(time * 0.8 + i * 1.7);
      shown = ramp(u, 0, 0.05) * ramp(u, 1, 0.94);
    } else {
      // Round it, each on a ring of its own that leans its own way; the nearer the quicker.
      const low_ = i % 4 === 0, r = low_ ? 0.24 + 0.5 * c : 0.4 + 2.15 * c ** 1.6, w = (i % 5 === 0 ? -1 : 1) * (1.5 / (0.5 + r)), t = time * w + a * TAU, lean = (b - 0.5) * 1.5, x = r * cos(t), z = r * 0.95 * sin(t) , y = 0.24 * r * sin(t * 2.1 + i) * 0.5 + 0.1 * sin(time * 3.1 + i * 2);
      if (low_) into.set(x, 0.12 * sin(t * 1.7 + i) - 0.08, z).add(mid);
      else into.set(x * cos(lean) - y * sin(lean), 0.16 + abs(x) * 0.08 + x * sin(lean) * 0.72 + y + 0.30 * r * (b - 0.25), z * (z > 0 ? 0.92 : 1)).add(mid);
      // Not into the roof.
      const [, roof] = on(into.x * cos(TURNED) - into.z * sin(TURNED), max(0, into.x * sin(TURNED) + into.z * cos(TURNED)) / cos(FALLS)), low = roof + 0.09 + 0.05 * b;
      if (into.y < low) into.y = low + (low - into.y) * 0.25;
    }
    // Never before his face.
    rest.copy(into).sub(f.pip);
    if (rest.z > -0.25) { const up = rest.y - 0.1, d = hypot(rest.x, up), out = (0.62 * exp(-d * d * 3.2)) / (d + 0.05); into.x += rest.x * out; into.y += up * out; }
    if (off > 0) { const back = f.since("keep"), k = off * (1 - 0.35 * ramp(back, 900, 2400)); rest.copy(into).sub(mid); const l = max(0.2, rest.length()); into.addScaledVector(rest, (k * (0.55 + 0.6 * a)) * (1.25 / l) ).y += 0.25 * k * b; }
    if (rises > 0) { const t = time * (2.1 + b) + a * TAU, r = (0.22 + 0.55 * c) * (1 + 0.5 * rises); into.lerp(rest.set(f.pip.x + 0.12 + r * cos(t), f.pip.y + 0.35 + 1.55 * a * rises, f.pip.z + 0.1 + r * sin(t)), rises * (i < COMING ? 0.55 : 1)); }
    if (goes > 0) into.lerp(rest.set(f.pip.x - 0.5 + 1.0 * (c - 0.5) - 0.2 * sin(time * 2 + i), f.pip.y - 0.65 * a + 0.25 * sin(time * 3 + i * 2), f.pip.z + 0.9 * (b - 0.3)), goes * (0.4 + 0.45 * c));
    return shown;
  };
  onFrame((f) => {
    const { time } = f;
    if (f.since("fly") < 0) mid.copy(f.flame); else mid.lerp(f.flame, 0.5);
    const lit = f.did("give", 330, 760), away = 1 - f.dark;
    glow.position.set(f.pip.x + 0.15, f.pip.y + 0.55 + 0.6 * lit, f.pip.z + 0.45);
    shine.position.copy(glow.position).setZ(f.pip.z - 0.5);
    shine.scale.setScalar(4.2);
    shine.material.opacity = 0.55 * lit * away;
    glow.intensity = 9 * lit * away * (1 + 0.05 * sin(time * 9));
    times(MANY, (i) => {
      const b = (i * 0.754878) % 1, shown = place(i, time, f, before), a = before.x, y = before.y, z = before.z;
      place(i, time + 0.06, f, at);
      const dx = at.x - a, dy = at.y - y, long = SPAN * (0.34 + 0.42 * b * b + 0.2 * ((i * 0.37) % 1)) * shown;
      // Its head goes first, and its back is turned to us or to the sky.
      q.setFromEuler(turn.set(-0.75 + 0.5 * sin(i * 1.9 + time * 0.7), 0.7 * sin(i * 2.7 + time * 0.9), Math.atan2(-dx, abs(dy) + 0.35 * hypot(dx, dy) + 1e-5), "ZXY"));
      m.compose(before.set(a, y, z), q, size.setScalar(max(1e-4, long)));
      bodies.setMatrixAt(i, m);
      const beat = 0.35 + 0.95 * (0.5 + 0.5 * sin(time * (15 + 6 * b) + i * 2.1));
      for (const s of [0, 1]) { hinge.compose(nought, q.setFromAxisAngle(about, s === 0 ? -beat : PI + beat), one); wings.setMatrixAt(i * 2 + s, hinge.premultiply(m)); }
      // Gold by the lantern, and the moon's own colour away from it; with his light in them, gold all through.
      const cold = ramp(before.distanceTo(f.flame), 0.45, 2.3) * (1 - lit), own = 1 + 6 * lit * (0.6 + 0.4 * b);
      tint.setRGB(own * mix(1.1, 0.42, cold), own * mix(mix(1.02, 0.86, lit), 0.66, cold), own * mix(mix(0.84, 0.32, lit), 1.25, cold));
      for (const s of [0, 1]) wings.setColorAt(i * 2 + s, tint);
    });
    for (const x of [wings, bodies]) x.instanceMatrix.needsUpdate = true;
    wings.instanceColor!.needsUpdate = true;
  });
}

/** The lantern held up and out to them, his wings wide. */
const SHOWS_IT: Pose = { arm: [0.9, 0.5, 0.42], hand: [-0.72, -0.5, 0.42], wings: [0.34, 0.22, 0.2], legs: [[0.12, 0.12], [-0.2, 0.14]], lean: [0.02, 0.04], tilt: -0.08, scarf: -0.3 };
/** Held high over him, and out of their reach. */
const WARDS: Pose = { ...SHOWS_IT, arm: [0.5, 1, 0.3], hand: [-0.9, 0.3, 0.4], wings: [0.1, 0.05, 0.34], lean: [-0.04, -0.06] };

export const moths = (): Scene => ({
  eye: { at: [0, 1.5, 5.3], to: [0, 1.62, 0], up: 0, upright: true },
  low: { up: -0.1 },
  moon: { at: [1.35, 1.45, 0.3], shine: 0.75 },
  over: "#5a6fd0", under: "#141633", dim: 0.62,
  skies: { cloud: [0.44, 0.84], swell: 0.05, stars: 0.7 },
  air: [6, 46],
  bounce: 0.1,
  lamp: { power: 1.5, spill: [3.2, 0.5] },
  pip: { at: [0, RIDGE + 0.045, 0.02], tall: 0.92, as: SHOWS_IT, look: [16, 6] },
  marks: { gives: [-0.1, 0.05, 1.9], from: [0.25, 2.5, 0], takes: { give: [0.25, 2.35, 0.1] } },
  answers: {
    give: [{ from: 120, ms: 460, to: { as: "lifts", look: [10, 34] } }],
    fly: [{ from: 60, ms: 520, to: { at: [0.1, RIDGE + 0.6, 0.1], as: "sails", look: [24, 10], beats: 1 }, over: 0.12 }, { from: 580, ms: 1500, to: { at: [3.4, 4.0, -7.5], look: [40, 14] } }],
    keep: [{ from: 60, ms: 320, to: { as: WARDS, look: [8, 14] }, over: 0.05 }],
  },
  pieces: [tiles(0, 3), tiles(4, 7), tiles(8, 10), ridge, cross, town([[-6.4, -9, 0.62, 1.7, 2.6], [-2.6, -17, 0.55, 1.2, 2.2], [3.1, -13, 0.5, 1.0, 2.0], [7.4, -16, 0.8, 1.8, 3.4], [-13, -20, 0.9, 2.0, 3.6]]), flock, ({ mist }) => { mist([-1, 0.5, -5], 12, 1.5, "#4a63a8", 0.4); mist([1, 0.2, -2.2], 8, 0.8, "#4a63a8", 0.25); }],
});
