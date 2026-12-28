import * as THREE from 'three';
import type { Build, Piece } from '../kit.ts';
import { coat, sides } from '../kit.ts';
import { Clock } from '../fodder/nap.ts';
import { bar, strewn } from './bits.ts';
import { type Bead, type Grows, type Root, Shag, type Skin, blend, dice, lit } from './strands.ts';
import { CLOTH, woven } from './woven.ts';
import { STRUTS_STEPS } from '../foe-acts.ts';

// SCP-1048 (2026-12-24, after its painting): a teddy bear a hundred years old, its fur worn down to the cloth, patched with what
// it took from the staff: prison orange, a lab coat, a blue uniform. It stands like a man who blocks a corridor, packed so
// hard with straw that nothing of it bends: its arms and its legs turn at the shoulder and the hip, and it turns its whole body
// to look at somebody, never its head alone. In its hand is a sewing needle bent like a hook, with one red thread in it.
const { sin, cos, PI, min, max, abs, sqrt, floor, hypot, exp } = Math;
const clamp = (x: number, low = 0, high = 1): number => min(high, max(low, x));
const smooth = (from: number, to: number, x: number): number => { const k = clamp((x - from) / (to - from)); return k * k * (3 - 2 * k); };
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const bump = (d: number, wide: number): number => exp(-((d / wide) ** 2));
type Three = readonly [x: number, y: number, z: number];
type Two = readonly [x: number, y: number];
type Rgb = readonly [number, number, number];

// ---- what it is sewn of -------------------------------------------------------------------------------------------------

const TAN = lit(0xa3825b), DUST = lit(0xcdb189), GRIME = lit(0x5e4528), BARE = lit(0x8a6b45), HOLLOW = lit(0x1d140c);
const ORANGE = lit(0xb4491c), NAVY = lit(0x232c44), LAB = lit(0xc4bba6);
const spots = (x: number, y: number): number => .5 + .25 * sin(x * 1.3 + 2.1 * sin(y * .7)) + .25 * sin(y * 1.1 + 2.4 * sin(x * .9 + 1));
/** Old plush at a place: grey with dust above, a little darker where it is touched. No round blots: they would be a leopard's. */
const plush: Skin = (s, r) => blend(blend(TAN, BARE, .45 + .35 * sin(s * 5 + r * 4)), GRIME, .22 + .10 * sin(s * 11 + r * 7));
/** What is left of its fur: long, matted into tufts with gaps between them, combed this way and that. `bald`: where it is worn down to the weave, 0 to 1. */
const worn = (long: number, bald: (s: number, r: number) => number = () => 0, more: Partial<Grows> = {}): Grows => ({
  long: (s, r) => long * (.62 + .52 * spots(s * 31, r * 23)) * (1 - .93 * clamp(bald(s, r))),
  tint: (s, r) => blend(blend(TAN, DUST, .25 + .55 * spots(s * 9, r * 6 + 5)), GRIME, .18 * spots(s * 7, r * 5)),
  dense: 5.4, tuft: 2.3, gathers: .92, comb: .8, wide: .12, ...more,
});
/** Worn through at a joint: `at` along the limb, `long` of it, all round. */
const joints = (at: number, long: number) => (s: number, r: number): number => .95 * bump((s - at + .02 * sin(r * 19)) / long, 1);

const thread = coat(0x9c1f22, -.3, .05, -.6), iron = coat(0xb9bec4, .82, .04), jet = coat(0x08080a, .25, 0, -.9), brass = coat(0xb08a42, .7, .05), straw = coat(0xc9a75c, -.4, .08, -.5), leather = coat(0x1d1511, .12, .01, -.4);

/** A stitch: a short piece of red thread over a seam, in at one side and out at the other. */
export function stitch(on: Piece, at: Three, across: Three, out: Three, long = 1.7, thick = .27): void {
  const p = (u: number, h: number): THREE.Vector3 => new THREE.Vector3(at[0] + across[0] * u + out[0] * h, at[1] + across[1] * u + out[1] * h, at[2] + across[2] * u + out[2] * h), h = long / 2;
  on.shape(thread, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p(-h, -.25), p(-h * .8, thick), p(0, thick * 1.35), p(h * .8, thick), p(h, -.25)]), 6, thick, 6), 0, 0, 0);
}

