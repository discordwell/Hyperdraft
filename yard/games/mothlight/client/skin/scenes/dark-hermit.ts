// The Hermit: seen from in its house, a church bell that lies on its side in the shallows. The mouth of it is the window:
// before us the crab's own back, its eyes up on their stalks and its great claw lifted, and out there on a rock Pip, small,
// with his lantern, by the bell it has to spare.

import * as THREE from "three";
import type { Pose, V3 } from "../poses.ts";
import { Heap, PI, TAU, abs, cos, exp, max, mix, ramp, sin, times } from "./cove-stuff.ts";
import type { Stuff } from "./cove-stuff.ts";
import { town } from "./dark-moths.ts";
import type { Making, Now, Scene } from "./scene.ts";

/** The mouth of the bell: its middle, how wide it is there, and how far from us. */
const MOUTH = { x: -0.2, y: 1.32, z: 1.6, r: 1.285 };
/** How far its wall is from the line through the middle of it, going in from the lip: it opens out behind it at once, with a moulding here and there. */
const wallAt = (z: number): number => { const t = max(0, z - MOUTH.z), band = (at: number, wide: number) => exp(-(((t - at) / wide) ** 2)); return MOUTH.r + 1.9 * (1 - exp(-t * 1.3)) - 0.05 * band(0.055, 0.016) - 0.05 * band(0.232, 0.014) - 0.05 * band(0.275, 0.014) - 0.07 * band(0.72, 0.03); };

/**
 * Old bronze from within: brown, and green where the sea has been at it. All along the lip somebody has kept count, four
 * strokes and one across, a night to a stroke. The grain has how far round it is, in the bell's own measure, and how far in.
 */
