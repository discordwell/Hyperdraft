import * as THREE from 'three';
import type { Build, Kit, Piece } from '../kit.ts';
import { coat, gloss, sides } from '../kit.ts';
import { Clock } from '../fodder/nap.ts';
import { type Bead, type Grows, type Root, Shag, type Skin, blend, coats, dice, lit } from './strands.ts';
import { type Held as Lines, NO_WIND, bake, cape, linen, sheetOf } from './sheet_2006.ts';

// SCP-2006 (2026-12-24, after its painting): nearly three metres of black fur, bull's horns and claws under a striped hospital
// sheet that is too small, because it has seen that this is how one frightens people. Both arms are up as a child plays a
// ghost, held a moment too long; between two tries it stands still and only watches. The sheet is a cloth that lies on it and
// comes after every move late (drape.ts), torn on its horns, with two holes for two wide-awake eyes.
const { sin, cos, PI, min, max, abs, sqrt, floor, hypot } = Math;
const clamp = (x: number, low = 0, high = 1): number => min(high, max(low, x));
const smooth = (from: number, to: number, x: number): number => { const k = clamp((x - from) / (to - from)); return k * k * (3 - 2 * k); };
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

type Three = readonly [x: number, y: number, z: number];

// ---- how it is held -----------------------------------------------------------------------------------------------------

/** An arm: its shoulder, its elbow, its wrist, the way its fingers point, the way its palm looks, and how far they are bent. */
type Arm = readonly [shoulder: Three, elbow: Three, wrist: Three, points: Three, palm: Three, bent: Three];
/** A leg: its hip, its knee, its ankle, and the way its foot points. */
type Leg = readonly [hip: Three, knee: Three, ankle: Three, points: Three];
/** One way it is held, as numbers that go over into those of another. Its own right is the left of the picture (-x). */
type Posture = {
  readonly arms: readonly [Arm, Arm];
  readonly legs: readonly [Leg, Leg];
  /** Its head: where, and turned (to the left below 0), nodded and tilted. */
  readonly head: readonly [x: number, y: number, z: number, turned: number, nods: number, tilts: number];
  /** Its trunk from below up. */
  readonly trunk: readonly Three[];
  /** Its tail from the rump out. */
  readonly tail: readonly Three[];
  /** The whole of it tipped to the left, over its feet; how far its lids are down; how wide its jaw is open; and how much of the sheet is off it. */
  readonly more: readonly [tips: number, lids: number, jaw: number, off: number];
};
const FEET: Posture['legs'] = [[[-8, 22.4, 0], [-14, 13.4, 3.4], [-14.4, 4, -1], [-.72, 0, .7]], [[8.4, 22.4, 0], [14.4, 13.4, 3], [14.2, 4, -.6], [.1, 0, 1]]];
const TRUNK: Posture['trunk'] = [[0, 21.4, -1.4], [0, 26, -1.6], [0, 34, -2], [-.3, 43, -2.4], [-.6, 48.6, -1.6]];
const TAIL: Posture['tail'] = [[4, 19, -8], [12, 15, -11], [19, 8.4, -9], [27, 4.4, -6], [35, 3.2, -3], [40.6, 2, -1]];
const HEAD = [-.7, 50.4, .4, 0, 0, 0] as const;
const UP: Posture['arms'] = [
  [[-11.6, 45.4, 0], [-17.8, 46.8, 1], [-22, 55.8, 2.4], [-.28, .96, .1], [-.5, -.1, .86], [.2, .62, .72]],
  [[10.6, 45.4, 0], [17.8, 47, 1], [23.8, 56.2, 1.6], [.02, .98, -.1], [-.86, -.1, .5], [.36, .84, .74]],
];
const HANG: Posture['arms'] = [
  [[-12, 43, 0], [-17.4, 33.6, 1.4], [-18.6, 24.4, 5.4], [-.06, -1, .16], [.86, 0, -.4], [.3, .45, .4]],
  [[11, 43, 0], [17.4, 33.4, 1], [19.4, 24.2, 4.4], [.08, -1, .12], [-.86, 0, -.4], [.3, .45, .4]],
];