/** Its trunk, from between its legs to its neck: it never bends, so what is sewn on it lies still on it. */
const TRUNK: readonly Bead[] = [[0, 39.6, 0, 7.4, 5.2], [0, 45, 0, 10, 6.8], [0, 53, .1, 10.4, 7.6], [0, 61, .2, 9.7, 7.1], [0, 69, 0, 9.5, 6.5], [0, 75.6, -.2, 8.4, 5.9], [0, 80, -.3, 7, 5.3], [0, 84, 0, 5.4, 4.6]];
/** How far ahead its trunk is at a place seen from before, and which way it faces there. */
function chest(x: number, y: number): readonly [z: number, faces: Three] {
  let i = 0;
  while (i < TRUNK.length - 2 && TRUNK[i + 1]![1] < y) i++;
  const a = TRUNK[i]!, b = TRUNK[i + 1]!, u = clamp((y - a[1]) / (b[1] - a[1])), w = mix(a[3], b[3], u), d = mix(a[4], b[4], u), c = clamp(x / w, -.985, .985), s = sqrt(1 - c * c), nx = c / w, nz = s / d, l = hypot(nx, nz);
  return [mix(a[2], b[2], u) + d * s, [nx / l, 0, nz / l]];
}
/** A patch by its corners, as they are seen from before: it lies on its trunk, a finger's breadth off it, and is let down at its edge. */
function patch(corners: readonly Two[], tint: (x: number, y: number, edge: number) => Rgb, kind: number, off = .5, lift = .12): THREE.BufferGeometry {
  const edgeOf = (x: number, y: number): number => corners.reduce((near, [ax, ay], i) => { const [bx, by] = corners[(i + 1) % corners.length]!, dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)); return min(near, hypot(x - ax - dx * t, y - ay - dy * t)); }, 99);
  const cx = corners.reduce((s, [x]) => s + x, 0) / corners.length, cy = corners.reduce((s, [, y]) => s + y, 0) / corners.length, RINGS = 9, STEPS = 7, points: Two[] = [[cx, cy]], index: number[] = [], round = corners.length * STEPS;
  for (let r = 1; r <= RINGS; r++) for (let k = 0; k < round; k++) { const i = floor(k / STEPS), t = (k % STEPS) / STEPS, a = corners[i]!, b = corners[(i + 1) % corners.length]!, u = (r / RINGS) ** .85, wob = r === RINGS ? .22 * sin(k * 2.3) : 0; points.push([mix(cx, mix(a[0], b[0], t), u) + wob, mix(cy, mix(a[1], b[1], t), u) + wob]); }
  for (let k = 0; k < round; k++) index.push(0, 1 + k, 1 + (k + 1) % round);
  for (let r = 1; r < RINGS; r++) for (let k = 0; k < round; k++) { const a = 1 + (r - 1) * round + k, b = 1 + (r - 1) * round + (k + 1) % round, c = a + round, d = b + round; index.push(a, c, b, b, c, d); }
  const at: number[] = [], tints: number[] = [], weft: number[] = [];
  for (const [x, y] of points) {
    const e = edgeOf(x, y), [z, n] = chest(x, y), out = lift + off * smooth(0, .9, e) + .12 * sin(x * 1.1 + y * .5) * smooth(0, 2, e);
    at.push(x + n[0] * out, y, z + n[2] * out); tints.push(...tint(x, y, e)); weft.push(x, y, kind);
  }
  const g = new THREE.BufferGeometry();
  g.setIndex(turnedOut(index, at));
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3)); g.setAttribute('weft', new THREE.Float32BufferAttribute(weft, 3));
  g.setAttribute('coat', new THREE.Float32BufferAttribute(at.map((_, i) => (i % 3 === 0 ? -.8 : i % 3 === 1 ? .04 : 0)), 3));
  g.computeVertexNormals();
  return g;
}
/** Every face with its front to the lens. */
const turnedOut = (index: number[], at: readonly number[]): number[] => { for (let i = 0; i < index.length; i += 3) { const [a, b, c] = [index[i]! * 3, index[i + 1]! * 3, index[i + 2]! * 3]; if ((at[b]! - at[a]!) * (at[c + 1]! - at[a + 1]!) - (at[c]! - at[a]!) * (at[b + 1]! - at[a + 1]!) < 0) [index[i + 1], index[i + 2]] = [index[i + 2]!, index[i + 1]!]; } return index; };

/** The three it is mended with, laid over one another: a prisoner's, a researcher's and a guard's. */
const CLOTHES = {
  orange: [[-1.8, 75.6], [4.6, 80], [9, 74.8], [9.2, 66.4], [-.6, 61.6], [-4.8, 63.4]],
  white: [[-.4, 62], [9.2, 66], [10, 55], [9.8, 48.6], [2, 46.8]],
  navy: [[-3.4, 62.8], [-.4, 61.8], [2.6, 45.8], [-1.2, 42.8], [-8.6, 44], [-9.8, 50], [-7, 58.4]],
} as const satisfies Readonly<Record<string, readonly Two[]>>;

// ---- its head -----------------------------------------------------------------------------------------------------------