const BRONZE = /* glsl */ `
  float rough_ = fibre(vec3(fine.xy * 3.2, 1.)), green = smoothstep(.50, .72, fibre(vec3(fine.xy * vec2(1.6, 2.6), 6.)) + .10 * smoothstep(.3, 0., fine.y)), pits = knit(vec3(fine.xy * 34., 3.));
  diffuseColor.rgb *= .62 + .7 * rough_; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.030, .056, .054) * (.6 + .7 * pits), .55 * green);
  height = rough_ * .010 + pits * .0016;
  // The count.
  vec2 at = vec2(fine.x / .30, (fine.y - .142) / .105); float n_ = floor(at.x), kept = step(-.5, at.y) * step(at.y, .5) * step(fine.z, .5), jog = hash3(vec3(n_, 2., 5.)); at.x = fract(at.x) - .5 + .05 * (jog - .5); at.y += .10 * (hash3(vec3(n_, 7., 1.)) - .5);
  float cut = 0.; for (int i = 0; i < 4; i++) { float k = float(i), lean_ = .10 * (hash3(vec3(n_, k, 9.)) - .5); cut = max(cut, (1. - smoothstep(.018, .036, abs(at.x - (-.26 + .15 * k) - lean_ * at.y))) * step(abs(at.y), .36 + .08 * hash3(vec3(n_, k, 4.)))); }
  cut = max(cut, (1. - smoothstep(.020, .040, abs(at.y - (at.x + .03) * .95) * .72)) * step(abs(at.x + .03), .36)) * step(.10, hash3(vec3(n_, 1., 3.))) * step(fine.z, .5) * step(abs(at.y), .55);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012, .010, .014), cut * .92); height -= cut * .010;
`;
const LINED: Stuff = { color: "#3a2c2c", of: "ground", rough: 0.62 };
function house({ near, stuff }: Making): void {
  const heap = new Heap(), round = 120, { x, y, z: from } = MOUTH;
  heap.sheet(LINED, round, 90, (u, v): V3 => { const a = u * TAU, z = from + 3.8 * v ** 2.2, r = wallAt(z); return [x + r * cos(a), y + r * sin(a), z]; }, (_x, _y, z, u) => [u * TAU * 1.2, z - from, u < 0.16 || u > 0.60 ? 1 : 0], true);
  // Its lip is thick, and worn bright.
  const lip: readonly (readonly [number, number])[] = [[1.285, 0.0], [1.29, -0.05], [1.32, -0.085], [1.38, -0.09], [1.43, -0.06], [1.45, 0.0], [1.42, 0.1]];
  heap.sheet({ ...LINED, color: "#6d5644", rough: 0.42 }, round, lip.length - 1, (u, v): V3 => { const a = u * TAU, [r, z] = lip[Math.round(v * (lip.length - 1))]!, worn = 1 + 0.004 * sin(a * 5) + 0.0015 * sin(a * 17); return [x + r * worn * cos(a), y + r * worn * sin(a), from + z]; }, (_x, _y, _z, u, v) => [u * TAU * 1.2, 1.4 + v * 0.3, 1], true);
  const m = heap.mesh(stuff({ ground: BRONZE }), false);
  (m.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  near.add(m);
  // It is cracked, from the lip in, and the night is seen in it.
  const crack = new Heap(), line: readonly (readonly [number, number])[] = [[3.50, 0.0], [3.56, 0.10], [3.50, 0.17], [3.61, 0.27], [3.57, 0.36], [3.68, 0.50], [3.66, 0.60], [3.74, 0.74]];
  crack.sheet({ color: "#05050c", rough: 1 }, 2, line.length - 1, (u, v): V3 => { const i = Math.round(v * (line.length - 1)), [a, t] = line[i]!, b = a + (u - 0.5) * 0.05 * (1 - v) ** 0.7, r = wallAt(from + t) - 0.004; return [x + r * cos(b), y + r * sin(b), from + t]; });
  crack.limb({ color: "#5d6f9c", rough: 0.6, glow: 0.25 }, line.map(([a, t]): V3 => { const b = a + 0.026 * (1 - t), r = wallAt(from + t) - 0.004; return [x + r * cos(b), y + r * sin(b), from + t]; }), 0.004, 24, 4);
  near.add(crack.mesh(stuff({}), false));
}

/** Its shell, red and mottled, with a grain to it, and paler where it is worn. */
const CHITIN = /* glsl */ `
  float mottle = fibre(fine * 2.6), warts = smoothstep(.58, .86, knit(fine * 13.)) * SEEN(13.), fleck = smoothstep(.55, .85, knit(fine * 31.)) * SEEN(31.);
  diffuseColor.rgb *= .55 + .85 * mottle; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.7, 1.9, 1.6) + .012, .40 * warts + .30 * fleck);
  height = warts * .0022 + mottle * .004 + fleck * .0006;
`;
const SHELL: Stuff = { color: "#a8332b", of: "ground", rough: 0.40 }, PALE = "#d8a07c", DARK = "#4a1220";
/** A joint of it: round along a line, broad by `wide` across it and `deep` toward us, its ends closed. */
function joint(heap: Heap, points: readonly V3[], wide: (t: number) => number, deep: (t: number) => number, tone?: (t: number, a: number) => string, rows = 22, across = 18, s: Stuff = SHELL): void {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), at = Array.from({ length: rows + 1 }, (_, i) => curve.getPointAt(i / rows)), way = at.map((_, i) => curve.getTangentAt(i / rows)), side = way.map((t) => new THREE.Vector3(0, 0, 1).cross(t).normalize()), front = way.map((t, i) => t.clone().cross(side[i]!).normalize());
  heap.sheet(s, across, rows, (u, v): V3 => { const i = Math.round(v * rows), a = u * TAU, close = Math.sqrt(max(0, 1 - max(0, (abs(v - 0.5) * 2 - 0.86) / 0.14) ** 2)), w = wide(v) * close * cos(a), d = deep(v) * close * sin(a), m = at[i]!, n = side[i]!, f = front[i]!; return [m.x + n.x * w + f.x * d, m.y + n.y * w + f.y * d, m.z + n.z * w + f.z * d]; }, (x, y, z) => [x, y, z], true, tone === undefined ? undefined : (u, v) => tone(v, u * TAU));
}
const lerp = (a: string, b: string, k: number): string => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;

