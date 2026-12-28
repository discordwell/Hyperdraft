import * as THREE from 'three';
import type { Build } from '../kit.ts';
import { Clay, type V3 } from './clay.ts';
import { Gait, toward } from './gait.ts';
import { Creature, lensOf, type Flesh, type Shape, type Hung, type Look, type Paint, type Rgb, lit, mixed, step } from './hide.ts';
import { ease, heave, trip } from '../foe-pose.ts';

// SCP-682, the Hard-to-Destroy Reptile (2026-12-24, after its painting): as long as a bus, low, slow and heavy under plates of its own dead hide,
// and new underneath: a foreleg, its flank and the white spines on its back have just grown. A blow knocks a plate off it for good and
// shows what is new there; while its next move is to grow back it stands quite still, its head at its flank; and as it does it
// shakes off all that is dead and has its plates again.
const { sin, cos, PI, min, max, abs, floor, hypot } = Math;
/** A number from 0 to 1, always the same for the same two. */
const chance = (n: number, salt = 0): number => { const s = sin(n * 127.1 + salt * 311.7 + 74.7) * 43758.5453; return s - floor(s); };
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

/** Its bones: back, neck and head, the tail, the near legs and then the far ones, and the plates that come off, with what grows under them. */
const B = { pelvis: 0, loin: 1, back: 2, chest: 3, neck: 4, nape: 5, head: 6, jaw: 7, tail: 8, arm: 14, fore: 15, hand: 16, toes: 17, thigh: 18, shin: 19, foot: 20, claws: 21, old: 30, young: 36 } as const;
const FAR = 8;
const other = (bone: number): number => (bone >= 22 && bone < 30 ? bone - FAR : bone >= 14 && bone < 22 ? bone + FAR : bone);
const SPINE: readonly V3[] = [[42, 44, 0], [22, 47, 0], [3, 48, 0], [-16, 46, 0], [-32, 43, 0], [-46, 41, 0], [-58, 40.6, 0], [-63.4, 32.2, 0]];
const TAIL: readonly V3[] = [[55, 42, 0], [71, 36, 0], [87, 29, 0], [102, 22, 0], [116, 15, 0], [129, 9, 0]];
const LEGS: readonly V3[] = [[-20, 43, 18], [-12, 27, 32], [-17, 9.4, 34], [-26, 4.6, 36], [42, 42, 15], [31, 29, 30], [46, 12.6, 31], [36, 5, 34]];
/** Its head is laid on larger than it is written, seen from where it meets the neck. */
const FROM: V3 = [-54, 41, 0], LARGER = 1.17;
const big = ([x, y, z]: V3): V3 => [FROM[0] + (x - FROM[0]) * LARGER, FROM[1] + (y - FROM[1]) * LARGER, FROM[2] + (z - FROM[2]) * LARGER];
/** The tints of the clay. */
const T = { hide: 0, toe: 1, mouth: 2 } as const;

function body(): Clay {
  const c = new Clay();
  c.lump(B.chest, [-18, 47, 0], [0, 49, 0], 22, 26, { wide: [1, 1], soft: 8 });
  c.lump(B.back, [0, 49, 0], [22, 48, 0], 26, 23.4, { wide: [1, 1.02], soft: 8 });
  c.lump(B.loin, [22, 48, 0], [42, 44.6, 0], 22.6, 18, { wide: [1.02, .98], soft: 8 });
  c.lump(B.pelvis, [40, 44.6, 0], [56, 41.6, 0], 17.4, 13.2, { wide: [1, .92], soft: 8 });
  c.lump(B.back, [-10, 32, 0], [24, 31.6, 0], 12, 11, { wide: [1.6, 1.65], soft: 8 });
  c.lump(B.neck, [-18, 47, 0], [-45, 42, 0], 20.6, 17, { wide: [1, 1.04], soft: 7 });
  c.lump(B.nape, [-45, 42, 0], [-60, 41, 0], 16.6, 13.6, { wide: [1.04, 1.12], soft: 6 });
  c.lump(B.neck, [-24, 31, 0], [-52, 28, 0], 10, 8.8, { wide: 1.3, soft: 6 });
  c.lump(B.nape, [-50, 28.4, 0], [-62, 28, 0], 8.4, 6.4, { wide: 1.4, soft: 5 });
  for (const s of [1, -1]) {
    const o = (bone: number): number => (s > 0 ? bone : other(bone)), z = (v: number): number => s * v;
    // Its shoulders stand over its back; the arms come out sideways and down.
    c.lump(B.chest, [-22, 58, z(9)], [-6, 63, z(9)], 14, 15, { soft: 7 });
    c.lump(o(B.arm), [-20, 47, z(16)], [-12.4, 29, z(31)], 13, 9.6, { soft: 5 });
    c.lump(o(B.arm), [-13, 46, z(20)], [-8, 29, z(31.6)], 8, 5.6, { soft: 4 });
    c.lump(o(B.arm), [-26, 41, z(19)], [-15, 27.6, z(31)], 6.4, 5, { soft: 3.4 });
    c.lump(o(B.fore), [-10.6, 27.6, z(32.6)], [-13, 21, z(33.4)], 7.8, 8.4, { soft: 4 });
    c.lump(o(B.fore), [-13, 21, z(33.4)], [-17, 9.4, z(34)], 8.2, 6.4, { soft: 4 });
    c.lump(o(B.fore), [-8.4, 24, z(31)], [-13, 11, z(32)], 4, 2.4, { soft: 2.6 });
    foot(c, o(B.hand), o(B.toes), [-17, 9.4, z(34)], [-26, 4.6, z(36)], s, 5.4);
    c.lump(o(B.thigh), [43, 45, z(12)], [33, 31, z(28)], 16.4, 11, { wide: [.92, .94], soft: 6 });
    c.lump(o(B.thigh), [50, 41, z(13)], [39, 28, z(27)], 8.4, 6, { soft: 4.4 });
    c.lump(o(B.shin), [30.4, 29.4, z(30)], [36, 24, z(31)], 8.6, 8.4, { soft: 4.4 });
    c.lump(o(B.shin), [36, 24, z(31)], [46, 13, z(31)], 8, 6.2, { soft: 4 });
    c.lump(o(B.shin), [40, 25.4, z(29.6)], [48, 14, z(30)], 4.4, 2.6, { soft: 2.6 });
    foot(c, o(B.foot), o(B.claws), [46, 12.6, z(31)], [36, 5, z(34)], s, 5.2);
  }
  // The tail, as long as the rest of it.
  const tail: readonly (readonly [number, number, number])[] = [[52, 42, 13.6], [71, 36, 11.4], [87, 29, 9.6], [102, 22, 7.8], [116, 15, 5.9], [129, 9, 3.9], [142, 4.6, 1.3]];
  tail.slice(1).forEach(([x, y, r], i) => { const [a, b, q] = tail[i]!; c.lump(B.tail + i, [a, b, 0], [x, y, 0], q, r, { wide: .86, soft: 4 }); });
  c.larger(FROM, LARGER, () => skull(c));
  return c;
}