const POSTURES = {
  // Both arms up: a child that plays a ghost.
  boo: { arms: UP, legs: FEET, head: HEAD, trunk: TRUNK, tail: TAIL, more: [0, 0, 0, 0] },
  // Between two tries: its arms are half down, and it only watches.
  watches: {
    arms: [[[-12, 44, 0], [-18.6, 37, 2], [-21.4, 41, 9], [-.3, .7, .64], [-.2, -.7, .7], [.5, .8, .6]], [[11, 44, 0], [18.8, 37, 2], [21, 42, 8], [-.2, .74, .6], [-.4, -.66, .6], [.5, .8, .6]]],
    legs: FEET, head: [-1.4, 49.6, 1, -.06, .05, .05], trunk: TRUNK, tail: TAIL, more: [0, 0, 0, 0],
  },
  // It has seen that before: all of it hangs, its weight on one leg.
  bored: {
    arms: HANG, legs: [[[-6, 20.6, 0], [-12.4, 13, 3.4], [-13.4, 4, -1], [-.72, 0, .7]], [[8.4, 21, 0], [12.8, 12.6, 2], [13.2, 4, -.6], [.1, 0, 1]]],
    head: [1.2, 48.4, 1.6, .1, .1, -.13], trunk: [[1, 17.2, -1], [1.4, 24, -.6], [1.6, 33.4, 0], [1, 42, -.4], [.6, 47, -.2]], tail: TAIL, more: [0, .56, 0, 0],
  },
  // It throws both arms at him, the sheet still on.
  says: {
    arms: [[[-13, 45, 2], [-23, 48, 5], [-30.4, 53.6, 8], [-.84, .5, .16], [-.36, -.76, .54], [.14, .3, .3]], [[9, 45.4, 3], [14, 53, 9], [6.4, 59.4, 14], [-.8, .52, .3], [-.44, -.76, .48], [.14, .3, .3]]],
    legs: [[[-7, 20.6, 0], [-16, 13.4, 3.4], [-17.4, 4, 0], [-.86, 0, .5]], FEET[1]], head: [-5, 50.6, 5, -.24, .12, -.06], trunk: [[0, 17.4, -1], [-.6, 24, 0], [-1.8, 34, 1.4], [-3.4, 43, 2], [-4.4, 48.6, 2.6]], tail: TAIL, more: [.13, 0, 0, 0],
  },
  // Frightened: its hands before its mouth, its shoulders up, its knees together.
  scared: {
    arms: [[[-12, 45, 1], [-19.4, 39.6, 6], [-8, 43, 13.4], [.5, .84, .2], [.3, -.1, -.94], [.5, .7, .5]], [[11, 45, 1], [18.6, 39.4, 6], [7, 42.6, 13.8], [-.5, .84, .2], [-.3, -.1, -.94], [.5, .7, .5]]],
    legs: [[[-7, 20.4, 0], [-8.8, 12.6, 5], [-11.6, 4, -1], [-.4, 0, .9]], [[7.4, 20.4, 0], [8.8, 12.6, 5], [11.6, 4, -1], [.3, 0, .95]]],
    head: [1.4, 49.6, -1.4, -.08, -.1, .06], trunk: [[0, 17, -1], [.4, 24, -1.6], [1.2, 34, -2.4], [1.6, 43, -2.8], [1.4, 48, -2.4]], tail: [[4, 19, -8], [12, 18, -11], [19, 16, -9], [25, 17.6, -6], [28.6, 23, -3], [28, 29, -1]], more: [-.06, 0, 0, 0],
  },
  // The sheet is off: what was under it looks at him, its arms still up.
  bares: {
    arms: [[[-12.6, 46, 0], [-20.4, 47.4, 0], [-23.6, 55.6, 1.4], [-.3, .95, .1], [-.5, -.1, .86], [.3, .5, .5]], [[12.4, 46, 0], [20.8, 47.6, 0], [25, 55.8, .6], [.02, .98, -.1], [-.86, -.1, .5], [.34, .56, .5]]],
    legs: FEET, head: [-1.6, 51.4, 4, -.2, .1, 0], trunk: TRUNK, tail: TAIL, more: [0, 0, 0, 1],
  },
  // It throws itself at him, its jaw wide open.
  leaps: {
    arms: [[[-15, 43, 5], [-26, 45.6, 9], [-35, 49, 12], [-.95, .28, .1], [-.2, -.86, .46], [.1, .24, .3]], [[7, 45, 6], [4, 54, 13], [-8, 56.4, 16], [-.96, -.02, .26], [-.1, -.9, .4], [.1, .24, .3]]],
    legs: [[[-7, 20, 0], [-18.6, 15.4, 5], [-23, 7, 6], [-.9, .3, .36]], [[7.4, 20.6, -1], [15, 13, -1], [24, 7, -4], [.2, -.9, .3]]],
    head: [-13, 47, 8, -.74, .3, -.05], trunk: [[2, 18, -1], [0, 25, 0], [-3.4, 34, 2.4], [-7, 41.4, 4], [-10, 45, 5]], tail: [[7, 20, -8], [16, 20, -10], [25, 22, -9], [34, 26, -7], [42, 27, -5], [49, 24, -3]], more: [.2, 0, 1, 1],
  },
  // Ashamed, it pulls the sheet back on.
  pulls: {
    arms: [[[-12, 44, 1], [-20, 44, 7], [-11.6, 50.4, 11.4], [.5, .8, .1], [.4, -.2, -.9], [.8, 1, .9]], [[11, 44, 1], [19.6, 44, 7], [10, 50.4, 11.4], [-.5, .8, .1], [-.4, -.2, -.9], [.8, 1, .9]]],
    legs: FEET, head: [-.4, 47, 2.4, .12, .26, .05], trunk: [[0, 17.4, -1], [0, 24, -.6], [0, 33, .4], [-.2, 41.4, .6], [-.4, 45.6, 1]], tail: TAIL, more: [0, .3, 0, 0],
  },
  // In the cage it sits, its knees at its chin and its arms round them, and the sheet lies over all of that.
  sits: {
    arms: [[[-11.6, 24, 3], [-18, 15, 9], [-11, 11, 18.6], [.9, -.3, .3], [.2, .1, -1], [.4, .5, .5]], [[11, 24, 3], [18, 15, 9], [10, 10, 18.8], [-.9, -.3, .3], [-.2, .1, -1], [.4, .5, .5]]],
    legs: [[[-7.4, 7, 0], [-10, 21.6, 12], [-10.8, 4, 14], [-.3, 0, .95]], [[7.4, 7, 0], [9.4, 21.4, 12], [10.4, 4, 14], [.16, 0, .98]]],
    head: [-1.4, 31.6, 5, -.14, .12, .07], trunk: [[0, 6.6, -4], [0, 11, -4], [0, 17, -2.6], [-.3, 23, -.6], [-.8, 28, 1.6]], tail: [[5, 6, -8], [13, 4.6, -10], [21, 4, -6], [26, 3.6, 2], [25, 3.4, 10], [19, 3, 16]], more: [0, 0, 0, 0],
  },
  // Asleep where it sat down, its head fallen on its knees.
  nods: {
    arms: [[[-11.6, 23, 3], [-18.4, 13, 8], [-15, 4.4, 14], [.1, -.6, .8], [.9, .3, -.2], [.2, .3, .3]], [[11, 23, 3], [18.4, 13, 8], [15, 4.4, 14], [-.1, -.6, .8], [-.9, .3, -.2], [.2, .3, .3]]],
    legs: [[[-7.4, 7, 0], [-11.4, 20, 12.6], [-12, 4, 15], [-.3, 0, .95]], [[7.4, 7, 0], [11, 20, 12.6], [12, 4, 15], [.3, 0, .95]]],
    head: [-1, 27.4, 11, -.06, .62, .1], trunk: [[0, 6.6, -5], [0, 11, -4.6], [0, 16.4, -2.4], [-.3, 21.4, 1], [-.6, 25, 5]], tail: [[5, 6, -8], [13, 4.6, -10], [21, 4, -6], [26, 3.6, 2], [25, 3.4, 10], [19, 3, 16]], more: [0, 1, 0, 0],
  },
} as const satisfies Readonly<Record<string, Posture>>;
type Held = keyof typeof POSTURES;
const HELD = Object.keys(POSTURES) as Held[];
/** All the numbers of a way it is held in one row, so that several of them can be mixed. */
const rowOf = (p: unknown): number[] => (typeof p === 'number' ? [p] : Array.isArray(p) ? p.flatMap(rowOf) : ['arms', 'legs', 'head', 'trunk', 'tail', 'more'].flatMap((k) => rowOf((p as Record<string, unknown>)[k])));
const ROWS = Object.fromEntries(HELD.map((k) => [k, Float64Array.from(rowOf(POSTURES[k]))])) as Record<Held, Float64Array>;
const LONG = ROWS.boo.length;
/** Where each thing begins in that row. */
const ARMS = 0, LEGS = 36, HEADS = 60, TRUNKS = 66, TAILS = 81, MORE = 99;

/** How long it pulls the sheet back on after a blow without it, in seconds. */
const PULLS = 1.15;

// ---- its skin and its fur -----------------------------------------------------------------------------------------------

const BLACK = lit(0x2a2524), BROWN = lit(0x443b37), GREY = lit(0x7a6f68), HIDE = lit(0x5b4d43), CREASE = lit(0x1e1713), UNDER = lit(0x120f10);
const wave = (x: number): number => .5 + .5 * sin(x);
/** The skin under its fur, of the fur's own colour: where the sheet flies up there is little hair on it. */
const furred: Skin = (s, r) => blend(UNDER, blend(BLACK, BROWN, wave(s * 40 + 9 * sin(r * 40))), .4);
/** The hide of its fingers, its toes and its snout: ringed with creases like an old glove. */
const hide = (rings: number, dark = 0): Skin => (s, r) => {
  const crease = max(0, sin(s * rings * 2 * PI + .8 * sin(r * 2 * PI * 2))) ** 3, back = .5 + .5 * sin(r * 2 * PI);
  return blend(blend(HIDE, BLACK, dark + .25 * back), CREASE, .75 * crease);
};
const fur = (long: Grows['long'], more: Partial<Grows> = {}): Grows => ({
  long, dense: 7.4, tuft: 1.9, gathers: .82, comb: .7, wide: .115,
  tint: (s, r) => blend(blend(BLACK, BROWN, wave(s * 17 + r * 23) * .7), GREY, .16 * wave(s * 41 - r * 60)), ...more,
});