const HEAD_WIDE: readonly Two[] = [[79.4, 1.6], [80.4, 4], [82.4, 5.1], [85, 6.4], [87.6, 7.9], [90.4, 8.9], [93.4, 9.1], [96.4, 7.8], [98.6, 5], [99.8, .5]];
const HEAD_AHEAD: readonly Two[] = [[79.4, 3], [80.6, 5.4], [82.6, 6], [85, 6.2], [87.4, 6.6], [89.6, 8], [92.4, 8], [95.6, 6.4], [98.4, 3], [99.8, 0]];
const run = (line: readonly Two[], x: number): number => { let i = 0; while (i < line.length - 2 && line[i + 1]![0] < x) i++; const n = line.length - 1, a = line[max(0, i - 1)]!, p = line[i]!, q = line[i + 1]!, d = line[min(n, i + 2)]!, w = q[0] - p[0], t = clamp((x - p[0]) / w), m = (q[1] - a[1]) / (q[0] - a[0]) * w, k = (d[1] - p[1]) / (d[0] - p[0]) * w, s = t * t, c = s * t; return p[1] * (2 * c - 3 * s + 1) + m * (c - 2 * s + t) + q[1] * (3 * s - 2 * c) + k * (c - s); };
const EYES = { x: 4.3, y: 87.3 } as const;
/** Its head, seen from before at (`x`, `y`): how far ahead it is there. Its muzzle, its brow, and the hollows its eyes lie in. */
const face = (x: number, y: number): number => 5.9 * bump((y - 83.5) / 3.3, 1) * bump(x / 3.7, 1) + 1.9 * bump(hypot((abs(x) - 3.7) / 2.7, (y - 89.5) / 1.15), 1) - 1.9 * bump(hypot((abs(x) - EYES.x) / 1.7, (y - EYES.y) / 1.5), 1) - .5 * bump(x, .34) * smooth(86.4, 88, y) - .35 * bump(x, .3) * smooth(84, 83, y) * smooth(80.4, 81.4, y);
let skulls: { readonly shape: THREE.BufferGeometry; readonly roots: readonly Root[] } | null = null;
function headOf(): NonNullable<typeof skulls> {
  if (skulls !== null) return skulls;
  const rows = 46, round = 52, at: number[] = [], tints: number[] = [], weft: number[] = [], index: number[] = [];
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= round; i++) {
    const y = mix(79.4, 99.8, j / rows), a = i / round * 2 * PI - PI / 2, w = run(HEAD_WIDE, y), x = cos(a) * w, front = sin(a), z = front > 0 ? front * run(HEAD_AHEAD, y) + face(x, y) * min(1, front * 2.4) : front * w * .82, lump = .3 * (spots(x * .9 + 3, y * .8) - .5);
    at.push(x * (1 + lump * .06), y, z + lump);
    const grime = 1.05 * bump(hypot((abs(x) - EYES.x) / 1.95, (y - EYES.y - .4) / 1.75), 1) * (front > 0 ? 1 : 0) + .7 * bump((y - 88.5) / .75, 1) * smooth(1.2, 2.4, abs(x)) * smooth(7, 5.6, abs(x)) * (front > 0 ? 1 : 0) + .6 * bump(x, .4) * (y > 86.6 && front > 0 ? 1 : 0) + .25 * smooth(84, 80, y);
    tints.push(...blend(blend(blend(TAN, BARE, spots(x, y)), DUST, .3 * smooth(92, 99, y)), HOLLOW, clamp(grime))); weft.push(x + (front < 0 ? 40 : 0), y, CLOTH.plush);
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < round; i++) { const a = j * (round + 1) + i, b = a + 1, c = a + round + 1, d = c + 1; index.push(a, c, b, b, c, d); }
  const shape = new THREE.BufferGeometry();
  shape.setIndex(index);
  shape.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); shape.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3)); shape.setAttribute('weft', new THREE.Float32BufferAttribute(weft, 3));
  shape.setAttribute('coat', new THREE.Float32BufferAttribute(at.map((_, i) => (i % 3 === 0 ? -.8 : i % 3 === 1 ? .04 : 0)), 3));
  shape.computeVertexNormals();
  const n = shape.getAttribute('normal'), p = new THREE.Vector3(), q = new THREE.Vector3();
  for (let j = 0; j <= rows; j++) { const a = j * (round + 1), b = a + round; p.fromBufferAttribute(n, a).add(q.fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, p.x, p.y, p.z); n.setXYZ(b, p.x, p.y, p.z); }
  const roots = strewn(shape, 5200, 3, (x, y, z, rnd) => (z > 4 && hypot(abs(x) - EYES.x, y - EYES.y) < 1.7 ? 0 : (z > 8 ? .45 : 1) * (.9 + 1.9 * rnd() ** 2)), (x, _y, _z, rnd) => [2 * rnd() - 1 + x * .06, 1.6 * rnd() - .9, 2 * rnd() - 1], (rnd) => blend(blend(TAN, DUST, rnd()), GRIME, .3 * rnd()), .13);
  return (skulls = { shape, roots });
}

// ---- how it is held -----------------------------------------------------------------------------------------------------