/** How long its toes are, and how they spread. */
const LONG = [9.6, 12, 12.6, 11.4, 8.6] as const, SPREAD = .36;
function toe(k: number, ball: V3, side: number): { readonly on: number; readonly out: number; readonly long: number; readonly z: number } {
  const turn = (k - 2) * SPREAD + .16;
  return { on: -cos(turn), out: side * sin(turn), long: LONG[k]!, z: ball[2] + side * (k - 2) * 2.3 };
}
function foot(c: Clay, heel: number, toes: number, from: V3, ball: V3, side: number, thick: number): void {
  c.lump(heel, from, [ball[0] + 1, ball[1] + 1, ball[2]], thick, thick * .74, { wide: [1.05, 1.5], soft: 4 });
  for (let k = 0; k < 5; k++) {
    const { on, out, long, z } = toe(k, ball, side), knuckle: V3 = [ball[0] + on * long * .5, ball[1] + 1.4, z + out * long * .5];
    c.lump(toes, [ball[0] + 2, ball[1] + .6, z], knuckle, 3.2, 3, { soft: 2, tint: T.toe });
    c.lump(toes, knuckle, [ball[0] + on * long, 2.7, z + out * long], 2.8, 2.5, { soft: 1.6, tint: T.toe });
  }
}

/** How high the line of its mouth is along it: level under its snout, and up toward its eye behind. */
const lipAt = (x: number): number => 33.4 + 5.4 * step(x, -92, -64) ;
function skull(c: Clay): void {
  c.lump(B.head, [-56, 43.4, 0], [-70, 43.8, 0], 11.6, 8.8, { wide: [1.16, 1.24], soft: 4 });
  c.lump(B.head, [-70, 42.4, 0], [-90, 39, 0], 7.4, 5.2, { wide: [1.42, 1.62], soft: 3.4 });
  c.lump(B.head, [-90, 39, 0], [-103, 37.4, 0], 5.2, 5, { wide: [1.62, 1.56], soft: 3 });
  c.cord(B.head, [[-60, 54, 0, 2], [-74, 49.6, 0, 1.6], [-96, 44, 0, 1.3]], { wide: 1.6, soft: 2.4 });
  for (const s of [1, -1]) {
    // A shelf of bone over each eye, the eye deep under it, and the skin in bags below.
    c.lump(B.head, [-58, 54.4, s * 9], [-69, 53, s * 10], 2, 2, { wide: [2, 2.2], soft: 1.4 });
    c.lump(B.head, [-69, 53, s * 10], [-79, 48, s * 7.6], 1.9, 1.2, { wide: [2.2, 1.8], soft: 1.2 });
    c.lump(B.head, [-69.4, 47.8, s * 12.6], [-75.4, 46.6, s * 11], 3, 2.4, { soft: 1.4, cut: true });
    c.cord(B.head, [[-69, 47.6, s * 11, 1], [-72.4, 48.8, s * 10.4, 1.1], [-76, 47, s * 9, .8]], { soft: .6 });
    c.cord(B.head, [[-69, 46.4, s * 11, .8], [-72.4, 44.6, s * 10.5, .9], [-76, 45.6, s * 9, .7]], { soft: .6 });
    c.cord(B.head, [[-65, 45.6, s * 11.8, 1.1], [-71, 42.4, s * 11.4, 1.2], [-78, 43.2, s * 9.4, .8]], { soft: 1 });
    c.cord(B.head, [[-62, 43, s * 12.6, 1.3], [-71, 39.8, s * 12.2, 1.4], [-82, 39.6, s * 10, .9]], { soft: 1.2 });
    c.lump(B.head, [-55, 44, s * 11], [-63, 43, s * 12], 6, 4, { soft: 3 });
    for (const [x, w, r] of [[-68, 12, 2.4], [-77, 11, 2.7], [-86.4, 10, 2.9], [-95, 8.6, 2.4], [-103.4, 5.2, 3.2]] as const) c.lump(B.head, [x + 1.6, lipAt(x) + 1.6, s * w], [x - 1.6, lipAt(x) + 1.6, s * (w - .7)], r, r, { soft: 1.8 });
    c.lump(B.head, [-104, 41.8, s * 3], [-101, 41.8, s * 3.3], 2.7, 2.3, { soft: 1.6 });
    c.lump(B.head, [-107.4, 41.8, s * 4], [-104.4, 43.2, s * 4.4], 1.3, 1.1, { soft: .8, cut: true });
    c.lump(B.head, [-90, 41.6, s * 8.4], [-98, 40.8, s * 7.4], 1.4, 1.2, { soft: 1.6, cut: true });
    // The hinge of its jaw, and the muscle that shuts it.
    c.lump(B.jaw, [-56, 33, s * 10], [-65, 32.4, s * 11], 6, 4.4, { soft: 3 });
    c.lump(B.jaw, [-65, 32.4, s * 11], [-78, 30.6, s * 9.8], 4, 2.6, { soft: 2.4 });
    c.cord(B.jaw, [[-54, 39, s * 13.4, 1.4], [-57.6, 33, s * 15, 1.7], [-56, 27, s * 12.6, 1.4]], { soft: 1.4 });
  }
  c.lump(B.jaw, [-56, 29, 0], [-66, 28.4, 0], 5.6, 4.6, { wide: 1.7, soft: 4 });
  // The mouth: a slit that goes far back in its cheek, and the room before it for the jaw.
  c.lump(B.head, [-88, lipAt(-88), 0], [-63, lipAt(-63) + .4, 0], 1.1, .5, { wide: [18, 40], soft: .7, cut: true });
  c.lump(B.head, [-124, 19.4, 0], [-92, 19.6, 0], 13.8, 13.8, { wide: 3, soft: 1.4, cut: true });
}
function mandible(): Clay {
  const c = new Clay();
  c.larger(FROM, LARGER, () => {
    c.lump(B.jaw, [-62, 31, 0], [-78, 29, 0], 4.8, 4, { wide: [2.1, 2.3], soft: 3 });
    c.lump(B.jaw, [-78, 29, 0], [-99, 28.4, 0], 4, 3.6, { wide: [2.3, 1.9], soft: 3 });
    for (const s of [1, -1]) {
      c.cord(B.jaw, [[-64, lipAt(-64) - 2.6, s * 11, 2], [-78, lipAt(-78) - 2.6, s * 9.4, 1.8], [-98, 30.8, s * 6.2, 1.7]], { soft: 1.6 });
      for (const [x, w, r] of [[-73, 10, 2.2], [-82, 9.2, 2.5], [-90.4, 7.8, 2.3], [-99, 4.8, 2.9]] as const) c.lump(B.jaw, [x, lipAt(x) - 3, s * w], [x - 1.4, lipAt(x) - 3, s * (w - .3)], r, r, { soft: 1.6 });
    }
    c.lump(B.jaw, [-62, 33, 0], [-92, 31, 0], 2, 1.2, { wide: 2.2, soft: 1.4, tint: T.mouth });
  });
  return c;
}