/** Where it squats, and how it breathes. */
const CRAB: V3 = [0.36, 0.06, 2.22];
const stills = (f: Now): number => f.did("still", 200, 620);
const breath = (f: Now): number => 0.010 * sin(f.time * 1.3) * (1 - stills(f));
function crab({ near, stuff, onFrame }: Making): void {
  const chitin = stuff({ ground: CHITIN }), plain = stuff({}), all = new THREE.Group(), back = new Heap(), grey = new Heap(), [W, H, D] = [0.80, 0.46, 0.52];
  // Its back, broad and low, a furrow over it and one down the middle, teeth along the front of its sides.
  back.sheet(SHELL, 100, 44, (u, v): V3 => {
    const a = u * TAU, p = v * PI * 0.72, s = sin(p), c = cos(p), ca = cos(a), sa = sin(a), rim = exp(-(((p - 1.45) / 0.2) ** 2));
    const x = W * Math.sign(ca) * abs(ca) ** 0.86 * s ** 0.9 * (1 + 0.07 * rim * max(0, sin(a * 11 + 0.6)) ** 2 * (sa < 0.35 ? 1 : 0)), z = D * Math.sign(sa) * abs(sa) ** 0.9 * s;
    const furrow = exp(-(((v - 0.50 - 0.05 * cos(a * 2)) / 0.018) ** 2)) * ramp(sa, 0.1, 0.45), middle = exp(-((x / 0.012) ** 2)) * ramp(z, 0.08, 0.2), humps = 0.035 * exp(-(((x - 0.26) / 0.16) ** 2) - ((z - 0.02) / 0.2) ** 2) + 0.035 * exp(-(((x + 0.26) / 0.16) ** 2) - ((z - 0.02) / 0.2) ** 2);
    return [x, H * c + humps - 0.022 * furrow - 0.012 * middle, z];
  }, (x, y, z) => [x + 4, y, z], true, (u, v, x, _y, z) => { const sa = sin(u * TAU), furrow = exp(-(((v - 0.50 - 0.05 * cos(u * TAU * 2)) / 0.03) ** 2)) * ramp(sa, 0.1, 0.45); return lerp(lerp("#a8332b", "#cf5a3c", 0.5 * exp(-((v / 0.35) ** 2)) + 0.3 * ramp(v, 0.5, 0.62)), DARK, max(0.85 * furrow, 0.5 * exp(-((x / 0.02) ** 2)) * ramp(z, 0.08, 0.2), ramp(v, 0.68, 0.85))); });
  // Bumps in rows on it, and what has settled there.
  times(26, (i) => { const a = 0.35 + (i % 13) * 0.2, k = i < 13 ? 0.80 : 0.52, x = W * k * cos(a), z = D * k * sin(a) * 0.94, y = H * Math.sqrt(max(0.02, 1 - k * k)); back.ball({ ...SHELL, color: "#c9573f" }, [x, y - 0.004, z], 0.020 + 0.008 * sin(i * 2.1), 0.016, 0.020, 8); });
  ([[0.40, 0.30, 0.074], [0.49, 0.22, 0.06], [0.33, 0.21, 0.05], [0.47, 0.35, 0.045], [0.54, 0.31, 0.04]] as const).forEach(([x, z, r], i) => {
    const y = H * Math.sqrt(max(0.05, 1 - (x / W) ** 2 - (z / D) ** 2)) - 0.01;
    grey.within([x, y, z], [0.35 + 0.12 * i, 0, -0.42]).sheet({ color: "#d6d2de", under: "#8d8a9c", of: "stone", rough: 0.9 }, 22, 5, (u, v): V3 => { const a = u * TAU, k = r * (1 - 0.52 * v) * (1 + 0.10 * sin(a * 8 + i)); return [k * cos(a), r * 1.15 * v, k * sin(a)]; }, undefined, true).ball({ color: "#14121e", rough: 1 }, [0, r * 1.12, 0], r * 0.42, r * 0.1, r * 0.42, 10).within([0, 0, 0]);
  });
  const shell = back.mesh(chitin, true), more = grey.mesh(plain, false);
  all.add(shell, more);
  // Two eyes, each on its stalk, and each with a mind of its own.
  ([[-0.17, 0.44, 0.03], [0.13, 0.47, -0.03]] as const).forEach(([x, high, lean], i) => {
    const g = new THREE.Group(), stalk = new Heap(), ball = new Heap();
    joint(stalk, [[0, -0.05, 0], [lean * 0.4, high * 0.45, -0.02], [lean, high, -0.03]], (t) => 0.052 - 0.016 * t + 0.012 * exp(-((t / 0.12) ** 2)), (t) => 0.050 - 0.016 * t, (t) => lerp("#b23c2e", "#e0815a", t), 14, 12);
    const eye = new THREE.Group();
    ball.ball({ color: "#f6f1e6", rough: 0.16, glow: 0.16 }, [0, 0, 0], 0.092, 0.092, 0.092, 22).ball({ color: "#0a0812", rough: 0.08 }, [0, 0, 0.058], 0.050, 0.056, 0.040, 16).ball({ color: "#ffffff", glow: 1, rough: 0.2 }, [0.018, 0.024, 0.094], 0.012, 0.012, 0.006, 8);
    // The lid is of its shell, and comes down over the ball.
    const lid = new Heap();
    lid.add(new THREE.SphereGeometry(0.099, 22, 9, 0, TAU, 0, PI * 0.36), { ...SHELL, color: "#c4513a" }, (a, b, c) => [a, b, c]);
    const cover = lid.mesh(chitin, false);
    eye.add(ball.mesh(plain, false)); eye.position.set(lean, high + 0.05, -0.03);
    cover.position.copy(eye.position);
    g.add(stalk.mesh(chitin, true), eye, cover);
    g.position.set(x, 0.33, -0.30);
    all.add(g);
    onFrame((f) => {
      // Now and then one of them has a look at us.
      const u = (f.time * (i ? 0.071 : 0.052) + i * 0.37) % 1, us = (ramp(u, 0.66, 0.69) - ramp(u, 0.80, 0.83)) * (1 - stills(f)) * (f.doing.deed == null ? 1 : 0), still = stills(f), winks = max(max(0, sin(f.time * 1.1 + i * 0.5)) ** 160, 0.55 * still), gives = f.did("give", 200, 420) - 0.6 * f.did("give", 900, 1300);
      eye.rotation.set(mix(0.12 + 0.2 * gives, 0.0, us), mix(-1.02 - 0.12 * (1 - i) + 0.10 * sin(f.time * 0.6 + i), -0.15 + 0.3 * i, us), 0, "YXZ");
      cover.rotation.set(-0.5 + 1.1 * winks, eye.rotation.y, 0, "YXZ");
      g.rotation.set(0.05 * sin(f.time * 0.7 + i * 2) * (1 - still) - 0.15 * still, 0, 0.05 * sin(f.time * 0.9 + i * 1.3) * (1 - still) + (i ? -0.1 : 0.1) * still);
      g.position.y = 0.33 - 0.22 * still;
    });
  });
  // Two long feelers that go over all there is.
  ([[-0.10, -1], [0.05, 1]] as const).forEach(([x, s], i) => {
    const heap = new Heap();
    joint(heap, s < 0 ? [[0, 0, 0], [-0.10, 0.46, -0.10], [-0.42, 0.94, -0.18], [-1.0, 1.16, -0.2]] : [[0, 0, 0], [0.06, 0.6, -0.10], [-0.06, 1.12, -0.16], [-0.46, 1.52, -0.2]], (t) => 0.014 - 0.0105 * t, (t) => 0.014 - 0.0105 * t, (t) => lerp("#c4513a", PALE, t), 34, 6);
    const m = heap.mesh(chitin, false);
    m.position.set(x, 0.36, -0.36);
    all.add(m);
    onFrame((f) => { const k = 1 - 0.95 * stills(f); m.rotation.set(0.07 * sin(f.time * 0.8 + i * 2) * k, 0.12 * sin(f.time * 0.53 + i) * k, 0.05 * sin(f.time * 1.1 + i * 1.7) * k + 0.03 * sin(f.time * 6.1) * k * max(0, sin(f.time * 0.4 + i * 3))); });
  });
  all.position.set(...CRAB);
  near.add(all);
  onFrame((f) => { all.position.y = CRAB[1] + breath(f) - 0.16 * stills(f); all.rotation.z = 0.008 * sin(f.time * 0.6) * (1 - stills(f)); });
}
/** Its legs, that hold on to the lip and the wall. */
function legs({ near, stuff, onFrame }: Making): void {
  const chitin = stuff({ ground: CHITIN }), all: readonly (readonly [V3, V3, V3, V3])[] = [
    [[-0.55, 0.16, 0.10], [-1.02, 0.42, -0.02], [-1.22, 0.36, -0.12], [-1.30, 0.62, -0.30]],
    [[-0.52, 0.10, 0.22], [-1.08, 0.16, 0.16], [-1.30, 0.06, 0.06], [-1.45, 0.34, -0.10]],
    [[-0.45, 0.04, 0.32], [-0.94, -0.02, 0.42], [-1.12, -0.10, 0.36], [-1.22, 0.10, 0.22]],
    [[0.62, 0.10, 0.18], [1.06, 0.34, 0.14], [1.22, 0.30, 0.02], [1.33, 0.60, -0.14]],
    [[0.56, 0.02, 0.30], [1.02, 0.08, 0.36], [1.18, 0.02, 0.26], [1.30, 0.26, 0.10]],
  ];
  all.forEach(([a, b, c, d], i) => {
    const heap = new Heap(), k = 1 - 0.1 * (i % 3), mid = (p: V3, q: V3, t: number, up: number): V3 => [mix(p[0], q[0], t), mix(p[1], q[1], t) + up, mix(p[2], q[2], t)];
    joint(heap, [a, mid(a, b, 0.5, 0.03), b], (t) => k * (0.082 + 0.030 * sin(PI * t) - 0.012 * t), (t) => k * (0.070 + 0.020 * sin(PI * t)), (t) => lerp("#8a2a28", "#c4513a", t), 16, 14);
    joint(heap, [b, mid(b, c, 0.5, 0.02), c], (t) => k * (0.062 + 0.016 * sin(PI * t)), (t) => k * 0.060, (t) => lerp("#a8332b", "#cf6a48", t), 10, 14);
    joint(heap, [c, mid(c, d, 0.5, 0.02), d], (t) => k * (0.056 * (1 - t) ** 0.8 + 0.004), (t) => k * (0.050 * (1 - t) ** 0.8 + 0.004), (t) => lerp("#b8402f", t > 0.75 ? "#2a1420" : PALE, t), 14, 12);
    const m = heap.mesh(chitin, i < 3);
    m.position.set(...CRAB);
    near.add(m);
    onFrame((f) => {
      // One of them is put down anew now and then.
      const u = (f.time * 0.11 + i * 0.23) % 1, lifts = sin(PI * ramp(u, 0.9, 1)) * (1 - stills(f));
      m.position.set(CRAB[0], CRAB[1] + breath(f) * 0.6 - 0.05 * stills(f), CRAB[2]);
      m.rotation.set(0, 0, (a[0] < 0 ? -1 : 1) * (0.05 * lifts - 0.03 * stills(f)));
    });
  });
}
/** The great claw: an arm to it, the hand with the finger that does not move, and the one that does. */
const WRIST: V3 = [1.03, 0.55, 2.06];
function claw({ near, stuff, onFrame }: Making): void {
  const chitin = stuff({ ground: CHITIN }), arm = new Heap(), palm = new Heap(), finger = new Heap(), hand = new THREE.Group(), thumb = new THREE.Group();
  joint(arm, [[0, 0, 0], [0.16, 0.06, 0], [0.30, 0.02, -0.02]], (t) => 0.13 + 0.03 * sin(PI * t), (t) => 0.12 + 0.02 * sin(PI * t), (t) => lerp(DARK, "#a8332b", t), 14, 18);
  joint(arm, [[0.26, 0.0, -0.02], [0.32, 0.10, -0.03], [0.33, 0.21, -0.04]], (t) => 0.10 + 0.03 * sin(PI * t), (t) => 0.10 + 0.02 * sin(PI * t), () => "#c4513a", 10, 18);
  const m = arm.mesh(chitin, true);
  m.position.set(0.70, 0.42, 2.10);
  near.add(m);
  // The hand is as large as all of the rest of it; teeth along what it shuts on.
  joint(palm, [[0, -0.02, 0], [0.05, 0.18, 0], [0.12, 0.42, 0], [0.15, 0.62, 0], [0.09, 0.84, 0], [-0.02, 1.0, 0]], (t) => (t < 0.52 ? mix(0.10, 0.245, ramp(t, 0, 0.34)) : mix(0.245, 0.012, ramp(t, 0.44, 1) ** 0.85)), (t) => (t < 0.5 ? mix(0.09, 0.19, ramp(t, 0, 0.3)) : mix(0.19, 0.02, ramp(t, 0.42, 1) ** 0.9)), (t, a) => lerp(lerp("#a8332b", "#cf5a3c", 0.5 * max(0, sin(a))), t > 0.86 ? "#2a1420" : PALE, t > 0.86 ? ramp(t, 0.86, 0.94) : 0.75 * ramp(t, 0.58, 0.84)), 44, 28);
  joint(finger, [[0, 0, 0], [-0.10, 0.10, 0], [-0.155, 0.27, 0], [-0.12, 0.45, 0], [-0.03, 0.58, 0]], (t) => mix(0.085, 0.10, ramp(t, 0, 0.25)) * (1 - ramp(t, 0.3, 1) * 0.94), (t) => 0.095 * (1 - 0.9 * ramp(t, 0.25, 1)), (t, a) => lerp(lerp("#a8332b", "#cf5a3c", 0.5 * max(0, sin(a))), t > 0.84 ? "#2a1420" : PALE, t > 0.84 ? ramp(t, 0.84, 0.93) : 0.75 * ramp(t, 0.35, 0.8)), 30, 20);
  for (const [x, y, r] of [[-0.045, 0.60, 0.030], [-0.035, 0.68, 0.034], [-0.045, 0.77, 0.026], [-0.05, 0.85, 0.020]] as const) palm.ball({ ...SHELL, color: "#e6c3a0" }, [x + 0.085, y, 0.0], r, r * 0.9, r * 1.2, 10);
  for (const [x, y, r] of [[-0.075, 0.22, 0.026], [-0.05, 0.31, 0.030], [-0.04, 0.40, 0.022]] as const) finger.ball({ ...SHELL, color: "#e6c3a0" }, [x - 0.062, y, 0.0], r, r * 0.9, r * 1.2, 10);
  times(12, (i) => { palm.ball({ ...SHELL, color: "#cf6a48" }, [0.02 + 0.045 * (i % 4) + 0.02 * sin(i), 0.18 + 0.115 * (i / 4 | 0) + 0.03 * (i % 2), 0.165 + 0.018 * sin(i * 2)], 0.018, 0.018, 0.012, 8); });
  thumb.add(finger.mesh(chitin, true));
  thumb.position.set(-0.09, 0.40, 0);
  hand.add(palm.mesh(chitin, true), thumb);
  hand.scale.setScalar(1.27);
  // What is between them when it reaches: one length, that is put from the one to the other.
  const between = new Heap(), from = new THREE.Vector3(1.02, 0.55, 2.05), way = new THREE.Vector3(), y = new THREE.Vector3(0, 1, 0);
  joint(between, [[0, 0, 0], [0, 0.5, 0], [0, 1, 0]], (t) => 0.085 + 0.025 * sin(PI * t), (t) => 0.08 + 0.02 * sin(PI * t), (t) => lerp("#8a2a28", "#c4513a", t), 14, 16);
  const reaches = between.mesh(chitin, true);
  reaches.position.copy(from);
  near.add(hand, reaches);
  onFrame((f) => {
    const still = stills(f), out = f.did("give", 160, 520), takes = f.did("give", 560, 700), back = f.did("give", 900, 1500), reach = out * (1 - back), idle = 1 - still, snaps = max(0, sin(f.time * 0.47)) ** 40 * idle, hails = f.did("spare", 240, 520) * (1 - f.did("spare", 1200, 1700));
    hand.position.set(mix(mix(WRIST[0], 0.36, reach), 0.62, still), mix(mix(WRIST[1], 0.38, reach), 0.42, still) + breath(f) * 1.4, mix(mix(WRIST[2], 1.72, reach), 1.86, still));
    // Up like a sign over a door; out to him; or before its face, as the door itself.
    hand.rotation.set(-0.95 * reach, 0.12 * sin(f.time * 0.4) * idle * (1 - reach), mix(mix(0.02 + 0.03 * sin(f.time * 0.62) * idle, 0.95, reach), 0.62, still) - 0.2 * hails * sin(f.time * 9));
    thumb.rotation.z = 0.10 + 0.05 * sin(f.time * 0.8) * idle - 0.42 * max(snaps, still, takes * (1 - 0.4 * back)) + 0.34 * out * (1 - takes);
    m.rotation.set(0, 0, -0.10 * reach);
    way.copy(hand.position).sub(from);
    const long = way.length();
    reaches.visible = long > 0.08;
    reaches.quaternion.setFromUnitVectors(y, way.divideScalar(max(0.001, long)));
    reaches.scale.set(1, long + 0.10, 1);
  });
}