/** Which way each of its arms points from its shoulder, stiff: the one with the needle first. */
type Arms = readonly [Three, Three];
const ARMS = {
  hang: [[-.19, -1, .08], [.17, -1, .06]],
  // Before it waves, and as it does: the needle over its head, and down on him.
  lifts: [[-.42, .86, .3], [.12, -1, .06]], waves: [[-.93, -.3, .34], [.24, -.95, -.1]],
  // Before its hug, and in it.
  // (2026-12-25: a hand lower and further forward than a scarecrow has them, its paws turned in. On its way its arms are out before it, wide, and then shut round his leg.)
  opens: [[-.66, -.44, .62], [.66, -.48, .62]], nears: [[-.62, -.02, .78], [.62, -.02, .78]], hugs: [[-.16, -.02, .98], [.16, -.30, .94]],
  flung: [[-.72, -.5, .42], [.78, -.42, .4]],
  // Asleep, and with its back to the bars.
  lies: [[-.62, -.70, .34], [.62, -.70, .34]], pushes: [[-.3, .08, .96], [.3, .05, .96]],
} as const satisfies Readonly<Record<string, Arms>>;
type Held = keyof typeof ARMS;
const SHOULDER = { x: 10, y: 72.6 } as const, HIP = { x: 5.4, y: 44 } as const;
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), DOWN = new THREE.Vector3(0, -1, 0);

