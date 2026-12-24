import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from './kit.ts';
import { coat, gloss, sides } from './kit.ts';

// SCP-2006 (2026-12-24, after the painter's eight pictures of it): a huge shaggy thing with horns, claws and a tail under a
// bed sheet that is too small for it, both arms up as a child plays a ghost, and two holes for its eyes, not the same size
// and not at the same height. "It wants to be the scariest thing in the world."
//
// The sheet is one cloth of two panels, front and back, sewn together along its crest: from one wrist over the horns to the
// other. How it hangs in each of its postures is worked out once, as it is built (`DRAPES`), and it goes from one to the
// other point by point. Its two holes are holes: what looks out of them are the eyes on its head.

const { sin, cos, PI, min, max, abs, sqrt, exp } = Math;
const clamp = (x: number, low = 0, high = 1): number => min(high, max(low, x));
const step = (from: number, to: number, x: number): number => { const k = clamp((x - from) / (to - from)); return k * k * (3 - 2 * k); };
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

const fur = coat(0x69443b, 0, .05), pelt = coat(0x774f45, 0, .05), claw = coat(0xf3e2b6, 0, .13), pit = coat(0x1d0b0c, 0, 0);
const white = coat(0xfff6df, 0, .24), pupil = coat(0x171210, .3, 0), glint = coat(0xffffff, 0, .7);
const CLOTH = new THREE.Color(0xd2cbc9), SEWN = new THREE.Color(0xf4ead2), RIM = new THREE.Color(0xeee8e4);

// ---- the sheet ----------------------------------------------------------------------------------------------------------

type Flat = readonly [x: number, y: number];
/** A line through points, each at its own place `u` along it, smooth between them. */
function line(...at: readonly (readonly [u: number, x: number, y: number])[]): (u: number) => Flat {
  const slope = (k: number, i: 1 | 2): number => {
    const a = at[max(0, k - 1)]!, b = at[min(at.length - 1, k + 1)]!;
    return (b[i] - a[i]) / (b[0] - a[0]);
  };
  return (u) => {
    const k = clamp(at.findIndex((p) => p[0] > u) - 1 + (u >= at.at(-1)![0] ? at.length : 0), 0, at.length - 2), a = at[k]!, b = at[k + 1]!, w = b[0] - a[0], t = clamp((u - a[0]) / w), s = t * t, c = s * t;
    const one = (i: 1 | 2): number => (2 * c - 3 * s + 1) * a[i] + (c - 2 * s + t) * w * slope(k, i) + (3 * s - 2 * c) * b[i] + (c - s) * w * slope(k + 1, i);
    return [one(1), one(2)];
  };
}
/** The same line for both halves, from its right one. */
const even = (...right: readonly (readonly [u: number, x: number, y: number])[]): ((u: number) => Flat) =>
  line(...right.filter(([u]) => u > 0).map(([u, x, y]) => [-u, -x, y] as const).reverse(), ...right);

/** How the sheet hangs: its four edges as they are seen from the front, and how far out to the front it is. */
type Drape = {
  /** Along the crest, `u` from its right wrist (-1) to its left (1). */
  readonly crest: (u: number) => Flat;
  readonly hem: (u: number) => Flat;
  /** The line its peaks stand up from. */
  readonly level: number;
  /** Down its left edge, `v` from the crest (0) to the hem (1); the other is its mirror. */
  readonly edge: (v: number) => Flat;
  /** How far out in the middle at a height `v`, and what of that is left at its edges. */
  readonly out: (v: number) => readonly [middle: number, edge: number];
  /** How far down from the crest it is until it is as far out as that. */
  readonly over: number;
  /** How deep its folds are at the hem. */
  readonly folds: number;
  /** Its head's tilt, clockwise, about its neck. */
  readonly tilts: number;
  /** Where it is moved from there. */
  readonly moved?: (at: Point, u: number, v: number, side: 1 | -1) => Point;
};

const FOLDS = 4.7;
/** Its folds: out (1) and in (-1) at `u`, the same ones in every posture. */
const fold = (u: number): number => sin(u * FOLDS * PI + .7 * sin(u * 5.3 + .6) + .5);
const pleat = (u: number): number => sin(u * 10 * PI + 1.1 * sin(u * 4.1));
/** Where the crest's peaks still show in the cloth under them. */
const falls = (v: number): number => (1 - v) ** 1.9;

/** Where the sheet is at (`u`, `v`), on its front (1) or its back (-1). */
type Hangs = (u: number, v: number, side: 1 | -1) => Point;
const hangs = (d: Drape): Hangs => (u, v, side) => {
  const w = clamp(v), peaks = falls(w), [cx, cy] = d.crest(u), [hx, hy] = d.hem(u), [ax, ay] = d.crest(1), [bx, by] = d.hem(1), [ex, ey] = d.edge(w);
  // Straight down from a level line to the hem, the crest's own peaks fading out of it on the way.
  const sinks = (end: Flat, at: Flat, hem: Flat): Flat => [mix(end[0], hem[0], w) + (at[0] - end[0]) * peaks, mix(d.level, hem[1], w) + (at[1] - d.level) * peaks];
  const [gx, gy] = sinks([u * ax, 0], [cx, cy], [hx, hy]), [ox, oy] = sinks([ax, 0], [ax, ay], [bx, by]), far = abs(u) ** 2.2;
  let x = gx + Math.sign(u) * far * (ex - ox), y = gy + far * (ey - oy);
  const [middle, edge] = d.out(w), round = mix(edge, 1, sqrt(max(0, 1 - abs(u) ** 2.6)));
  const low = step(.12, 1, w), in_ = fold(u + (side < 0 ? .37 : 0)), fine = pleat(u);
  const z = (sqrt(clamp(w / d.over)) * middle * round + low * 2.7 * d.folds * in_ + step(0, .08, w) * (1 - step(.3, .8, w)) * .36 * fine) * side;
  y -= low ** 2 * 1.2 * d.folds * in_ - (v - w) * 36;
  if (d.tilts !== 0) {
    const k = step(24, 44, y) * d.tilts, dx = x, dy = y - 36;
    x = dx * cos(k) + dy * sin(k);
    y = 36 + dy * cos(k) - dx * sin(k);
  }
  return d.moved === undefined ? [x, y, z] : d.moved([x, y, z], u, w, side);
};