/** Rings of scales round its legs, folds in its neck and rows along its tail. */
function rows(x: number, y: number, z: number): number {
  const w = abs(z), ring = (u: number): number => { const d = u - floor(u); return sin(PI * min(1, d * 1.15)) ** .6 - .7; };
  if (x > 56) return .55 * ring((x - .4 * y) / 4.6) * step(x, 56, 62);
  if (w > 22) return .62 * ring((y + .3 * w + .7 * sin(x * .5)) / 4.4) * step(w, 22, 27) * (1 - step(y, 28, 36)) * step(y, 6, 10);
  if (x < -22 && x > -58) return 1.5 * ring((x + .5 * (y - 40) + 1.8 * sin(y * .21)) / 5.2) * step(-x, 22, 28) * (1 - step(-x, 50, 57)) * (1 - step(y, 52, 60));
  return 0;
}

const OLD = lit(0x3f3a36), DARK = lit(0x1a1817), PALE = lit(0x7c7265), BELLY = lit(0x696050), YOUNG = lit(0x8e966e), YOUNGDARK = lit(0x4d5738), CRACK = lit(0x9a6845), IVORY = lit(0xe4d6b4), FANG = lit(0xb99a5c), STAIN = lit(0x5a3a1c), HORN = lit(0x8a7154), GUM = lit(0x6e3a35);
const put = (out: Look, [r, g, b]: Rgb, k = 1): void => { out.r = r * k; out.g = g * k; out.b = b * k; };
/** Where its flesh is new: all of its near forearm and foot, and patches of its flank where the old plates are gone. */
function young(x: number, y: number, z: number): number {
  if (z > 13 && x < 0 && x > -46) return step(z, 17, 23) * (1 - step(y, 43, 52));
  if (z > 8 && y > 28 && x > 0) { const e = hypot((x - 17 - .12 * (y - 50)) / 10, (y - 52) / 19) + .16 * sin(x * .9 + y * .4); return 1 - step(e, .78, 1); }
  return 0;
}
const skinned: Paint = (p, out) => {
  const fresh = young(p.x, p.y, p.z);
  let c = mixed(OLD, PALE, .5 * step(p.open, .75, 1) * step(p.ny, .1, .9));
  c = mixed(c, BELLY, .7 * step(-p.ny, .1, .8) * step(p.y, 6, 20));
  c = mixed(c, PALE, .45 * step(-p.x, 60, 74));
  c = mixed(c, YOUNG, fresh);
  c = mixed(fresh > .5 ? YOUNGDARK : DARK, c, step(p.open, -.1, .75));
  put(out, c, .7 + .3 * p.open);
  out.metal = -.3; out.rim = 1.3 * p.open * p.open - 1; out.deep = mix(1.1, .75, fresh); out.wet = (.24 + .5 * fresh) * p.open; out.thin = .1 * fresh * p.open;
};
const mouthed = (below: boolean): Paint => (p, out) => {
  const inside = (below ? step(p.ny, .2, .7) * step(p.y, 28, 30) : step(-p.ny, .2, .7) * (1 - step(p.y, 33.5 + 6 * step(p.x, -98, -66), 36.5 + 6 * step(p.x, -98, -66)))) * step(-p.x, 62, 68) * (1 - step(abs(p.z), 10, 12));
  skinned(p, out);
  if (inside > 0 || p.tint[T.mouth]! > .3) { const k = max(inside, p.tint[T.mouth]!); put(out, mixed([out.r, out.g, out.b], GUM, k)); out.wet = mix(out.wet, .4, k); out.deep *= 1 - .6 * k; out.rim = mix(out.rim, -1, k); }
};
/** A tooth, pointed and a little bent, or broken off with a ragged end. */
function fang(flesh: Flesh, bone: number, root: V3, point: V3, thick: number, paint: Paint, broken: boolean, s: number): void {
  if (!broken) { flesh.thorn(bone, root, point, thick, paint, { bend: [-.35, 0, s * .4], round: 6, rows: 4 }); return; }
  const a = new THREE.Vector3(...root), to = new THREE.Vector3(...point).sub(a), long = to.length(), g = new THREE.CylinderGeometry(thick * .82, thick, long, 6, 1), p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) + long * .34 * (Math.abs((i * 7) % 5) / 2 - 1));
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.normalize())).translate(...a.addScaledVector(to, long / 2).toArray());
  g.computeVertexNormals();
  flesh.shape(g, bone, paint);
}
/** Yellow-brown and stained from its root, some darker than others; `old` 0 to 1. */
const toothed = (y: number, way: number, old = .4): Paint => (p, out) => { put(out, mixed(mixed(STAIN, FANG, step(way * (y - p.y), -.6, 3.4)), STAIN, .55 * old)); out.wet = .5; out.glow = .02; };
const clawed: Paint = (p, out) => { put(out, mixed(lit(0x3a2d26), HORN, step(4 - p.y, .4, 3))); out.wet = .45; };

// ---- what it wears ---------------------------------------------------------------------------------------------------------------