/** A claw or a horn: a tapered bar along `path`, ridged where it is told so, its colours from its root to its point. */
function horn(path: readonly Three[], thick: (t: number) => number, round: number, rings: number, tint: (t: number, turn: number) => readonly [number, number, number]): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(path.map((q) => new THREE.Vector3(...q))), tube = new THREE.TubeGeometry(curve, rings, 1, round), at = tube.getAttribute('position'), colours = new Float32Array(at.count * 3), mid = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i <= rings; i++) {
    curve.getPointAt(i / rings, mid);
    for (let k = 0; k <= round; k++) { const j = i * (round + 1) + k; q.fromBufferAttribute(at, j).sub(mid).multiplyScalar(thick(i / rings) * (1 + .03 * sin(k * 2.4 + i * .4))).add(mid); at.setXYZ(j, q.x, q.y, q.z); colours.set(tint(i / rings, k / round), j * 3); }
  }
  tube.computeVertexNormals();
  const n = tube.getAttribute('normal'); // Where it meets itself both edges look the same way.
  for (let i = 0; i <= rings; i++) { const a = i * (round + 1), b = a + round; q.fromBufferAttribute(n, a).add(mid.fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, q.x, q.y, q.z); n.setXYZ(b, q.x, q.y, q.z); }
  tube.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  return tube;
}
const whole = coat(0xffffff, -.02, .02);
/** One claw, its root at 0, along +y, bent to -z. Long and dark, paler at its edge. */
const clawOf = (long: number, thick: number): THREE.BufferGeometry => horn([[0, -.5, .1], [0, long * .28, .12], [0, long * .62, -long * .12], [0, long * .88, -long * .36], [0, long * .94, -long * .56]], (t) => thick * sqrt(max(.002, 1 - t ** 1.5)), 9, 12, (t, r) => blend(blend(lit(0x4b4038), lit(0xa79c8b), smooth(.05, .5, t)), lit(0xe0d8c6), .6 * smooth(.6, 1, t) + .2 * max(0, sin(r * 2 * PI * 3))));

/** Many stiff things in one shape, each moved on its own: its claws. */
class Bits {
  private readonly from: Float32Array;
  private readonly faces: Float32Array;
  private readonly place: THREE.BufferAttribute;
  private readonly normal: THREE.BufferAttribute;
  private readonly each: number;
  constructor(parent: THREE.Object3D, one: THREE.BufferGeometry, many: number, material: THREE.Material) {
    const p = one.getAttribute('position'), n = one.getAttribute('normal'), c = one.getAttribute('color'), g = new THREE.BufferGeometry(), index: number[] = [];
    this.each = p.count; this.from = p.array as Float32Array; this.faces = n.array as Float32Array;
    for (let k = 0; k < many; k++) for (const i of one.index!.array) index.push(i + k * p.count);
    const over = (from: ArrayLike<number>, size: number): Float32Array => { const to = new Float32Array(many * p.count * size); for (let k = 0; k < many; k++) to.set(from, k * p.count * size); return to; };
    g.setIndex(index);
    g.setAttribute('position', (this.place = new THREE.BufferAttribute(over(this.from, 3), 3)));
    g.setAttribute('normal', (this.normal = new THREE.BufferAttribute(over(this.faces, 3), 3)));
    g.setAttribute('color', new THREE.BufferAttribute(over(c.array, 3), 3));
    g.setAttribute('coat', new THREE.BufferAttribute(coats(many * p.count, .1, .03, -.4), 3));
    const mesh = new THREE.Mesh(g, material);
    mesh.frustumCulled = false;
    parent.add(mesh);
  }
  /** Puts the `k`th at a place, along `y`, its inside to `-z`. */
  puts(k: number, at: THREE.Vector3, y: THREE.Vector3, z: THREE.Vector3, size = 1): void {
    const x = X.crossVectors(y, z), p = this.place.array as Float32Array, n = this.normal.array as Float32Array;
    for (let i = 0; i < this.each; i++) {
      const o = i * 3, to = (k * this.each + i) * 3, a = this.from[o]! * size, b = this.from[o + 1]! * size, c = this.from[o + 2]! * size, u = this.faces[o]!, v = this.faces[o + 1]!, w = this.faces[o + 2]!;
      p[to] = at.x + x.x * a + y.x * b + z.x * c; p[to + 1] = at.y + x.y * a + y.y * b + z.y * c; p[to + 2] = at.z + x.z * a + y.z * b + z.z * c;
      n[to] = x.x * u + y.x * v + z.x * w; n[to + 1] = x.y * u + y.y * v + z.y * w; n[to + 2] = x.z * u + y.z * v + z.z * w;
    }
    this.place.needsUpdate = this.normal.needsUpdate = true;
  }
}
const X = new THREE.Vector3();

// ---- what is under it ---------------------------------------------------------------------------------------------------

/** Its toes from side to side; and its fingers, the thumb first: which way they part, where they stand on the palm, and how long they are. */
const TOES = [-.62, -.2, .22, .62] as const;
const FINGERS = [[-1.25, .7, -1.9, .8], [-.5, 3, -1.7, .96], [.02, 3.4, .1, 1.04], [.56, 2.9, 1.8, .9]] as const;
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), D = new THREE.Vector3(), F = new THREE.Vector3(), P = new THREE.Vector3(), S = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion();
const claws = coat(0xffffff, .12, .03);

/** What the sheet lies on while it goes over its head. */
const NOTHING: readonly never[] = [];
/** Where its head is as it stands with both its arms up. */
const HEAD_UP = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(HEAD[4], HEAD[3], HEAD[5], 'YXZ')).setPosition(HEAD[0], HEAD[1], HEAD[2]);
/** The lines of its limbs, out of the row of numbers it is held by. */
function linesOf(row: ArrayLike<number>): Lines {
  const g = (at: number, i: number): number => row[at + i]!, beads: Record<keyof Lines, Bead[]> = { trunk: [], tail: [], arm0: [], arm1: [], leg0: [], leg1: [] };
  beads.trunk = [[10, 7.6], [13, 7.6], [13, 7.2], [12, 7.4], [8, 6.6]].map(([w, d], i): Bead => [g(TRUNKS, i * 3), g(TRUNKS, i * 3 + 1), g(TRUNKS, i * 3 + 2), w!, d!]);
  beads.tail = [4.2, 4.6, 4.2, 3.6, 2.7, .7].map((r, i): Bead => [g(TAILS, i * 3), g(TAILS, i * 3 + 1), g(TAILS, i * 3 + 2), r, r]);
  for (const k of [0, 1] as const) {
    const a = ARMS + k * 18, l = LEGS + k * 12, part = (at: number, i: number, j: number, u: number): Three => [mix(g(at, i * 3), g(at, j * 3), u), mix(g(at, i * 3 + 1), g(at, j * 3 + 1), u), mix(g(at, i * 3 + 2), g(at, j * 3 + 2), u)];
    beads[`arm${k}`] = [[...part(a, 0, 1, 0), 5, 5], [...part(a, 0, 1, .55), 4.2, 4.2], [...part(a, 0, 1, 1), 3.1, 3.1], [...part(a, 1, 2, .4), 3.1, 3], [...part(a, 1, 2, 1), 1.9, 2]];
    beads[`leg${k}`] = [[...part(l, 0, 1, 0), 7.4, 7.4], [...part(l, 0, 1, .5), 6.8, 7], [...part(l, 0, 1, 1), 4, 4.4], [...part(l, 1, 2, .5), 2.6, 3], [...part(l, 1, 2, 1), 2.6, 2.9]];
  }
  return beads;
}