const DRAPES = {
  // Both arms up.
  up: hangs({
    level: 58,
    crest: even([0, 0, 59.2], [.11, 4.4, 60.6], [.23, 7.7, 64.6], [.36, 10.7, 66.4], [.48, 13.5, 64.7], [.63, 17, 59.4], [.78, 20.4, 55.8], [.9, 24, 56.4], [1, 27, 58]),
    hem: even([0, 0, 21], [.5, 16.4, 21], [.86, 27.6, 22.4], [1, 31.4, 24.6]),
    edge: line([0, 27, 58], [.3, 27.2, 48], [.65, 29, 36], [1, 31.4, 24.6]),
    over: .2,
    out: (v) => [mix(13.8, 18.5, step(.2, 1, v)), mix(.72, .4, step(.45, 1, v))],
    folds: 1,
    tilts: 0,
  }),
  // Both arms down: it hangs over them to the wrists.
  down: hangs({
    level: 58,
    crest: even([0, 0, 60], [.11, 4.2, 61], [.23, 7.6, 64.8], [.36, 10.4, 66.6], [.47, 13, 64.4], [.62, 16.4, 58], [.78, 21, 50], [.9, 25.6, 42.4], [1, 29.4, 35]),
    hem: even([0, 0, 20.6], [.5, 11.6, 20.8], [.86, 18.6, 21.6], [1, 20.6, 22.8]),
    edge: line([0, 29.4, 35], [.1, 26.6, 32.8], [.24, 21.4, 31.4], [.42, 18.4, 29.8], [.65, 18.6, 27.2], [1, 20.6, 22.8]),
    over: .1,
    out: (v) => [mix(13.8, 17.5, step(.2, 1, v)), mix(.72, .5, step(.45, 1, v))],
    folds: .72,
    tilts: .1,
  }),
  // It has started so that the sheet flew up to its hips: narrow at its elbows, and its hem flung out.
  flown: hangs({
    level: 59,
    crest: even([0, 0, 60], [.11, 4.2, 61.4], [.23, 7.6, 65], [.36, 10.4, 66.8], [.48, 13.4, 65], [.63, 17.4, 60], [.78, 20.6, 55], [.9, 22.2, 51.6], [1, 22.8, 49]),
    hem: even([0, 0, 25.4], [.45, 14.4, 27], [.78, 27, 27], [.92, 34.4, 30.4], [1, 37, 34]),
    edge: line([0, 22.8, 49], [.25, 23.4, 42], [.5, 22.2, 35.6], [.72, 25.4, 31.4], [.88, 32, 31.6], [1, 37, 34]),
    over: .2,
    out: (v) => [mix(13.8, 16, step(.1, .5, v)) + 8 * step(.55, 1, v), mix(.72, .5, step(.45, 1, v))],
    folds: 1.15,
    tilts: 0,
  }),
  // It pulls it back on: bunched up in both its hands by the horns, its hem high over the mouth, and one hole beside its eye.
  pulled: hangs({
    level: 52,
    crest: even([0, 0, 54.4], [.11, 4.4, 55.6], [.23, 7.8, 59.6], [.36, 10.6, 61.4], [.48, 13.4, 59.6], [.63, 16, 55.4], [.78, 17.8, 52.4], [.9, 19.2, 50.4], [1, 20.4, 48.6]),
    hem: line([-1, -28, 23], [-.8, -21, 25.6], [-.45, -11.6, 31.4], [0, 0, 32.4], [.45, 13, 28.6], [.8, 23.4, 21.8], [1, 30, 18.4]),
    edge: line([0, 20.4, 48.6], [.3, 20.6, 41.4], [.65, 24.4, 31], [1, 29, 20.6]),
    over: .2,
    out: (v) => [mix(14.4, 19, step(.2, 1, v)), mix(.72, .45, step(.45, 1, v))],
    folds: 1,
    tilts: .04,
    // The face of it hangs too low, and lower on its left.
    moved: ([x, y, z], _u, v) => { const low = step(.04, .24, v) * (1 - step(.36, .85, v)), k = low * step(-3, 8, x); return [x + 2.4 * k, y - 6.4 * low - 1.4 * k, z]; },
  }),
  // It sits: down over its knees to the floor.
  sits: hangs({
    level: 38,
    crest: even([0, 0, 40.4], [.11, 4.4, 41.6], [.23, 7.8, 45], [.36, 10.6, 46.6], [.48, 13.4, 44.4], [.63, 17.4, 38], [.78, 21, 30.4], [.9, 24, 23], [1, 26, 16]),
    hem: even([0, 0, 9.6], [.18, 5, 7], [.4, 11, 6.4], [.62, 16.6, 5], [.86, 23.6, 3], [1, 27.4, 1.6]),
    edge: line([0, 26, 16], [.4, 26.6, 10], [1, 27.4, 1.6]),
    over: .16,
    out: (v) => [mix(13.4, 17, step(.2, 1, v)), mix(.72, .5, step(.45, 1, v))],
    folds: .5,
    tilts: 0,
    // Its two knees stand out under it.
    moved: ([x, y, z], _u, v, side) => (side < 0 ? [x, y, z] : [x, y, z + 7.5 * exp(-(((abs(x) - 8.4) / 5.6) ** 2)) * step(.3, .62, v) * (1 - .5 * step(.7, 1, v))]),
  }),
  // Off its head, and flying behind it from its shoulders.
  flies: (u, v, side) => {
    const roll = sin(v * 8.2 + u * 1.3), wide = 12 + 5 * v, along = 5 + 33 * v, lifts = 2.8 * v * roll;
    return [along * .95 - u * wide * .22, 49 + along * .17 - u * wide * .9 + lifts, -9 + 5 * v * cos(v * 8.2 + u * 1.3) - 2 * u + .5 * side];
  },
} as const satisfies Readonly<Record<string, Hangs>>;
type Hung = keyof typeof DRAPES;

