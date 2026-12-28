import * as THREE from 'three';
import type { Build, Piece, Point } from '../kit.ts';
import { coat, sides } from '../kit.ts';
import { ease, heave, trip } from '../foe-pose.ts';
import { block } from '../man.ts';
import { Outset } from '../fodder/nap.ts';
import { lumps } from '../fodder/coats.ts';
import { dice, feather, hide, scaled } from '../fodder/timber.ts';
import { type Far, Hide, type Wave, Planted, carved, egg, hollows, horn, limb, melt, metal, onSkin, plain, points, sheen, twice, wet } from './carve.ts';

// SCP-4384 (2026-12-24): a young red-tailed hawk with nothing in it but noise. It sits on a loudspeaker, for that is the
// highest thing in the room, and does not move. What is strange about it is its plumage: wherever a noise reaches it the
// feathers go out in rings, as water does, and what is loud makes its breast stand out like a drum. It never leaves its place to
// strike: its beak opens, and the noise crosses the room.
const { sin, cos, abs, max, min, floor, exp, sqrt, hypot, PI } = Math;

const CASE = 0x23242a, TRIM = 0x3a3c44, CONE = 0x3a3b42, SURROUND = 0x17181c, HOLE = 0x040406, SCREW = 0x8b9097;
const BROWN = 0x7a5539, DARK = 0x3a261a, EDGE = 0xcda982, CREAM = 0xf6e9d0, SPOT = 0x3f281b, RUFOUS = 0xc0602f, SKIN = 0xe3b32f, SCALE = 0xd9a42a, TALON = 0x17171b, BEAK = 0x66727f, TIP = 0x15161a, MAW = 0xc4625c, IRIS = 0xd9a531, PUPIL = 0x060505, RINGS = 0xffe0a6;
/** How high its loudspeaker is: its feet are on top of that. */
const BOX = 54, WIDE = 45, DEEP = 36, STANDS = 4, HIGH = BOX + STANDS;

/** The bird without its feathers, over its feet: its breast to the left, its tail down to the right. */
const LEAN: readonly Point[] = [[-24, 63, 0], [-17, 48, 0], [-9, 36, 0], [6, 22, 0], [20, 9, 0], [27, 2, 0]];
const EYE: Point = [-6.6, 5, 5.7], BREAST: Point = [-20, 32, 4];
const BODY: Far = melt(8, egg([-9.6, 33, 0], [14, 16.4, 13.6], [0, 0, .5]), egg([4, 23, 0], [15, 11.6, 12], [0, 0, -.7]), limb([10, 18, 0], [22, 7, 0], 8.4, 4), limb([-13, 42, 0], [-19.6, 53, 0], 10.6, 8));
const SKULL: Far = melt(2.6, egg([-24, 59.4, 0], [8.6, 7, 7.2]), egg([-28.4, 57.6, 0], [5, 4.6, 4.6]), twice(egg([-26, 57, 3.4], [4.4, 4, 3.4])));
const THIGHS: Far = twice(melt(3, limb([-5, 22, 8], [-3.6, 11, 8], 7, 4.6), limb([-3.6, 11, 8], [-3.4, 6.4, 8], 4.4, 2.9)));

type Tint = readonly [number, number, number];
const tone = (hex: number): Tint => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; }, run = (a: Tint, b: Tint, k: number): Tint => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const [brown, dark, edge, cream, spot, rufous] = [BROWN, DARK, EDGE, CREAM, SPOT, RUFOUS].map(tone) as [Tint, Tint, Tint, Tint, Tint, Tint];
/** One feather, painted by how far along it is and how far from its shaft. */
function plume(long: number, wide: number, paint: (u: number, out: number) => Tint, { curl = .06, blunt = .5, thick = .16, rows = 6 }: { curl?: number; blunt?: number; thick?: number; rows?: number } = {}): THREE.BufferGeometry {
  const g = feather(long, wide, curl, blunt, wide * thick, .84, rows), p = g.getAttribute('position'), c = g.getAttribute('color');
  for (let i = 0; i < p.count; i++) { const t = paint(min(1, max(0, p.getY(i) / long)), min(1, abs(p.getX(i)) / (wide / 2))), l = c.getX(i); c.setXYZ(i, t[0] * l, t[1] * l, t[2] * l); }
  return g;
}
/** Lays a feather that is shaped along +y, its face to +z: along `way`, its face to `out`, at a place. */
const laid = (g: THREE.BufferGeometry, at: Point, way: Point, out: Point): THREE.BufferGeometry => { const y = new THREE.Vector3(...way).normalize(), o = new THREE.Vector3(...out), z = o.addScaledVector(y, -o.dot(y)).normalize(), x = new THREE.Vector3().crossVectors(y, z); return g.applyMatrix4(new THREE.Matrix4().makeBasis(x, y, z)).translate(...at); };
/** Along a skin that way, `lift` off it: a feather lies on what is under it, whichever way that bends. */
const over = (way: Point, out: Point, lift: number): Point => { const d = way[0] * out[0] + way[1] * out[1] + way[2] * out[2], x = way[0] - out[0] * d, y = way[1] - out[1] * d, z = way[2] - out[2] * d, l = hypot(x, y, z) || 1; return [x / l + out[0] * lift, y / l + out[1] * lift, z / l + out[2] * lift]; };
/** Has it take the light as the skin under it does, but for a share of its own: down lies soft. */
const soft = (g: THREE.BufferGeometry, [x, y, z]: Point, own: number): THREE.BufferGeometry => { const n = g.getAttribute('normal'); for (let i = 0; i < n.count; i++) n.setXYZ(i, n.getX(i) * own + x * (1 - own), n.getY(i) * own + y * (1 - own), n.getZ(i) * own + z * (1 - own)); return g; };