/** The rock he has come down on, low and wet, with cracks in it. */
const TOP = 0.44;
function rock({ put, roll }: Making): void {
  const heap = new Heap(), s: Stuff = { color: "#7c768e", under: "#3b3a52", of: "stone", rough: 0.72 };
  heap.sheet(s, 80, 26, (u, v): V3 => { const a = u * TAU, r = v, edge = 1 + 0.10 * sin(a * 3 + 1) + 0.06 * sin(a * 7), x = 0.05 + 2.05 * edge * r * cos(a), z = -0.15 + 0.95 * edge * r * sin(a), lie = 1 - ramp(r, 0.55, 1) ** 1.2; return [x, -0.12 + (TOP + 0.12) * lie + 0.022 * sin(x * 4 + z * 2) * lie + 0.014 * sin(x * 9 - z * 7) * lie, z]; }, (x, y, z) => [x * 1.3, y, z * 1.3], true, (_u, v, x, _y, z) => { const c = max(exp(-(((z - 0.14 - 0.10 * sin(x * 3.1) - 0.04 * sin(x * 11)) / 0.012) ** 2)) * ramp(x, -0.6, -0.2), exp(-(((x - 0.62 - 0.12 * sin(z * 5)) / 0.012) ** 2)) * ramp(z, -0.2, 0.2)); return lerp(lerp("#7c768e", "#33463f", 0.8 * ramp(v, 0.62, 0.9)), "#1c1a2a", 0.8 * c); });
  times(9, (i) => { const a = 0.3 + i * 0.32 + 0.2 * roll(), r = 1.0 + 0.08 * roll(); heap.stone({ ...s, color: "#5f5b74" }, [0.05 + 2.1 * r * cos(a), 0.0, -0.15 + 1.0 * r * sin(a)], 0.10 + 0.10 * roll(), 0.07 + 0.05 * roll(), 0.10 + 0.06 * roll(), i + 2, 1); });
  // Limpets.
  times(7, (i) => { const x = -0.2 + 1.5 * roll(), z = 0.28 + 0.12 * roll(); heap.turned({ color: "#a7a2b2", under: "#4c4a5e", of: "stone", rough: 0.9 }, [[0.034, 0], [0.018, 0.022], [0, 0.03]], x, TOP - 0.03 - 0.22 * ramp(z, 0.3, 0.6), z, 10 + (i % 2)); });
  put(heap);
}
/** The one it has to spare: small, whole, green in the creases of it. */
const SPARE: V3 = [0.36, TOP + 0.005, -0.06], HE: V3 = [-0.86, TOP + 0.01, 0.1];
function spare({ near, stuff, onFrame, light }: Making): void {
  const heap = new Heap(), bronze: Stuff = { color: "#a07a4a", under: "#3f4a3c", rough: 0.36, metal: 0.62 }, old = (_u: number, v: number, x: number, y: number) => new THREE.Color("#a8814e").lerp(new THREE.Color("#3f6458"), 0.65 * ramp(sin(y * 24 + 2) * 0.5 + sin(x * 9 + y * 13) * 0.6, 0.35, 1) + 0.2 * v);
  const line: readonly (readonly [number, number])[] = [[0.405, 0.07], [0.43, 0.0], [0.455, 0.0], [0.462, 0.03], [0.44, 0.085], [0.425, 0.10], [0.432, 0.115], [0.41, 0.135], [0.375, 0.24], [0.345, 0.38], [0.325, 0.52], [0.328, 0.545], [0.318, 0.56], [0.322, 0.58], [0.31, 0.60], [0.285, 0.70], [0.235, 0.765], [0.14, 0.80], [0.0, 0.812]];
  heap.add(new THREE.LatheGeometry(line.map(([r, h]) => new THREE.Vector2(r, h)), 48), bronze, undefined, old);
  for (const s of [-1, 1]) heap.limb({ ...bronze, color: "#8a6840" }, [[s * 0.10, 0.79, 0], [s * 0.115, 0.89, 0], [s * 0.05, 0.955, 0], [0, 0.965, 0]], 0.030, 12, 10);
  heap.ball({ ...bronze, color: "#8a6840" }, [0, 0.84, 0], 0.05, 0.08, 0.05, 12);
  // Its dark inside, and the clapper.
  heap.add(new THREE.LatheGeometry([[0.40, 0.03], [0.34, 0.24], [0.29, 0.56], [0.2, 0.72], [0, 0.76]].map(([r, h]) => new THREE.Vector2(r, h)), 32).scale(1, 1, -1), { color: "#1d1620", rough: 0.9 });
  const m = heap.mesh(stuff({}), true), glow = new THREE.PointLight("#ffbe7c", 0, 0, 2.2);
  (m.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  near.add(m, glow);
  onFrame((f) => {
    const up = f.did("spare", 140, 480), over = f.did("spare", 260, 620), down = f.did("spare", 620, 860), rings = f.did("spare", 860, 900) * exp(-f.since("spare") * 0.0022 + 1.9), hops = f.did("spare", 1150, 1200) * abs(sin((f.since("spare") - 1150) * 0.0085)) * (1 - f.did("spare", 1880, 1900));
    const size = 1 + 0.24 * up;
    m.position.set(mix(SPARE[0], HE[0] + 0.02, over), SPARE[1] + (0.98 * up) * (1 - down) + 0.10 * down + 0.05 * hops, mix(SPARE[2], HE[2], over));
    m.rotation.set(0.03 * sin(f.time * 31) * rings, 0, -0.03 + 0.35 * sin(PI * f.did("spare", 160, 640)) + 0.05 * sin(f.time * 27) * rings + 0.10 * sin((f.since("spare") - 1150) * 0.0085) * hops);
    m.scale.setScalar(size);
    // His light comes out from under it.
    glow.position.set(m.position.x + 0.1, TOP + 0.1, m.position.z + 0.5);
    glow.intensity = 1.6 * down * (1 - f.dark) * light.power.value;
  });
}
/** What stands on the far side: the arches of a drowned bridge, that the towers' street went over. */
function bridge({ far, stuff }: Making): void {
  const heap = new Heap(), s: Stuff = { color: "#38427a", of: "stone", rough: 1 }, shape = new THREE.Shape(), n = 7, wide = 1.5;
  shape.moveTo(0, 0); shape.lineTo(0, 1.95); shape.lineTo(n * wide + 0.4, 2.05); shape.lineTo(n * wide + 0.4, 0);
  for (let i = n - 1; i >= 0; i--) { const x = i * wide + 0.4; shape.lineTo(x + 1.1, 0); shape.lineTo(x + 1.1, 0.85); shape.absarc(x + 0.55, 0.85, 0.55, 0, PI, false); shape.lineTo(x, 0); }
  heap.within([-0.1, -0.05, -15], [0, -0.12, 0]).add(new THREE.ExtrudeGeometry(shape, { depth: 0.6, bevelEnabled: false, curveSegments: 10 }), s);
  heap.within([-0.1, 1.95, -14.6], [0, -0.12, 0]).add(new THREE.BoxGeometry(n * wide + 0.5, 0.12, 0.8).translate((n * wide + 0.4) / 2, 0.02, 0), { ...s, color: "#46518c" });
  far.add(heap.mesh(stuff({}), false));
}
/** What little light there is in the house: what comes back from the rock, warm, and the moon's off the wall. */
function within({ near, onFrame, light }: Making): void {
  const warm = new THREE.PointLight("#ff9e6a", 0, 0, 1.6), cold = new THREE.PointLight("#7f97ff", 0, 0, 1.6);
  warm.position.set(-0.7, 1.7, 3.5); cold.position.set(1.0, 2.1, 3.0);
  near.add(warm, cold);
  onFrame((f) => { warm.intensity = 1.5 * light.power.value; cold.intensity = 1.1 * (1 - 0.9 * f.dark); });
}

const GREETS: Pose = { arm: [0.92, 0.22, 0.34], hand: [-0.72, 0.1, 0.5], wings: [0.5, 0.42, 0.14], legs: [[0.06, 0.1], [-0.1, 0.1]], tilt: 0.05 };
/** All of him drawn in, as the bell comes over him. */
const DUCKS: Pose = { arm: [0.34, -0.72, 0.6], hand: [-0.3, -0.7, 0.6], wings: [1.45, 1.4, -0.3], legs: [[0.02, 0.05], [-0.02, 0.05]], lean: [0.1, 0], nod: 0.14 };
const OFFERS: Pose = { arm: [-0.5, -0.6, 0.6], hand: [0.86, 0.36, 0.5], wings: [0.7, 0.6, 0.0], legs: [[0.16, 0.1], [-0.2, 0.1]], lean: [0.14, 0], open: "free" };
/** Shut, like the crab: his wings before him, and not a feeler moving. */
const STANDS: Pose = { arm: [0.5, -0.7, 0.62], hand: [-0.5, -0.7, 0.62], wings: [1.5, 1.5, -0.12], legs: [[0, 0.04], [0, 0.04]], scarf: 0.1 };

export const hermit = (): Scene => ({
  eye: { at: [0, 1.04, 5.0], to: [0, 1.04, 0], up: -0.12, upright: true },
  moon: { at: [-0.86, 1.36, 0.24], shine: 0.7 },
  over: "#4a5fc0", under: "#241a2a", dim: 0.5,
  skies: { stars: 0.7, swell: 0.035 },
  air: [7, 48],
  bounce: 0.3,
  lamp: { power: 0.95, spill: [2.4, 0.7] },
  pip: { at: HE, tall: 0.84, as: GREETS, look: [24, 6] },
  marks: { gives: [-0.42, TOP + 0.02, 0.5], from: [SPARE[0], 0.9, 0.1] },
  answers: {
    spare: [{ from: 60, ms: 260, to: { as: DUCKS, look: [6, -8], tall: 0.78 } }],
    give: [{ from: 60, ms: 340, to: { at: [-0.42, TOP + 0.01, 0.3], as: OFFERS, look: [44, 10] }, over: 0.06 }, { from: 700, ms: 420, to: { at: [-0.6, TOP + 0.01, 0.24], as: GREETS, look: [30, 8] } }],
    still: [{ from: 120, ms: 420, to: { as: STANDS, look: [0, 0] } }],
  },
  pieces: [house, crab, legs, claw, rock, spare, bridge, within, town([[-3.1, -9.5, 0.75, 1.9, 2.6], [-0.4, -17, 0.5, 1.4, 2.2]]), ({ mist }) => { mist([-0.3, 0.5, -4.5], 7, 1.2, "#5670b8", 0.36); }],
});