/** Its two holes, where they are in the sheet while its arms are up. */
const HOLES = [{ x: -6.7, y: 50, r: 4.6 }, { x: 6.1, y: 47.2, r: 3.7 }] as const;

/** The place in the sheet that is at (`x`, `y`) on its front while its arms are up. */
function placeOf(x: number, y: number): Flat {
  let u = x / 28, v = .3;
  for (let k = 0; k < 9; k++) {
    const e = 1e-3, [px, py] = DRAPES.up(u, v, 1), [ux, uy] = DRAPES.up(u + e, v, 1), [vx, vy] = DRAPES.up(u, v + e, 1);
    const a = (ux - px) / e, b = (vx - px) / e, c = (uy - py) / e, d = (vy - py) / e, det = a * d - b * c, dx = x - px, dy = y - py;
    u = clamp(u + (d * dx - b * dy) / det, -.98, .98);
    v = clamp(v + (a * dy - c * dx) / det, .02, .98);
  }
  return [u, v];
}

/** A coat of its own for the cloth: seen from both sides, darker inside, with its two holes cut out. */
function linen() {
  const lit = gloss(), base = lit.material.onBeforeCompile;
  lit.material.side = THREE.DoubleSide;
  lit.material.userData['holes'] = HOLES;
  lit.material.onBeforeCompile = (shader, renderer) => {
    base(shader, renderer);
    shader.vertexShader = `attribute vec2 lies; varying vec2 cut;\n${shader.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n cut = lies;');
    shader.fragmentShader = `varying vec2 cut;\n${shader.fragmentShader}`
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${HOLES.map(({ x, y, r }) => `if (distance(cut, vec2(${x.toFixed(3)}, ${y.toFixed(3)})) < ${r.toFixed(3)}) discard;`).join('\n        ')}
        if (!gl_FrontFacing) diffuseColor.rgb *= .42;`)
      .replace('0.49 - polish.x * 0.45', '.86')
      // Cloth takes less of the cool light at its edges than what shines does.
      .replace('* edge *', '* edge * .4 *');
  };
  return lit;
}