/** One plate: a shard of dead hide, `long` from its root back and `wide` across, broken along its edges, lying on `at` with its face to `up`, pointing `to`. Its root is in the skin and its end stands off. */
type Shard = { readonly body: THREE.BufferGeometry; /** Which of its points lie on a broken edge. */ readonly edge: readonly number[]; /** The cracks in it. */ readonly cracks: THREE.BufferGeometry };
function plate(at: V3, up: V3, to: V3, long: number, wide: number, lift: number, thick: number, seed: number): Shard {
  const U = new THREE.Vector3(...up).normalize(), F = new THREE.Vector3(...to), S = new THREE.Vector3(), at0 = new THREE.Vector3(...at), rows_ = 4, across = 6;
  F.addScaledVector(U, -F.dot(U)).normalize(); S.crossVectors(U, F);
  /** A place on its face: `t` from its root to its end, `s` across it, -1 to 1. */
  const face = (t: number, s: number, out: number): THREE.Vector3 => {
    const k = (s + 1) / 2 * across, i = floor(k), f = k - i, tooth = (n: number): number => (n % 2 === 0 ? .74 + .26 * chance(n, seed + 7) : .9 + .24 * chance(n, seed + 8)), end = mix(tooth(i), tooth(min(across, i + 1)), f);
    const side = 1 + .34 * (chance(floor(t * 4 + .5) * 3 + (s < 0 ? 0 : 1), seed) - .5), w = s * wide / 2 * (.62 + .38 * step(t, 0, .3)) * (1 - .42 * t ** 2.6) * mix(1, side, abs(s) ** 3), l = long * t * mix(1, end, t ** 3) * (1 - .24 * s * s * t);
    return at0.clone().addScaledVector(F, l).addScaledVector(S, w).addScaledVector(U, lift * long * t * t + .9 - wide * .1 * s * s + out);
  };
  const top: THREE.Vector3[] = [];
  for (let i = 0; i <= rows_; i++) for (let k = 0; k <= across; k++) top.push(face(i / rows_, k / across * 2 - 1, i === rows_ || k === 0 || k === across ? -.25 : .9 * (chance(i * 5 + k, seed + 5) - .3)));
  const points: number[] = [], index: number[] = [], row = across + 1, all = top.length;
  for (const p of top) points.push(p.x, p.y, p.z);
  for (const [n, p] of top.entries()) { const i = floor(n / row), k = n % row, e = i === rows_ || k === 0 || k === across ? .55 : 1; points.push(p.x - U.x * thick * e, p.y - U.y * thick * e, p.z - U.z * thick * e); }
  for (let i = 0; i < rows_; i++) for (let k = 0; k < across; k++) { const a = i * row + k, b = a + 1, c = a + row, d = c + 1; index.push(a, c, b, b, c, d); if (i > 2) index.push(all + a, all + b, all + c, all + b, all + d, all + c); }
  const round: number[] = [];
  for (let i = 0; i <= rows_; i++) round.push(i * row);
  for (let k = 1; k <= across; k++) round.push(rows_ * row + k);
  for (let i = rows_ - 1; i >= 0; i--) round.push(i * row + across);
  for (let n = 0; n + 1 < round.length; n++) { const a = round[n]!, b = round[n + 1]!; index.push(a, all + a, b, b, all + a, all + b); }
  // Every face stands nearly for itself: it is broken like slate, and no skin.
  const g = new THREE.BufferGeometry();
  g.setIndex(index); g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  const body = g.toNonIndexed(), v = new THREE.Vector3(), q = new THREE.Vector3();
  g.computeVertexNormals(); body.computeVertexNormals();
  const soft = g.getAttribute('normal'), hard = body.getAttribute('normal');
  for (let n = 0; n < index.length; n++) { v.fromBufferAttribute(hard, n).multiplyScalar(1.2).add(q.fromBufferAttribute(soft, index[n]!)).normalize(); hard.setXYZ(n, v.x, v.y, v.z); }
  g.dispose();
  const edge = index.map((n) => { const m = n % all, i = floor(m / row), k = m % row; return n >= all || i === rows_ || k === 0 || k === across ? 1 : 0; });
  // Two cracks over it, from its end inward, as thin as a finger.
  const lines: number[] = [], strips: number[] = [];
  for (const c of [0, 1]) {
    let s = 1.3 * (chance(c, seed + 11) - .5) + (c === 0 ? -.35 : .35), last: readonly [THREE.Vector3, THREE.Vector3] | null = null;
    for (let i = 0; i <= 5; i++) {
      const t = .97 - .15 * i, w = .1 * (1 - i / 5.6), a = face(t, max(-.94, min(.94, s - w * .4)), .62), b = face(t, max(-.94, min(.94, s + w * .4)), .62), n = lines.length / 3;
      lines.push(a.x, a.y, a.z, b.x, b.y, b.z);
      if (last !== null) strips.push(n - 2, n - 1, n, n - 1, n + 1, n, n - 2, n, n - 1, n - 1, n, n + 1);
      last = [a, b]; s += .5 * (chance(i * 3 + c, seed + 12) - .5);
    }
  }
  const cracks = new THREE.BufferGeometry();
  cracks.setIndex(strips); cracks.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3)); cracks.setAttribute('normal', new THREE.Float32BufferAttribute(lines.map((_, n) => [U.x, U.y, U.z][n % 3]!), 3));
  return { body, edge, cracks };
}
/** Lays a plate on: slate, worn pale along its broken edges, rust in its cracks; or one that has just grown. */
function wears(flesh: Flesh, { body, edge, cracks }: Shard, hung: Hung, seed: number, fresh = false): void {
  const tone = .8 + .4 * chance(seed, 9);
  flesh.shape(body, hung, (p, out) => {
    put(out, fresh ? mixed(YOUNG, IVORY, .3) : mixed(mixed(DARK, OLD, .62), mixed(PALE, CRACK, .3), .4 * edge[p.n]!), tone);
    out.metal = -.2; out.rim = -.35; out.deep = fresh ? .3 : .85; out.wet = fresh ? .6 : .3;
  });
  if (fresh) cracks.dispose(); else flesh.shape(cracks, hung, (_p, out) => { put(out, CRACK, .8); out.metal = -.6; out.rim = -1; });
}
const RIBBON = [...SPINE.slice(0, 7), ...TAIL];
/** The bones of its back a place hangs on, by how far along it is. */
const along = (x: number): readonly (readonly [number, number])[] => {
  const order = [B.head, B.nape, B.neck, B.chest, B.back, B.loin, B.pelvis, ...TAIL.map((_, i) => B.tail + i)], where = [...SPINE.slice(0, 7).reverse(), ...TAIL].map(([a]) => a);
  let i = 0;
  while (i + 1 < where.length && x > where[i + 1]!) i++;
  if (i + 1 >= where.length) return [[order[i]!, 1]];
  const k = step(x, mix(where[i]!, where[i + 1]!, .55), where[i + 1]! + 2);
  return [[order[i]!, 1 - k], [order[i + 1]!, k]];
};
/** The middle of its back at a place along it. */
const middle = (x: number): V3 => { const all = [...RIBBON].sort((a, b) => a[0] - b[0]); for (let i = 0; i + 1 < all.length; i++) { const [a, b] = [all[i]!, all[i + 1]!]; if (x <= b[0]) { const k = min(1, max(0, (x - a[0]) / (b[0] - a[0]))); return [x, mix(a[1], b[1], k), 0]; } } return [x, 9, 0]; };

