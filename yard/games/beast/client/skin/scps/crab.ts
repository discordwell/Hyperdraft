import * as THREE from 'three';
import type { Build, Piece, Point } from '../kit.ts';
import { sides } from '../kit.ts';
import { ease, heave, swell, trip } from '../foe-pose.ts';
import { block, loft, type Ring } from '../man.ts';
import { Spring, clock as steps, lumps, mix, painted, step } from '../fodder/coats.ts';
import { Clock } from '../fodder/nap.ts';
import { cloudy, dice, hide, rod } from '../fodder/timber.ts';
import { type Stand, V, Welded, band, bent, between, copied, disc, go, hose, lay, measure, once, steelMap, stuff, turned, worn } from './scrapyard.ts';

// SCP-1568 (2026-12-24, after its page: https://scp-wiki.wikidot.com/scp-1568, and the painter's picture of it): a blue-green
// hermit crab as long as a car, a wooden fishing boat on its back for a shell, keel up, weed and barnacles all over it. Its claws
// are far too long and bend like arms. It measures things for size and never looks at him, only into the cage. Whatever is in
// there it takes out again, by the collar and not roughly. Struck, it is all in the boat, and one eye comes back out; it runs in
// without the boat, soft and pink behind, and pulls that in after it.
const { sin, cos, abs, max, min, floor, exp, PI } = Math;

const SHELL = stuff('shell', 0xffffff, 0, 34, .05), UNDER = stuff('shell', 0xb7b39a, 0, 30, .04), BUMP = stuff('shell', 0xf2dcae, 0, 9, .06), PALE = stuff('shell', 0xfff2d2, 0, 13, .08), EYE = stuff('cast', 0x1c100a, .6, 1, .02), RING = stuff('cast', 0xc98a35, .2, 1, .12), SPOT = stuff('cast', 0xffffff, 0, 1, 1), HAIR = stuff('cast', 0x6a5a3c, -.4, 1, .03), DARK = stuff('cast', 0x101a1c, -.5, 1, 0);
const HULL = stuff('hull', 0xffffff, 0, 0, .05), WOOD = stuff('hull', 0xffffff, 0, 0, .04), INSIDE = stuff('cast', 0x2a2018, -.8, 1, .01), IRON = stuff('steel', 0x9a7a64, .4, 14), ROPE = stuff('cast', 0xb39a6c, -.7, 1, .05), WEED = stuff('cast', 0x4a5a22, -.9, 1, .04), WEED_ = stuff('cast', 0x6f7a2c, -.9, 1, .05), BARNACLE = stuff('cast', 0x9c927a, -.6, 1, .03), SOFT = stuff('cast', 0xd98f86, .12, 1, .1), CREASE = stuff('cast', 0xb9685f, .1, 1, .06), DROP = stuff('cast', 0xbfe6ee, .5, 1, .3);

// ---- the boat ------------------------------------------------------------------------------------------------------------