/** One way the cloth hangs, point by point. */
type Shape = { readonly points: Float32Array; readonly faces: Float32Array };
/** The whole cloth, its hem and its stitches: every point of it a place in the sheet (`u`, `v`) and how far off it. */
function weave() {
  const at: (readonly [u: number, v: number, off: number, side: 1 | -1])[] = [], tints: number[] = [], lies: number[] = [], index: number[] = [];
  const point = (u: number, v: number, off: number, side: 1 | -1, tint: THREE.Color, shade: number, where: Flat = [999, 999]): number => {
    at.push([u, v, off, side]);
    tints.push(tint.r * shade, tint.g * shade, tint.b * shade);
    lies.push(...where);
    return at.length - 1;
  };
  const quad = (a: number, b: number, c: number, d: number): void => { index.push(a, b, c, b, d, c); };
  /** A round cord along places in the sheet. */
  const cord = (tint: THREE.Color, thick: number, side: 1 | -1, round: number, path: readonly Flat[], closed = false, off = 0): void => {
    const n = path.length, rings = path.map(([u, v], i) => {
      const a = path[closed ? (i + n - 1) % n : max(0, i - 1)]!, b = path[closed ? (i + 1) % n : min(n - 1, i + 1)]!, du = (b[0] - a[0]) * 29, dv = (b[1] - a[1]) * 36, l = Math.hypot(du, dv) || 1;
      const slim = closed || (i > 0 && i < n - 1) ? 1 : .35;
      return Array.from({ length: round }, (_, k) => {
        const q = (k / round) * 2 * PI, w = cos(q) * thick * slim;
        return point(u - (dv / l) * w / 29, v + (du / l) * w / 36, off + sin(q) * thick * slim, side, tint, 1);
      });
    });
    for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < round; k++) { const [a, b, c, d] = [rings[i]![k]!, rings[i]![(k + 1) % round]!, rings[(i + 1) % n]![k]!, rings[(i + 1) % n]![(k + 1) % round]!]; if (side > 0) quad(a, c, b, d); else quad(a, b, c, d); };
  };
  const ACROSS = 64, DOWN = 28, ROWS = 1.35, firsts: number[] = [];
  for (const side of [1, -1] as const) {
    const rows: number[][] = [];
    for (let r = 0; r <= DOWN; r++) {
      const v = (r / DOWN) ** ROWS;
      rows.push(Array.from({ length: ACROSS + 1 }, (_, c) => {
        const u = -1 + (2 * c) / ACROSS, [x, y] = DRAPES.up(u, v, 1), low = step(.1, .9, v);
        // A little darker where it folds in, so its folds are seen on a phone too.
        return point(u, v, 0, side, CLOTH, 1 - .17 * low * (.5 - .5 * fold(u + (side < 0 ? .37 : 0))) - .05 * (1 - low) * (.5 - .5 * pleat(u)), side > 0 ? [x, y] : [999, 999]);
      }));
    }
    firsts.push(rows[0]![0]!);
    for (let r = 0; r < DOWN; r++) for (let c = 0; c < ACROSS; c++) {
      const [a, b, e, f] = [rows[r]![c]!, rows[r]![c + 1]!, rows[r + 1]![c]!, rows[r + 1]![c + 1]!];
      if (side > 0) quad(a, e, b, f); else quad(a, b, e, f);
    }
    // Its hem and its two edges are turned over, and the hem is sewn.
    cord(CLOTH, .9, side, 6, Array.from({ length: 61 }, (_, k) => [-1 + k / 30, 1]));
    for (const e of [-1, 1]) cord(CLOTH, .7, side, 6, Array.from({ length: 25 }, (_, k) => [e, k / 24]));
    for (let k = 0; k < 20; k++) {
      const u = -.955 + k * .1005;
      cord(SEWN, .66, side, 6, [0, .25, .5, .75, 1].map((t) => [u - .037 + .074 * t, .915]), false, .5);
    }
  }
  for (const { x, y, r } of HOLES) cord(RIM, .36, 1, 6, Array.from({ length: 30 }, (_, k) => placeOf(x + (r + .1) * cos((k / 30) * 2 * PI), y + (r + .1) * sin((k / 30) * 2 * PI))), true, .1);

  /** The whole cloth hung one way: where each of its points is, and how it faces. What lies on the sheet is laid on it from the nearest of its own points. */
  const hung = (d: Hangs): Shape => {
    const out = new Float32Array(at.length * 3), own = (DOWN + 1) * (ACROSS + 1);
    for (const [k, side] of ([1, -1] as const).entries()) for (let i = 0; i < own; i++) { const [u, v] = at[firsts[k]! + i]!; out.set(d(u, v, side), (firsts[k]! + i) * 3); }
    shaped.setAttribute('position', new THREE.BufferAttribute(out, 3));
    shaped.computeVertexNormals();
    const n = shaped.getAttribute('normal').array as Float32Array;
    at.forEach(([u, v, off, side], i) => {
      const from = firsts[side > 0 ? 0 : 1]!;
      if (i >= from && i < from + own) return;
      const c = (clamp(u, -1, 1) + 1) / 2 * ACROSS, q = clamp(v) ** (1 / ROWS) * DOWN, c0 = min(ACROSS - 1, Math.floor(c)), r0 = min(DOWN - 1, Math.floor(q)), a = c - c0, b = q - r0, p = from + r0 * (ACROSS + 1) + c0;
      for (let k = 0; k < 3; k++) {
        const over = (x: Float32Array): number => mix(mix(x[p * 3 + k]!, x[(p + 1) * 3 + k]!, a), mix(x[(p + ACROSS + 1) * 3 + k]!, x[(p + ACROSS + 2) * 3 + k]!, a), b);
        out[i * 3 + k] = over(out) + off * over(n) + (k === 0 ? (u - clamp(u, -1, 1)) * 29 : k === 1 ? -max(0, v - 1) * 36 : 0);
      }
    });
    shaped.deleteAttribute('normal');
    shaped.computeVertexNormals();
    const faces = (shaped.getAttribute('normal').array as Float32Array).slice();
    // One cloth over the crest: its two panels are as smooth there as anywhere.
    for (let c = 0; c <= ACROSS; c++) for (let k = 0; k < 3; k++) { const f = (firsts[0]! + c) * 3 + k, b = (firsts[1]! + c) * 3 + k, both = faces[f]! + faces[b]!; faces[f] = faces[b] = both; }
    return { points: out, faces };
  };
  const shaped = new THREE.BufferGeometry();
  shaped.setIndex(index);
  const shapes = Object.fromEntries((Object.keys(DRAPES) as Hung[]).map((k) => [k, hung(DRAPES[k])])) as Record<Hung, Shape>;
  shaped.dispose();

  const geometry = new THREE.BufferGeometry(), position = new THREE.BufferAttribute(shapes.up.points.slice(), 3), normal = new THREE.BufferAttribute(shapes.up.faces.slice(), 3);
  geometry.setIndex(index);
  geometry.setAttribute('position', position);
  geometry.setAttribute('normal', normal);
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3));
  geometry.setAttribute('coat', new THREE.Float32BufferAttribute(at.flatMap(() => [0, .05]), 2));
  geometry.setAttribute('lies', new THREE.Float32BufferAttribute(lies, 2));
  let last = 'up1.000';
  /** Hangs it as so much of each of its postures. */
  const drape = (parts: Readonly<Partial<Record<Hung, number>>>): void => {
    const some = (Object.entries(parts) as [Hung, number][]).filter(([, k]) => k > .001), now = some.map(([k, n]) => `${k}${n.toFixed(3)}`).join();
    if (now === last) return;
    last = now;
    const all = some.reduce((sum, [, k]) => sum + k, 0), to = position.array, faces = normal.array;
    to.fill(0);
    faces.fill(0);
    for (const [k, n] of some) {
      const from = shapes[k], part = n / all;
      for (let i = 0; i < to.length; i++) { to[i]! += from.points[i]! * part; faces[i]! += from.faces[i]! * part; }
    }
    position.needsUpdate = normal.needsUpdate = true;
  };
  return { geometry, drape };
}

// ---- what is under it ---------------------------------------------------------------------------------------------------