/** The sheet as it lies on it while it stands there with both its arms up, worked out finely (`sheet-2006-lies.ts`, and the test that writes it). */
export const lies = (): Float64Array => bake(linesOf(ROWS.boo), HEAD_UP);

const ghost: Build = (kit) => {
  const { body, joint, move } = kit;
  kit.turn(.16);
  const all = joint(body), up = joint(all);

  // ---- its limbs, as they lie while it stands with its arms up
  const row = new Float64Array(ROWS.boo);
  let beads = linesOf(row);
  const pelt = new Shag(), mane = new Shag();
  const trunk = pelt.limb(12, 22, beads.trunk, furred, fur((s) => (s < .42 ? 3.8 : 0), { comb: -.9 }), { caps: 4 });
  const tail = pelt.limb(18, 12, beads.tail, furred, fur((s) => 3.9 - 1.2 * s, { comb: .75, tuft: 2.5 }));
  // On top of an arm that is held up its hair is short where the sheet lies on it.
  const arms = ([0, 1] as const).map((k) => pelt.limb(16, 14, beads[`arm${k}`], furred, fur((s) => .3 + 3.7 * smooth(.66, .8, s) * (1 - .6 * smooth(.86, 1, s)), { comb: .1, tuft: 2.2 })));
  const legs = ([0, 1] as const).map((k) => pelt.limb(18, 18, beads[`leg${k}`], furred, fur((s) => 4.4 - 2.5 * smooth(.45, .85, s), { comb: .85, tuft: 2.3 })));
  // Hands and feet: a palm of hide with hair on its back, four fingers to each, ringed like an old glove.
  const still = (...b: Bead[]): readonly Bead[] => b;
  const palms = [0, 1].map(() => pelt.limb(6, 12, still([0, 0, 0, 2.3, 2], [0, 2, 0, 2.7, 1.8], [0, 4, 0, 2.5, 1.5]), hide(2, .3), fur((_, r) => (sin(r * 2 * PI) < -.1 ? 1.5 : 0), { comb: .9, tuft: 1.1 })));
  const fingers = [0, 1].map(() => FINGERS.map(() => pelt.limb(19, 10, still([0, 0, 0, 1, 1], [0, 6, 0, .8, .8]), hide(7))));
  const feet = [0, 1].map(() => pelt.limb(7, 14, still([0, 0, 0, 3.2, 3], [0, 0, 4, 3.6, 2.6], [0, 0, 7, 3, 1.8]), furred, fur((s, r) => (sin(r * 2 * PI) > -.5 ? 2.1 - 1.2 * s : 0), { comb: .8, tuft: 1.3 })));
  const toes = [0, 1].map(() => TOES.map(() => pelt.limb(10, 10, still([0, 0, 0, 1.4, 1.3], [0, 0, 4, 1.2, 1.1]), hide(5, .2))));
  pelt.finish(up, { hangs: .55, swings: 2.4, still: .28, rim: .7 }, '2006', -.5);
  const nails = new Bits(up, clawOf(3.7, .74), 16, pelt.mesh!.material as THREE.Material);

  // Its true head and shoulders, which it hides: a mane over a heavy skull, a snout of bare hide.
  const head = joint(up), under = joint(head);
  const { roots, looks, gapes } = face(kit, head, under);
  const bared = joint(up);
  mane.limb(8, 6, beads.trunk, furred, fur((s) => (s > .3 ? 4.2 : 0), { comb: -.8, dense: 6, tuft: 2.4 }), { bare: true });
  for (const k of [0, 1] as const) mane.limb(8, 6, beads[`arm${k}`], furred, fur((s) => (s < .55 ? 3.4 : 0), { comb: .7, dense: 6 }), { bare: true });
  // A mane round its neck, and the short hair of its face.
  const ruff: readonly Bead[] = [[-.7, 42, -2, 10.4, 8.4], [-.7, 45.4, -1.6, 9.6, 7.6], [-.7, 48.4, -2, 8, 6.4]];
  const collar = mane.limb(8, 6, ruff, furred, fur((s) => 5 - 1.2 * s, { comb: -.8, dense: 7, tuft: 2.4 }), { bare: true }), own = mane.stiff(roots);
  mane.finish(bared, { hangs: .5, swings: 2.4, still: .28, rim: .7 }, '2006 bare', -.5);

  // ---- the sheet
  const { folds, pins, holds: held, kept } = sheetOf(beads, HEAD_UP), { drape } = folds, cloth = joint(up), linenOf = linen(), sheetMesh = new THREE.Mesh(folds.geometry, linenOf.material);
  sheetMesh.frustumCulled = false;
  cloth.add(sheetMesh);
  /** What it lies on and what holds it, as the body is held now; `off`: how far it is off its head, over its back. */
  const under_ = (off: number): void => { head.updateMatrix(); held.by(beads, head.matrix, off); };

  // ---- how it is held now
  const at = Object.fromEntries(HELD.map((k) => [k, 0])) as Record<Held, number>;
  let blow: { readonly off: boolean; struck: boolean } | null = null, home = -9, last = Number.NaN, laid = '';
  const clock = new Clock(), was = new THREE.Vector3(), now = new THREE.Vector3(), shift = new THREE.Vector3(), turnBack = new THREE.Matrix4();
  let been = false;

  move((stage, attack, hit) => {
    const time = clock.at(stage), a = clamp(attack), gathers = kit.stands('gathers', stage), flees = abs(kit.mood.flees);
    if (a > .06) blow ??= { off: kit.wears('gathers', stage) > .5, struck: false };
    if (blow !== null && a > .8) blow.struck = true;
    if (blow !== null && a <= .06) { if (blow.off && blow.struck) home = time; blow = null; }
    const pulls = blow?.off === true && blow.struck ? 1 - smooth(.25, .75, a) : home < 0 || time < home ? 0 : 1 - smooth(PULLS - .24, PULLS, time - home);

    // Each way it is held takes its share of what the one before it leaves.
    let left = 1;
    const takes = (k: Held, share: number): void => { at[k] = left * clamp(share); left -= at[k]; };
    // In the cage it stays down as it shoves too. Regression (seen in a fight, 2026-12-24): it stood up to, with the prize's tag over both its eyes.
    takes('sits', max(kit.stands('huddles', stage), kit.wears('shoves', stage), kit.mood.down));
    takes('nods', kit.stands('sleeps', stage));
    takes('bored', kit.stands('seen_it', stage));
    takes('pulls', pulls);
    takes('leaps', blow?.off === true ? smooth(.4, .85, a) : 0);
    takes('bares', blow?.off === true ? smooth(.06, .3, a) : 0);
    takes('says', max(blow?.off === false ? a : 0, .9 * max(0, -kit.mood.flees)));
    takes('scared', max((kit.mood.eyes - 1) / .42, hit));
    // It tries it for a while, and then stands still and watches whether it did anything.
    const lap = (time * .105 + .06) % 1, rests = time === 0 ? 0 : smooth(.66, .72, lap) * (1 - smooth(.93, .985, lap)) * (1 - max(kit.stands('boos', stage), gathers));
    takes('watches', rests);
    takes('boo', 1);
    row.fill(0);
    for (const k of HELD) if (at[k] > 0) { const from = ROWS[k], n = at[k]; for (let i = 0; i < LONG; i++) row[i]! += from[i]! * n; }

    // It goes from foot to foot; and before a blow it shakes with it, harder before the one it means.
    const plays = at.boo + at.bares, sways = sin(time * 1.35) * (at.boo + .2 * at.bored) * (1 - flees), shakes = plays * max(kit.stands('boos', stage), 1.6 * gathers), quiver = shakes * (.5 * sin(time * 31) + .3 * sin(time * 47)), breath = sin(time * 1.7);
    const nudge = (k: number, by: number): void => { row[k]! += by; };
    for (let i = 0; i < 5; i++) { nudge(TRUNKS + i * 3, sways * 1.5); nudge(TRUNKS + i * 3 + 1, -.35 * abs(sways) + breath * .06 * i); }
    nudge(HEADS, sways * 1.9 + quiver * .2); nudge(HEADS + 1, breath * .3 - .4 * abs(sways)); nudge(HEADS + 5, -sways * .05); nudge(HEADS + 3, .05 * sin(time * .6));
    for (const k of [0, 1] as const) {
      const side = k === 0 ? -1 : 1, s = ARMS + k * 18, l = LEGS + k * 12, wavy = .5 * sin(time * 1.9 + k * 1.2) * plays, tugs = at.pulls * sin(time * 17);
      for (let i = 0; i < 3; i++) { nudge(s + i * 3, sways * (1.6 + .5 * i) + side * quiver * .3 * i); nudge(s + i * 3 + 1, breath * .25 + i * (wavy * .5 + quiver * .5) - i * tugs * .6); }
      nudge(l, sways * 1.5); nudge(l + 1, -.35 * abs(sways)); nudge(l + 3, sways * .9);
      // The foot it does not stand on comes off the floor a little.
      const lifts = max(0, -side * sways) * 1.3; nudge(l + 7, lifts); nudge(l + 4, lifts * .7);
      if (flees > 0) {
        // It runs on its toes, its knees up.
        const beat = time * 25 + k * PI, u = flees;
        nudge(l + 3, 5 * sin(beat) * u); nudge(l + 4, (2 + 4.4 * max(0, sin(beat))) * u); nudge(l + 6, 9 * sin(beat - .6) * u); nudge(l + 7, 5.4 * max(0, sin(beat + .5)) * u);
        nudge(s + 6, 2 * sin(beat) * u); nudge(s + 7, 2.4 * sin(beat) * u);
      }
    }
    for (let i = 1; i < 6; i++) { nudge(TAILS + i * 3 + 2, .5 * i * sin(time * 1.1 - i * .5)); nudge(TAILS + i * 3, .24 * i * sin(time * .8 - i * .4)); }
    beads = linesOf(row);

    // ---- its body
    all.rotation.z = row[MORE]!;
    const off = row[MORE + 3]!, jaw = row[MORE + 2]! * (1 + .06 * sin(time * 40) * at.leaps), lids = row[MORE + 1]!;
    pelt.lay(trunk, beads.trunk); pelt.lay(tail, beads.tail);
    let nail = 0;
    for (const k of [0, 1] as const) {
      pelt.lay(arms[k]!, beads[`arm${k}`]); pelt.lay(legs[k]!, beads[`leg${k}`]);
      const s = ARMS + k * 18, l = LEGS + k * 12, side = k === 0 ? -1 : 1;
      // A hand: along F, its palm to P.
      F.set(row[s + 9]!, row[s + 10]!, row[s + 11]!).normalize(); P.set(row[s + 12]!, row[s + 13]!, row[s + 14]!); P.addScaledVector(F, -P.dot(F)).normalize(); S.crossVectors(F, P);
      const wrist = A.set(row[s + 6]!, row[s + 7]!, row[s + 8]!), bent = [row[s + 15]!, row[s + 16]!, row[s + 17]!] as const;
      const on = (f: number, p: number, w: number, r: number, r2 = r): Bead => [wrist.x + F.x * f + P.x * p + S.x * w, wrist.y + F.y * f + P.y * p + S.y * w, wrist.z + F.z * f + P.z * p + S.z * w, r, r2];
      pelt.lay(palms[k]!, [on(-.6, 0, 0, 2.2, 1.9), on(1.4, -.1, 0, 2.7, 1.7), on(3.3, 0, 0, 2.5, 1.3)], [P.x, P.y, P.z]);
      FINGERS.forEach(([parts, from, beside, long], i) => {
        // Its thumbs are toward its head.
        const way = k === 0 ? 1 : -1, turn = parts * way, x0 = beside * way;
        let f = from, p = i === 0 ? .5 : 0, x = x0, q = i === 0 ? .25 : 0;
        const line: Bead[] = [on(f - .9, p - .2, x * .86, 1.02)], twitch = .06 * sin(time * 2.1 + i * 1.7 + k) + quiver * .1;
        for (let n = 0; n < 3; n++) {
          q += bent[n]! + twitch;
          const go = [2.5, 1.9, 1.5][n]! * long, fx = cos(q) * cos(turn), px = sin(q), xx = cos(q) * sin(turn);
          // Thinner between two joints than at them, like the fingers of an old glove.
          line.push(on(f + fx * go * .5, p + px * go * .5, x + xx * go * .5, [.86, .8, .68][n]!));
          f += fx * go; x += xx * go; p += px * go;
          line.push(on(f, p, x, [1.06, .96, .66][n]!));
        }
        pelt.lay(fingers[k]![i]!, line, [P.x, P.y, P.z]);
        // Its claw goes on from there, bent the same way.
        const end = line[6]!, prev = line[5]!;
        B.set(end[0] - prev[0], end[1] - prev[1], end[2] - prev[2]).normalize(); C.copy(P).addScaledVector(B, -P.dot(B)).normalize().negate();
        nails.puts(nail++, D.set(end[0], end[1], end[2]), B, C, .92 * long);
      });
      // A foot.
      const ankle = A.set(row[l + 6]!, row[l + 7]!, row[l + 8]!), limp = max(at.leaps, .5 * flees);
      F.set(row[l + 9]!, row[l + 10]! - .5 * limp, row[l + 11]!).normalize(); S.set(-F.z, 0, F.x).normalize(); P.crossVectors(S, F);
      if (P.y < 0) P.negate();
      const put = (f: number, u: number, w: number, r: number, r2 = r): Bead => [ankle.x + F.x * f + P.x * u + S.x * w, max(r2 * .8, ankle.y + F.y * f + P.y * u + S.y * w), ankle.z + F.z * f + P.z * u + S.z * w, r, r2];
      pelt.lay(feet[k]!, [put(-1.6, -1.2, 0, 3, 2.8), put(2, -1.4, 0, 3.9, 2.7), put(5, -2.4, 0, 3.6, 1.7)], [P.x, P.y, P.z]);
      TOES.forEach((spread, i) => {
        const w = spread * 3.9, x = spread * 3.2, g = .4 * sin(time * 1.3 + i + k * 2) * (1 - limp), line = [put(4, -2.2, w, 1.5), put(6.6 - abs(spread) * 1.6, -1.3 + .2 * g, w + x * .7, 1.62), put(8, -2.1, w + x * .95, 1.3), put(9.2 - abs(spread) * 1.9, -2.8, w + x * 1.1, 1.2)];
        pelt.lay(toes[k]![i]!, line, [P.x, P.y, P.z]);
        const end = line[3]!;
        B.copy(F).multiplyScalar(.86).addScaledVector(S, spread * .5).addScaledVector(P, -.34).normalize(); C.copy(P).addScaledVector(B, -P.dot(B)).normalize();
        nails.puts(nail++, D.set(end[0], end[1] - .1, end[2]), B, C, 1);
      });
      void side;
    }
    head.position.set(row[HEADS]!, row[HEADS + 1]!, row[HEADS + 2]!);
    head.rotation.set(row[HEADS + 4]!, row[HEADS + 3]!, row[HEADS + 5]!, 'YXZ');

    // ---- where the whole of it has gone since it was drawn last: what hangs on it stays behind by that
    now.setFromMatrixPosition(up.matrixWorld);
    shift.set(0, 0, 0);
    const e = up.matrixWorld.elements, size = hypot(e[0]!, e[1]!, e[2]!) || 1;
    linenOf.unit.value = size;
    if (been && time > 0) { shift.subVectors(now, was); turnBack.extractRotation(up.matrixWorld).transpose(); shift.applyMatrix4(turnBack).divideScalar(size); if (shift.length() > 24) shift.set(0, 0, 0); }
    was.copy(now); been = true;

    const back = [shift.x, shift.y, shift.z] as const;
    pelt.goes(time, kit.mood.pale, attack, back);
    // What it hides is drawn only while there is something of it to be seen.
    const since = blow !== null ? 0 : time - home, shown = max(off, at.pulls * (1 - smooth(.12, .36, since))), bare = shown > .02;
    bared.visible = bare;
    if (bare || time === 0) {
      mane.lay(0, beads.trunk); mane.lay(1, beads.arm0); mane.lay(2, beads.arm1);
      head.updateMatrix(); under.updateMatrix();
      mane.moves(own, M.multiplyMatrices(head.matrix, under.matrix));
      const n = beads.trunk[4]!, w = beads.trunk[3]!;
      mane.lay(collar, [[mix(w[0], n[0], .3), mix(w[1], n[1], .3), mix(w[2], n[2], .3) + .4, 11, 8.6], [n[0], n[1] - .6, n[2] + .4, 9.8, 7.8], [mix(n[0], row[HEADS]!, .7), n[1] + 2.6, mix(n[2], row[HEADS + 2]!, .7) - 1.4, 8, 6.4]]);
      mane.goes(time, kit.mood.pale, attack, back);
    }
    const blinks = time === 0 ? 0 : max(0, sin(time * 1.13 + 1)) ** 90, wide = max(1, kit.mood.eyes);
    looks({ lids: max(lids, blinks * (1 - at.scared)), wide, x: -.34 * at.boo - .5 * at.bored + .2 * sin(time * .7) * at.watches - .3 * (at.bares + at.leaps), y: .1 * at.boo - .3 * at.bored, bare: smooth(.02, .5, shown) });
    gapes(jaw, shown);

    // ---- the sheet
    linenOf.flinch.value = kit.mood.pale;
    linenOf.charge.value = max(0, attack);
    const dt = time - last;
    last = time;
    const { flat } = drape;
    if (time === 0 || Number.isNaN(dt)) {
      // Held still it lies as it was laid, or as it falls from there on what is under it now.
      drape.puts(kept);
      if (at.boo < 1) { under_(off); if (off > .5) drape.goesTo(cape(flat, beads.trunk[4]!, 1), 1); for (let k = 0; k < 70; k++) drape.steps(1 / 45, 6, 230, k < 50 ? .93 : .8, pins, held.at, held.solids, .3, NO_WIND, 0); }
      laid = '';
    } else if (dt > 0) {
      under_(off);
      // Off it goes over its head and hangs behind it from its shoulders; pulled back on it comes over its head from there, all of it at once.
      if (off > .02 && off < .97 && at.pulls === 0) drape.goesTo(cape(flat, beads.trunk[4]!, off), .4);
      else if (at.pulls > .02 && off < .9) drape.goesTo((p) => [kept[p * 3]!, kept[p * 3 + 1]! - 3.4 * at.pulls, kept[p * 3 + 2]! + 2 * at.pulls], .1);
      const over = at.pulls > .2 && since < .5 ? NOTHING : held.solids;
      // It stays behind, but no gust of a leap has it over its head: it streams out from its shoulders and no higher.
      const most = .75 * min(1, .8 / (hypot(...back) || 1));
      drape.stays(-back[0] * most, -back[1] * most * .6, -back[2] * most);
      if (off < .02 && at.pulls === 0 && at.sits + at.nods < .5) {
        const roof = row[HEADS + 1]! - 4, p = drape.at;
        for (let i = 0; i < flat.length / 2; i++) { const far = abs(flat[i * 2 + 1]!) - 9, high = roof - .42 * far; if (far > 0 && p[i * 3 + 1]! > high) p[i * 3 + 1] = high; }
        if (at.boo > .5) drape.goesTo((i) => [kept[i * 3]! + row[HEADS]! - HEAD[0], kept[i * 3 + 1]!, kept[i * 3 + 2]!], .012);
      }
      const steps = min(3, Math.max(1, Math.round(dt * 60)));
      for (let k = 0; k < steps; k++) drape.steps(min(1 / 50, dt / steps), 7, 230, .985, pins, held.at, over, .3, [off * 160 * smooth(0, .3, a) + 9 * sin(time * 1.1), off * 40 + 14 * abs(quiver), 6 * sin(time * .7)]);
    }
    const key = `${time}`;
    if (key !== laid) { laid = key; folds.lies(); }
  });
};