/** The letters of its name as strokes, on a grid of 4 by 6. */
const NAME: readonly (readonly (readonly [number, number])[][])[] = ([
  [[[0, 0], [0, 6]], [[3.6, 6], [0, 2.6]], [[1.3, 3.6], [3.8, 0]]], [[[1.5, 0], [1.5, 6]]], [[[0, 0], [0, 6], [3.8, 0], [3.8, 6]]], [[[3.8, 4.8], [2.4, 6], [.8, 5.6], [0, 3], [.8, .4], [2.4, 0], [3.8, 1], [3.8, 2.8], [2.2, 2.8]]],
  [[[3.6, 5], [2.4, 6], [.8, 5.8], [.2, 4.5], [1, 3.4], [2.8, 2.7], [3.7, 1.5], [2.8, .2], [1.1, 0], [0, 1]]], [[[0, 6], [3.8, 6]], [[1.9, 6], [1.9, 0]]], [[[1.9, 6], [.4, 4.8], [0, 3], [.4, 1.2], [1.9, 0], [3.4, 1.2], [3.8, 3], [3.4, 4.8], [1.9, 6]]], [[[0, 0], [0, 6], [3.8, 0], [3.8, 6]]],
]);
/** How near a place is to a stroke of the name, its letters 4 wide and 1.5 apart. */
function written(x: number, y: number): number {
  const k = floor(x / 5.5), u = x - k * 5.5; if (k < 0 || k >= NAME.length || y < -1 || y > 7) return 9;
  let near = 9;
  for (const line of NAME[k]!) for (let i = 0; i + 1 < line.length; i++) { const [ax, ay] = line[i]!, [bx, by] = line[i + 1]!, dx = bx - ax, dy = by - ay, t = min(1, max(0, ((u - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); near = min(near, Math.hypot(u - ax - t * dx, y - ay - t * dy)); }
  return near;
}
const PLANKS = 7;
/** Its planks from the rail (0) to the keel (1), and along it from the stern to the bow: white paint coming off in flakes, a red stripe, the name. It lies keel up, so the name stands on its head. */
const hullMap = (): THREE.DataTexture => once('hull', () => painted(768, 320, (u, v) => {
  const k = min(PLANKS - 1, floor(v * PLANKS)), t = v * PLANKS - k, own = lumps(k * 7.3, 3), way = u * 26 + k * 13.7;
  const grain = lumps(way * 1.3, v * 160 + k * 9), fine = lumps(way * 9, v * 330), big = .5 * lumps(way * .5, v * 9 + 4) + .32 * lumps(way * 1.9, v * 34) + .18 * lumps(way * 5, v * 90);
  const l = (.62 + .5 * grain) * (.84 + .3 * own); let [r, g, b, shine] = [.44 * l, .36 * l, .28 * l, .3];
  // The paint holds where it holds; it went first at the seams and low on the boat.
  const seam = min(t, 1 - t), left = step(.43, .47, big + .3 * step(0, .16, seam) - .2 + .12 * (own - .5)), rim = step(.4, .43, big + .3 * step(0, .16, seam) - .2 + .12 * (own - .5)) * (1 - left), stripe = k === 2 || (k === 3 && t < .12) ? 1 : 0;
  const old = .8 + .3 * lumps(way * .7, v * 6 + 2) + .1 * (fine - .5), paint = stripe ? [.62 * old, .13 * old, .1 * old] as const : [.88 * old, .86 * old, .78 * old] as const;
  const letter = k === 3 || k === 4 ? step(.62, .4, written((.93 - u) / .27 * 44, (.655 - v) / .155 * 6)) * step(.3, .42, big) : 0;
  r = mix(r, .2, .5 * rim); g = mix(g, .15, .5 * rim); b = mix(b, .11, .5 * rim); r = mix(r, paint[0], left); g = mix(g, paint[1], left); b = mix(b, paint[2], left); shine = mix(shine, .5, left);
  r = mix(r, .1, .85 * letter * left); g = mix(g, .14, .85 * letter * left); b = mix(b, .2, .85 * letter * left);
  // Water has run down it, green has grown at the rail and the keel, and each plank throws its shadow on the next.
  const green = step(.5, .8, lumps(way * 1.1, 5) * .6 + lumps(way * 4, v * 30) * .4 + .3 * step(.16, 0, v) + .22 * step(.86, 1, v)), run = step(.6, .95, lumps(way * 6, 2 + v * 1.4)), dark = 1 - .62 * step(.1, 0, t) - .16 * step(.86, 1, t);
  r = mix(r, .2, .6 * green); g = mix(g, .27, .6 * green); b = mix(b, .13, .6 * green); r *= dark * (1 - .3 * run); g *= dark * (1 - .28 * run); b *= dark * (1 - .24 * run);
  return [r, g, b, shine * dark];
}, false));
/** Its own shell: blue-green, clouded, pale on its ridges, freckled with what grows on it. */
const shellMap = (): THREE.DataTexture => once('crab shell', () => painted(288, 288, (u, v) => {
  const a = .6 * lumps(u * 5, v * 5, 5) + .4 * lumps(u * 13, v * 13 + 4, 13), f = lumps(u * 46, v * 46, 46), s = lumps(u * 90, v * 90, 90), pale = step(.56, .8, a), deep = step(.46, .24, a), spot = step(.7, .78, .6 * lumps(u * 30 + 2, v * 30, 30) + .4 * f), pit = step(.8, .9, s);
  let [r, g, b] = [mix(.35, .64, pale), mix(.52, .7, pale), mix(.48, .58, pale)]; r = mix(r, .15, .7 * deep); g = mix(g, .27, .7 * deep); b = mix(b, .28, .7 * deep);
  r = mix(r, .6, .7 * spot); g = mix(g, .5, .7 * spot); b = mix(b, .33, .7 * spot); const l = (.8 + .4 * f) * (1 - .5 * pit);
  return [r * l, g * l, b * l, .55 - .35 * spot - .3 * pit];
}));

/** Where its side is: from the stern (0) to the bow (1), and from the rail (0) up over the bilge to the keel (1); `out` for how far off the plank. */
const STERN = -40, LONG = 92;
const beam = (s: number): number => 20 * (s < .42 ? .62 + .38 * sin(s / .42 * PI / 2) : max(.03, max(0, cos((s - .42) / .58 * PI / 2)) ** .72)), rail = (s: number): number => 5.5 * max(0, (s - .35) / .65) ** 1.9 + 2.4 * max(0, (.3 - s) / .3) ** 2, keel = (s: number): number => 22 - 4.6 * max(0, (.45 - s) / .45) ** 1.6 - 13 * max(0, (s - .4) / .6) ** 2.1;
function side(s: number, v: number, out: number, to: THREE.Vector3): THREE.Vector3 {
  const a = v * PI / 2, b = beam(s), y = rail(s), k = keel(s), x = STERN + LONG * s + 5 * max(0, s - .82) / .18 * (1 - v) - 3 * (1 - v) * max(0, .06 - s) / .06;
  return to.set(x, y + (k - y) * sin(a) ** 1.12 + out * sin(a), b * max(0, cos(a)) ** .78 + out * cos(a));
}
/** One of its sides, plank over plank, each lying a finger's breadth over the next. `z`: 1 the side to us. */
function planks(z: number, within = false): THREE.BufferGeometry {
  const points: number[] = [], maps: number[] = [], index: number[] = [], across = 34, p = V();
  const row = (v: number, out: number, at: number): number => { const from = points.length / 3; for (let i = 0; i <= across; i++) { const s = i / across; side(s, v, within ? -1.4 : out, p); points.push(p.x, p.y, p.z * z); maps.push(s, at); } return from; };
  const join = (a: number, b: number): void => { for (let i = 0; i < across; i++) { const q = [a + i, b + i, a + i + 1, a + i + 1, b + i, b + i + 1]; if ((z > 0) !== within) index.push(q[0]!, q[2]!, q[1]!, q[3]!, q[5]!, q[4]!); else index.push(...q); } };
  for (let k = 0; k < PLANKS; k++) { const a = k / PLANKS, b = (k + 1) / PLANKS, low = row(a, .15, a + .002), mid = row((a + b) / 2, .75, (a + b) / 2), high = row(b, 1.25, b - .004); join(low, mid); join(mid, high); if (k < PLANKS - 1) { const under = row(b, 1.25, b - .001), next = row(b, .15, b - .001); join(under, next); } }
  const g = new THREE.BufferGeometry(); g.setIndex(index); g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(maps, 2)); g.computeVertexNormals();
  return g;
}
/** A timber of the boat with the grain and the paint of one of its planks, and a measure of its own on their picture. */
const timber = (g: THREE.BufferGeometry, plank: number, way: 'x' | 'y' | 'z' = 'x'): THREE.BufferGeometry => {
  const s = g.index === null ? g : g.toNonIndexed(), p = s.getAttribute('position'), uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], l = way === 'x' ? x : way === 'y' ? y : z, c = way === 'x' ? y + z : way === 'y' ? x + z : x + y; uv[i * 2] = ((l / LONG + plank * .31) % 1 + 1) % 1; uv[i * 2 + 1] = (plank + .5 + .36 * sin(c * .5)) / PLANKS; }
  s.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return s;
};

// ---- the crab ------------------------------------------------------------------------------------------------------------