/** A limb that is thick at one end and thin at the other. */
function taper(p: Piece, color: number, path: readonly Point[], thick: (t: number) => number, round = 14): void {
  const curve = new THREE.CatmullRomCurve3(path.map((q) => new THREE.Vector3(...q))), n = path.length * 6, tube = new THREE.TubeGeometry(curve, n, 1, round), at = tube.getAttribute('position');
  const mid = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    curve.getPointAt(i / n, mid);
    for (let k = 0; k <= round; k++) {
      const j = i * (round + 1) + k;
      q.fromBufferAttribute(at, j).sub(mid).multiplyScalar(thick(i / n)).add(mid);
      at.setXYZ(j, q.x, q.y, q.z);
    }
  }
  tube.computeVertexNormals();
  p.shape(color, tube, 0, 0, 0);
}
/** A claw from `at`, `long` along `way` and bent over to one side. */
function talon(p: Piece, [x, y, z]: Point, way: number, long: number, thick: number, bends: number, out = 0): void {
  const dx = sin(way), dy = cos(way), px = cos(way), py = -sin(way);
  const on = (t: number, b: number): Point => [x + dx * long * t + px * bends * b, y + dy * long * t + py * bends * b, z + out * t];
  taper(p, claw, [on(-.15, 0), on(.35, .16), on(.72, .5), on(1, 1)], (t) => thick * sqrt(max(.004, 1 - t ** 1.7)) * (t < .1 ? .8 + 2 * t : 1), 10);
}
/** A lock of its coat: flat, wide at the root and pointed, down from `y`. */
function lock(p: Piece, color: number, x: number, y: number, z: number, wide: number, long: number, tilt: number, turn = 0): void {
  const flat = new THREE.LatheGeometry([[0, 0], [.72, -.08], [1, -.34], [.9, -.58], [.56, -.82], [.2, -.96], [0, -1]].map(([r, d]) => new THREE.Vector2(r! * wide, d! * long)).reverse(), 12);
  p.shape(color, flat.scale(1, 1, .5).rotateX(-.16).rotateY(turn), x, y, z, tilt);
}
/** A row of them round the front of a limb, `n` from one side to the other; `down` 0 for one that is held upside down. */
function fringe(p: Piece, y: number, wide: number, out: number, n: number, long: number, thick: number, down: 0 | 1 = 1): void {
  for (let k = 0; k < n; k++) {
    const q = mix(-1.35, 1.35, k / (n - 1));
    lock(p, k % 2 ? fur : pelt, sin(q) * wide * .94, y + (k % 2 ? 1 : 0), cos(q) * out * .94, thick, long, down ? sin(q) * .12 : PI - sin(q) * .12, down ? q * .8 : -q * .8);
  }
}

/** An arm: where its shoulder, its elbow and its hand are, and the way its claws point. */
type Arm = readonly [shoulder: Point, elbow: Point, hand: Point, claws: Point];
/** How it is held as a whole. Its own right is the left of the picture (-x). */
type Posture = {
  readonly sheet: Hung;
  readonly arms: readonly [Arm, Arm];
  /** Its head, from where it is as it stands: moved, tilted (clockwise) and bowed. */
  readonly head: readonly [x: number, y: number, z: number, tilt: number, bow: number];
  /** Its two feet, from the middle, and each leg thrown out to the side. */
  readonly legs: readonly [readonly [x: number, y: number, z: number, out: number], readonly [x: number, y: number, z: number, out: number]];
  /** How far its trunk is down, and the whole of it tipped forward, to the left. */
  readonly down: number;
  readonly tips: number;
  /** How far its lids are down, how large its eyes are, and where they look. */
  readonly lids: number;
  readonly eyes: number;
  readonly looks: Flat;
  /** How much of its real head is there to see, how wide its jaw is open (-1 is shut tight), and how angry its brows are. */
  readonly bare: number;
  readonly jaw: number;
  readonly angry: number;
};
const flip = ([x, y, z]: Point): Point => [-x, y, z];
const pair = (...arm: Arm): readonly [Arm, Arm] => [[flip(arm[0]), flip(arm[1]), flip(arm[2]), flip(arm[3])], arm];
const STANDS: Posture['legs'] = [[-13, 0, 0, 0], [13, 0, 0, 0]];
const WHOLE = { head: [0, 0, 0, 0, 0], legs: STANDS, down: 0, tips: 0, lids: 0, eyes: 1, bare: 0, jaw: 0, angry: 0 } as const;
const HIGH = pair([18, 45, 0], [27.4, 46.6, 0], [31.4, 57, 1], [.76, .65, 0]);

const POSTURES = {
  // Both arms up: a child that plays a ghost.
  boo: { ...WHOLE, sheet: 'up', arms: HIGH, looks: [.35, .5] },
  // It has seen that before.
  bored: { ...WHOLE, sheet: 'down', arms: pair([15, 42, 0], [21.4, 35.6, 2], [22.8, 25, 5], [-.1, -1, .1]), head: [0, 0, 0, .1, 0], lids: .56, looks: [-.6, -.1] },
  // It throws both arms at him, the sheet still on.
  says: { ...WHOLE, sheet: 'up', arms: [[[-19, 45, 2], [-28, 50, 6], [-37, 57, 10], [-.86, .5, .1]], [[17, 45, 4], [25, 50, 10], [20, 58, 20], [-.8, .5, .3]]], tips: .16, looks: [-.5, 0], eyes: 1.12 },
  // Frightened, off the floor, its hands before its mouth.
  scared: { ...WHOLE, sheet: 'flown', arms: pair([16, 43, 0], [24.6, 37.4, 7], [12.8, 34, 20], [-.84, .22, .5]), head: [0, .6, 0, 0, 0], legs: [[-7.4, 1, 1, .05], [7.4, 1, 1, .05]], eyes: 1.34, looks: [-.2, .1] },
  // The sheet comes off: its true face, and it grins.
  grins: { ...WHOLE, sheet: 'flies', arms: HIGH, head: [0, .6, 5, 0, 0], bare: 1, looks: [-.2, .1], angry: .25 },
  // It throws itself at him, its jaw wide open.
  leaps: { ...WHOLE, sheet: 'flies', arms: [[[-16, 45, 4], [-27, 47, 9], [-37, 52, 13], [-.86, .5, .1]], [[16, 44, 4], [26, 37, 12], [19, 28, 23], [-.8, -.3, .45]]], head: [-6, -3, 7, -.06, -.12], legs: [[-15, 7, 6, .95], [15, 3, -6, .62]], tips: .34, bare: 1, jaw: 1, angry: 1, looks: [-.5, 0] },
  // Ashamed, it pulls the sheet back on.
  pulls: { ...WHOLE, sheet: 'pulled', arms: pair([17, 43, 2], [27, 43, 8], [18.6, 50, 14], [-.72, .5, .45]), head: [.9, -6.4, 0, .04, .08], bare: .72, jaw: -1, looks: [.3, -.5] },
  // It sits with its knees at its chin, and holds the sheet shut from inside.
  sits: { ...WHOLE, sheet: 'sits', arms: pair([15, 24, 0], [18, 17, 0], [12, 13, 2], [-.6, -.6, .4]), head: [0, -19, 2, 0, 0], legs: [[-8.6, 0, 2, 0], [8.6, 0, 2, 0]], down: 19, looks: [-.55, .1], eyes: 1.05 },
} as const satisfies Readonly<Record<string, Posture>>;
type Held = keyof typeof POSTURES;
const HELD = Object.keys(POSTURES) as Held[];