/** Short hair all over a shape, `long` at a place of it, lying back from its front and down. */
function hairs(shape: THREE.BufferGeometry, long: (x: number, y: number, z: number) => number, many = 9000): Root[] {
  const p = shape.getAttribute('position'), n = shape.getAttribute('normal'), index = shape.index!, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), rnd = dice(5), sums = [0], out: Root[] = [];
  for (let i = 0; i < index.count; i += 3) { a.fromBufferAttribute(p, index.getX(i)); b.fromBufferAttribute(p, index.getX(i + 1)).sub(a); c.fromBufferAttribute(p, index.getX(i + 2)).sub(a); sums.push(sums.at(-1)! + b.cross(c).length()); }
  for (let k = 0, i = 0; k < many; k++) {
    // From the first of its faces to the last, as many on each as it is large.
    const at = (k + rnd()) / many * sums.at(-1)!;
    while (i < sums.length - 2 && sums[i + 1]! < at) i++;
    let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const [q, w, e] = [0, 1, 2].map((d) => index.getX(i * 3 + d)) as [number, number, number], on = (of: THREE.BufferAttribute | THREE.InterleavedBufferAttribute): THREE.Vector3 => a.fromBufferAttribute(of, q).multiplyScalar(1 - u - v).addScaledVector(b.fromBufferAttribute(of, w), u).addScaledVector(c.fromBufferAttribute(of, e), v);
    const at3 = on(p), place = [at3.x, at3.y, at3.z] as const, l = long(...place);
    if (l <= .05) continue;
    const f = on(n).normalize(), faces = [f.x, f.y, f.z] as const, w0 = [place[0] * .16, place[1] > -.5 ? .75 : -.6, -1] as const, d = w0[0] * f.x + w0[1] * f.y + w0[2] * f.z, way = [w0[0] - f.x * d, w0[1] - f.y * d, w0[2] - f.z * d] as const;
    out.push({ at: place, faces, way, long: l, tint: blend(blend(BLACK, BROWN, rnd() * .6), GREY, .2 * rnd() ** 3), wide: .1 });
  }
  return out;
}
/** Along a head from its back (0) to its nose (1): how far ahead, where its top and its underside are, and half its width. */
type Section = readonly [ahead: number, top: number, under: number, wide: number];
const HEAD_LINE: readonly Section[] = [[-7.4, .6, -2.4, 1.2], [-6.6, 3, -4.6, 4.4], [-4, 5.4, -6.4, 6.6], [-.6, 6.5, -7, 7.5], [2.4, 5.8, -6.8, 7.4], [4.2, 4.2, -6.2, 6.8], [5.6, 1.9, -5.7, 5.7], [7.4, .5, -5.4, 4.5], [9.6, -.3, -5.3, 3.8], [11.8, -.9, -5.2, 3.4], [13.4, -1.5, -5, 2.9], [14.3, -2.3, -4.6, 1.9], [14.6, -3.3, -3.7, .4]];
const JAW_LINE: readonly Section[] = [[-2, .4, -1.8, 2], [-.4, .9, -2.6, 5.4], [2.6, .7, -2.9, 5.6], [5.6, .3, -2.7, 4.3], [8.4, .2, -2.4, 3.4], [10.6, .1, -2.1, 2.9], [12, -.3, -1.7, 2], [12.5, -.8, -1.1, .4]];
const through = (line: readonly Section[], t: number, k: 0 | 1 | 2 | 3): number => { const n = line.length - 1, x = t * n, i = min(n - 1, floor(x)), u = x - i, p = (q: number): number => line[min(n, max(0, q))]![k], a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2); return b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a))); };
/** A head or a jaw as a skin over such sections, `shaped` its hollows and folds: how far a place on it stands out of that. */
function skin(line: readonly Section[], rings: number, round: number, square: number, shaped: (x: number, y: number, z: number) => number, tint: (x: number, y: number, z: number, deep: number) => readonly [number, number, number]): THREE.BufferGeometry {
  const points: number[] = [], index: number[] = [], tints: number[] = [], row = round + 1;
  for (let i = 0; i <= rings; i++) {
    const t = i / rings, z = through(line, t, 0), top = through(line, t, 1), low = through(line, t, 2), wide = max(.02, through(line, t, 3)), mid = (top + low) / 2, high = max(.02, (top - low) / 2);
    for (let k = 0; k <= round; k++) {
      const a = k / round * 2 * PI, c = cos(a), s = sin(a), box = (v: number): number => Math.sign(v) * abs(v) ** square, x = box(c) * wide, y = mid + box(s) * high, out = shaped(x, y, z), l = hypot(x / wide, (y - mid) / high) || 1;
      points.push(x + x / wide / l * out, y + (y - mid) / high / l * out, z + out * .5);
      tints.push(...tint(x, y, z, out));
    }
  }
  for (let i = 0; i < rings; i++) for (let k = 0; k < round; k++) { const a = i * row + k, b = a + 1, c = a + row, d = c + 1; index.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3));
  g.computeVertexNormals();
  const n = g.getAttribute('normal'), p = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i <= rings; i++) { const a = i * row, b = a + round; p.fromBufferAttribute(n, a).add(q.fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, p.x, p.y, p.z); n.setXYZ(b, p.x, p.y, p.z); }
  return g;
}
const bump = (d: number, wide: number): number => Math.exp(-((d / wide) ** 2));
/** Where its eyes are in its head. */
const EYE = [3.5, .15, 4.1] as const;
/** Its brow over them, the hollows they lie in, its cheekbones, and the folds across its snout. */
const skullOf = (x: number, y: number, z: number): number => {
  const w = abs(x), eye = hypot((w - EYE[0]) / 1.05, y - EYE[1], (z - 5.2) / 1.3), fold = z > 6 && z < 12.4 && y > -2.6 ? .17 * max(0, sin(z * 3.4 + w * .9)) ** 2 * bump(y - .2, 1.9) : 0;
  return -1.7 * bump(eye, 1.7) + 1.5 * bump(hypot((w - 3.4) / 1.7, (y - 2.9) / .9, (z - 4.4) / 1.9), 1) + .6 * bump(hypot((w - 5.4) / 1.3, (y + 2.2) / 1.2, (z - 4.6) / 2), 1) - fold * 1.6 + .35 * bump(hypot(w - 2.6, y + 4.4, z - 12), 1.8);
};
const FACE = lit(0x1d1817), WORN = lit(0x493c35), RAW = lit(0x4a2a28);