/** A claw's arm is five of these long, a leg's three parts so. */
const LINK = 14.6, LINKS = 5, MERUS = 17, SHANK = 20, TOE = 13;
type How = Stand & {
  /** Its body: where, and how it is tipped; the boat: where, and how it is turned. */
  at: readonly number[]; boat: readonly number[];
  /** The near claw's wrist, which way the claw goes on from there, how its arm is bowed, and how wide it is open; the far one's. */
  a: readonly number[]; ad: readonly number[]; ab: readonly number[]; ao: readonly number[]; b: readonly number[]; bd: readonly number[]; bb: readonly number[]; bo: readonly number[];
  /** Its eyes: forward, up, and how far apart they look. */
  eyes: readonly number[];
};
const RESTS: How = { at: [-19, 33, 0, .06], boat: [18, 35.5, -3, .1, -.1, -.1], a: [-84, 53, 12], ad: [-.3, -1, .1], ab: [-6, 22, 10], ao: [.45], b: [0, 93, -16], bd: [-1, -.25, .25], bb: [34, 12, -6], bo: [.6], eyes: [.5, 0, .3] };
const OPENS: How = { ...RESTS, at: [-15, 27, 0, -.04], boat: [19, 32, -3, .1, -.1, -.16], a: [-44, 63, 16], ad: [-1, .1, .2], ab: [30, 26, 12], ao: [1.05], b: [10, 86, -16], bd: [-1, 0, .2], bb: [32, 8, -6], bo: [.3], eyes: [.35, .1, .2] };
const SPREADS: How = { ...RESTS, at: [-16, 36, 0, -.12], boat: [18, 41, -3, .1, -.1, -.2], a: [-52, 78, 20], ad: [-.75, .7, .2], ab: [22, 14, 12], ao: [1.1], b: [-20, 97, -14], bd: [-.8, .6, .2], bb: [30, 4, -6], bo: [1.1], eyes: [.25, .2, .5] };
const SHOOTS: How = { ...RESTS, at: [-25, 27, 0, .12], boat: [11, 33, -3, .1, -.1, -.08], a: [-98, 35, 8], ad: [-1, -.1, 0], ab: [0, 9, 6], ao: [.06], b: [12, 82, -16], bd: [-.9, .4, .2], bb: [30, 6, -6], bo: [.7], eyes: [.8, -.1, .1] };
/** All of it in the boat, which lies on the ground. */
const HIDES: How = { ...RESTS, at: [2, 13, -3, 0], boat: [14, 5.4, -3, 0, -.1, .045], a: [-8, 11, 9], ad: [-1, -.1, .2], ab: [16, 4, 0], ao: [.05], b: [2, 11, -10], bd: [-1, 0, .1], bb: [16, 4, 0], bo: [.05], eyes: [1.35, -.4, 0] };
const DRAGS: How = { ...RESTS, at: [-34, 25, 0, .05], boat: [34, 13, -4, .05, -.12, .13], a: [-62, 42, 14], ad: [-1, .1, .1], ab: [6, 22, 8], ao: [.5], b: [2, 34, -9], bd: [1, -.4, .1], bb: [-14, 24, -4], bo: [.1], eyes: [.9, -.1, .3] };
const FITS: How = { ...RESTS, at: [-15, 27, 0, 0], boat: [13, 32, -3, .1, -.1, -.1], a: [-40, 36, 18], ad: [-.4, -1, .2], ab: [10, 24, 12], ao: [.2], b: [-6, 78, -14], bd: [-1, -.7, .2], bb: [28, 12, -6], bo: [.25], eyes: [.3, .1, .6] };
const SETTLES: How = { ...HIDES, at: [-13, 16, 0, .05], boat: [12, 13, -3, 0, -.1, -.1], a: [-33, 9, 18], ad: [-1, -.2, .1], ab: [10, 15, 12], ao: [.1], b: [-29, 9, -8], bd: [-1, -.2, .2], bb: [10, 15, -6], bo: [.1], eyes: [.1, .2, .5] };

/** Where its legs are hung on its body and where they stand: three to a side, the near ones first. */
const LEGS: readonly (readonly [hip: Point, foot: Point])[] = [[[-10, -3, 10], [-41, 0, 21]], [[0, -4, 12], [-15, 0, 33]], [[10, -4, 10], [16, 0, 29]], [[-9, -3, -9], [-47, 0, -10]], [[1, -4, -11], [-3, 0, -27]], [[11, -4, -9], [27, 0, -22]]];