/** How long it pulls the sheet back on after a blow without it, in seconds, and how long it is about it with each end of that. */
const PULLS = { long: 1.15, eases: .24 } as const;

/** The lips of its mouth across its face: `up` is the upper one. */
const lip = (x: number, up: boolean): number => (up ? -3.4 + 9 * (x / 17) ** 2 : -11 + 16.4 * (x / 17) ** 2);
/** How far out its face is there. */
const SKULL = { x: 20.5, y: 16.5, z: 12.5, at: 5 } as const;
const faceAt = (x: number, y: number): number => SKULL.z * sqrt(max(.05, 1 - (x / SKULL.x) ** 2 - ((y - SKULL.at) / SKULL.y) ** 2));

/** Its real head, which it hides. */
function face(joint: Kit['joint'], head: Piece) {
  const skull = joint(head), own = joint(skull), jaw = joint(skull), dark = joint(skull), open = joint(skull), teeth = joint(skull), shut = joint(skull), brows = sides.map((side) => joint(skull, side * 6.2, 14.6, 11));
  skull.ball(fur, 0, SKULL.at, 0, SKULL.x, SKULL.y, SKULL.z);
  // A shock of hair, and a mane round its cheeks.
  for (const [x, y, tilt, long] of [[-3, 21, PI + .3, 9], [3.4, 21.4, PI - .2, 10], [0, 21, PI, 11], [-8, 19.6, PI + .7, 8], [8.4, 19.6, PI - .8, 8]] as const) lock(own, x === 0 ? pelt : fur, x, y - 3, 6, 3.4, long, tilt);
  for (const side of sides) for (const [x, y, tilt, long] of [[19, 14, 1.15, 9], [20, 8, .9, 10], [19.4, 1.4, .6, 11], [16.6, -4.6, .36, 10]] as const) lock(own, y % 2 ? fur : pelt, side * (x - 3), y + 2, 1, 3.8, long, side * tilt);
  for (let k = -3; k <= 3; k++) lock(jaw, k % 2 ? fur : pelt, k * 4.2, -12.6 + abs(k) * 1.7, 6.2 - abs(k) * .5, 3.4, 7.6, k * .1);
  jaw.ball(fur, 0, -10, 1.6, 14.6, 5.4, 8);
  for (const [k, side] of sides.entries()) brows[k]!.ball(pelt, 0, 0, 0, 6.6, 2.5, 3.2);
  // A broad nose.
  own.ball(pelt, 0, 1.6, 12.4, 6.6, 4.6, 4.4);
  for (const side of sides) own.ball(pit, side * 2.7, 1.4, 16.2, 1.5, 1.15, .8);
  // Its mouth: a grin across the whole of its face, with every tooth its own way.
  const across = Array.from({ length: 9 }, (_, k) => -15 + 3.75 * k);
  taper(dark, pit, across.map((x): Point => { const y = (lip(x, true) + lip(x, false)) / 2; return [x, y, faceAt(x, y) - .4]; }), (t) => .4 + 4.2 * sin(clamp(t, .02, .98) * PI) ** .7, 12);
  open.ball(pit, 0, -4, 7.6, 14.4, 8.4, 4.6);
  for (const [k, x] of [-14.6, -11.4, -7.8, -4.2, -.4, 3.4, 7, 10.8, 14.2].entries()) talon(teeth, [x, lip(x, true) + .4, faceAt(x, lip(x, true)) + 1.9], PI + (k % 3 - 1) * .16, [3.8, 5, 6.2, 4.6, 5.4, 4.4, 6.4, 4.8, 3.6][k]!, 1.75, k % 2 ? .5 : -.4);
  for (const [k, x] of [-12.8, -9.4, -5.8, -2.4, 1.6, 5.4, 9, 12.6].entries()) talon(jaw, [x, lip(x, false) - .6, max(faceAt(x, lip(x, false)) + 1.8, 10.4 * sqrt(1 - (x / 16) ** 2))], (k % 3 - 1) * -.18, [3.8, 9, 4.4, 5, 4.4, 5.2, 9.4, 4][k]!, k === 1 || k === 6 ? 2.3 : 1.75, k % 2 ? -.5 : .5);
  shut.cord(pit, .62, [-8.6, -7.4, faceAt(-8.6, -7.4) + 5.4], [-3, -6, 14.6], [3, -6.1, 14.6], [8.6, -7.6, faceAt(8.6, -7.6) + 5.4]);
  shut.ball(fur, 0, -7.6, 6.4, 12, 4.8, 7.8);
  return {
    skull,
    /** `bare`: how much of it is out of the sheet; `gapes`: how far its jaw is open, -1 for shut tight; `angry`. */
    makes(bare: number, gapes: number, angry: number): void {
      // Under the sheet it is drawn in, so that nothing of it stands through the cloth.
      skull.scale.set(mix(.8, 1, bare), mix(.72, 1, bare), mix(.83, 1, bare));
      skull.position.y = mix(1.2, 0, bare);
      const wide = max(0, gapes), tight = max(0, -gapes);
      for (const part of [jaw, dark, teeth]) part.visible = bare > .3 && tight < .5;
      for (const brow of brows) brow.visible = bare > .3 && tight < .5;
      own.visible = bare > .3 && tight < .5;
      open.visible = bare > .3 && wide > .05;
      shut.visible = bare > .3 && tight >= .5;
      jaw.position.set(0, -10.5 * wide, 1.5 * wide);
      jaw.rotation.x = .1 * wide;
      open.scale.y = max(.05, wide);
      open.position.y = -3.4 * wide;
      for (const [k, side] of sides.entries()) brows[k]!.rotation.z = side * mix(-.12, .5, angry);
      for (const brow of brows) brow.position.y = 14.6 - 2.2 * angry;
    },
  };
}