const SHOULDER = (side: number): Point => [-9, 42, side * 10];
/** How long after one hit the next one lands, in seconds (packages/shell/src/stage/director.ts, a blow from its place). */
const AGAIN = .294;
const ARM = 13, FORE = 15, HAND = 9, FIRSTS = 9, SECONDS = 10, SHANK = 10.5;

/** The hawk on its loudspeaker, that as high as `low` of what it is in the fight. */
const hawkOn = (low: number): Build => kit => {
  kit.turn(0);
  const waves: Wave[] = Array.from({ length: 4 }, () => ({ x: 0, y: -999, z: 0, far: 0, high: 0 })), p = new Hide(kit, sheen(kit, { waves })), all = p.bone(), box = p.bone([2, 0, 0], all, [0, -.52, 0]), cone = p.bone([0, 32, DEEP / 2], box), drum = p.bone([0, 0, 0], cone), bird = p.bone([0, BOX, 0], all), trunk = p.bone([0, STANDS, 0], bird), chest = p.bone(BREAST, trunk), neck = [0, 1, 2].map(k => p.bone([-15 - k * 2.4, 45 + k * 3.6, 0], trunk)), head = p.bone([-21.6, 55, 0], trunk), beak = p.bone([-7.4, 1.6, 0], head), tail = p.bone([19, 10, 0], trunk);
  const wings = sides.map(side => { const arm = p.bone([-9, 41, side * 10], trunk), fore = p.bone([ARM, 0, 0], arm), hand = p.bone([FORE, 0, 0], fore); return { side, shut: p.bone(SHOULDER(side), trunk), arm, fore, hand, quills: [...Array.from({ length: SECONDS }, (_, k) => ({ bone: p.bone([FORE * (k + .3) / SECONDS, 0, 0], fore), u: k / (SECONDS - 1), first: false })), ...Array.from({ length: FIRSTS }, (_, k) => ({ bone: p.bone([HAND * k / (FIRSTS - 1), 0, 0], hand), u: k / (FIRSTS - 1), first: true }))] }; });
  const legs = sides.map(side => ({ side, shank: p.bone([-3.4, 6.4 + STANDS, side * 8], bird), foot: p.bone([-3.4, 1, side * 8], bird) })), arcs = [0, 1, 2, 3, 4, 5].map(() => p.bone([0, 0, 0], all)), hoops = [0, 1, 2].map(() => p.bone([0, 0, 0], all)), loose = Array.from({ length: 6 }, () => p.bone([0, 0, 0], all));

  p.skin('hawk', put => {
    const roll = dice(4384);
    // ---- the loudspeaker: a box in black cloth with steel at its edges, one great cone, two holes to breathe by
    const grain = (x: number, y: number, z: number): number => .82 + .3 * lumps(x * 2.2 + z * 2.2, y * 2.2);
    put.rigid(box, CASE, plain(-1, .03, -.9), block(WIDE, BOX - 1.4, DEEP, 1.2), { at: [0, (BOX - 1.4) / 2 + 1.4, 0], shade: grain });
    for (const s of sides) for (const z of sides) { put.rigid(box, TRIM, plain(.1, .02, -.7), block(3.4, 3.4, 3.4, .9), { at: [s * (WIDE / 2 - 1), 3, z * (DEEP / 2 - 1)] }); put.rigid(box, TRIM, plain(.1, .02, -.7), block(3.4, 3.4, 3.4, .9), { at: [s * (WIDE / 2 - 1), BOX - 1.6, z * (DEEP / 2 - 1)] }); put.rigid(box, HOLE, plain(-.6), new THREE.CylinderGeometry(2, 1.7, 1.6, 12), { at: [s * (WIDE / 2 - 5), .8, z * (DEEP / 2 - 5)] }); }
    for (const [w, h, x, y] of [[WIDE - 5, .9, 0, BOX - 2.6], [WIDE - 5, .9, 0, 3.4], [.9, BOX - 6, WIDE / 2 - 2.4, BOX / 2], [.9, BOX - 6, -WIDE / 2 + 2.4, BOX / 2]] as const) put.rigid(box, TRIM, plain(-.1, .02, -.7), block(w, h, .8, .2), { at: [x, y, DEEP / 2 + .1] });
    const lathe = (all_: readonly (readonly [number, number])[], many = 48): THREE.BufferGeometry => new THREE.LatheGeometry(all_.map(([x, y]) => new THREE.Vector2(x, y)), many).rotateX(PI / 2);
    /** As deep as it is lit to be, and no deeper than the front of the box lets it. */
    const sunk = (g: THREE.BufferGeometry): THREE.BufferGeometry => { const q = g.getAttribute('position'); for (let i = 0; i < q.count; i++) q.setZ(i, .5 + (q.getZ(i) + 6) * .13); return g; };
    put.rigid(cone, TRIM, plain(.15, .03, -.4), lathe([[18.6, 0], [18.8, 1.5], [18, 2], [16.4, 1.9], [15.8, 1.1], [15.7, -.6]])); for (let k = 0; k < 8; k++) { const a = (k + .5) / 8 * 2 * PI; put.rigid(cone, SCREW, metal(.5), new THREE.CylinderGeometry(.62, .7, .5, 8).rotateX(PI / 2), { at: [cos(a) * 17.2, sin(a) * 17.2, 2.1] }); }
    // What goes in and out is the cone: a soft edge, grooves, and a cap in the middle.
    const cloth_ = plain(-.2, .03, -.5); put.rigid(drum, SURROUND, plain(.05, .03, -.3), sunk(lathe([[15.8, -.2], [15, .9], [13.8, 1.3], [12.8, .6], [12.4, -.6]]))); for (let k = 0; k < 9; k++) put.rigid(drum, CONE, cloth_, sunk(lathe([[12.5 - k * .95, -.7 - k * .56], [12 - k * .95, -.62 - k * .56], [11.55 - k * .95, -1.26 - k * .56]]))); put.rigid(drum, TRIM, plain(.05, .04, -.3), sunk(lathe([[4.4, -5.6], [3.9, -4], [2.4, -2.9], [.01, -2.5]])));
    for (const s of sides) { put.rigid(box, HOLE, plain(-1, 0, -1), new THREE.BoxGeometry(14.4, 5.4, .6), { at: [s * 9.4, 7.8, DEEP / 2 + .05] }); for (const q of sides) { put.rigid(box, TRIM, plain(-.1, .02, -.7), block(15.8, .8, .9, .2), { at: [s * 9.4, 7.8 + q * 3, DEEP / 2 + .2] }); put.rigid(box, TRIM, plain(-.1, .02, -.7), block(.8, 6.6, .9, .2), { at: [s * 9.4 + q * 7.6, 7.8, DEEP / 2 + .2] }); } }

    // ---- the bird: what a place of it hangs on
    const swells = (x: number, y: number, z: number): number => { const d = hypot(x + 20, y - HIGH - 33, z * .8); return max(0, 1 - d / 19) ** .8; };
    const hangs = (x: number, y: number, z: number): readonly (readonly [THREE.Bone, number])[] => { const h = y - HIGH, u = min(3.999, max(0, ((h - 44) * .85 - (x + 15) * .5) / 3.7)), k = floor(u); if (u > .02) { const row = [trunk, ...neck, head]; return [[row[k]!, 1 - u + k], [row[k + 1]!, u - k]]; } const s = swells(x, y, z); return s > .02 ? [[chest, s], [trunk, 1 - s]] : [[trunk, 1]]; };
    const up = (g: THREE.BufferGeometry): THREE.BufferGeometry => g.translate(0, HIGH, 0), dim = hollows(BODY, 4, .5);
    put.soft(CREAM, plain(-.8, .04, -.7), up(carved((x, y, z) => BODY(x, y, z) + 1.1, [-34, 0, -17], [28, 64, 17], 1.9)), hangs, { shade: (x, y, z, nx, ny, nz) => { const back = min(1, max(0, .5 + .7 * ny + .5 * nx)), t = run(cream, brown, back), l = .62 * dim(x, y - HIGH, z, nx, ny, nz); return [t[0] / cream[0] * l, t[1] / cream[1] * l, t[2] / cream[2] * l]; } });
    const axis = (s: number): THREE.Vector3 => { const t = min(LEAN.length - 1.001, max(0, s * (LEAN.length - 1))), k = floor(t), a = LEAN[k]!, b = LEAN[k + 1]!; return new THREE.Vector3(a[0] + (b[0] - a[0]) * (t - k), a[1] + (b[1] - a[1]) * (t - k), 0); };
    /** A place on its skin, `s` of the way from its head to its tail and `a` round it from its back, which way it looks there, and which way is to its tail. */
    const at = (s: number, a: number): readonly [Point, Point, Point] => { const c = axis(s), d = axis(min(1, s + .05)).sub(axis(max(0, s - .05))).normalize(), rise = new THREE.Vector3(-d.y, d.x, 0), dir: Point = [rise.x * cos(a), rise.y * cos(a), sin(a)], [spot_, out] = onSkin(BODY, [c.x, c.y, 0], dir); return [spot_, out, [d.x, d.y, 0]]; };
    // Its breast and its belly: cream, a dark drop on each feather, smaller toward its throat.
    for (let row = 0; row < 21; row++) for (let k = 0; k < 19; k++) {
      const s = .1 + row * .038, a = PI + ((k + (row % 2) / 2) / 18.5 - .5) * (row < 7 ? 4 : 3.1), [q, out, way] = at(s, a), flank = abs(a - PI) / 2.05, long = (5.6 + 4 * min(1, row / 12)) * (.92 + .2 * roll()), wide = long * .74, marked = row < 3 ? .3 : roll() < .82 ? .75 + .25 * roll() : 0, big = .27 + .16 * roll() + .08 * flank;
      const paint = (u: number, w: number): Tint => { const drop = marked * exp(-(((u - .82) / .19) ** 2)) * max(0, 1 - w / (big * 4.6)), bar = flank > .62 ? .5 * exp(-(((u - .42) / .12) ** 2)) : 0; return run(run(cream, edge, .28 * flank + .14 * roll()), spot, min(1, drop + bar)); };
      const g = soft(laid(plume(long, wide, paint, { curl: -.03 - .05 * roll(), blunt: .42, thick: .1 }), [q[0] - out[0] * .5, q[1] - out[1] * .5, q[2] - out[2] * .5], over([way[0], way[1], .2 * (roll() - .5)], out, .1), out), out, .42);
      const root: Point = [q[0], q[1] + HIGH, q[2]]; put.soft(0xffffff, plain(-.8, .05), up(g), () => hangs(...root));
    }
    // Its back and its nape: brown, each with a paler hem.
    for (let row = 0; row < 22; row++) for (let k = 0; k < 13; k++) {
      const s = .04 + row * .042, a = ((k + (row % 2) / 2) / 12.5 - .5) * 3.3, [q, out, way] = at(s, a), long = (4.8 + 4.4 * min(1, row / 9)) * (.92 + .2 * roll()), pale = roll();
      const paint = (u: number, w: number): Tint => run(run(brown, dark, .5 * (1 - w) + .3 * pale), edge, max(0, max(u - .8, 0) * 3.4, (w - .72) * .9) * (.5 + .5 * pale));
      const root: Point = [q[0], q[1] + HIGH, q[2]]; put.soft(0xffffff, plain(-.7, .05), up(soft(laid(plume(long, long * .74, paint, { curl: -.03, blunt: .44, thick: .12 }), [q[0] - out[0] * .4, q[1] - out[1] * .4, q[2] - out[2] * .4], over([way[0], way[1], .12 * (roll() - .5)], out, .09), out), out, .5)), () => hangs(...root));
    }
    // Its thighs, in long loose feathers.
    put.soft(CREAM, plain(-.8, .04), up(carved(THIGHS, [-15, 3, -17], [5, 31, 17], 1.7)), () => [[trunk, 1]], { shade: () => .7 });
    for (const side of sides) for (let row = 0; row < 7; row++) for (let k = 0; k < 11; k++) { const y = 20 - row * 2.2, a = k / 11 * 2 * PI + row * .3, [q, out] = onSkin(THIGHS, [-4 + (y - 11) * -.1, y, side * 8], [cos(a), 0, sin(a)]), bar = roll() < .6 ? .45 : 0, long = 5.4 + 1.6 * roll(); put.soft(0xffffff, plain(-.8, .05), up(soft(laid(plume(long, 3.2, u => run(run(cream, edge, .22), spot, bar * exp(-(((u - .6) / .13) ** 2))), { curl: .02, blunt: .4, thick: .1, rows: 5 }), [q[0] - out[0] * .3, q[1], q[2] - out[2] * .3], over([0, -1, 0], out, .2), out), out, .4)), () => [[trunk, 1]]); }

    // ---- its head: streaked brown, a pale brow, the bone over its eye that makes it look stern
    const H: Point = [-21.6, 55, 0], local = (f: Far): Far => (x, y, z) => f(x + H[0], y + H[1], z), skull = local(SKULL);
    put.rigid(head, BROWN, plain(-.7, .04), carved(skull, [-14, -4, -9], [8, 13, 9], .9), { shade: (x, y, z) => .7 + .3 * lumps(x * .7 + 9, y * .7 + z * .5 + 9) });
    for (let row = 0; row < 11; row++) for (let k = 0; k < 17; k++) {
      const s = row / 10, a = k / 17 * 2 * PI + row * .4, from: Point = [-7.4 + s * 10.4, 4 - s * 1.2, 0], tilt: Point = [-.9 + s * 1.7, cos(a) * (1 - .16 * s), sin(a)], [q, out] = onSkin(skull, from, tilt); if (q[0] < -9 || hypot(q[0] - EYE[0], (q[1] - EYE[1]) * 1.2) < 2.1 && abs(q[2]) > 3) continue;
      const low = min(1, max(0, (3.4 - q[1]) / 5)), brow = q[1] > 6 && q[1] < 8 && abs(q[2]) > 2.6 ? .5 : 0, long = 2.5 + 2.7 * s + .8 * roll(), mix = roll();
      put.rigid(head, 0xffffff, plain(-.7, .05), soft(laid(plume(long, 2 + .5 * s, (u, w) => run(run(brown, cream, max(low * .85, brow) + .2 * w), dark, (.75 - .5 * low) * (1 - w) * (.4 + .6 * mix) * (u > .2 ? 1 : 0)), { curl: -.02, blunt: .42, thick: .12, rows: 5 }), [q[0] - out[0] * .2, q[1] - out[1] * .2, q[2] - out[2] * .2], over([1, -.22 - .5 * low, 0], out, .1), out), out, .5));
    }
    // Its beak: yellow at its root, a hook at its end.
    put.rigid(head, SKIN, wet(.35, .1), hide([[-6.4, 2.9, 3.4, 1.8, 3.6], [-9, 3, 3.3, 1.9, 3.1], [-11.2, 2.9, 2.9, 1.8, 2.5], [-12.2, 2.8, 2.5, 1.7, 2.2]], 14, 22)); for (const s of sides) put.rigid(head, HOLE, plain(-1, 0, -1), new THREE.SphereGeometry(.42, 8, 6).scale(1.3, .8, .6), { at: [-10.9, 4, s * 2.36] });
    put.rigid(head, 0xffffff, wet(.7, .03), horn([[-9, 2.7, 2.9, 2.7], [-12, 2.8, 2.6, 2.3], [-14.6, 2.1, 2.2, 1.7], [-16.4, .3, 1.7, 1.15], [-16.9, -1.8, 1, .7], [-16.5, -3.6, .3, .25], [-16.3, -4.1, .02, .02]]), { shade: (x, y) => run(tone(BEAK), tone(TIP), min(1, max(0, (-x - 13) / 3.4 + max(0, -y) * .4))) }); put.rigid(head, MAW, wet(.7, .08), hide([[-3, .8, .3, .8, 3.8], [-9, 1, .3, .5, 2.6], [-14.6, .7, .2, .3, 1]], 12, 14));
    put.rigid(beak, 0xffffff, wet(.6, .03), hide([[3.4, -1, .6, 1.5, 3.6], [0, -1, .4, 1.6, 2.9], [-3.4, -.9, .3, 1.6, 2.1], [-6.2, -.6, .3, 1.3, 1.3], [-7.8, -.2, .2, .5, .4]], 20, 18), { shade: x => run(tone(SKIN), tone(TIP), min(1, max(0, (-x - 1) / 2.6))) }); put.rigid(beak, MAW, wet(.8, .1), hide([[3.4, -.5, .4, .3, 3.2], [-2, -.5, .3, .2, 2.1], [-6, -.3, .1, .1, .8]], 12, 14)); put.rigid(beak, 0xe08a80, wet(.8, .1), hide([[1.6, 0, .5, .3, 1.1], [-2.4, .3, .6, .3, 1.1], [-5, .8, .2, .2, .4]], 12, 12));
    // The bone over its eye, and the bare rim of that.
    for (const s of sides) { put.rigid(head, BROWN, plain(-.6, .03), hide([[-3.8, 0, .2, .2, .3], [-2.4, .3, .6, .6, 1.2], [0, .4, .8, .7, 1.6], [2.6, 0, .6, .5, 1], [4, -.4, .1, .1, .3]], 16, 14).rotateZ(-.2), { at: [EYE[0] + .3, EYE[1] + 1.6, s * (EYE[2] - .5)], shade: () => .62 }); put.rigid(head, SPOT, plain(-.6, .02), new THREE.TorusGeometry(1.75, .42, 8, 24).rotateY(s * -.5), { at: [EYE[0], EYE[1], s * (EYE[2] - .1)] }); }

    // ---- its tail: rust red, with a dark band before a pale end
    for (let k = 0; k < 11; k++) { const a = (k - 5) * .075; put.rigid(tail, 0xffffff, plain(-.6, .05), laid(plume(30 - abs(k - 5) * .5, 5.4, (u, w) => run(run(rufous, dark, .3 * w + (sin(u * 40) > .72 ? .3 : 0)), u > .96 ? cream : dark, u > .96 ? .8 : exp(-(((u - .9) / .035) ** 2))), { curl: -.02, blunt: .3, thick: .06, rows: 12 }), [0, .24 * (5 - abs(k - 5)), (k - 5) * .55], [.62 + .1 * sin(a), -.79 + .5 * sin(a) * .3, sin(a) * .8], [.62, .49, .62])); }

    // ---- its wings, shut: row over row, each feather brown with a pale hem, the long ones crossed over its tail
    for (const { side, shut } of wings) {
      const lay = (x: number, y: number, z: number, long: number, wide: number, way: Point, out: Point, deep: number): void => { const pale = roll(); put.rigid(shut, 0xffffff, plain(-.55, .05, -.45), laid(plume(long, wide, (u, w) => run(run(brown, dark, deep * .8 + .3 * (1 - w) * pale + (sin(u * long * 1.1) > .8 ? .22 : 0)), edge, max(0, (w - .7) * 2, (u - .86) * 6) * (.6 + .4 * pale)), { curl: .015, blunt: .36, thick: .1, rows: 8 }), [x + 9, y - 42, side * (z - 10)], [way[0], way[1], side * way[2]], [out[0], out[1], side * out[2]])); };
      // From the shoulder down along the side of it.
      for (let row = 0; row < 8; row++) for (let k = 0; k < 8 - (row > 5 ? 1 : 0); k++) { const u = (k + (row % 2) / 2) / 7.5, along_ = row * 4.1, x = -15 + along_ * .7 + u * 12.5, y = 45.4 - along_ * .72 - (1 - u) * 17.4 * (1 - .05 * row) + 3.4 * u, bulge = 14.4 + 1.6 * sin(PI * min(1, .24 + u * .7)) - row * .42 - 3.4 * u * u + .22 * (8 - row); lay(x, y, bulge, 6.4 + row * 1.25 + roll(), 4.6 + row * .28, [.72, -.69, -.1 - .03 * row], [.18 * u, .34 * u + .05, 1], .12 + .04 * row); }
      for (let k = 0; k < 8; k++) lay(3 + k * 1.9, 11.6 + k * 2.1, 10.6 - k * .52, 24 - k * .8, 5.4, [.72, -.68, -.2], [.1, .2, 1], .3);
      for (let k = 0; k < 7; k++) lay(11 + k * 1.1, 6.6 + k * 1.5, 9 - k * .5, 27 - k * 2, 4.4, [.66, -.73, -.21], [.12, .16, 1], .62);
    }
    // And open: the long ones on its arm and its hand, three rows over their roots.
    for (const { side, arm, fore, hand, quills } of wings) {
      for (const [bone, long, thick] of [[arm, ARM, 2.6], [fore, FORE, 2], [hand, HAND, 1.4]] as const) put.rigid(bone, BROWN, plain(-.7, .04), hide([[-2, 0, .5, .5, .5], [0, 0, thick, thick, thick * 1.2], [long, 0, thick * .7, thick * .7, thick * .8], [long + 1.6, 0, .2, .2, .2]], 10, 12));
      const flat_ = (bone: THREE.Bone, x: number, y: number, z: number, long: number, wide: number, lean: number, deep: number, under: boolean): void => put.rigid(bone, 0xffffff, plain(-.6, .05), laid(plume(long, wide, (u, w) => run(run(under ? cream : brown, dark, (under ? .06 : deep) + (sin(u * long * .8) > .62 ? .4 : 0) + (u > .9 ? .3 : 0)), edge, under ? 0 : max(0, (w - .74) * 1.4)), { curl: .01, blunt: .34, thick: .07, rows: 9 }), [x, y, z], [lean, 0, side], [0, under ? -1 : 1, 0]));
      quills.forEach(({ bone, u, first }) => { const long = first ? 29 + 5 * sin(u * 2.4) : 21 + 2 * u; flat_(bone, 0, .15, 0, long, first ? 4.6 : 5.6, .02, first ? .6 : .34, false); flat_(bone, 0, -.15, 0, long * .99, first ? 4.4 : 5.4, .02, 0, true); });
      for (const [bone, long, many] of [[arm, ARM, 5], [fore, FORE, 6], [hand, HAND, 4]] as const) for (const [row, l] of [[0, 14], [1, 9.5], [2, 5.6]] as const) for (let k = 0; k < many; k++) for (const top of [true, false]) flat_(bone, long * (k + .5 * (row % 2)) / many, (top ? 1 : -1) * (.6 + .5 * row), side * (row - 2.2), l * (.92 + .16 * roll()), long / many * 1.9, .12, .1 + .1 * roll(), !top);
    }
    // ---- its feet: yellow, scaled, four black talons to a foot
    for (const { shank, foot } of legs) {
      put.rigid(shank, SCALE, wet(.25, .08), scaled([[1.6, 1.9, 1.9], [0, 1.9, 1.95], [-SHANK * .4, 1.5, 1.55], [-SHANK * .8, 1.5, 1.6], [-SHANK, 1.9, 2]], 11, .1)); put.rigid(foot, SCALE, wet(.25, .08), new THREE.SphereGeometry(2, 14, 10).scale(1.2, .8, 1.1), { at: [0, .6, 0] });
      for (const [yaw, l] of [[-.5, 6.8], [.02, 8.2], [.55, 6.8], [PI - .2, 5]] as const) { const g = scaled([[0, 1.25, 1.2], [-l * .5, 1.05, 1], [-l * .92, 1.05, 1.05], [-l, .7, .7]], 7, .12).rotateZ(-PI / 2).rotateX(PI / 2); put.rigid(foot, SCALE, wet(.25, .08), g.rotateY(yaw), { at: [0, .4, 0] }); put.rigid(foot, TALON, wet(.8, .02), hide([[.2, .3, .9, .7, .7], [-1.6, .5, .8, .5, .6], [-3.2, -.3, .6, .4, .4], [-4.2, -1.8, .3, .2, .12]], 14, 12).translate(-l + .2, .3, 0).rotateY(yaw), { at: [0, .4, 0] }); }
    }
    // ---- the noise, as one sees it: thin arcs from its beak, and whole rings when it gives one back
    for (const b of arcs) put.rigid(b, RINGS, plain(0, 1.2, -1), new THREE.TorusGeometry(20, .3, 6, 40, 1.9).rotateZ(PI - .95)); for (const b of hoops) put.rigid(b, RINGS, plain(0, 1.1, -1), new THREE.TorusGeometry(24, .34, 6, 60));
    loose.forEach((b, k) => put.rigid(b, 0xffffff, plain(-.6, .05), plume(6, 2.6, u => run(k % 2 ? cream : brown, dark, u > .6 ? .4 : .1), { curl: .2 })));
  });
  const open = kit.joint(head as unknown as Piece), shut = kit.joint(head as unknown as Piece);
  for (const s of sides) { const [x, y, z] = [EYE[0], EYE[1], s * EYE[2]]; open.ball(coat(IRIS, 0, .4), x, y, z, 1.62, 1.62, .95); open.ball(PUPIL, x - .2, y, z + s * .56, .92, .92, .58); open.ball(0xffffff, x - .7, y + .6, z + s * 1.08, .26); shut.ball(BROWN, x, y, z, 1.8, 1.75, 1.1); kit.line(shut, DARK, [x, y - .3, z + s * 1.2], 3.2, .2); }
  kit.lids(open, shut); kit.face(head as unknown as Piece, 1.25);

  const outset = new Outset(), planted = new Planted(kit), stand = new THREE.Quaternion(), e = new THREE.Euler(), hip = new THREE.Vector3(), toe = new THREE.Vector3(), knee_ = new THREE.Vector3(), front = new THREE.Vector3(-1, 0, 0);
  let was = 0, struck = -9, thunder = false, lands = 0, home: number | null = null, holds = 0, before = 0, gives = -9;

  kit.move((time, attack, hit) => {
    const { down, flees, eyes, own } = kit.mood, still = time === 0;
    const listens = kit.stands('braced', time), swells = kit.stands('braced_2', time), sleeps = kit.stands('sleeps', time), penned = max(kit.wears('penned', time), kit.wears('shoves', time)) * (1 - min(1, abs(flees))), shoves = kit.stands('shoves', time) * heave(time * 1000), held = min(5, ([1, 2, 3, 4, 5] as const).reduce((n, k) => max(n, k * kit.wears(`loud_${k}`, time)), 0)) / 5, runs = min(1, abs(flees)), fright = min(1, max(0, eyes - 1) * 2.2) * (1 - runs), blow = own > .01 ? 0 : max(0, attack);
    if (swells > .4) thunder = true; else if (listens > .4) thunder = false;
    const since = still ? 9 : outset.since(time, blow, max(listens, swells)), nth = min(2, floor(since / AGAIN)), again = since < 3.2 * AGAIN && (nth === 0 || blow > .05);
    if (blow > .05 && since < 9) holds = since;
    // One cry for each time it hits, a moment before that lands; the thunder is one long one.
    const cry = max(thunder ? (since < .75 ? trip(since, 0, .06, .42, .72) : 0) : again ? trip(since - nth * AGAIN, 0, .05, .17, AGAIN) : 0, ease(blow, .3, .45) * (thunder || still ? 1 : .6 + .4 * cos(since * 2 * PI / AGAIN)));
    if (own > before + .002 && before < .02) gives = time; before = own;
    if (hit > .05 && was <= .05 && !still) { struck = time; lands++; } was = hit;
    const rang = still || time < struck ? 9 : time - struck, speaks = max(cry, own), big = max(held * .8, swells, .7 * own), breath = still ? 0 : sin(time * 1.1);

    // Nothing of it sways, and no act of its rule's takes it anywhere: it sits as if it were stuffed, and hums.
    planted.still(p.root, stand.setFromEuler(e.set(.1, .16, 0)));
    // It leaves its loudspeaker where that is, and in the cage it has none.
    kit.body.updateWorldMatrix(true, false); const m = kit.body.matrixWorld.elements, x = m[12]!, scale = hypot(m[0]!, m[1]!, m[2]!) || 1; if (runs < .02 || home === null) home = x;
    const flies = runs, caged = max(penned, down), stays = flees < 0 ? 0 : flies; box.position.x = 2 + stays * (home - x) / scale; const there = max(.0001, (1 - caged) * (flees < 0 ? 1 - flies : 1 - ease(flies, 1.1, 1.2))); box.scale.set(there > .5 ? 1 : max(.0001, there), max(.0001, there * low), there > .5 ? 1 : max(.0001, there)); if (low < 1) cone.scale.set(1.2 * low, 1.2, 1);
    const perch = BOX * low * (1 - caged);
    const flap = still ? 0 : sin(time * 13);
    const thin = 1 - .3 * fright - .1 * down, tall = 1 + .06 * fright, puffs = 1 + .05 * sleeps + .02 * swells;
    bird.position.set(3 * hit - 2.4 * cry + 1.6 * swells, perch + flies * (6 + 3 * flap) + .4 * shoves, 0); bird.rotation.set(0, (caged > .5 ? .1 : 0) + (flees < 0 ? PI * .75 * runs : 0), .1 * cry - .16 * hit - .07 * swells + .34 * flies - .06 * fright);
    trunk.scale.set(thin * puffs, tall * puffs * (1 - .3 * fright), thin * puffs); trunk.position.y = STANDS - 1.6 * sleeps - .8 * fright; trunk.rotation.z = .02 * listens + .04 * cry + .12 * down;
    chest.scale.setScalar(1 + .3 * big + .05 * (still ? 0 : sin(time * 31)) * big - .16 * cry * (thunder ? 1 : .4) + .01 * breath);

    // It listens with its head on one side, and turns it over its shoulder to sleep.
    const hears = listens * (1 - cry), tilt = hears * .75, beg = penned * (1 - down), quick = still ? 0 : sin(time * 21), turn = -2.4 * sleeps + .2 * hears - .1 * swells, nod = -.62 * cry - .2 * swells + .12 * hears - .4 * beg + .34 * down - .26 * hit - .3 * flies;
    neck.forEach((b, k) => { b.position.set(-15 - k * 2.4 + 2.2 * down, 45 + k * 3.6 - 2.6 * sleeps * (k + 1) - 1.2 * fright * k, 0); b.rotation.set(tilt * .16 * (k + 1), turn * .26 * (k + 1), nod * .2 * (k + 1) + .1 * sleeps * k, 'YXZ'); const s = 1 - .14 * fright + .1 * cry - .16 * sleeps; b.scale.set(s, 1, s); });
    head.position.set(-21.6 - 3.4 * cry + 2.4 * swells + 2.6 * down + 13 * sleeps - 4 * hears, 55 - 2 * hears + .5 * swells - 2.4 * cry * .4 - 5 * fright - 5.6 * down - 13 * sleeps + (beg > 0 ? .7 * quick * beg : 0), 1.4 * hears + 9 * sleeps); head.rotation.set(tilt + .1 * quick * beg, turn, nod + .06 * beg * quick, 'YXZ');
    const gape = max(cry, own * 1.1, beg * (.55 + .4 * quick) * (still || sin(time * 2.2) > -.3 ? 1 : .2), .6 * hit, .4 * flies, .3 * fright); beak.rotation.z = .03 + .86 * gape;
    // One slow blink now and then.
    const blinks = still ? 0 : trip(time % 6.3, 4, 4.18, 4.3, 4.6); if (sleeps < .5) { open.scale.y = max(.05, 1 - blinks); shut.visible = blinks > .6 && open.visible; }

    // Its wings: shut along its sides, half up before thunder, open all at once as it leaves.
    const wide = max(flies, thunder ? .8 * cry : 0), mantles = max(.62 * swells, .5 * cry, .42 * hit, .6 * beg + .16 * beg * quick, .5 * shoves);
    for (const { side, shut: lies, arm, fore, hand, quills } of wings) {
      const o = ease(wide, .2, .75), shows = o > .02; lies.scale.setScalar(shows ? .0001 : 1); lies.rotation.set(-side * mantles, side * .34 * mantles, -.18 * mantles); arm.scale.setScalar(shows ? .55 + .45 * o : .0001); const lift = flies > .3 ? .1 + .75 * (still ? 0 : sin(time * 13)) * trip(flies, 0, .6, 2, 3) : .55 * cry;
      arm.position.set(-9 + 4 * o, 41 - 3 * fright, side * 10); arm.rotation.set(-side * lift, side * -(.95 - .55 * o - .5 * flies) + side * -.35 * flies, .1, 'XYZ'); fore.rotation.set(-side * .2 * lift, side * (1.9 - 1.75 * o), 0); hand.rotation.set(-side * .25 * lift, side * (-1.7 + 1.62 * o), 0);
      quills.forEach(({ bone, u, first }) => { bone.rotation.set(0, side * (first ? (1.18 * u ** 1.1) * (.3 + .7 * o) : .22 * u - .2 + .5 * (1 - o)), 0); });
    }
    tail.rotation.set(0, 0, .14 * hit - .1 * cry + .5 * flies + .12 * beg); tail.scale.set(1, 1, 1 + .9 * flies + .2 * cry);

    // It holds on with both feet.
    legs.forEach(({ side, shank, foot }) => {
      const air = flies; hip.set(-3.4 + 8 * air, 7.6 + STANDS - 1 * sleeps, side * 8); toe.set(-3.6 + 17 * air + 1.4 * cry, 1.2 + 4 * air, side * 8.6); knee_.copy(hip).lerp(toe, 1); points(shank, hip, knee_, front); shank.scale.y = max(.3, hip.distanceTo(toe) / SHANK); foot.position.copy(toe).y -= .8; foot.rotation.set(0, side * -.1, .9 * air + .2 * hit);
    });

    // What a noise does to its plumage: rings from its breast as it cries, from where it was struck to its tail, and a hum all the while.
    const ring = (n: number, at: Point, far: number, high: number): void => { const w = waves[n]!; w.x = at[0]; w.y = at[1] + HIGH; w.z = at[2]; w.far = far; w.high = high; };
    const quiet = (1 - sleeps) * (1 - down), hum = still ? .45 : (time * .42) % 1, crying = still ? 0 : (time * 5) % 1;
    ring(0, [-24, 30, 8], speaks > .05 ? 34 * crying : big > .1 ? 30 * (1 - (time * 2.2) % 1) : 6 + 40 * hum, speaks > .05 ? 1.7 * speaks * (1 - crying * .6) : big > .1 ? .75 * big : .3 * quiet * (1 - hum));
    ring(1, [-24, 30, 8], speaks > .05 ? 34 * ((crying + .5) % 1) : 6 + 40 * ((hum + .5) % 1), speaks > .05 ? 1.5 * speaks : .24 * quiet * (1 - (hum + .5) % 1));
    ring(2, [-26, 40, 6], 78 * min(1, rang / .55), rang < .55 ? 1.5 * (1 - rang / .7) : 0); ring(3, [-24, 30, 8], 12, still ? .2 : .5 * big);

    // The arcs that leave its beak, one for each cry, across the room; and rings all round it for one it gives back.
    const mouthX = -37, mouthY = perch + STANDS + 55;
    arcs.forEach((b, k) => { const n = thunder ? 0 : k >> 1, late = n * AGAIN + (thunder ? k : k % 2) * .075, u = still || n > 0 && holds < n * AGAIN - .06 ? 9 : (since - late) / (thunder ? .55 : .42), on = u > 0 && u < 1, s = on ? .16 + (thunder ? 2.6 : 1.7) * u : .0001; b.position.set(on ? mouthX - (thunder ? 150 : 120) * u + s * 12 : mouthX, on ? mouthY - 6 * u : mouthY, on ? 6 : 0); b.scale.set(s, s, on ? s * (1 - u) + .2 : .0001); });
    const back = time - gives; hoops.forEach((b, k) => { const u = still ? 9 : (back - k * .12) / .6, on = u > 0 && u < 1 && own > 0, s = on ? .3 + 2.4 * u : .0001; b.position.set(-16, perch + 40, on ? 4 : 0); b.scale.set(s, s, on ? 1 : .0001); });
    drum.position.z = still ? 0 : (1.1 * speaks + .5 * big) * (.5 + .5 * sin(time * 83)) + .1 * quiet * (1 + sin(time * 50)) * (1 - flies);
    loose.forEach((b, k) => { const u = rang / .9; if (u > 1 || still) { b.scale.setScalar(.0001); b.position.set(0, 0, 0); return; } const a = k * 2.1 + lands; b.scale.setScalar(min(1, (1 - u) * 3)); b.position.set(-12 + 26 * cos(a) * sqrt(u), perch + 40 + 20 * sin(a) * sqrt(u) - 30 * u * u, 14 + 5 * sin(k)); b.rotation.set(4 * u + k, 3 * u, 5 * u + k); });
  });
};
export const hawk = hawkOn(1);
/** As a trophy (../scp-trophies.ts): the bird large and its loudspeaker low. */
export const hawkLow = hawkOn(.46);