const spike = (r: number, long: number): THREE.BufferGeometry => new THREE.ConeGeometry(r, long, 5, 1, true).translate(0, long / 2, 0);
export const crab: Build = kit => {
  kit.turn(-.34);
  const p = new Welded(kit), it = p.bone(), body = p.bone([-19, 33, 0], it), boat = p.bone([17, 38, -3], it), stalks = sides.map(z => p.bone([-15.5, 5.6, z * 5], body)), tail = p.bone([14, 0, 0], body), tail_ = p.bone([15, 2, 0], tail), mouth = sides.map(z => p.bone([-20, -2.6, z * 3], body)), feelers = sides.map(z => p.bone([-19, 2, z * 6.6], body));
  const legs = LEGS.map(([hip, foot]) => ({ hip, foot, one: p.bone([0, 0, 0], it), two: p.bone([0, 0, 0], it), toe: p.bone([0, 0, 0], it) }));
  const claws = [1, -1].map(z => ({ z, arm: Array.from({ length: LINKS }, () => p.bone([0, 0, 0], it)), palm: p.bone([0, 0, 0], it) })).map(c => ({ ...c, thumb: p.bone([0, -11, 0], c.palm) }));
  const HANGS = [-33, -12, 16, 39].map((x): Point => { const s = (x - STERN) / LONG; return [x, rail(s) - 1.5, beam(s) + .4]; }), weeds = HANGS.map(at => p.bone(at, boat)), rope = p.bone([26, 5.4, 17.4], boat), coil = p.bone([0, 0, 0], it), drops = Array.from({ length: 5 }, () => p.bone([0, 0, 0], it));

  p.skin('crab', { shell: worn(kit, shellMap, 'polished'), hull: worn(kit, hullMap, 'polished', true), steel: worn(kit, steelMap) }, put => {
    const roll = dice(7), at = V(), n = V(), q = new THREE.Quaternion(), UP = V(0, 1, 0);
    put.rigid(p.root, DARK, measure([0, 0, 0], [0, 104, 0]));

    // The boat: planks, keel, stern board, rails, and what has grown on it.
    for (const z of sides) { put.rigid(boat, HULL, planks(z), [0, 0, 0], (_x, y) => .8 + .24 * min(1, max(0, y) / 16)); put.rigid(boat, INSIDE, planks(z, true)); }
    const along = (v: number, z: number, from = 0, to = 1, many = 12, out = .4): Point[] => Array.from({ length: many + 1 }, (_, i): Point => { side(from + (to - from) * i / many, v, out, at); return [at.x, at.y, at.z * z]; });
    for (const z of sides) put.rigid(boat, WOOD, timber(band(along(0, z), [[5, 5, 0]], 2.6, 1.7, 34), 1), [0, -.4, 0]);
    put.rigid(boat, WOOD, timber(band(along(1, 0, .02, 1, 14, 1), [[4, -60, 0]], 2.4, 3, 26), 4), [0, 0, 0], (_x, _y, _z, _nx, ny) => .8 + .3 * ny);
    put.rigid(boat, WOOD, timber(hose([[51, 11.4, 0], [53.4, 8, 0], [54.4, 4, 0]], t => 1.5 + .3 * t, 6, 8), 0), [0, 0, 0]);
    // The board across its stern, and what is left of its rudder's post, broken off.
    const board: [number, number][] = [...Array.from({ length: 9 }, (_, i): [number, number] => { side(0, i / 8, .6, at); return [at.z, at.y]; }), ...Array.from({ length: 8 }, (_, i): [number, number] => { side(0, (7 - i) / 8, .6, at); return [-at.z, at.y]; })];
    const flat_ = new THREE.ExtrudeGeometry(new THREE.Shape(board.map(([x, y]) => new THREE.Vector2(x, y))), { depth: 1.6, bevelEnabled: false }).rotateY(-PI / 2); put.rigid(boat, WOOD, timber(flat_, 6, 'z'), [STERN + .6, 0, 0]);
    for (const y of [4.6, 9.4, 14]) put.rigid(boat, DARK, new THREE.BoxGeometry(.5, .5, 2 * beam(0) * cos(y / 20 * 1.3) ** .8), [STERN - 1.1, y, 0]);
    put.rigid(boat, WOOD, timber(block(5, 13, 4, .8, 0, .72).rotateZ(-.22), 5, 'y'), [STERN + 5, 21.6, 0], (_x, y) => .74 + .02 * y); put.rigid(boat, IRON, block(2, 1.6, 5.6, .4), [STERN - 1.4, 7, 0]); put.rigid(boat, IRON, block(2, 1.6, 5.6, .4), [STERN - 1.4, 13, 0]);
    // A ring in its side, and the rope that is still on it.
    put.rigid(boat, IRON, block(5, 6, 1.4, .5), [26, 5.4, 17.6]); put.rigid(boat, IRON, new THREE.TorusGeometry(2, .6, 7, 16), [26, 3.8, 19]);
    const twist = (line: readonly Point[], r: number, many: number): THREE.BufferGeometry => { const g = hose(line, r, 9, many), P = g.getAttribute('position'), c = V(), curve = new THREE.CatmullRomCurve3(line.map(k => V(...k))); for (let i = 0; i <= many; i++) { curve.getPointAt(i / many, c); for (let k = 0; k <= 9; k++) { const j = i * 10 + k; at.fromBufferAttribute(P, j).sub(c).multiplyScalar(1 + .26 * sin(k / 9 * 6 * PI + i * 1.7)).add(c); P.setXYZ(j, at.x, at.y, at.z); } } g.computeVertexNormals(); return g; };
    put.rigid(rope, ROPE, twist([[0, -1.6, 1.8], [.6, -8, 2.4], [4, -15.6, 2.8], [9, -18.4, 2.6], [13.6, -15, 1.4], [15.8, -8, -.8], [16.6, -2.4, -3]], .95, 60)); put.rigid(rope, ROPE, twist([[-.4, -1.6, 1.8], [-1.2, -5.4, 2.6], [-1, -10.6, 2.6]], .95, 20)); for (let k = 0; k < 7; k++) put.rigid(rope, ROPE, hose([[-1, -10.2, 2.6], [-1 + (roll() - .5) * 2, -12.4, 2.6 + (roll() - .5) * 2], [-1 + (roll() - .5) * 3.4, -14.4, 2.6 + (roll() - .5) * 2]], .24, 4, 4));
    put.rigid(coil, ROPE, twist([[20, 11, 14], [16, 3, 18], [4, .9, 23], [-14, .9, 20], [-24, .9, 25], [-34, .9, 29], [-46, .9, 24], [-40, .9, 19], [-31, 1.2, 22], [-36, .9, 31]], .95, 120));
    // Barnacles by the handful, and weed over the rail and along the keel.
    for (let k = 0; k < 110; k++) {
      const c = k % 8, [s0, v0] = ([[.06, .1], [.2, .02], [.33, .94], [.52, .05], [.62, .96], [.86, .12], [.96, .5], [.12, .82]] as const)[c]!, s = min(.99, max(.01, s0 + .085 * (roll() + roll() - 1))), v = min(1, max(0, v0 + .2 * (roll() + roll() - 1))), r = .5 + 1.1 * roll() ** 2, z = k % 5 === 4 ? -1 : 1;
      side(s, v, 1, at); at.z *= z; n.set(0, sin(v * PI / 2), z * cos(v * PI / 2)); q.setFromUnitVectors(UP, n);
      put.rigid(boat, BARNACLE, turned([[r, 0], [r * .82, r * .5], [r * .46, r * .95], [r * .34, r * .9]], 6).applyQuaternion(q), [at.x, at.y, at.z], (_x, _y, _z, _nx, ny) => .62 + .3 * max(0, ny) + .25 * roll()); put.rigid(boat, INSIDE, new THREE.CircleGeometry(r * .34, 6).rotateX(-PI / 2).translate(0, r * .86, 0).applyQuaternion(q), [at.x, at.y, at.z]);
    }
    const strand = (bone: THREE.Bone, from: Point, long: number, wide: number, drift: number, out: number): void => { const line = Array.from({ length: 6 }, (_, i): Point => { const t = i / 5; return [from[0] + drift * t + .8 * sin(t * 7 + from[0]), from[1] - long * t, from[2] + out * sin(t * PI * .6) + .4 * sin(t * 9 + from[0])]; }); const g = band(line, [[from[0], from[1] - 10, from[2] - 60]], t => wide * (1 - .75 * t * t), .3, 10); put.rigid(bone, roll() > .5 ? WEED : WEED_, g, [0, 0, 0], (_x, y) => .62 + .4 * roll() + .012 * (y - from[1])); };
    weeds.forEach((bone, k) => { for (let i = 0; i < 9; i++) strand(bone, [(i - 4) * 1.25 + roll(), 2.4 + 1.6 * roll(), 1.6 + .5 * roll()], 7 + 8 * roll() * (k === 1 ? 1.2 : 1), 1.1 + .9 * roll(), 2 * (roll() - .5), 1.2 * roll()); });
    // Weed that lies over it from the keel down.
    for (let i = 0; i < 34; i++) { const s = i < 19 ? .16 + .05 * roll() + (i % 3) * .012 : .63 + .06 * roll(), from = .99 - .2 * roll(), to = from - .25 - .4 * roll(), line = Array.from({ length: 6 }, (_, k): Point => { side(s + .02 * sin(k * 1.4 + i), from + (to - from) * k / 5, 1.5 + .4 * roll(), at); return [at.x, at.y, at.z]; }); put.rigid(boat, i % 3 === 0 ? WEED_ : WEED, band(line, [[line[2]![0], 4, 0]], t => 1.1 * (1 - .6 * t), .3, 8), [0, 0, 0], () => .6 + .5 * roll()); }

    // Its shield, ridged and knobbed, its underside, and what it breathes and eats with.
    const knobs = (a: number, x: number): number => .55 * max(0, cloudy(x * .5, cos(a) * 5, sin(a) * 5)) + .3 * cloudy(x * 1.2, cos(a) * 11, sin(a) * 11) + 1.1 * exp(-(((x + 12) / 1.2) ** 2)) * max(0, cos(a)) - .9 * exp(-(((x + 4) / 1) ** 2)) * max(0, cos(a));
    put.rigid(body, SHELL, hide([[-21, -1, .6, .6, 1], [-20.4, -.8, 2.4, 2, 5.4], [-18, 0, 5, 3.6, 9.4], [-13, .8, 7.4, 5.4, 12.6], [-6, 1.2, 9, 6.6, 14.2], [3, 1.2, 9, 6.6, 14], [11, .8, 7.8, 5.6, 12], [16, 0, 5, 4, 8.6], [17.4, -.4, .6, .6, 1.4]], 46, 44, knobs), [0, 0, 0], (_x, y, _z, _nx, ny) => (.7 + .3 * min(1, max(0, (y + 6) / 9))) * (1 + .12 * ny));
    put.rigid(body, UNDER, hide([[-18, -3.6, .6, .6, 4], [-14, -4, 2, 3, 8], [-4, -4.6, 2, 4, 10.6], [8, -4.6, 2, 3.6, 9], [14, -4, .6, .6, 3]], 20, 20), [0, 0, 0], () => .6);
    for (const z of sides) {
      // The horns over its eyes, a row of points down each side of its shield.
      put.rigid(body, PALE, between(loft([[0, 1.3, 1.3], [2.6, .6, .6], [4.4, .08, .08]], { round: 8, steps: 2 }), [-19, 2.6, z * 2.6], [-24, 5.2, z * 3])); for (let k = 0; k < 7; k++) put.rigid(body, BUMP, between(spike(1.1, 2.6), [-17 + k * 4.4, 1.4 + .5 * sin(k), z * (9 + 5 * sin(min(1, (k + 1) / 5) * PI / 2))], [-18.6 + k * 4.4, 3, z * (14 + 6 * sin(min(1, (k + 1) / 5) * PI / 2))]));
    }
    for (let k = 0; k < 60; k++) { const a = (roll() - .5) * 2.6, x = -16 + 28 * roll(), r = .4 + .7 * roll(), w = 14 * cos(x / 26); put.rigid(body, BUMP, new THREE.SphereGeometry(r, 6, 4).scale(1, .8, 1), [x, .9 + 8.6 * cos(a) * (1 - (x / 24) ** 4), sin(a) * w * .98]); }
    stalks.forEach((bone, k) => {
      put.rigid(bone, SHELL, loft([[-1, 2.3, 2.3], [2, 1.7, 1.7], [8, 1.35, 1.35], [12.4, 1.7, 1.7], [14, 2.1, 2.1]], { round: 12, steps: 3, fold: (_a, t) => .1 * sin(t * 40), shade: (_a, t) => .8 + .3 * t })); put.rigid(bone, PALE, new THREE.TorusGeometry(2.1, .5, 6, 14).rotateX(PI / 2), [0, 14.2, 0]);
      put.rigid(bone, EYE, new THREE.SphereGeometry(2.7, 20, 14).scale(1, 1.2, 1), [0, 16.4, 0]); put.rigid(bone, RING, new THREE.TorusGeometry(2.5, .2, 6, 20).rotateX(PI / 2), [0, 15.2, 0]); put.rigid(bone, SPOT, new THREE.SphereGeometry(.36, 7, 5), [-1.1, 18.3 + .1 * k, 1.8]);
    });
    mouth.forEach((bone, k) => {
      const z = sides[k]!; put.rigid(bone, SHELL, hose([[2, 1, z * 1.4], [-2.4, -1, z * 1.6], [-3.4, -6, z * 1], [-2.2, -9.4, z * .2]], t => 2.1 * (1 - .72 * t), 9, 14)); put.rigid(bone, UNDER, hose([[1.6, 0, z * 3.6], [-1.2, -3, z * 4], [-1.6, -7, z * 2.6]], t => 1.5 * (1 - .7 * t), 8, 10));
      for (let i = 0; i < 12; i++) put.rigid(bone, HAIR, new THREE.ConeGeometry(.16, 2.4 + roll(), 3).rotateZ(PI + .5 * (roll() - .5)).rotateX(.6 * (roll() - .5)), [-3.2 + .1 * i + .6 * roll(), -5 - i * .42, z * (1 + 1.4 * roll())]);
    });
    feelers.forEach((bone, k) => { const z = sides[k]!; put.rigid(bone, SHELL, hose([[1, 0, 0], [-3, 1.6, z * 1], [-5.4, 3, z * 1.8]], 1.05, 8, 8)); put.rigid(bone, RING, hose([[-5, 2.8, z * 1.6], [-14, 11, z * 5], [-25, 12, z * 10], [-35, 3, z * 14]], t => .42 * (1 - .8 * t), 5, 26)); });
    // Soft behind, where the boat has it covered.
    put.rigid(tail, SOFT, hide([[-7, 0, 5, 5, 8], [0, .6, 8.6, 8, 10.4], [7, 1.4, 8.6, 8, 10], [14, 2, 7.6, 7, 8.6], [17, 2, 6, 6, 7]], 34, 26, (_a, x) => .9 * abs(sin(x * .62)) - .4), [0, 0, 0], (x) => .78 + .34 * abs(sin(x * .62))); put.rigid(tail_, SOFT, hide([[-2, .2, 6.6, 6.4, 7.6], [5, -.6, 6, 6, 6.6], [12, -4, 4.4, 4.4, 5], [16, -8.4, 2.8, 2.8, 3.2], [17.6, -10.6, .4, .4, .6]], 30, 22, (_a, x) => .8 * abs(sin(x * .7)) - .3), [0, 0, 0], (x) => .76 + .34 * abs(sin(x * .7))); for (const z of sides) put.rigid(tail_, CREASE, hose([[13, -8, z * 2], [17, -10, z * 4], [19, -13, z * 4.4]], t => 1.1 * (1 - .6 * t), 7, 8));

    /** A thorn, and a part of a limb along -y: knobbed, wider at its far end, where the next one is let into it. */
    const part = (bone: THREE.Bone, long: number, near: number, far: number, bow: number, salt: number, thick = 1): void => {
      const rings: Ring[] = [[near * .5, near * .55, near * .6], [0, near, near * thick], [-long * .16, near * .92, near * .95 * thick, bow * .4], [-long * .5, (near + far) * .5, (near + far) * .52 * thick, bow], [-long * .84, far * 1.12, far * 1.14 * thick, bow * .5], [-long * .97, far * 1.02, far * 1.04 * thick], [-long - far * .1, far * .62, far * .64]];
      put.rigid(bone, SHELL, loft(rings, { round: 14, steps: 3, fold: (a, t) => .085 * near * (cloudy(cos(a) * 2.4 + salt, t * long * .32, sin(a) * 2.4) + .5 * cloudy(cos(a) * 6 + salt, t * long * .8, sin(a) * 6)) }), [0, 0, 0], (_x, y, _z, _nx, ny) => .74 + .3 * min(1, max(0, -y / long)) * .8 + .16 * ny);
      put.rigid(bone, PALE, new THREE.TorusGeometry(far * .93, far * .15, 6, 16).rotateX(PI / 2), [0, -long * .955, 0], () => .8);
      for (let k = 0; k < 15; k++) { const t = .1 + .84 * (k + roll() * .6) / 15, a = k * 2.4 + salt, r = near + (far - near) * t; put.rigid(bone, BUMP, between(spike(.24 * r, .56 * r), [.9 * r * cos(a), -long * t, .93 * r * sin(a) * thick + bow * sin(t * PI)], [1.4 * r * cos(a), -long * t - .3, 1.4 * r * sin(a) * thick + bow * sin(t * PI)])); }
    };
    legs.forEach(({ one, two, toe }, k) => {
      part(one, MERUS, 4, 3.7, 0, k); put.rigid(two, SHELL, new THREE.SphereGeometry(3.5, 14, 10), [0, -.2, 0]); part(two, SHANK, 3.4, 2.7, .6, k + 6); put.rigid(toe, SHELL, new THREE.SphereGeometry(2.5, 12, 8), [0, 0, 0]);
      put.rigid(toe, SHELL, loft([[1, 1.4, 1.6], [0, 2.3, 2.5], [-3.6, 2.05, 2.2, .5], [-8, 1.3, 1.4, .5], [-11.6, .6, .7, -.1], [-TOE, .1, .1, -.6]], { round: 11, steps: 3, fold: (a, t) => .1 * cloudy(cos(a) * 3 + k, t * 6, sin(a) * 3) }), [0, 0, 0], (_x, y) => (y < -9 ? 1.5 - .5 * max(0, (y + TOE) / 4) : .84 + .1 * -y / 9));
    });
    for (const { arm, palm, thumb, z } of claws) {
      arm.forEach((bone, k) => { put.rigid(bone, SHELL, new THREE.SphereGeometry(3.6 + .1 * k, 14, 10)); part(bone, LINK, 3.5 + .12 * k, 3.7 + .14 * k, .3, k * 3 + z); });
      // The claw: a swollen palm, one finger that is part of it, one that shuts on it, both with teeth.
      put.rigid(palm, SHELL, new THREE.SphereGeometry(4.2, 14, 10)); put.rigid(palm, SHELL, loft([[2, 2.4, 2.4], [0, 4.2, 4], [-4, 6.2, 4.8, .2], [-9, 7.4, 5.2, .2], [-13, 6.4, 4.6], [-15.4, 3.6, 3.2], [-16.4, 1, 1]], { round: 18, steps: 4, fold: (a, t) => .4 * cloudy(cos(a) * 3, t * 7, sin(a) * 3) + .2 * cloudy(cos(a) * 8, t * 15, sin(a) * 8) }), [0, 0, 0], (_x, _y, _z, _nx, ny) => .86 + .16 * ny);
      for (let k = 0; k < 22; k++) { const a = roll() * 2 * PI, y = -1.6 - 11 * roll(), r = 5.6 + 1.4 * sin(min(1, -y / 9) * PI / 2); put.rigid(palm, BUMP, new THREE.SphereGeometry(.4 + .6 * roll(), 6, 4), [r * .98 * cos(a), y, r * .7 * sin(a) + .2]); }
      const finger = (bone: THREE.Bone, way: number, from: Point): void => {
        const line: Point[] = [[from[0], from[1] + 3, 0], [from[0] + way * 1.2, from[1] - 3, 0], [from[0] + way * 1.8, from[1] - 10, 0], [from[0] + way * .2, from[1] - 17, 0], [from[0] - way * 3.4, from[1] - 23, 0]];
        put.rigid(bone, SHELL, hose(line, t => 3.5 * (1 - t) ** .62 + .12, 12, 26), [0, 0, 0], (_x, y) => (y < from[1] - 16 ? 1.25 : .92)); const curve = new THREE.CatmullRomCurve3(line.map(l => V(...l))), c = V();
        for (let k = 0; k < 8; k++) { const t = .24 + k * .085, r = 3.5 * (1 - t) ** .62; curve.getPointAt(t, c); put.rigid(bone, PALE, between(spike(1 - .06 * k, 2.3 - .1 * k), [c.x - way * r * .72, c.y, 0], [c.x - way * (r + 3), c.y - .5, 0])); }
      };
      finger(palm, -1, [-4, -13, 0]); finger(thumb, 1, [2.6, -1.4, 0]); put.rigid(thumb, SHELL, new THREE.SphereGeometry(3.6, 14, 10), [2.4, 0, 0]); put.rigid(thumb, PALE, disc(1.3, 8.4, .3, 12), [2.4, 0, 0]);
    }
    for (const bone of drops) put.rigid(bone, DROP, loft([[1.5, .04, .04], [.4, .32, .32], [-.3, .46, .46], [-.8, .06, .06]], { round: 7, steps: 2, shade: () => 1 }));
    put.rigid(coil, ROPE, rod(.9, [0, -9, 0], [0, -9.1, 0]));
  });

  // Its eyes shut by going down into its head.
  const now = copied(RESTS), clock = new Clock(), dt = steps(), lag = new Spring(17), drop = new Spring(38), tips = new Spring(0), look = new Spring(0);
  const S = V(), T = V(), D = V(), A = V(), B = V(), C = V(), E = V(), pole = V(), front = V(), joints = Array.from({ length: LINKS + 1 }, () => V());
  let was = 0, since = -9, both = false, before = 0, setOut = -9;
  for (const stalk of stalks) kit.face(stalk as unknown as Piece, 1.1);

  kit.move((time, attack, hit) => {
    const { down, flees, eyes, across, own } = kit.mood, still = time === 0, t = clock.at(time), d = dt(time);
    const penned = max(kit.wears('penned', time), kit.wears('shoves', time)), one = kit.stands('braced', time) * (1 - .8 * penned), two = kit.stands('braced_2', time) * (1 - .8 * penned), sleeps = kit.stands('sleeps', time), shoves = kit.stands('shoves', time) * heave(time * 1000), runs = min(1, max(0, flees)), out = min(1, max(0, -flees)), pulls = trip(own, .02, .28, .56, .96), holds = kit.wears('claw_in', time) * (1 - penned) * (1 - down);
    const blow = pulls > 0 ? 0 : max(0, min(1, attack)); if (one + two > .1) both = two > one; if (blow > .06 && before <= .06) setOut = t; before = blow;
    if (hit > .05 && was <= .05 && !still) since = t; was = hit;
    // Struck, it is in; one eye looks out; and it gets up again.
    const struck = still ? 9 : t - since, fright = min(1, max(0, eyes - 1) * 2.2) * (1 - runs) * (1 - out), inside = max(trip(struck, 0, .09, .62, 1.05), fright * .9 * (struck < 1.1 ? 0 : 1), sleeps), peeps = trip(struck, .28, .5, 1.1, 1.4);
    const calm = (1 - one) * (1 - two) * (1 - blow) * (1 - inside) * (1 - runs) * (1 - out) * (1 - penned) * (1 - down) * (1 - pulls);

    go(now, RESTS, 1);
    // It takes the measure of something tall behind him with the far claw, keeps it, and holds it against its boat.
    const u = still ? .1 : (t / 8.6) % 1, free = calm + one * (1 - blow) * (1 - inside), tower = trip(u, .06, .2, .36, .46) * free, tries = trip(u, .44, .56, .76, .88) * free, sigh = still ? 0 : sin(t * 1.3);
    go(now, OPENS, one);
    go(now, { b: [16, 82, -13], bd: [-.3, 1, .2], bb: [26, 6, -6], bo: [.35 + .5 * ease(u, .2, .3)] }, tower); go(now, { b: [-14, 81, -2], bd: [-.55, -1, .3], bb: [28, 16, -10], bo: [.85] }, tries); now.b[0]! += 1.6 * sin(t * 7) * tries * trip(u, .6, .63, .7, .74);
    now.a[1]! += 2 * sigh * calm; now.a[0]! += 1.5 * sin(t * .8 + 1) * calm; now.ao[0]! += .16 * sin(t * 1.7) * calm; now.at[1]! += .7 * sigh * (1 - inside); now.boat[1]! += .6 * sin(t * 1.3 - .5) * (1 - inside) * (still ? 0 : 1);
    now.eyes[0]! -= .8 * tower; now.eyes[1]! += .1 * tower; now.eyes[0]! -= 1 * tries;
    go(now, SPREADS, two); if (one + two > 0 && !still) { now.ao[0]! += .12 * sin(t * 9) * (one + two); now.a[1]! += 1.2 * sin(t * 3) * (one + two); }
    // A claw is between the bars, on whoever ran in last, whatever else it is about to do.
    go(now, { a: [-138, 48, 8], ad: [-.35, -1, 0], ab: [0, 18, 8], ao: [.35 + (still ? 0 : .12 * sin(t * 2.4))], at: [-43, 29, 0, .13], boat: [1, 32, -3, .1, -.1, -.05], eyes: [.8, -.05, .15] }, holds * (1 - blow) * (1 - inside));
    go(now, FITS, penned * (1 - down));
    // It turns round till it fits: a little one way, knocks, a little the other.
    const w = still ? .3 : t / 2.4, k = floor(w), way = (i: number): number => .62 * sin(i * 2.2), fits = penned * (1 - down) * (1 - blow), turning = trip(w - k, 0, .12, .4, .5) * fits, yaw = (way(k - 1) + (way(k) - way(k - 1)) * ease(w - k, 0, .5)) * fits, knocks = still ? 0 : fits * trip(w - k, .46, .5, .52, .62);
    now.boat[5]! += .07 * knocks; now.boat[0]! += 2.4 * knocks * (k % 2 ? 1 : -1);
    go(now, { at: [-24, 26, 0, .14], boat: [7, 31, -3, .1, -.1, -.02], a: [-46, 44, 14], ad: [-1, .4, .1], ao: [.9] }, shoves);
    go(now, SETTLES, down);
    go(now, HIDES, inside);
    go(now, DRAGS, max(runs, out));
    if (blow > 0) {
      // One claw goes out as far as it reaches and shuts; or both of them, by turns, one for each hit the stage lands (293 ms apart, filmed 2026-12-24).
      if (!both) { go(now, SHOOTS, ease(blow, 0, .85)); now.ao[0] = mix(now.ao[0]!, blow > .7 ? .05 : 1.05, ease(blow, 0, .4)); }
      else { const beat = still ? 0 : (t - setOut) * PI / .293 - .93, s = .5 + .5 * sin(beat), r = 1 - s, w_ = ease(blow, 0, .8); go(now, { at: [-24, 30, 0, .1], boat: [12, 36, -3, .1, -.1, -.1], a: [-58 - 38 * s, 60 - 26 * s, 14], ad: [-1, -.3, 0], ab: [10, 22 - 14 * s, 8], ao: [.06 + .95 * r], b: [-50 - 40 * r, 72 - 30 * r, -8], bd: [-1, -.4, .1], bb: [12, 24 - 12 * r, -4], bo: [.06 + .95 * s], eyes: [.7, 0, .2] }, w_); }
    }
    // The stage has it stop short of him by as much as its claws go out.
    kit.reaches(both ? -104 : -117);
    // It reaches in from where it stands: the claw goes all the way, and the rest of it only as far as the arm is too short.
    const far = -across * 104, stays = min(far * .4, 46) * pulls;
    if (pulls > 0) go(now, { a: [-122, 46, 8], ad: [-.7, -1, 0], ab: [0, 20, 8], ao: [.1], at: [-38, 31, 0, .13], boat: [6, 33, -3, .1, -.1, -.05], eyes: [.8, -.1, .1] }, pulls);

    // The boat comes after, and goes on when it stops.
    const moves = max(runs, out), boatX = lag.to(now.boat[0]!, d, moves > .1 ? 10 : 17, .45), boatY = drop.to(now.boat[1]!, d, 26, .5), leaned = tips.to(now.boat[5]!, d, 17, .55);
    boat.position.set(boatX + stays, boatY + 1.5 * hit + (moves > .1 && !still ? 2.6 * abs(sin(t * 19)) * moves : 0), now.boat[2]!); boat.rotation.set(now.boat[3]! + (still ? 0 : .015 * sin(t * 1.3)), now.boat[4]!, leaned + (moves > .1 && !still ? .05 * sin(t * 19 + 1) * moves : 0));
    body.position.set(now.at[0]! + stays, now.at[1]! + (moves > 0 && !still ? 1.4 * sin(t * 38) * moves : 0), now.at[2]!); body.rotation.set(0, 0, now.at[3]!); body.updateMatrix();
    // All its feet stay on the floor, whatever the kit tips.
    it.rotation.set(-.1 * attack, yaw + 2.7 * ease(out, .1, .9), .15 * hit - .08 * attack); it.position.set(2 * hit, 0, 0);

    // Its eyes: into the cage, along its claw, and never at him.
    const gaze = still ? 0 : look.to(sin(floor(t / 1.9) * 2.7), d, 16, .3);
    stalks.forEach((stalk, i) => { const z = sides[i]!, mine = i === 1 ? peeps : 0; const tucked = min(1, inside * (1 - mine) + .0), f = mix(now.eyes[0]!, .25, mine * inside); stalk.rotation.set(z * (.18 + .3 * now.eyes[2]! + .1 * gaze * z), 0, f + .12 * gaze + (still ? 0 : .05 * sin(t * 2.3 + i)) - .3 * hit, 'YXZ'); stalk.scale.setScalar(max(.12, 1 - .88 * tucked)); stalk.position.set(-15.5, 5.6 + now.eyes[1]! * 3 + 6 * mine * inside, z * 5); if (mine * inside > 0) stalk.scale.setScalar(max(.12, 1 - .88 * tucked) * (1 + .25 * mine)); });
    mouth.forEach((bone, i) => { bone.rotation.z = still ? 0 : .16 * sin(t * (3 + 2 * holds) + i * PI) - .2 * hit; bone.rotation.y = still ? 0 : .12 * sin(t * 2.3 + i); }); feelers.forEach((bone, i) => { bone.rotation.set(0, sides[i]! * .25 + (still ? 0 : .2 * sin(t * 1.1 + i * 2)), (still ? 0 : .16 * sin(t * 1.7 + i)) + .5 * hit - .5 * inside); bone.scale.setScalar(1 - .7 * inside); });
    // Soft behind: as long as the boat is off it, it is there to be seen.
    tail.rotation.set(0, still ? 0 : .3 * sin(t * 30) * moves, .1 - .1 * moves); tail_.rotation.set(0, still ? 0 : .5 * sin(t * 30 - 1) * moves, -.2); tail.scale.setScalar(moves > .02 ? 1 : .45);

    legs.forEach(({ hip, foot, one: upper, two: lower, toe }, i) => {
      const near = foot[2] > 0, phase = t * (moves > .1 ? 26 : 7) + i * 2.1 + (near ? 0 : PI), goes = max(moves, turning, pulls > 0 ? min(1, abs(sin(across * 20))) * .6 : 0), taps = still ? 0 : trip((t * .23 + i * .37) % 1, .4, .43, .46, .5) * calm, up = max(0, cos(phase)) * goes, tucks = max(inside, .8 * down);
      S.set(...hip).applyMatrix4(body.matrix); T.set(foot[0] + stays * .9 + (now.at[0]! + 19) * .7, 0, foot[2]); T.lerp(C.set(S.x + (hip[0] < 0 ? -5 : 4), 0, hip[2] * .9), tucks); T.x += sin(phase) * 9 * goes * (out > 0 ? -1 : 1); T.y += 9 * up + 5 * taps + 7 * hit * (1 - inside);
      // It stands on its points, each leg over its knee.
      A.set(T.x + (S.x - T.x) * -.06, T.y + TOE * .96, T.z - foot[2] * .1); pole.set((foot[0] - hip[0]) * .03, 1, foot[2] * .035); bent(B, S, A, MERUS, SHANK, pole); front.set(-.2, 0, near ? 1 : -1);
      lay(upper, S, B, front); lay(lower, B, A, front); C.set(T.x, A.y - TOE, T.z); lay(toe, A, C, front); const small = 1 - .45 * tucks; for (const bone of [upper, lower, toe]) bone.scale.setScalar(small);
    });
    claws.forEach(({ z, arm, palm, thumb }, i) => {
      const [at, dir, bow, open] = i === 0 ? [now.a, now.ad, now.ab, now.ao] : [now.b, now.bd, now.bb, now.bo];
      S.set(i === 0 ? -18 : -6, i === 0 ? -2 : -.5, z * 11).applyMatrix4(body.matrix); T.set(at[0]!, at[1]!, at[2]!); if (i === 1 || pulls === 0) T.x += stays;
      const reach = LINK * LINKS, gap = S.distanceTo(T), stretch = max(1, min(1.5, gap / (reach * .985)));
      joints.forEach((q, j) => { const v = j / LINKS; q.lerpVectors(S, T, v); q.x += bow[0]! * sin(v * PI); q.y += bow[1]! * sin(v * PI); q.z += bow[2]! * sin(v * PI); });
      // Every part of it keeps its length, from both of its ends.
      const l = LINK * stretch; for (let round = 0; round < 9; round++) { joints[LINKS]!.copy(T); for (let j = LINKS - 1; j >= 0; j--) joints[j]!.sub(joints[j + 1]!).setLength(l).add(joints[j + 1]!); joints[0]!.copy(S); for (let j = 1; j <= LINKS; j++) joints[j]!.sub(joints[j - 1]!).setLength(l).add(joints[j - 1]!); }
      front.set(.15, .1, 1); arm.forEach((bone, j) => { lay(bone, joints[j]!, joints[j + 1]!, front); bone.scale.set(1, stretch, 1); });
      D.set(dir[0]!, dir[1]!, dir[2]!).normalize(); E.copy(joints[LINKS]!); C.copy(E).add(D); lay(palm, E, C, front); palm.scale.setScalar(1 - .4 * inside); thumb.rotation.z = .1 + .62 * max(0, open[0]!) - .12;
    });

    weeds.forEach((bone, i) => { bone.rotation.set(still ? 0 : .1 * sin(t * 1.4 + i * 1.7) + .5 * hit, 0, -leaned + (still ? 0 : .07 * sin(t * 1.1 + i)) + .4 * moves); const flat = HIDES.boat[1]! + 8 > boatY ? .45 : 1; bone.scale.y = flat; });
    rope.rotation.set(still ? 0 : .06 * sin(t * 1.2), 0, -leaned + (still ? 0 : .06 * sin(t * 1.5)) + .5 * moves + .3 * hit); rope.scale.y = max(.25, min(1, (boatY - 4) / 30)); coil.scale.setScalar(sleeps > .5 ? 1 : .0001);
    // It has just come out of the sea.
    drops.forEach((bone, i) => { const v = still ? .2 : (t * .55 + i * .21) % 1, [x, y, z_] = ([[-48, 74, 14], [-20, 88, -10], [-24, 33, 19], [22, 34, 18], [48, 28, 12]] as const)[i]!, fall = max(0, v - .45); bone.position.set(x + stays, max(0, y - 340 * fall * fall), z_); bone.scale.setScalar(calm < .5 || y - 340 * fall * fall < .5 ? .0001 : min(1, v * 3)); });
  });
};