const DOWN = new THREE.Vector3(0, -1, 0), WAY = new THREE.Vector3(), SO = new THREE.Vector3();
/** A piece built along -y, `long` of it, from one point to another. */
function lies(p: Piece, from: THREE.Vector3, to: THREE.Vector3, long: number): void {
  p.position.copy(from);
  WAY.subVectors(to, from);
  const far = WAY.length();
  p.quaternion.setFromUnitVectors(DOWN, WAY.divideScalar(far || 1));
  p.scale.set(1, far / long, 1);
}

const ghost: Build = (kit) => {
  const { body, joint, move } = kit;
  kit.turn(.22);
  // Tipped forward over its feet.
  const all = joint(body, 0, 18, 0), up = joint(all, 0, -18, 0);

  // ---- its legs and its tail
  const legs = sides.map((side) => {
    const leg = joint(up, side * 13, 24, -1);
    leg.ball(fur, 0, -18.6, 4.4, 10.8, 5.6, 11.4);
    for (const toe of [-1, 0, 1]) {
      leg.ball(fur, toe * 6.3, -18.6, 11.6 - abs(toe) * 1.8, 4.2, 4.8, 5.4);
      leg.ball(claw, toe * 6.5, -20.8, 15.6 - abs(toe) * 2, 2.9, 3.1, 3.4);
    }
    const thigh = joint(leg), locks = joint(thigh);
    thigh.ball(fur, 0, -7, 0, 10, 15, 9.4);
    fringe(locks, -3, 9.6, 9, 6, 11, 3.9);
    return { leg, thigh, side };
  });
  const tail = joint(up, 12, 17, -11);
  taper(tail, fur, [[-4, 3, 0], [6, -4, 0], [18, -10.4, 1], [30, -9.6, 3], [37, -1, 4]], (t) => mix(8.6, .5, t ** 1.9), 16);
  for (const [x, y, w, tilt] of [[9, -8, 4, .9], [3, -3.4, 4.2, .7], [6, 3.4, 3.8, .95], [13, -3, 3.8, 1.1]] as const) lock(tail, x > 5 && x < 12 ? pelt : fur, x, y + 3, 7.4 - .12 * x, w, 10, tilt);

  // ---- its body and its head, with the eyes that look out of the two holes
  const trunk = joint(up, 0, 32, 0), chest = joint(trunk);
  trunk.ball(fur, 0, 0, 0, 19, 15, 12);
  chest.ball(fur, 0, 1, 0, 21.5, 16, 12.6);
  fringe(chest, 2, 19, 11, 8, 12, 4.4);
  fringe(chest, -5, 20, 12, 9, 12, 4.4);
  const head = joint(up, 0, 40, 0), { skull, makes } = face(joint, head);
  const horns = sides.map((side) => {
    const horn = joint(head, side * 10.4, 12, 0);
    taper(horn, claw, [[-1.6 * side, -2, 0], [2.4 * side, 1.4, 0], [4.8 * side, 6.4, 0], [3.2 * side, 11, 0], [.2 * side, 14.6, 0]], (t) => mix(3.6, .3, t ** 1.5), 12);
    return horn;
  });
  const eyes = HOLES.map(({ x, y, r }) => {
    const eye = joint(head, x, y - 40.3, 10.6), look = joint(eye), lid = joint(eye), size = r * .72;
    eye.ball(white, 0, 0, 0, size, size, size * .8);
    look.ball(pupil, 0, 0, size * .72, size * .42, size * .44, size * .2);
    look.ball(glint, size * .16, size * .18, size * .9, size * .13, size * .13, size * .06);
    lid.shape(fur, new THREE.SphereGeometry(1, 20, 10, 0, 2 * PI, 0, PI / 2).scale(size * 1.12, size * 1.12, size * 1.1), 0, 0, 0);
    return { eye, look, lid, size, x };
  });

  // ---- its arms
  const arms = sides.map((side) => {
    const upper = joint(up), fore = joint(up), hand = joint(up), raised = joint(fore), hanging = joint(fore);
    upper.ball(fur, 0, -4, 0, 6.3, 8.6, 6.4);
    fore.ball(fur, 0, -4.6, 0, 7.4, 9.4, 7);
    // The locks of its forearm hang down whichever way it is held.
    fringe(raised, -7, 7, 6.4, 5, 10.5, 3.5, 0);
    fringe(raised, 0, 6.6, 6, 4, 10, 3.6, 0);
    fringe(hanging, -2, 7, 6.4, 6, 10, 3.3);
    hand.ball(fur, 0, -1.6, 0, 6.8, 6.4, 6.6);
    for (const finger of [-1, 0, 1]) {
      const way = PI - finger * .54;
      hand.ball(fur, sin(way) * 5.6, -1.6 + cos(way) * 5.6, 2, 3.2, 3.4, 3.6);
      talon(hand, [sin(way) * 7.6, -1.6 + cos(way) * 7.6, 2.6], way, 7.8, 2.7, side * 2.4);
    }
    return { side, upper, fore, hand, raised, hanging };
  });

  // ---- the sheet
  const cloth = joint(up), lit = linen(), { geometry, drape } = weave();
  cloth.add(new THREE.Mesh(geometry, lit.material));

  // ---- how it is held now
  const at = Object.fromEntries(HELD.map((k) => [k, 0])) as Record<Held, number>;
  // A blow of its: whether the sheet comes off for it, whether it has struck, and since when it pulls the sheet back on.
  let blow: { readonly off: boolean; struck: boolean } | null = null, home = -9;
  const points = arms.map(() => [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] as const);

  move((time, attack, hit) => {
    lit.flinch.value = kit.mood.pale;
    lit.charge.value = max(0, attack);
    const a = clamp(attack), gathers = kit.stands('gathers', time);
    if (a > .06) blow ??= { off: kit.wears('gathers', time) > .5, struck: false };
    if (blow !== null && a > .8) blow.struck = true;
    if (blow !== null && a <= .06) { if (blow.off && blow.struck) home = time; blow = null; }
    const pulls = blow?.off === true && blow.struck ? 1 - step(.25, .75, a) : home < 0 || time < home ? 0 : 1 - step(PULLS.long - PULLS.eases, PULLS.long, time - home);

    // Each way it is held takes its share of what the one before it leaves.
    let left = 1;
    const takes = (k: Held, share: number): void => { at[k] = left * clamp(share); left -= at[k]; };
    // In the cage it stays down as it shoves too. Regression (seen in a fight, 2026-12-24): it stood up to, with the prize's tag over both its eyes.
    takes('sits', max(kit.stands('huddles', time), kit.wears('shoves', time)));
    takes('bored', kit.stands('seen_it', time));
    takes('pulls', pulls);
    takes('leaps', blow?.off === true ? step(.4, .85, a) : 0);
    takes('grins', blow?.off === true ? step(.06, .3, a) : 0);
    takes('says', blow?.off === false ? a : 0);
    takes('scared', (kit.mood.eyes - 1) / .42);
    takes('boo', 1);
    const sum = (of: (p: Posture) => number): number => HELD.reduce((n, k) => (at[k] === 0 ? n : n + at[k] * of(POSTURES[k])), 0);

    // Before a blow it shakes with it, and harder before the one it means.
    const shakes = (at.boo + at.grins) * max(kit.stands('boos', time), 1.6 * gathers), tugs = at.pulls * sin(time * 17);
    const wave = .5 * sin(time * 1.9), quiver = shakes * (.55 * sin(time * 31) + .3 * sin(time * 47));
    for (const [k, { side, upper, fore, hand, raised, hanging }] of arms.entries()) {
      const [shoulder, elbow, wrist, claws] = points[k]!;
      for (const [i, p] of points[k]!.entries()) p.set(sum((q) => q.arms[k]![i as 0 | 1 | 2 | 3][0]), sum((q) => q.arms[k]![i as 0 | 1 | 2 | 3][1]), sum((q) => q.arms[k]![i as 0 | 1 | 2 | 3][2]));
      elbow.y += at.boo * (wave * side + quiver) - 1.2 * tugs;
      wrist.y += at.boo * (1.4 * wave * side + 2 * quiver) - 2 * tugs;
      wrist.x += at.boo * side * quiver;
      lies(upper, shoulder, elbow, 9.4);
      lies(fore, elbow, wrist, 11);
      hand.position.copy(wrist);
      hand.quaternion.setFromUnitVectors(DOWN, SO.copy(claws).normalize());
      const goes = wrist.y > elbow.y;
      raised.visible = goes;
      hanging.visible = !goes;
      for (const p of [upper, fore, hand]) p.visible = at.sits < .5;
    }
    for (const [k, { leg, thigh, side }] of legs.entries()) {
      const of = (i: 0 | 1 | 2 | 3): number => sum((q) => q.legs[k]![i]);
      leg.position.set(of(0), 24 + of(1), of(2) - 1);
      leg.rotation.z = side * of(3);
      thigh.visible = at.sits < .5;
    }
    all.rotation.z = sum((q) => q.tips);
    const down = sum((q) => q.down), bare = sum((q) => q.bare);
    trunk.position.y = 32 - .8 * down;
    chest.visible = bare > .3 && at.pulls < .5;
    head.position.set(sum((q) => q.head[0]), 40 + sum((q) => q.head[1]) - tugs * .5, sum((q) => q.head[2]));
    head.rotation.set(sum((q) => q.head[4]), 0, -sum((q) => q.head[3]));
    makes(bare, sum((q) => q.jaw), sum((q) => q.angry));
    for (const horn of horns) {
      // Their points stand through the cloth as it sits.
      horn.position.y = 12 + 2.2 * at.sits;
      horn.scale.set(mix(.4, 1, max(bare, at.sits)), 1, mix(.7, 1, bare));
    }
    const blinks = max(0, sin(time * 1.13 + 1)) ** 90, wide = sum((q) => q.eyes), lids = clamp(max(sum((q) => q.lids), blinks * (1 - at.scared)));
    for (const { eye, look, lid, size, x } of eyes) {
      eye.position.x = x * mix(1, .92, bare);
      eye.position.z = mix(10.6, 12, bare * (1 - at.pulls));
      // As it pulls the sheet back on, only the one is in its hole again.
      eye.scale.setScalar(x > 0 ? 1 - at.pulls : 1).multiply(SO.set(wide, wide, 1));
      look.position.set(sum((q) => q.looks[0]) * size * .46, sum((q) => q.looks[1]) * size * .46, 0);
      lid.rotation.x = mix(-1.25, .55, lids);
    }
    drape(Object.fromEntries(HELD.map((k) => [POSTURES[k].sheet, HELD.reduce((n, q) => (POSTURES[q].sheet === POSTURES[k].sheet ? n + at[q] : n), 0)])));
    cloth.rotation.z = .006 * quiver;
    tail.rotation.y = .16 * sin(time * 1.2);
    up.scale.y = 1 + .008 * sin(time * 1.7) - .05 * hit;
    skull.visible = true;
  });
};

/** By kind, the key behind `enemy/` and `beast_`. */
export const SCP_2006_FIGURE: Readonly<Record<string, Build>> = { scp_2006: ghost };