/** Where the plates that come off begin: how far along its back and how far round from its top, on the near side. */
const COMES_OFF: readonly (readonly [x: number, round: number, long: number, wide: number])[] = [[-6, .78, 21, 18], [8, .5, 22, 19], [27, .74, 21, 18], [-24, .62, 20, 17], [40, .5, 18, 16], [-4, .22, 20, 17]];
const shellAt = (c: Clay, x: number, round: number, side: number): readonly [V3, V3] => { const m = middle(x), way: V3 = [0, cos(round), side * sin(round)]; return [c.out(m, way, 40), way]; };

const make = (flesh: Flesh): void => {
  const clay = body(), far = 1000, skinny: Hung = (x) => along(x);
  flesh.clay(clay.skin(2, { from: [-52, -far, -far], reach: 24, relief: rows, half: true }), skinned, other);
  flesh.clay(clay.skin(1.3, { to: [-49.5, far, far], reach: 24, relief: rows, half: true }), mouthed(false), other);
  flesh.clay(mandible().skin(1.3, { reach: 12, half: true }), mouthed(true), other);
  // Shingles of dead hide in rows from its neck to its tail, the lowest first, each over the root of the next.
  let seed = 1;
  for (const side of [1, -1]) for (const [round, from, to, long, wide] of [[1.42, -30, 40, 20, 19], [1.08, -42, 122, 23, 20], [.72, -46, 126, 23, 21], [.36, -50, 128, 21, 19]] as const) {
    for (let x = from; x < to;) {
      seed++;
      const small = 1 - .66 * step(x, 44, 130) - .24 * step(-x, 34, 52), px = x + 4 * (chance(seed, 1) - .5), pr = round + .14 * (chance(seed, 2) - .5), [at, up] = shellAt(clay, px, pr, side);
      x += wide * .7 * small;
      // Nobody sees the lowest of them on its far side.
      if (side < 0 && round > 1.2) continue;
      if (young(px + 7, at[1], at[2]) > .4 || COMES_OFF.some(([a, r]) => side > 0 && hypot((px - a) / 11, (pr - r) / .3) < .8)) continue;
      wears(flesh, plate([at[0] - up[0] * 1.6, at[1] - up[1] * 1.6, at[2] - up[2] * 1.6], up, [1, (-.3 - .55 * round) * small, side * .5 * round * small], long * small * (.8 + .45 * chance(seed, 3)), wide * small * (.85 + .4 * chance(seed, 4)), (.1 + .2 * chance(seed, 5)) * (1 - .8 * step(px, 50, 74)), 1.9 * small, seed), skinny, seed);
    }
  }
  COMES_OFF.forEach(([x, round, long, wide], k) => {
    const [at, up] = shellAt(clay, x, round, 1), root: V3 = [at[0] - up[0], at[1] - up[1], at[2] - up[2]], to: V3 = [1, -.3 - .55 * round, .5 * round];
    wears(flesh, plate(at, up, to, long, wide, .2, 2, 200 + k), B.old + k, 200 + k);
    wears(flesh, plate(root, up, to, long * .84, wide * .84, .08, 1.4, 300 + k), B.young + k, 300 + k, true);
  });
  // The crest: upright shards from its neck to the end of its tail, and among them the new spines, white.
  for (let x = -50, k = 0; x < 137; k++) {
    const at = clay.out(middle(x), [0, 1, 0], 40), high = 6.4 + 7.4 * step(x, -54, -24) * (1 - step(x, 20, 90)) + 3.4 * chance(k, 21) - 3.4 * step(x, 90, 138), lean = .7 + .4 * chance(k, 22);
    if (x > -20 && x < 36 && chance(k, 25) < .72) for (const d of chance(k, 26) < .5 ? [0, 1] : [0]) { const h = high * (.72 + .5 * chance(k, 27 + d)), z = d === 0 ? .8 : -4.4, r = x + 3 * d; flesh.thorn(skinny, [r, at[1] - 3 - d, z], [r + h * .95, at[1] + h * .98 - d, z * 1.5], 3, (p, out) => { put(out, mixed(YOUNGDARK, IVORY, step(p.y - at[1], -1, 6))); out.wet = .55; }, { bend: [-1.6, 1.8, 0], round: 7, rows: 5, flat: .7 }); }
    for (const side of x < 78 ? [1, -1] : [0]) wears(flesh, plate([x - 2, at[1] - 2.6, side * 3], [-.8, .34, side * 1.1 || .001], [lean, 1, side * .3], high * 1.1, high * 1.15, .05, 1.7, 400 + k * 2 + side), skinny, 400 + k);
    x += 7 - 1.6 * step(x, 80, 138);
  }
  for (const s of [1, -1]) {
    const o = (bone: number): number => (s > 0 ? bone : other(bone));
    // On its brows and its skull.
    for (const [x, y, w, l, a] of [[-54, 56, 4, 9, 9], [-59, 57, 9.6, 9, 8], [-65, 56.4, 11.6, 8, 8], [-71.6, 54, 11.4, 7, 7], [-77, 50.6, 9, 5, 5], [-52, 50, 14, 10, 10], [-66, 55, 4, 7, 7], [-75, 51.4, 3, 6, 6], [-84, 48, 2.4, 5, 5], [-54, 43, 16, 9, 8]] as const) wears(flesh, plate(big([x - 3, y - 1.4, s * w]), [-.35, 1, s * (w > 13 ? 2.4 : .6)], [1, .16, s * .3], l * LARGER, a * LARGER, .05, 1.7, 500 + s * x), B.head, 500 - x);
    // On its shoulders, whose lowest hang in rags over what is new, its thighs and its shins.
    for (const [bone, from, ways] of [
      [B.chest, [-15, 50, s * 9], [[-.9, 1, .5, 21, 20], [-.3, 1.2, .5, 22, 21], [.3, 1.2, .45, 21, 20], [-.9, .6, 1, 20, 18], [-.2, .7, 1, 22, 20], [.35, .4, 1, 21, 19], [-.45, .02, 1, 18, 17]]],
      [o(B.thigh), [38, 38, s * 20], [[-.5, .7, 1, 19, 17], [.3, .8, 1, 20, 18], [-.9, .1, 1, 17, 15], [.05, .1, 1, 20, 18], [.9, .1, 1, 17, 15], [-.4, -.55, 1, 14, 13]]],
      [o(B.shin), [40, 21, s * 30], [[-.2, .3, 1, 12, 11], [.7, .1, 1, 11, 10]]],
      ...(s < 0 ? [[o(B.arm), [-15, 34, s * 27], [[-.5, .4, 1, 15, 14], [.5, .4, 1, 15, 13]]], [o(B.fore), [-14, 19, s * 33], [[-.5, .3, 1, 11, 10], [.4, .2, 1, 11, 10]]]] as const : []),
    ] as const) for (const [dx, dy, dz, long, wide] of ways) {
      seed++;
      const l = hypot(dx, dy, dz), way: V3 = [dx / l, dy / l, s * dz / l], at = clay.out(from as V3, way, 30);
      wears(flesh, plate([at[0] - way[0] * 1.6 - long * .3, at[1] - way[1] * 1.6 + long * .28, at[2] - way[2] * 1.6], way, [.62, -1, s * .1], long, wide, .1 + .14 * chance(seed, 5), 1.7, seed), bone, seed);
    }
    // An eye, small and amber, deep under its brow, its pupil a slit.
    const eye = big([-72.4, 46.7, s * 8.9]), size = 1.8;
    flesh.shape(new THREE.SphereGeometry(size, 14, 10).translate(...eye), B.head, (p, out) => { const u = (p.x - eye[0]) / size + .3, v = (p.y - eye[1]) / size, slit = abs(u) < .19 && abs(v) < .8, r = hypot(u, v); put(out, slit ? lit(0x120a08) : r > .8 ? lit(0x2a130b) : mixed(lit(0xd06a12), lit(0x7a2a08), step(r, .15, .8))); out.wet = 1; out.glow = slit ? 0 : .42; });
    // Its teeth, no two as long, shut past one another over its lips, and some of them broken off short. The two sides are not alike.
    for (let i = 0; i < 15; i++) {
      const t = i / 14, x = -103.8 + 37.6 * t + .8 * (chance(i, s + 41) - .5), w = (i === 0 ? 3 : 5.4 + 6.8 * t ** .8) + .3, y = lipAt(x), old = chance(i, s + 43);
      const whole = [2.6, 4.6, 1.5, 3.6, 5.6, 1.2, 3.8, 4.2, 1.6, 3.2, 3.8, 1.2, 2, 1.1, 1.3][i]! * (.8 + .45 * chance(i, s + 45)), broken = chance(i, s + 47) < .24 && i !== 4, long = broken ? .42 * whole : whole;
      fang(flesh, B.head, big([x, y + 1.2, s * w]), big([x + .9 * (chance(i, s + 49) - .1), y - .2 - long, s * (w + .8)]), .8 + .13 * whole, toothed(big([0, y, 0])[1], 1, old), broken, s);
      if (i >= 14) continue;
      const lower = .72 * [3, 1.6, 4.8, 2, 2.6, 4.4, 1.4, 2.2, 3.8, 1.8, 1.6, 2.8, 1.4, 1.2][i]! * (.8 + .45 * chance(i, s + 51)), snapped = chance(i, s + 53) < .22;
      fang(flesh, B.jaw, big([x + 1.4, y - 2.6, s * (w - 1.4)]), big([x + 1.2 + .9 * chance(i, s + 55), y - 1.6 + (snapped ? .45 : 1) * lower, s * (w - .8)]), .75 + .12 * lower, toothed(big([0, y - 2, 0])[1], -1, chance(i, s + 57)), snapped, s);
    }
    for (const [ball, bone] of [[[-26, 4.6, s * 36], B.toes], [[36, 5, s * 34], B.claws]] as const) for (let k = 0; k < 5; k++) { const { on, out, long, z } = toe(k, ball, s); flesh.thorn(o(bone), [ball[0] + on * (long + .4), 3.6, z + out * (long + .4)], [ball[0] + on * (long + 7.4), .3, z + out * (long + 7.4)], 1.9, clawed, { bend: [0, 1.5, 0], round: 7, rows: 5 }); }
  }
};