const sews: Build = (kit) => {
  const { body, joint, mood } = kit;
  kit.turn(.13);
  const all = joint(body), cloth = woven(), fur = new Shag();
  const line = (from: Three, way: THREE.Vector3, at: readonly (readonly [along: number, thick: number])[]): Bead[] => at.map(([l, r]): Bead => [from[0] + way.x * l, from[1] + way.y * l, from[2] + way.z * l, r, r * .96]);
  const ARM = [[-3, 3.2], [4, 4], [13, 4], [23, 4], [32, 4.6], [39, 5.3], [44.5, 4.2]] as const, WRIST = 5.4, LEG = [[-2, 5], [6, 5.3], [18, 4.5], [29, 4.1], [38.4, 5.4]] as const;
  const stood = (k: number): Bead[] => { const [x, y, z] = ARMS.hang[k as 0 | 1]; return line([(k * 2 - 1) * SHOULDER.x, SHOULDER.y, 0], A.set(x, y, z).normalize(), ARM); }, STRAW = lit(0xc9a868);
  const legWay = (k: number): THREE.Vector3 => B.set((k * 2 - 1) * (k === 0 ? .14 : .13), -1, .03).normalize();
  const stands = (k: number): Bead[] => line([(k * 2 - 1) * HIP.x, HIP.y, 0], legWay(k), LEG);
  /** Where the stuff is worn through, straw looks out. */
  const holes = (at: readonly (readonly [along: number, round: number, wide: number, high: number])[]) => (s: number, r: number): number => at.reduce((most, [a, b, w, h]) => max(most, smooth(1.15, .8, hypot((s - a) / h, ((r - b + 1.5) % 1 - .5) / w))), 0);
  const armHoles = [holes([[.36, .3, .05, .035]]), holes([[.47, .22, .07, .07], [.7, .1, .05, .03]])], legHoles = [holes([[.62, .24, .1, .04], [.3, .1, .06, .03]]), holes([[.44, .2, .08, .055], [.72, .3, .06, .045]])];
  const torn = (hole: (s: number, r: number) => number, bald: (s: number, r: number) => number): { readonly skin: Skin; readonly grows: Grows; readonly lumps: (s: number, r: number) => number } => {
    // Round a hole its edge is frayed, and out of it looks what it is stuffed with.
    const hair = worn(2.5, bald);
    return { skin: (s, r) => blend(plush(s, r), HOLLOW, .92 * hole(s, r)), grows: { ...hair, long: (s, r) => { const h = hole(s, r); return h > .55 ? 2.4 : h > .12 ? 1.7 : hair.long(s, r); }, tint: (s, r) => { const h = hole(s, r); return h > .55 ? STRAW : h > .12 ? blend(BARE, DUST, .4) : hair.tint(s, r); } }, lumps: (s, r) => .5 * (spots(s * 14, r * 9 + 2) - .5) - 1.1 * hole(s, r) + .3 * smooth(.05, .3, hole(s, r)) * smooth(.6, .3, hole(s, r)) };
  };
  const under = (s: number, r: number): number => { const front = sin(r * 2 * PI) > .1 ? 1 : 0; return front * smooth(.14, .24, s) * smooth(.84, .74, s); };
  const own = worn(2.2), trunk = fur.limb(24, 26, TRUNK, plush, { ...own, long: (s, r) => own.long(s, r) * (1 - .8 * under(s, r)) }, { cloth: CLOTH.plush, lumps: (s, r) => .5 * (spots(s * 11, r * 9) - .5) });
  const arms = [0, 1].map((k) => { const t = torn(armHoles[k]!, joints(.47, .07)); return fur.limb(24, 16, stood(k), t.skin, t.grows, { cloth: CLOTH.plush, lumps: t.lumps }); });
  const legs = [0, 1].map((k) => { const t = torn(legHoles[k]!, (s, r) => joints(.46, .08)(s, r) * smooth(-.6, .5, sin(r * 2 * PI))); return fur.limb(24, 18, stands(k), t.skin, t.grows, { cloth: CLOTH.plush, lumps: t.lumps }); });
  const sole: readonly Bead[] = [[0, 0, -3.4, 4.6, 4.4], [0, 0, 0, 5.8, 5], [0, 0, 4, 6.4, 5], [0, 0, 6.6, 5.6, 4.2]], feet = [0, 1].map(() => fur.limb(12, 20, sole, plush, worn(2.3), { cloth: CLOTH.plush, caps: 5 }));
  const thumb: readonly Bead[] = [[0, 0, 0, 1.7, 1.7], [0, 3, 0, 1.5, 1.5]], thumbs = [0, 1, 2, 3].map(() => fur.limb(6, 9, thumb, plush, worn(1.3), { cloth: CLOTH.plush }));
  // The red thread out of its needle, down to the floor and along it.
  const RED = lit(0x9c1f22), string = fur.limb(26, 6, [[0, 0, 0, .3, .3], [0, 20, 0, .3, .3]], (s, r) => blend(RED, HOLLOW, .4 * (.5 + .5 * sin(s * 190 + r * 2 * PI))), undefined, { caps: 1 });

  // Its head, with an ear on either side, two button eyes and a nose of leather.
  const head = joint(all), { shape, roots } = headOf(), crown = fur.stiff(roots), skull = new THREE.Mesh(shape, cloth.material);
  skull.frustumCulled = false; head.add(skull);
  const ears = sides.map((side) => {
    const g = new THREE.SphereGeometry(1, 22, 16), p = g.getAttribute('position'), weft: number[] = [], tint: number[] = [];
    for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], cup = z > 0 ? 1.25 * smooth(.85, .3, hypot(x, y)) : 0; p.setXYZ(i, x * 2.9, y * 3, z * 1.5 - cup); weft.push(x * 3, y * 3, CLOTH.plush); tint.push(...blend(blend(TAN, BARE, spots(x * 4, y * 4)), HOLLOW, .72 * (z > 0 ? smooth(.8, .35, hypot(x, y)) : 0))); }
    g.setAttribute('weft', new THREE.Float32BufferAttribute(weft, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3)); g.setAttribute('coat', new THREE.Float32BufferAttribute(tint.map((_, i) => (i % 3 === 0 ? -.8 : i % 3 === 1 ? .04 : 0)), 3));
    g.computeVertexNormals();
    const ear = joint(head, side * 8.5, 95.6, -.6), mesh = new THREE.Mesh(g, cloth.material);
    ear.rotation.set(-.08, side * .34, side * -.3);
    ear.add(mesh);
    return { ear, column: fur.stiff(strewn(g, 900, 9 + side, (x, y, z, rnd) => (z > 0 && hypot(x, y) < 1.9 ? 0 : .8 + 1.4 * rnd()), (x, y, _z, rnd) => [x * .4 + rnd() - .5, y * .3 + rnd() - .4, rnd() - .5], (rnd) => blend(blend(TAN, DUST, rnd()), GRIME, .3 * rnd()), .13)) };
  });
  const lids = joint(head), open = joint(head);
  for (const side of sides) {
    const at: Three = [side * EYES.x, EYES.y, 6.1 + face(EYES.x, EYES.y) + .85], eye = joint(open, ...at), shut = joint(lids, ...at);
    eye.rotation.set(-.06, side * .42, 0); shut.rotation.copy(eye.rotation);
    eye.shape(jet, new THREE.CylinderGeometry(1.42, 1.5, .7, 26).rotateX(PI / 2), 0, 0, 0);
    eye.shape(jet, new THREE.TorusGeometry(1.14, .26, 8, 26), 0, 0, .34);
    for (const [x, y] of [[-.34, .34], [.34, .34], [-.34, -.34], [.34, -.34]] as const) eye.shape(coat(0x030303, 0, 0, -1), new THREE.SphereGeometry(.17, 8, 6).scale(1, 1, .5), x, y, .37);
    eye.shape(thread, new THREE.TorusGeometry(.42, .08, 5, 12).scale(.35, 1, .5), -.34, 0, .4);
    // Asleep there is only a stitch where each of them was.
    shut.cord(leather, .16, [-1.3, .1, .5], [-.4, -.24, .7], [.5, -.24, .7], [1.3, .1, .5]);
  }
  kit.lids(open, lids);
  const nose = 6 + face(0, 84.6);
  head.shape(leather, new THREE.SphereGeometry(1, 20, 14).scale(2, 1.25, 1.1), 0, 85.1, nose - .1);
  for (const side of sides) head.shape(coat(0x040302, 0, 0, -1), new THREE.SphereGeometry(1, 10, 8).scale(.46, .34, .3), side * .85, 84.8, nose + .86);
  head.cord(leather, .17, [0, 84, nose + .5], [0, 82.8, 6.2 + face(0, 82.8)], [0, 81.7, 6 + face(0, 81.7)]);
  head.cord(leather, .17, [-2.8, 80.9, 5.7 + face(2.8, 80.9)], [-1.4, 81.4, 6 + face(1.4, 81.4)], [0, 81.7, 6.1 + face(0, 81.7)], [1.4, 81.4, 6 + face(1.4, 81.4)], [2.8, 80.9, 5.7 + face(2.8, 80.9)]);
  for (let k = 0; k < 8; k++) { const y = 99 - k * 1.44, z = run(HEAD_AHEAD, y) + max(0, face(0, y)), slope = clamp((y - 95) / 5); stitch(head, [.06 * sin(k * 3), y, z], [1, .05 * sin(k * 5), 0], [0, slope, sqrt(1 - slope * slope)], 1.9, .24); }

  // What it is patched with, its edges sewn down with the same red thread, and one of them frayed.
  const sewn = joint(all);
  const edges = (corners: readonly Two[], from: number, many: number, inside: Two): void => { for (let i = from; i < from + many; i++) { const a = corners[i % corners.length]!, b = corners[(i + 1) % corners.length]!, l = hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 2.3); for (let k = 0; k < n; k++) { const t = (k + .5 + .12 * sin(k * 7 + i)) / n, x = mix(a[0], b[0], t), y = mix(a[1], b[1], t), [z, f] = chest(x, y), ix = inside[0] - x, iy = inside[1] - y, m = hypot(ix, iy); stitch(sewn, [x + f[0] * .3, y, z + f[2] * .3], [ix / m + .12 * sin(k * 3), iy / m, -(ix / m) * f[0] / max(.2, f[2])], f); } } };
  const put = (g: THREE.BufferGeometry): void => { const m = new THREE.Mesh(g, cloth.material); m.frustumCulled = false; sewn.add(m); };
  const dirt = (x: number, y: number, e: number): number => .55 * smooth(.62, .95, spots(x * .7, y * .6)) + .3 * smooth(.8, 0, e);
  put(patch(CLOTHES.navy, (x, y, e) => blend(NAVY, HOLLOW, .5 * dirt(x, y, e)), CLOTH.twill, .45));
  put(patch(CLOTHES.white, (x, y, e) => blend(LAB, GRIME, .6 * dirt(x, y, e)), CLOTH.cotton, .55));
  put(patch(CLOTHES.orange, (x, y, e) => blend(ORANGE, HOLLOW, .45 * dirt(x, y, e)), CLOTH.canvas, .5, .4));
  // The pocket of the lab coat, and the flap and the button of the uniform.
  put(patch([[4, 60.6], [9, 58.6], [9.2, 50.2], [3.4, 49.6]], (x, y, e) => blend(blend(LAB, [1, 1, 1], .1), GRIME, .5 * dirt(x + 9, y, e) + .5 * smooth(.5, .1, abs(e - .5))), CLOTH.cotton, .4, .75));
  put(patch([[-9, 56.6], [-1.6, 58.4], [-1, 56.4], [-5.8, 51.8], [-9.4, 53.4]], (x, y, e) => blend(blend(NAVY, LAB, .07), HOLLOW, .5 * dirt(x + 5, y, e) + .5 * smooth(.5, .1, abs(e - .5))), CLOTH.twill, .4, .68));
  { const [z, f] = chest(-5.9, 53.9), b = joint(sewn, -5.9 + f[0] * 1.3, 53.9, z + f[2] * 1.3); b.rotation.y = Math.atan2(f[0], f[2]); b.shape(brass, new THREE.SphereGeometry(1.3, 20, 12).scale(1, 1, .4), 0, 0, 0); b.shape(brass, new THREE.TorusGeometry(1.1, .17, 7, 22), 0, 0, .22); b.shape(coat(0x3a2a12, .3, 0), new THREE.TorusGeometry(.5, .09, 6, 14), 0, 0, .48); }
  edges(CLOTHES.orange, 1, 5, [2.6, 70]); edges(CLOTHES.white, 0, 4, [6, 56]); edges(CLOTHES.navy, 5, 3, [-3.6, 53]);
  // The navy one's own threads hang out of its lower edge.
  const rnd = dice(1048), frays: Root[] = [];
  for (let k = 0; k < 130; k++) { const t = rnd() * 3, i = 2 + floor(t), a = CLOTHES.navy[i]!, b = CLOTHES.navy[i + 1]!, x = mix(a[0], b[0], t % 1), y = mix(a[1], b[1], t % 1), [z, f] = chest(x, y); frays.push({ at: [x + f[0] * .4, y, z + f[2] * .4], faces: f, way: [.3 * (rnd() - .5) - .1, -1, .1], long: .8 + 1.6 * rnd() ** 2, tint: blend(NAVY, LAB, .25 * rnd()), wide: .12 }); }
  const fringe = fur.stiff(frays);
  // Straw that has come through at its shoulder, and out of the holes.
  const stalks = joint(all, 9.6, 75, 2.4);
  for (let k = 0; k < 30; k++) { const a = rnd() * 2 * PI, up = -.2 + 1.3 * rnd(), out: Three = [cos(a) * .8 + .5, up * .8 + .25, .3 + .8 * sin(a)], l = hypot(...out), long = 4.5 + 5.5 * rnd(), s: Three = [rnd() * 3 - 1.4, rnd() * 3 - 1.6, rnd() * 1.4]; stalks.shape(straw, bar([s, [s[0] + out[0] / l * long * .5, s[1] + out[1] / l * long * .5, s[2] + out[2] / l * long * .5], [s[0] + out[0] / l * long, s[1] + out[1] / l * long + .3 * rnd(), s[2] + out[2] / l * long]], (t) => .24 * (1 - .75 * t), 5, 4, (t) => blend(lit(0xffffff), lit(0xb98f55), 1 - t)), 0, 0, 0); }
  fur.finish(all, { hangs: .18, swings: 3.4, still: .5, rim: .55 }, '1048', -.8, woven);
  // Red thread runs on through its lines without a coat of its own; the needle is in its fist.
  const needle = joint(all), NEEDLE: readonly Three[] = [[0, 3.4, 0], [0, 0, 0], [-.7, -5, .3], [-3.2, -11, .8], [-6, -15.6, 1], [-9, -17.6, 1], [-12.4, -16.6, .8], [-14.4, -13.4, .6], [-14, -9.8, .4], [-12, -8.4, .3]];
  needle.shape(iron, bar(NEEDLE, (t) => (t < .12 ? .5 + 3.4 * t : t > .7 ? .92 * (1 - ((t - .7) / .3) ** 1.6) + .02 : .92), 12, 46, () => [1, 1, 1]), 0, 0, 0);
  needle.shape(coat(0x14161a, .2, 0), new THREE.SphereGeometry(1, 12, 8).scale(.34, 1.5, .62), -4.6, -13.4, 1.55, -.5);

  // ---- how it is held now
  const at = Object.fromEntries(Object.keys(ARMS).map((k) => [k, 0])) as Record<Held, number>, clock = new Clock();
  let which: 'waves' | 'hugs' = 'waves';
  const puffs = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => { const bit = joint(all); bit.shape(straw, bar([[0, -1.8, 0], [.3, 0, .1], [0, 1.9, .2]], () => .22, 5, 3, () => [1, .92, .74]), 0, 0, 0); return { bit, a: k * 2.4 }; });
  let since = -9, was = 0, homeward = false;
  kit.move((stage, attack, hit) => {
    const time = clock.at(stage), blow = clamp(attack), flees = abs(mood.flees), down = mood.down, sleeps = kit.stands('sleeps', stage), shoves = kit.stands('shoves', stage), first = kit.wears('braced', stage), second = kit.wears('braced_2', stage);
    if (max(first, second) > .3) which = second > first ? 'hugs' : 'waves';
    if (hit > .5 && was <= .5) since = time;
    was = hit;
    let left = 1;
    const takes = (k: Held, share: number): void => { at[k] = left * clamp(share); left -= at[k]; };
    takes('flung', max(hit, .8 * flees));
    takes('lies', sleeps);
    takes('pushes', shoves);
    // On its way to him it is turned to him, and each arm of its hug shuts by itself: the one with the needle last.
    const near = smooth(.05, .5, abs(mood.across)), shuts = [smooth(.45, 1, blow), smooth(0, .6, blow)] as const, hugging = which === 'hugs' ? near : 0;
    takes(which, blow * (which === 'hugs' && near > 0 ? 0 : 1));
    takes('opens', second); takes('lifts', first);
    takes('hang', 1);
    // Every now and then it turns, all of it at once, looks at somebody, and turns back.
    const lap = (time * .12) % 1, looks = time === 0 ? 0 : (smooth(.3, .345, lap) - smooth(.55, .595, lap)) * .34 - (smooth(.72, .76, lap) - smooth(.9, .94, lap)) * .16, quiet = (1 - blow) * (1 - flees) * (1 - hit) * (1 - sleeps) * (1 - down);
    const strides = mood.steps, walks = strides === 0 ? 0 : min(1, 5 * strides, 5 * max(0, STRUTS_STEPS - strides)), steps = time * 19, waddles = flees * sin(steps) + walks * sin(strides * PI) * (attack > .5 || homeward ? -1 : 1), beat = sin(time * 1.5) * quiet;
    if (attack > .5) homeward = true; else if (strides === 0) homeward = false;
    all.rotation.set(-.05 * hit + .06 * at.hugs + .17 * hugging * shuts[1], looks * quiet * (1 - near) + .2 * waddles - 1.12 * near, .012 * beat + .1 * waddles);
    const sits = sleeps, sunk = sits * 35.5;
    all.position.set(0, -sunk, 0);
    fur.lay(trunk, TRUNK);
    let n = 0;
    for (const k of [0, 1] as const) {
      const side = k === 0 ? -1 : 1;
      A.set(0, 0, 0);
      for (const h of Object.keys(ARMS) as Held[]) { const [x, y, z] = ARMS[h][k]; A.x += x * at[h]; A.y += y * at[h]; A.z += z * at[h]; }
      const jab = shoves > 0 ? .2 * max(0, sin(time * 7.3)) * shoves : 0;
      if (hugging > 0) { const n = ARMS.nears[k], h = ARMS.hugs[k], u = shuts[k]; A.lerp(C.set(mix(n[0], h[0], u), mix(n[1], h[1], u), mix(n[2], h[2], u)), hugging); }
      A.x += side * .02 * beat; A.z += .24 * waddles * side + jab;
      A.normalize();
      const from: Three = [side * SHOULDER.x, SHOULDER.y, 0], curl = side * (3 + 5 * at.opens + 7 * hugging * (.4 + .6 * shuts[k])), inward = (l: number): number => curl * max(0, l / 44) ** 2;
      // Its front goes round with it, so that its paw is held the same way on it.
      Q.setFromUnitVectors(DOWN, A); C.set(0, 0, 1).applyQuaternion(Q);
      B.crossVectors(A, C);
      fur.lay(arms[k]!, line(from, A, ARM).map(([x, y, z, r, w], i): Bead => { const c = inward(ARM[i]![0]); return [x + B.x * c, y + B.y * c, z + B.z * c, r, w]; }), [C.x, C.y, C.z]);
      const palm = (at_: number, over: number, ahead: number, r: number): Bead => { const along = at_ + WRIST, across = over + inward(along); return [from[0] + A.x * along + B.x * across + C.x * ahead, from[1] + A.y * along + B.y * across + C.y * ahead, from[2] + A.z * along + B.z * across + C.z * ahead, r, r]; };
      if (k === 0) {
        // Its fist round the needle.
        for (let f = 0; f < 3; f++) fur.lay(thumbs[n++]!, [palm(34 + f * 2.1, 3.4, 1.8, 1.5), palm(34.4 + f * 2.1, 2.4, 4.2, 1.5), palm(34.6 + f * 2.1, -.4, 4.9, 1.3)], [C.x, C.y, C.z]);
        const [x, y, z] = palm(37, 1.4, 3.4, 0);
        needle.position.set(x, y, z); needle.quaternion.copy(Q);
      } else fur.lay(thumbs[n++]!, [palm(32.4, -3, 1, 1.7), palm(35, -5, 2, 1.6), palm(37.4, -5, 2.4, 1.3)], [C.x, C.y, C.z]);
      // A leg turns at the hip and nowhere else, and its foot with it.
      const swing = (.5 + .16 * walks) * waddles * side + sits * 1.5, way = legWay(k), c = cos(swing), s = sin(swing), spread = sits * side * .34;
      const y = way.y * c - way.z * s, z = way.y * -s + way.z * c;
      A.set(way.x + spread, y, max(-1, z)).normalize();
      const leg = line([side * HIP.x, HIP.y, 0], A, LEG);
      fur.lay(legs[k]!, leg, [0, s, c]);
      const end = leg[4]!, out = side * (k === 0 ? .34 : .2);
      B.set(out, s * 1, c).normalize(); C.copy(A);
      const foot = (ahead: number, under: number, w: number, d: number): Bead => [end[0] + B.x * ahead + C.x * under, end[1] + B.y * ahead + C.y * under, end[2] + B.z * ahead + C.z * under, w, d];
      fur.lay(feet[k]!, [foot(-3, .6, 4.8, 4.8), foot(.4, .5, 6, 5.2), foot(4, 1.1, 6.6, 4.6), foot(7.4, 1.9, 5.7, 3.6)], [-C.x, -C.y, -C.z]);
    }
    // The thread: out of the needle's eye, down, and over the floor to whatever it made last.
    needle.updateMatrix();
    A.set(-4.6, -13.4, 1.4).applyMatrix4(needle.matrix);
    const floorAt = .4 + sunk, drift = .8 * sin(time * 1.1), falls = (u: number): number => floorAt + max(0, A.y - floorAt) * u, runs = max(6, A.x + 37);
    fur.lay(string, ([[0, 1], [.2, .56], [.36, .27], [.5, .09], [.7, 0], [1, 0]] as const).map(([u, y], i): Bead => [A.x - runs * u + (i > 0 && i < 4 ? drift * u * 2 : 0), falls(y), A.z + 3 * u + .8 * sin(i * 2), .32, .32]));
    // It looks at you from under its brow.
    // It is a sixth larger than its trunk has it, and sits on that with no neck.
    head.rotation.set(.1, 0, 0); head.scale.setScalar(BIG); head.position.copy(A.set(0, -80.4 * BIG, 0).applyEuler(head.rotation)); head.position.y += 79.4 - .3 * hit;
    head.updateMatrix();
    fur.moves(crown, head.matrix);
    for (const { ear, column } of ears) { ear.updateMatrix(); fur.moves(column, M.multiplyMatrices(head.matrix, ear.matrix)); }
    fur.moves(fringe, IDENTITY);
    fur.goes(time, mood.pale, attack);
    cloth.flinch.value = mood.pale; cloth.charge.value = max(0, attack);
    // A blow knocks straw out of it.
    const t = time - since;
    for (const { bit, a } of puffs) { bit.visible = t >= 0 && t < .8; if (bit.visible) { bit.position.set(4 + cos(a) * 34 * t + 6 * t, 62 + sin(a * 1.7) * 20 * t + 30 * t - 90 * t * t, 9 + 8 * t); bit.rotation.set(a + 9 * t, a, a * 3 + 7 * t); } }
  });
};
const IDENTITY = new THREE.Matrix4();

/** How much larger its head is than it was shaped. */
const BIG = 1.16;

export const sewer: Build = sews;