/** Its true head: the horns, the eyes that look out of the two holes, and what only the leap shows: a long snout and a jaw that opens too far. */
function face(kit: Kit, head: Piece, under: Piece) {
  const { joint } = kit;
  const old = lit(0x3a302a), grown = lit(0x7a6b5b), pale = lit(0xa89a86);
  for (const side of sides) {
    const x = side;
    // Out, a little down, up and in again at the point; ringed where it has grown.
    const path: Three[] = [[x * 5.4, 2.6, -.4], [x * 8.6, 3, 0], [x * 12.2, 2.9, .6], [x * 15.4, 5.4, 1.3], [x * 16.6, 9, 1.9], [x * 15.5, 11.9, 2.4], [x * 13.3, 13.4, 2.7]];
    head.shape(whole, horn(path, (t) => mix(3.05, .2, t ** 1.25) * (1 + .035 * sin(t * 86) * (1 - t)), 14, 64, (t, r) => blend(blend(blend(old, grown, smooth(.1, .5, t)), pale, .7 * smooth(.6, 1, t)), CREASE, .5 * max(0, sin(t * 86 + PI)) ** 2 * (1 - .7 * t) + .22 * max(0, sin(r * 2 * PI * 5 + t * 9)) ** 3)), 0, 0, 0);
  }
  const skull = joint(under), jaw = joint(under), eyes = joint(head), dull = coat(0xfffffd, -.35, .02, -.7), black = coat(0x0b0909, .25, 0, -.4), bone = coat(0xe6dcc4, -.05, .05, -.5);
  const paint = (x: number, y: number, z: number, deep: number): readonly [number, number, number] => blend(blend(blend(FACE, WORN, .6 * smooth(7, 12, z) * (.6 + .4 * sin(z * 5 + x * 3))), CREASE, clamp(-deep * 1.2)), RAW, .7 * smooth(-4.2, -5.2, y) * smooth(4, 7, z));
  const shape = skin(HEAD_LINE, 46, 36, .86, skullOf, paint);
  const roots = hairs(shape, (x, y, z) => { const front = smooth(6.4, 3.4, z), lens = hypot((abs(x) - EYE[0]) / 1.2, y - EYE[1]); return z > 10.6 || (z > 3 && lens < 1.35) ? 0 : (.5 + 1.5 * front + 2.4 * smooth(2, -3, z) + 1.6 * smooth(-1.5, -5, y) * front) * smooth(1.35, 2.2, z > 3 ? lens : 9); });
  skull.shape(dull, shape, 0, 0, 0);
  // A wet nose at the end of it.
  skull.shape(black, new THREE.SphereGeometry(1, 22, 14).scale(2.3, 1.35, 1.25), 0, -1.9, 13.6);
  for (const side of sides) skull.shape(coat(0x030202, 0, 0, -1), new THREE.SphereGeometry(1, 12, 8).scale(.7, .5, .5), side * 1.15, -2.1, 14.45, side * -.5);
  jaw.shape(dull, skin(JAW_LINE, 26, 26, .8, (x, y, z) => (y > 0 ? -.8 * bump(x, 2.2) * smooth(-1, 3, z) : .12 * sin(z * 4)), (x, y, z) => blend(blend(FACE, WORN, .4 * smooth(5, 11, z)), RAW, .85 * smooth(-.4, .1, y))), 0, 0, 0);
  const throat = joint(under), tongue = joint(jaw);
  throat.ball(coat(0x2a0a0e, .1, .02, -.9), 0, -6.4, 1.4, 4.4, 4.2, 4.2);
  tongue.shape(coat(0x5c1c22, .15, .04, -.6), new THREE.SphereGeometry(1, 18, 12).scale(2, .7, 5), 0, .7, 5.4);
  const rnd = dice(23);
  const tooth = (on: Piece, x: number, y: number, z: number, long: number, thick: number, down: boolean, tilt: number): void => { on.shape(bone, horn([[0, down ? .7 : -.7, 0], [tilt * .3, (down ? -1 : 1) * long * .4, .25], [tilt, (down ? -1 : 1) * long, -.35]], (t) => thick * sqrt(max(.004, 1 - t ** 1.6)), 8, 8, (t) => blend(lit(0x6f5236), lit(0xf1e8d2), smooth(0, .5, t))), x, y, z); };
  // Along the edge of either jaw, each its own length, and two on either side that are longer than the lip.
  const edge = (line: readonly Section[], u: number, back: number): readonly [number, number] => { const t = 1 - back * abs(u) ** 1.35; return [Math.sign(u) * through(line, t, 3) * .82 * min(1, abs(u) * 2.6), through(line, t, 0) - .7]; };
  for (let k = 0; k < 17; k++) { if (k === 8) continue; const u = (k / 16 - .5) * 2, [x, z] = edge(HEAD_LINE, u, .47), big = k === 4 || k === 12; tooth(skull, x, -4.7, min(12.9, z), big ? 3.6 : .7 + 1.2 * rnd(), big ? .72 : .38 + .1 * rnd(), true, u * .4 + .3 * (rnd() - .5)); }
  for (let k = 0; k < 15; k++) { if (k === 7) continue; const u = (k / 14 - .5) * 2, [x, z] = edge(JAW_LINE, u, .6), big = k === 3 || k === 11; tooth(jaw, x, .1, min(11.6, z), big ? 3.4 : .9 + 1.3 * rnd(), big ? .64 : .34 + .1 * rnd(), false, u * .3 + .3 * (rnd() - .5)); }

  // Two pale eyes with small pupils, wide awake, each in lids of dark flesh.
  const flesh = coat(0x3f2925, .1, .01, -.7);
  const pair = sides.map((side) => {
    const eye = joint(eyes, side * EYE[0], EYE[1], EYE[2] + .5), ball = joint(eye), lidUp = joint(eye), lidLow = joint(eye), r = 1.42;
    const g = new THREE.SphereGeometry(r, 28, 24).rotateX(PI / 2), p = g.getAttribute('position'), c = new Float32Array(p.count * 3), white = lit(0xb9b0a4), vein = lit(0x8c4a42), iris = lit(0x92a3a2), ring = lit(0x2c3a3e);
    for (let i = 0; i < p.count; i++) {
      const far = Math.acos(clamp(p.getZ(i) / r, -1, 1)), a = Math.atan2(p.getY(i), p.getX(i)), ray = .5 + .5 * sin(a * 23) * sin(a * 9 + 1);
      c.set(far < .6 ? blend(blend(iris, lit(0xdfe6de), .4 * ray * smooth(.1, .4, far)), ring, smooth(.46, .58, far)) : blend(white, vein, .75 * smooth(.75, 1.5, far) * (.6 + .4 * ray)).map((x) => x * (1 - .55 * smooth(.1, .95, p.getY(i) / r))), i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    ball.shape(coat(0xfffffe, .3, .08, -.6), g, 0, 0, 0);
    ball.ball(coat(0x040405, .5, 0), 0, 0, r * .985, .36, .36, .14);
    ball.ball(coat(0xfffefe, 0, .9), -.3, .36, r * .98, .17, .14, .1);
    for (const [lid, sign] of [[lidUp, 1], [lidLow, -1]] as const) lid.shape(flesh, new THREE.SphereGeometry(r * 1.12, 22, 10, 0, 2 * PI, 0, PI / 2).scale(1, sign, 1), 0, 0, 0);
    eye.ball(coat(0x0b0807, -.6, 0), 0, 0, -1.1, 2.9, 2.5, 1.2);
    return { eye, ball, lidUp, lidLow };
  });
  return {
    roots,
    looks({ lids, wide, x, y, bare }: { lids: number; wide: number; x: number; y: number; bare: number }): void {
      for (const [k, { eye, ball, lidUp, lidLow }] of pair.entries()) {
        // Without the sheet they lie deep under its brow, their lids lower to the nose.
        eye.scale.setScalar((1 + .12 * (wide - 1)) * mix(1, .84, bare));
        lidUp.rotation.z = (k === 0 ? -1 : 1) * .34 * bare;
        ball.rotation.set(-y * .5, x * .6, 0);
        lidUp.rotation.x = mix(mix(-.7, -.56, bare) - .3 * (wide - 1), .92, lids);
        lidLow.rotation.x = mix(.72 + .3 * (wide - 1), .1, lids);
      }
    },
    /** `open`: how far its jaw is; `bare`: how much of its face is out of the sheet: under it, it is drawn in, so that nothing of it stands through the cloth. */
    gapes(open: number, bare: number): void {
      for (const part of [skull, jaw, throat]) part.visible = bare > .02;
      skull.scale.z = jaw.scale.z = mix(.4, 1, bare);
      jaw.position.set(0, -4.9 - 1.4 * open, .7 + 1.6 * open);
      jaw.rotation.x = .82 * open;
      throat.visible = bare > .02 && open > .05;
      throat.scale.set(1, 1 + .3 * open, 1);
      skull.rotation.x = -.26 * open;
    },
  };
}

/** By kind, the key behind `enemy/` and `beast_`. */
export const scp2006: Build = ghost;