const REST: readonly V3[] = [...SPINE, ...TAIL, ...LEGS, ...LEGS.map(([x, y, z]): V3 => [x, y, -z])];
/** With the bones of the plates that come off, each at the root of its plate. */
let whole: readonly V3[] | null = null;
function rest(): readonly V3[] {
  if (whole !== null) return whole;
  const c = body(), roots = COMES_OFF.map(([x, round]) => shellAt(c, x, round, 1)[0]);
  return (whole = [...REST, ...roots, ...roots]);
}

// ---- the ways it stands ----------------------------------------------------------------------------------------------------------

/** Where a foot's ball is, how far the foot over it is turned from standing square, and its toes. */
type Foot = readonly [x: number, y: number, z: number, tip: number, curl: number];
/** One way it stands, its head to the left; what bends is up at its head where it is over 0. */
type Way = {
  /** How far its hips are from where they were in clay, and its body turned up. */
  readonly hips: readonly [x: number, y: number, up: number];
  readonly loin: number; readonly back: number; readonly neck: number; readonly nape: number; readonly head: number; readonly jaw: number;
  /** How far its neck and its head are turned to the lens. */
  readonly turns: readonly [neck: number, head: number];
  /** The near and the far forefoot, the near and the far hind foot. */
  readonly feet: readonly [Foot, Foot, Foot, Foot];
  /** How far each part of its tail goes on round to the lens, and how far up. */
  readonly round: readonly number[]; readonly tail: readonly number[];
  /** How far the plates that sit loose stand up. */
  readonly bristles: number;
};
const flat = (w: Way): Float64Array => Float64Array.from([...w.hips, w.loin, w.back, w.neck, w.nape, w.head, w.jaw, ...w.turns, ...w.feet.flat(), ...w.round, ...w.tail, w.bristles]);
const I = { loin: 3, back: 4, neck: 5, nape: 6, head: 7, jaw: 8, turns: 9, feet: 11, round: 31, tail: 37, bristles: 43 } as const;

/** Low, one foot before the other, its head to him and its tail round it: as it is painted. */
const RESTS: Way = {
  hips: [0, 0, 0], loin: 0, back: 0, neck: -.04, nape: -.04, head: .02, jaw: .03, turns: [.1, .14],
  feet: [[-24, 4.6, 37, 0, 0], [-45.6, 4.6, -33, -.1, 0], [44, 5, 36, .1, 0], [22, 5, -34, -.1, 0]],
  round: [-.5, -.68, -.76, -.76, -.62, -.44], tail: [0, 0, .02, .04, .06, .05], bristles: 0,
};
/** Before it bites: all of it down and back on its haunches, its jaws hardly open. They go wide on the way (`GAPES`). */
const LOWERS: Way = {
  ...RESTS, hips: [9, -7, -.05], loin: -.02, back: .02, neck: .14, nape: .1, head: .02, jaw: .12, turns: [.05, .1],
  feet: [[-22, 4.6, 40, .1, 0], [-46, 4.6, -36, 0, 0], [46, 5, 38, .1, 0], [28, 5, -36, 0, 0]],
  round: [-.62, -.62, -.66, -.66, -.6, -.45], tail: [.1, .06, .04, .02, 0, 0], bristles: .35,
};
/** Before the worst of its bites: up on its hind legs, its claws off the floor, its jaws as wide as they go. */
const REARS: Way = {
  ...RESTS, hips: [8, -6, .32], loin: .1, back: .1, neck: .02, nape: -.16, head: -.2, jaw: .86, turns: [.06, .12],
  feet: [[-32, 30, 37, -.7, .5], [-45, 38, -31, -.8, .4], [50, 5, 38, .16, 0], [32, 5, -36, .02, 0]],
  round: [-.72, -.7, -.7, -.66, -.6, -.5], tail: [.3, .1, .04, .02, 0, 0], bristles: 1,
};
/** The bite: its whole weight goes into it. */
const BITES: Way = {
  hips: [-20, -3, .03], loin: .02, back: .02, neck: .06, nape: .04, head: .02, jaw: .16, turns: [-.12, -.1],
  feet: [[-52, 4.6, 40, -.2, 0], [-64, 4.6, -34, -.2, 0], [44, 5, 36, .5, .1], [26, 5, -34, .3, 0]],
  round: [-.06, -.1, -.16, -.2, -.26, -.3], tail: [.2, .16, .1, .06, 0, -.04], bristles: .5,
};
/** The end of the way to him: low behind its open jaws. */
const GAPES: Way = { ...BITES, hips: [-10, -5, .06], neck: .02, nape: -.12, head: -.12, jaw: 1.02, turns: [.02, .06], bristles: .8 };
/** Hurt: thrown back over its hind legs, its head round and away. */
const FLINCHES: Way = {
  ...RESTS, hips: [9, -3, .16], loin: .04, back: .06, neck: .22, nape: .2, head: .16, jaw: .6, turns: [-.26, -.34],
  feet: [[-20, 4.6, 40, .1, 0], [-46, 14, -34, -.3, .3], [46, 5, 38, .1, 0], [30, 5, -36, 0, 0]],
  round: [.1, -.1, -.3, -.5, -.6, -.5], tail: [.1, .1, .1, .06, 0, 0], bristles: 1,
};
/** In flight: long and low, its head down. */
const RUNS: Way = { ...RESTS, hips: [0, -7, -.02], neck: -.1, nape: .02, head: .1, jaw: .34, turns: [0, 0], round: [-.1, -.14, -.16, -.16, -.16, -.16], tail: [.12, .1, .08, .06, .04, .02], bristles: .3 };
/** In a cage: down on its belly and bent round it (`BENT`), its head at the front bars with its eye on us, its plates out between them. */
const LIES: Way = {
  hips: [2, -15, 0], loin: .02, back: .02, neck: -.06, nape: -.02, head: .06, jaw: .03, turns: [-.06, -.22],
  feet: [[-34, 4.6, 42, -.3, 0], [-46, 4.6, -36, -.3, 0], [34, 5, 44, -.4, 0], [28, 5, -40, -.4, 0]],
  round: [-.7, -.8, -.8, -.7, -.5, -.3], tail: [.02, .12, .1, .06, .04, 0], bristles: .55,
};
/** What grows, grows while it stands quite still: braced on all four, its head low to him and its jaws shut. */
const KNITS: Way = { ...RESTS, hips: [2, -5, -.02], neck: .12, nape: .06, head: .02, jaw: 0, turns: [.02, .06], bristles: .3 };
const WAYS = { rests: flat(RESTS), lowers: flat(LOWERS), rears: flat(REARS), bites: flat(BITES), gapes: flat(GAPES), flinches: flat(FLINCHES), runs: flat(RUNS), lies: flat(LIES), knits: flat(KNITS) } as const;

/** How far it is turned to the lens as it stands, in radians. */
const TURNED = .56;
/** And how much further in the cage: its length goes away from us there. */
const BENT = .78;
/** How long a plate that was struck off is in the air, and how long what is under it takes to be there, in seconds. */
const FLIES = .62, GROWS = .5;

/** What is shaped once for all of its kind (ahead.ts). */
export const SHAPES = [{ name: 'a3_scp_682', make }] as const satisfies readonly Shape[];

/** Its steps to him and back: how many to one of its heights, and how far a foot goes back under it in one, from its middle. */
const STRIDE = 1.1, STEP = 22;

export const reptile: Build = kit => {
  const { mood } = kit;
  const it = new Creature(kit, SHAPES[0], rest(), { hide: 'scaled', size: .024, fine: .075 }), go = new Gait(it), w = WAYS.rests.slice(), from = new THREE.Vector3(), out = new THREE.Vector3();
  // Since when each of the plates that sit loose is gone, struck off in this fight, in the stage's seconds; and whether a blow is on it now.
  const gone: (number | null)[] = COMES_OFF.map(() => null);
  let struck = false, shed: number | null = null;
  const lens = lensOf(kit, TURNED);
  kit.move((time, attack, hit) => {
    // Pointed at it turns its head to who does it, and nothing else of it.
    const seen = lens(time);
    const lowers = kit.stands('lowers', time), rears = kit.stands('rears_up', time), knits = kit.stands('knits', time), sleeps = kit.stands('sleeps', time), shoves = kit.stands('shoves', time), caged = max(kit.stands('coiled', time), sleeps, mood.down), blow = min(1, max(0, attack)) * (1 - shoves), fright = min(1, 1.6 * hit), runs = min(1, abs(mood.flees)), grows = mood.aim === null ? mood.own : 0;
    w.set(WAYS.rests);
    toward(w, WAYS.knits, max(knits, step(grows, 0, .1) * (1 - step(grows, .85, 1)))); toward(w, WAYS.lowers, lowers); toward(w, WAYS.rears, rears);
    // Its bite from the first step to the last (foe-acts.ts `LUNGES`), or only how far it is into a blow.
    const o = shed === null && kit.mood.aim !== null ? mood.own : 0, shuts = ease(o, .47, .5);
    const lunging = o;
    if (o > 0) {
      toward(w, WAYS.gapes, trip(o, .2, .42, .5, .53)); toward(w, WAYS.bites, trip(o, .455, .5, .57, .68)); w[I.jaw]! *= 1 - .97 * shuts;
      // It wrenches at what it has.
      w[I.turns]! += .16 * trip(o, .5, .52, .53, .555) - .12 * trip(o, .53, .545, .56, .6);
    } else toward(w, WAYS.bites, ease(blow, .1, .9)); toward(w, WAYS.lies, caged); toward(w, WAYS.runs, runs); toward(w, WAYS.flinches, fright * (1 - .6 * caged));
    // At the bars that will not hold: down, and all of it up against them, over and over.
    const heaves = shoves * heave(time * 1000);
    if (shoves > 0) { toward(w, WAYS.lies, shoves * (1 - .7 * heaves)); w[I.jaw]! += .5 * heaves; w[0]! -= 7 * heaves; w[I.bristles] = heaves; }
    const idle = (1 - fright) * (1 - blow) * (1 - mood.down) * (1 - runs), breath = sin(time * 1.25), heavy = idle * .8 * breath;
    // It lets itself be struck and comes back: one more of its plates flies off with each blow, and what is under it is there at once.
    if (time === 0) { gone.fill(null); struck = false; shed = null; }
    if (hit > .5 && !struck && time > 0) { const next = gone.indexOf(null); if (next >= 0) gone[next] = time; }
    struck = hit > .5;
    // As it grows back it shakes off all that is dead, and then it has it all again.
    if (grows > .3 && shed === null) { shed = time; gone.forEach((at, k) => { if (at === null) gone[k] = time + .05 * k; }); }
    if (grows === 0 && shed !== null) { shed = null; gone.fill(null); }
    const shakes = step(grows, .22, .34) * (1 - step(grows, .56, .7)) * sin(time * 38) + .3 * fright * sin(time * 44), back = step(grows, .66, .96);

    const up = (i: number): number => -w[i]!, sways = idle * (1 - .6 * max(lowers, rears)) * .035 * sin(time * .62);
    go.put(B.pelvis, SPINE[0]![0] + w[0]!, SPINE[0]![1] + w[1]! + .5 * heavy + 5 * runs * abs(sin(time * 11)), 0, up(2));
    go.hang(B.loin, B.pelvis, up(I.loin), sways, .1 * shakes); go.hang(B.back, B.loin, up(I.back) - .008 * heavy, .16 * runs * sin(time * 11), .16 * shakes); go.hang(B.chest, B.back, 0, -.2 * runs * sin(time * 11), .1 * shakes);
    const [turn, more] = [w[I.turns]! + sways + .22 * seen, w[I.turns + 1]! + .3 * seen + idle * .05 * sin(time * .62 - .8) + .3 * mood.seeks];
    go.hang(B.neck, B.chest, up(I.neck) + .012 * heavy, turn, -.12 * shakes); go.hang(B.nape, B.neck, up(I.nape), turn, 0); go.hang(B.head, B.nape, up(I.head) - .014 * heavy, more, .1 * shakes);
    // Its jaws open on the way over, and shut as it is there.
    const wide = o > 0 ? 0 : blow * (1 - step(blow, .72, 1)) * 1.5;
    go.hang(B.jaw, B.head, max(0, w[I.jaw]! + .92 * wide + idle * .035 * (1 + breath) * (1 - sleeps) + .12 * mood.eyes - .12));
    const deep = 1 + .018 * idle * breath * (1 + .8 * knits) + .02 * knits * sin(time * 5);
    for (const bone of [B.chest, B.back, B.loin]) go.swell(bone, 1, deep, deep);
    go.trail(B.tail, 6, B.pelvis, (k) => w[I.round + k]! + (idle * .03 * sin(time * .8 - k * .7) + .2 * runs * sin(time * 11 - k * .9)) + .05 * shakes, (k) => w[I.tail + k]!);
    for (const far of [0, 1]) {
      const o = (bone: number): number => (far ? other(bone) : bone), s = far ? -1 : 1;
      for (const hind of [0, 1]) {
        const f = I.feet + 10 * hind + 5 * far, joint = LEGS[4 * hind]!, beat = time * 11 + (far === hind ? 0 : PI), goes = runs * sin(beat), high = runs * max(0, cos(beat));
        // On its way to him and home a foot that is down stays where it is.
        const c = ((mood.across * -STRIDE + (far === hind ? 0 : .5)) % 1 + 1) % 1, walks = lunging > 0 ? min(1, 3 * abs(mood.across)) : 0, on = walks * (c < .6 ? STEP * (c / .3 - 1) : STEP * (1 - (c - .6) / .2)), up_ = walks * (c < .6 ? 0 : 9 * sin(PI * (c - .6) / .4));
        // Out in front of it on the way, down, and back under it.
        go.of(hind ? B.pelvis : B.chest, joint[0], joint[1], s * joint[2], from);
        go.leg(o(hind ? B.thigh : B.arm), from, mix(w[f]!, hind ? 34 : -34, runs) - 17 * goes + on, w[f + 1]! + 11 * high + up_, w[f + 2]!, w[f + 3]! + .3 * goes, w[f + 4]! + .4 * high, hind ? -.6 : .6, .7, 1.05 * s);
      }
    }
    // Plates: each on its place, standing up a little as it bristles, or on its way through the air; and what is new under them.
    COMES_OFF.forEach(([x, round_], k) => {
      const at = gone[k]!, since = at === null ? -1 : time - at, on = along(x)[0]![0], rest_ = it.rest[B.old + k]!, flown = since < 0 ? 0 : min(1, since / FLIES), here = back > 0 ? back : flown >= 1 ? 0 : 1;
      go.hang(B.old + k, on, -.5 * w[I.bristles]! * cos(round_) - .02 * heavy, 0, -.34 * w[I.bristles]! * sin(round_));
      if (flown > 0 && back === 0) {
        out.set(.5 + .3 * chance(k, 1), 1.1 - 2.3 * flown, 1 * sin(round_) + .3).multiplyScalar(58 * flown);
        it.bones[B.old + k]!.position.add(out);
        it.bones[B.old + k]!.rotation.set(7 * flown, 4 * flown * (1 - 2 * chance(k, 2)), -9 * flown);
      }
      const size = max(.001, here * (1 - .6 * flown ** 3 * (back > 0 ? 0 : 1)));
      go.swell(B.old + k, size, size, size);
      go.of(on, rest_[0], rest_[1], rest_[2], it.bones[B.young + k]!.position);
      it.bones[B.young + k]!.quaternion.copy(it.bones[on]!.quaternion);
      const young_ = since < 0 ? 0 : step(since, .08, GROWS) * (1 - .97 * back), swells = max(.001, young_ * (1 + .12 * sin(PI * min(1, since / (2 * GROWS)))));
      go.swell(B.young + k, swells, swells, swells);
    });
    // Whoever is as long as this is not leaned into a blow whole: its feet would go through the floor.
    kit.body.rotation.z *= .1; kit.body.rotation.x *= .3;
    kit.body.rotation.y += BENT * caged;
    it.worn.warms(1 + .5 * knits * (.5 + .5 * sin(time * 3)) + .8 * grows * (1 - back));
  });
};
