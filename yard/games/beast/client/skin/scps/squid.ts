import * as THREE from 'three';
import type { Build, Point } from '../kit.ts';
import { sides } from '../kit.ts';
import { ease, heave, trip } from '../foe-pose.ts';
import { block, flat, loft } from '../man.ts';
import { lumps, scratches, step as rise } from '../fodder/coats.ts';
import { dice, hide, type Rib } from '../fodder/timber.ts';
import { type Far, Hide, blend, carved, drawn, egg, hollows, limb, melt, metal, once, pearl, plain, sheen, wet, winds } from './carve.ts';

// SCP-7566 (2026-12-24): a door that stands where no door belongs, and behind it the pale squid that has glued it to its own
// front with black ink. Its arms come round the edges, two short heavy legs carry it, and it does the knocking itself. When
// it strikes, the door opens a hand's breadth on black and a long tongue with three claws is out and back before it shuts.
// Three in a room are three doors: a steel one with a wired window, a blue one from an office, a white one with a push bar.
const { sin, cos, abs, max, min, floor, exp, hypot, PI } = Math;

/** The door: how wide and high its leaf is, how high over the floor it is carried, and where its hinges are. */
const WIDE = 48, HIGH = 82, FOOT = 16, HINGE = -WIDE / 2;
const SKIN = 0xddbcaa, SUCKER = 0xe8ccbd, DISH = 0xa97f7c, INK = 0x0b0b11, STEEL = 0x8f979e, DULL = 0x5d646b, HOLE = 0x020205, GLASS = 0x161f28, WIRE = 0x6d757c, TONGUE = 0x8e2c33, CLAW = 0xe9dcc4, STONE = 0xa39a8c, REBAR = 0x7a4a30, GATE = 0xaab6c0;
/** What each leaf is painted with, and what crumbles out of the wall it was torn from. */
const PAINTS = [0xffffff, 0xffffff, 0xffffff] as const, RUBBLE = [STONE, 0xc9b79a, 0xc4cace] as const;

/** Each arm round an edge of the door, from behind it to its tip: x and y on the door, z out of it. */
type Line = readonly Point[];
const RIGHT = (y: number, out = 1): Line => [[14, y + 5, -13], [27, y + 7, -11], [36 * out, y + 4, -3], [34 * out, y - 2, 7], [25, y - 6, 10], [16, y - 5, 7.4], [13, y - 1.6, 5.4]];
const LEFT = (y: number, out = 1): Line => RIGHT(y, out).map(([x, h, z]): Point => [-x, h, z]);
const OVER: Line = [[-2, 78, -13], [-3, 90, -11], [-7, 97, -3], [-13, 95, 7], [-18, 88, 10], [-19, 80, 7.4], [-16, 76, 5.4]];
/** Its six arms as they hold on: over the top, three on the right, two on the left, of which the upper one knocks. */
const HOLDS: readonly Line[] = [OVER, RIGHT(71), RIGHT(43, 1.03), RIGHT(18), LEFT(17), LEFT(48, 1.04)];
const EDGES: readonly (readonly [x: number, y: number])[] = [[0, 88], [27, 0], [27, 0], [27, 0], [-27, 0], [-27, 0]];
const KNOCKS: Line = [[-14, 50, -13], [-29, 54, -11], [-40, 48, -1], [-39, 38, 13], [-27, 36, 20], [-15, 44, 18], [-9, 49.6, 9.4]];
const RAISED: Line = [[-14, 50, -13], [-29, 58, -11], [-42, 60, -2], [-47, 66, 12], [-42, 77, 22], [-31, 82, 22], [-25, 76, 18]];
const RAPS: Line = [[-14, 50, -13], [-29, 56, -9], [-46, 60, 4], [-62, 66, 18], [-78, 71, 26], [-93, 70, 29], [-101, 62, 28]];
const HIDDEN = (line: Line): Line => line.map(([x, y], k): Point => { const u = k / (line.length - 1); return [x * (.75 - .5 * u), y + (45 - y) * .25 * u, -13 - 4 * sin(u * PI)]; });
const LIMP = (line: Line): Line => line.map(([x, y, z], k): Point => { const u = max(0, k - 2) / (line.length - 3); return [x + Math.sign(x) * 3 * sin(u * PI), max(-4, y - 26 * u * u), z * (1 - .2 * u)]; });

const ARM = 46, BEADS = 11, LICK = 58, LICKS = 9;
const TIP: readonly Rib[] = [[-3, 0, 4.6, 4.6, 4.6], [6, 0, 5.1, 4.8, 5.1], [16, 0, 5, 4.6, 5], [26, 0, 4.4, 4, 4.5], [35, 0, 3.6, 3.3, 3.7], [42, 0, 2.9, 2.6, 3], [46, 0, 2.2, 2, 2.3], [48.6, 0, 1.1, 1, 1.2], [49.2, 0, .2, .2, .2]];

/** Its body: a sack that hangs from the back of the door and ends in a point, and the hips of its two legs. */
const SACK: Far = melt(9, egg([8, 64, -27], [22, 30, 11]), limb([14, 62, -32], [26, 54, -44], 21, 16), limb([26, 54, -44], [52, 34, -62], 15, 1.2), egg([2, 34, -24], [18, 15, 10]));
/** A leg: as thick below as above, its foot flat, in folds where it bends. */
const LEG: Far = (() => { const one = melt(6, limb([13, 38, -26], [24, 22, -14], 11, 9), limb([24, 22, -14], [27, 6, 1], 8.6, 7), egg([27.4, 3.6, 2.6], [8.8, 4.2, 9])); return (x, y, z) => max(one(x, y, z) - (.2 * sin(y * 1.25 + 1.4 * sin(x * .5 + z * .5)) + .1 * sin(y * 2.9 + 2 * sin(x * .8))) * rise(2, 7, y), -y + .2); })();

/** The paint of a leaf: scratched and rusty steel, an office's blue, a white one with the marks of many hands. */
const paint = (who: number): THREE.DataTexture => once(`squid door ${who}`, () => {
  const w = 192, h = 320, scratch = scratches(w, h, [46, 16, 26][who]!, 70, .8, [1.2, .4, 1.5][who]!, 21 + who);
  return drawn(w, h, (u, v) => {
    const x = u * 24, y = v * 41, cloud = lumps(x * .5 + 9 * who, y * .5), fine = lumps(x * 3, y * 1.1 + 40), grain = lumps(x * 9, y * 9 + 70), edge = min(u, 1 - u, (1 - v) * 1.7, v * 1.7), s = scratch(u, v);
    if (who === 0) {
      const rust = rise(.68, .92, cloud * .56 + fine * .34 + .3 * exp(-edge * 18)), run = rise(.66, .84, lumps(x * 1.6, y * .16 + 9)) * .5, k = min(.75, .75 * rust + run * .3), tone = .47 + .13 * fine + .08 * grain - .12 * cloud + .3 * s;
      return [tone * .97 * (1 - k) + k * (.36 + .16 * grain), tone * (1 - k) + k * (.23 + .09 * grain), tone * 1.02 * (1 - k) + k * (.15 + .05 * grain), .5 + .25 * grain * k + .12 * fine - .4 * s];
    }
    if (who === 1) { const worn = rise(.6, .85, fine * .4 + .7 * exp(-edge * 26)), tone = .86 + .14 * cloud + .06 * grain; return [(.135 * (1 - worn) + .4 * worn) * tone + .25 * s, (.27 * (1 - worn) + .42 * worn) * tone + .25 * s, (.46 * (1 - worn) + .45 * worn) * tone + .22 * s, .5 + .06 * grain - .4 * s - .1 * worn]; }
    const hands = rise(.55, .9, cloud * .7 + .45 * exp(-(((v - .5) / .12) ** 2)) * fine), low = rise(.2, 0, v) * .5 * fine, tone = .8 - .2 * hands - .3 * low + .04 * grain - .22 * s;
    return [tone, tone * .975 - .02 * hands, tone * .92 - .05 * hands, .5 + .05 * grain - .4 * s];
  });
});

/** A lump of wall, no two alike. */
function lump(roll: () => number, r: number): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(r, 2), p = g.getAttribute('position'), a = roll() * 90, b = roll() * 90;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r, big = lumps(x * 1.5 + a, y * 1.5 + z * 1.2 + b), fine = lumps(x * 4 + b, y * 4 + z * 3 + a), k = .62 + .6 * floor(big * 5) / 5 + .26 * fine; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .92, p.getZ(i) * k); }
  return flat(g);
}

export const squid: Build = kit => {
  kit.turn(.4);
  const who = kit.who % 3, p = new Hide(kit, sheen(kit, { map: paint(who), deep: 1.1 })), all = p.bone(), door = p.bone([0, FOOT, 0], all), leaf = p.bone([HINGE, 0, 2], door), glued = p.bone([0, 0, 0], door), lever = p.bone([WIDE - 7, 38, 3], leaf), gate = p.bone([-50, 2, 12], all), worn = p.bone([0, HIGH / 2, 2.6], door);
  const body = [0, 1, 2, 3].map(k => p.bone(([[4, 64, -14], [16, 58, -28], [28, 52, -43], [40, 43, -52]] as Point[])[k], all)), thighs = sides.map(side => p.bone([side * 12, 38, -18], all)), feet = sides.map(side => p.bone([side * 27, 0, 2], all));
  const arms = HOLDS.map((_, n) => Array.from({ length: BEADS }, (_, k) => p.bone([200 + k * ARM / (BEADS - 1), n * 30, 0], door))), lick = Array.from({ length: LICKS }, (_, k) => p.bone([200 + k * LICK / (LICKS - 1), -30, 0], door)), claws = [-1, 0, 1].map(k => p.bone([1.6, 0, k * 1.6], lick.at(-1)!));

  // The door is each one's own; what is behind it is the same on all of them, and shaped once.
  p.skin(`squid ${who}`, put => {
    const roll = dice(7566 + who);
    // ---- the leaf
    const face = (x: number, y: number): readonly [number, number] => [min(.995, max(.005, x / WIDE)), min(.995, max(.005, y / HIGH))];
    put.rigid(leaf, PAINTS[who]!, plain(who === 0 ? .3 : -.05, .03), block(WIDE, HIGH, 3.6, .5), { at: [WIDE / 2, HIGH / 2, 0], lies: (x, y) => face(x, y) });
    const plate = (x: number, y: number, z: number, w: number, h: number, t: number, color: number = STEEL, polish = .5, edge = .3): void => put.rigid(leaf, color, metal(polish), block(w, h, t, edge), { at: [x, y, z] }), bolt = (x: number, y: number, z = 2.2, r = .7): void => put.rigid(leaf, DULL, metal(.4), new THREE.SphereGeometry(r, 8, 6).scale(1, 1, .6), { at: [x, y, z] });
    if (who === 0) {
      // A window of wired glass, no wider than a face, off to the side of the hinges.
      const [cx, cy, w, h] = [19, 62, 21, 14];
      for (const s of sides) { plate(cx, cy + s * h / 2, 2.4, w + 2.4, 2, 1.8, DULL, .4); plate(cx + s * w / 2, cy, 2.4, 2, h + 2.4, 1.8, DULL, .4); for (const q of sides) bolt(cx + s * w * .47, cy + q * h * .47, 3.4, .5); }
      put.rigid(leaf, GLASS, wet(.99, .02), block(w - 1, h - 1, .6, .1), { at: [cx, cy, 1.9], shade: (x, y) => .6 + .8 * rise(-4, 6, (x - cx) * .5 + (y - cy)) });
      const wires: THREE.BufferGeometry[] = [], line = (ax: number, ay: number, bx: number, by: number): void => { wires.push(new THREE.CylinderGeometry(.13, .13, hypot(bx - ax, by - ay), 4).rotateZ(Math.atan2(-(bx - ax), by - ay)).translate((ax + bx) / 2, (ay + by) / 2, 2.3)); };
      for (let k = -9; k < 18; k++) for (const s of sides) { const c = k * 2.2, pts: [number, number][] = []; for (let u = 0; u <= 1; u += 1 / 40) { const y = u * (h - 1), x = c + s * (y - 6.5); if (x > .5 && x < w - .5) pts.push([cx - w / 2 + x, cy - h / 2 + .5 + y]); } if (pts.length > 2) line(...pts[0]!, ...pts.at(-1)!); }
      for (const g of wires) put.rigid(leaf, WIRE, plain(.3, .08), g);
      plate(WIDE - 7, 38, 2.4, 6, 14, 1.4); for (const s of sides) for (const q of sides) bolt(WIDE - 7 + s * 2.1, 38 + q * 5.6, 3.2, .5);
    } else if (who === 1) {
      plate(WIDE / 2, 6.5, 2, WIDE - 4, 10, .8, STEEL, .7); for (const x of [5, 24, 43]) for (const y of [3, 10]) bolt(x, y, 2.5, .4);
      put.rigid(leaf, STEEL, metal(.75), new THREE.CylinderGeometry(3, 3.2, 1.4, 22).rotateX(PI / 2), { at: [WIDE - 7, 38, 2.3] }); put.rigid(leaf, DULL, metal(.6), new THREE.CylinderGeometry(1.5, 1.6, 1.2, 16).rotateX(PI / 2), { at: [WIDE - 7, 31.5, 2.2] });
      // What shuts it by itself, its arm torn off.
      put.rigid(leaf, DULL, plain(.2, .03), block(16, 3.6, 3.4, .5), { at: [13, HIGH - 5, 3.2] }); put.rigid(leaf, STEEL, metal(.5), limbOf([21, HIGH - 4.4, 4.6], [31, HIGH + 2.4, 7], .6));
      for (const s of sides) { put.rigid(leaf, 0x2c4a70, plain(-.1, .02), block(.7, HIGH - 26, .6, .15), { at: [WIDE / 2 + s * 17, HIGH / 2 + 5, 1.9] }); put.rigid(leaf, 0x2c4a70, plain(-.1, .02), block(34.6, .7, .6, .15), { at: [WIDE / 2, HIGH / 2 + 5 + s * (HIGH / 2 - 13), 1.9] }); }
    } else {
      // The bar one leans on, the wrong way round for a door that wants to be knocked at.
      put.rigid(leaf, STEEL, metal(.7), new THREE.CylinderGeometry(1.5, 1.5, WIDE - 13, 14).rotateZ(PI / 2), { at: [WIDE / 2, 37, 6.6] }); for (const s of sides) { put.rigid(leaf, 0xb93a33, plain(.05, .1), block(5, 9, 6, .8), { at: [WIDE / 2 + s * (WIDE / 2 - 5.6), 37, 4.4] }); bolt(WIDE / 2 + s * (WIDE / 2 - 5.6), 39.8, 7.6, .5); }
      plate(WIDE / 2, 8, 2, WIDE - 4, 13, .8, 0xb8c0c4, .55);
    }
    // Its hinges, a strap each, and the pin between.
    for (const y of [13, HIGH - 13]) { put.rigid(leaf, DULL, metal(.45), flat(new THREE.ExtrudeGeometry(new THREE.Shape([[0, -3.6], [2, -3.6], [9, -1.1], [9, 1.1], [2, 3.6], [0, 3.6]].map(([x, h]) => new THREE.Vector2(x, h))), { depth: .8, bevelEnabled: false })), { at: [.4, y, 1.8] }); put.rigid(leaf, DULL, metal(.5), new THREE.CylinderGeometry(1.1, 1.1, 8.4, 10), { at: [-.4, y, 2.4] }); for (const [x, h] of [[2.4, 1.8], [2.4, -1.8], [6.6, 0]] as const) bolt(x, y + h, 2.8, .5); }
    if (who < 2) { const at: Point = [0, 0, 0]; put.rigid(lever, STEEL, metal(.75), new THREE.CylinderGeometry(1.2, 1.4, 3.4, 12).rotateX(PI / 2), { at: [0, 0, 1] }); put.rigid(lever, STEEL, metal(.75), new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 2.6], [-3, .1, 3.1], [-8, .2, 3], [-11.4, -.5, 2.8]].map(q => new THREE.Vector3(...q as Point))), 14, 1, 9), { at }); put.rigid(lever, STEEL, metal(.75), new THREE.SphereGeometry(1.02, 10, 8), { at: [-11.4, -.5, 2.8] }); }
    // ---- its frame, the black behind it, and what came out of the wall with it
    const jamb = [0x6c7075, 0x33506f, 0xb9b4a6][who]!; for (const s of sides) put.rigid(glued, jamb, plain(.1, .02), block(4, HIGH + 7, 6, .5), { at: [s * (WIDE / 2 + 2.2), HIGH / 2, -2.6] }); for (const y of [-1.8, HIGH + 1.8]) put.rigid(glued, jamb, plain(.1, .02), block(WIDE + 8, 3.6, 6, .5), { at: [0, y, -2.6] });
    put.rigid(glued, HOLE, plain(-1, 0, -1), new THREE.BoxGeometry(WIDE, HIGH, 1), { at: [0, HIGH / 2, -4.6] });
    const stones = [[-1, 88, 0, 5.6], [-1, 93, -9, 4], [-1, 91, 5, 3.4], [-1, 80, 3, 4.4], [-1, 82, -4, 3.4], [-1, 73, 1, 3], [-1, 66, -2, 2.4], [-1, 2, 1, 4.8], [-1, 10, 2, 3.4], [-1, -4, -3, 3], [-1, 17, -1, 2.4]] as const;
    for (const [s, y, dx, r] of stones) put.rigid(glued, RUBBLE[who]!, plain(-.9, .02), lump(roll, r * (.85 + .3 * roll())), { at: [s * (WIDE / 2 + 5.4 + dx * .7), y, -3 + 2 * roll()], shade: () => .7 + .34 * roll() });
    if (who !== 1) for (const [x, y, a] of [[-32, 84, 1.9], [-31, 90, 1.2], [-31, 8, 2]] as const) put.rigid(glued, REBAR, plain(-.3, .02), new THREE.CylinderGeometry(.55, .55, 13, 6).rotateZ(a), { at: [x, y, -3] });
  });
  p.skin('squid', put => {
    const roll = dice(7566), cloud = (x: number, y: number, z: number): number => sin(x * .21 + 1.7 * sin(y * .13 + z * .1)) * sin(z * .19 + y * .17 + 2 * sin(x * .08));
    const flesh = (dark: number, c: number): readonly [number, number, number] => { const l = dark * (.94 + .1 * c); return [l, l * (.93 - .05 * c + .07 * dark), l * (.92 - .02 * c + .08 * dark)]; };
    // The ink it is glued on with: a rope of it all round, that has run.
    const W = WIDE / 2 + 2.6, corner: readonly Point[] = [[-W, -1, -2], [W, -1, -2], [W, HIGH + 1, -2], [-W, HIGH + 1, -2]];
    for (let k = 0; k < 4; k++) {
      const a = corner[k]!, b = corner[(k + 1) % 4]!, n = k % 2 ? 11 : 7, rope: Far[] = []; let last: Point = a;
      for (let i = 1; i <= n; i++) { const u = i / n, at: Point = i === n ? b : [a[0] + (b[0] - a[0]) * u + (k % 2 ? 1.6 : 0) * (roll() - .5), a[1] + (b[1] - a[1]) * u + (k % 2 ? 0 : 2) * (roll() - .5), -1.6 + 2 * roll()]; rope.push(limb(last, at, 1.5 + 1 * roll(), 1.5 + 1 * roll())); last = at; }
      for (let i = 0; i < (k === 2 ? 7 : k === 0 ? 5 : 4); i++) { const x = k === 2 ? -W + 4 + i * 7.4 + 3 * roll() : k === 0 ? -W + 6 + i * 11 : a[0], y = k === 2 ? HIGH + 1 : k === 0 ? -1 : 8 + i * 19 + 8 * roll(), l = k === 0 ? 4 + 6 * roll() : (k === 2 ? 5 : 4) + 9 * roll() ** 2; rope.push(limb([x, y, .6], [x + (roll() - .5), y - l, 2.4], 1.3, .55), egg([x, y - l, 2.4], [.95, 1.4, .95])); }
      const [lx, hx, ly, hy] = [min(a[0], b[0]) - 5, max(a[0], b[0]) + 5, min(a[1], b[1]) - (k % 2 ? 5 : 16), max(a[1], b[1]) + 5];
      put.rigid(glued, INK, wet(.96, .01), carved(melt(1.6, ...rope), [lx, ly, -6], [hx, hy, 6], 1.4));
    }

    // ---- the squid
    const near = (x: number, z: number): Hang => { const u = min(2.999, max(0, (-14 - z) / 26 + (x - 8) / 38)), k = floor(u), f = u - k; return [[body[k]!, 1 - f], [body[k + 1]!, f]]; }, dim = hollows(SACK, 6, .55);
    put.soft(SKIN, pearl(.95, .06), carved(SACK, [-22, 12, -66], [58, 100, -6], 2.3), (x, _y, z) => near(x, z), { shade: (x, y, z, nx, ny, nz) => flesh(dim(x, y, z, nx, ny, nz) * (1 - .16 * max(0, sin(x * .3 + z * .5 + 2 * sin(y * .09)) ** 6)), cloud(x, y, z)) });
    const deep = hollows(LEG, 3, .6);
    sides.forEach((s, n) => put.soft(SKIN, pearl(.7, .05), carved((x, y, z) => LEG(x * s, y, z), s > 0 ? [1, -1, -38] : [-40, -1, -38], s > 0 ? [40, 52, 16] : [-1, 52, 16], 1.5), (_x, y) => { const u = rise(3, 28, y); return [[feet[n]!, 1 - u], [thighs[n]!, u]]; }, { shade: (x, y, z, nx, ny, nz) => flesh(deep(x * s, y, z, nx * s, ny, nz) * (.8 + .2 * rise(0, 8, y)) * (.88 + .12 * sin(y * 1.5 + .5 * sin(x * s * .6 + z * .4))), cloud(x, y, z)) }));
    // Its arms, two rows of suckers on the side they hold with.
    arms.forEach((bones, n) => {
      const g = hide(TIP, 44, 20, (a, x) => .1 * sin(x * 1.7 + sin(a * 2))).translate(200, n * 30 + FOOT, 0);
      put.soft(SKIN, pearl(.85, .06), g, x => { const u = min(BEADS - 1.001, max(0, (x - 200) / ARM * (BEADS - 1))), k = floor(u), f = u - k; return [[bones[k]!, 1 - f], [bones[k + 1]!, f]]; }, { shade: (x, y, z, _nx, ny) => flesh(.8 + .2 * rise(.9, -.4, ny) + .06 * sin((x - 200) * 1.7), cloud(x, y + 40 * n, z)) });
      for (let k = 0; k < 11; k++) for (const s of sides) { const x = 9 + k * 3.45 + (s > 0 ? 1.4 : 0), i = TIP.findIndex(r => r[0] > x), a = TIP[i - 1]!, b = TIP[i]!, u = (x - a[0]) / (b[0] - a[0]), up = a[2] + (b[2] - a[2]) * u, w = a[4] + (b[4] - a[4]) * u, r = w * .31, q = min(BEADS - 1, Math.round(x / ARM * (BEADS - 1))), at: Point = [x - q * ARM / (BEADS - 1), up * .86, s * w * .5], tilt = s * .5; put.rigid(bones[q]!, SUCKER, pearl(.6, .08), new THREE.TorusGeometry(r, r * .36, 7, 14).rotateX(PI / 2 + tilt), { at: [at[0], at[1] + .2, at[2]] }); put.rigid(bones[q]!, DISH, wet(.5, .04), new THREE.SphereGeometry(r * .8, 10, 5, 0, 2 * PI, 0, PI / 2).scale(1, .2, 1).rotateX(tilt), { at: [at[0], at[1] + .1, at[2]] }); }
    });
    // Its tongue: dark and rough, three claws at the end of it.
    put.soft(TONGUE, wet(.9, .06), hide([[-2, 0, 3.4, 3.4, 3.4], [10, 0, 2.7, 2.7, 3], [30, 0, 2.2, 2.2, 2.5], [48, 0, 2.2, 2, 2.6], [56, 0, 2.8, 2.4, 3.6], [60, 0, 2.4, 2, 3.4], [62, 0, .6, .6, 1.4]], 50, 16, (a, x) => .22 * sin(x * 1.9) + .12 * sin(a * 6 + x)).translate(200, -30 + FOOT, 0), x => { const u = min(LICKS - 1.001, max(0, (x - 200) / LICK * (LICKS - 1))), k = floor(u); return [[lick[k]!, 1 - u + k], [lick[k + 1]!, u - k]]; }, { shade: (x, _y, _z, _nx, ny) => .7 + .3 * abs(ny) + .14 * sin(x * 1.9) });
    claws.forEach((bone, k) => { put.rigid(bone, TONGUE, wet(.9, .05), new THREE.SphereGeometry(1.5, 10, 8), { at: [.6, 0, 0] }); put.rigid(bone, CLAW, wet(.7, .05), loft([[0, 1.35, 1.3], [3, 1.15, 1.1, -.1], [6, .8, .75, -.9], [8.6, .4, .4, -2.4], [10.2, .06, .06, -4]], { round: 10, steps: 3, shade: (_a, t) => .62 + .45 * t }).rotateY(PI / 2).rotateZ(-PI / 2), { at: [1, 0, (k - 1) * .3] }); });
    // The door of his cage, for when it measures that.
    for (const [on, y] of [[gate, 32], [worn, 0]] as const) { for (const s of sides) { put.rigid(on, GATE, metal(.7), block(2.2, 62, 2.2, .3), { at: [s * 16, y, 0] }); put.rigid(on, GATE, metal(.7), block(34, 2.2, 2.2, .3), { at: [0, y + s * 30, 0] }); } put.rigid(on, GATE, metal(.7), block(32, 1.6, 1.6, .3), { at: [0, y + 2, 0] }); for (let k = -2; k <= 2; k++) put.rigid(on, GATE, metal(.65), new THREE.CylinderGeometry(.8, .8, 60, 8), { at: [k * 5.4, y, 0] }); }
  });

  /** Its size, how quick it is, and when it knocks: no two at one time. */
  const size = [1, .965, 1.02][who]!, pace = [1, .87, 1.13][who]!, late = [0, 2.6, 4.9][who]!, TUCKED = HOLDS.map(HIDDEN), HANGS = HOLDS.map(LIMP);
  const inner = (n: number) => (at: THREE.Vector3, to: THREE.Vector3): THREE.Vector3 => { const [x, y] = EDGES[n]!; return n === 0 ? to.set(-10 - at.x, y - 9 - at.y, 4 - at.z) : to.set((x - at.x) * .6, -9, 7 - at.z * .4); };
  const front = (at: THREE.Vector3, to: THREE.Vector3): THREE.Vector3 => to.set(-9 - at.x, 47 - at.y, 2 - at.z), under = (_at: THREE.Vector3, to: THREE.Vector3): THREE.Vector3 => to.set(0, -1, 0);
  /** Three knocks and a pause, over and over: how far its knuckle is off the door. */
  const raps = (t: number, of = 3): number => { const u = t % 1.7, k = floor(u / .23); return k < of ? sin(min(1, (u - k * .23) / .2) * PI) : 0; };
  let was = 0, struck = -9, last = 0, crooked = 0, wears = 0;
  kit.reaches(-74);

  kit.move((time, attack, hit) => {
    const { down, flees, eyes, across, own } = kit.mood, still = time === 0; last = time;
    const tongue = kit.stands('braced', time), fist = kit.stands('braced_2', time), sleeps = kit.stands('sleeps', time), penned = max(kit.wears('penned', time), kit.wears('shoves', time)), shoves = kit.stands('shoves', time) * heave(time * 1000), measures = kit.wears('measures', time), runs = min(1, abs(flees)), fright = min(1, max(0, eyes - 1) * 2.2);
    const at = still ? 0 : time * pace + late, blow = max(0, attack), raps_ = fist > .3 || fistLast(blow), licks = raps_ ? 0 : blow, punches = raps_ ? blow : 0, breath = still ? 0 : sin(at * 1.5);
    if (hit > .05 && was <= .05 && !still) struck = time; was = hit;
    const since = still ? 9 : time - struck; crooked = since < 1.1 ? .24 * ease(since, 0, .05) * (1 - ease(since, .42, .95)) : 0;
    const tucks = min(1, max(fright, runs * .55, down * .9) * (1 - sleeps)), shakes = still ? 0 : fright * (1 - runs * .5) * sin(time * 71) * .02;
    // In the cage it knocks before it pushes.
    const round = at % 4.4, asks = penned * (1 - down) * (1 - runs), pushes = asks * trip(round, 1.5, 1.8, 2.2, 2.7), calm = (1 - tucks) * (1 - sleeps) * (1 - blow) * (still ? 0 : 1);
    const idleKnock = calm * (1 - fist) * (asks > .4 ? trip(round, .1, .5, 1.2, 1.5) : tongue > .4 ? 1 : trip(at % 7.4, 1, 1.4, 2.5, 3)), rap = idleKnock > .9 ? raps(asks > .4 ? round + 1.2 : tongue > .4 ? at : at % 7.4 - 1.4, asks > .4 ? 2 : 3) : 0;
    // It shuffles along with one edge first, as somebody moves a wardrobe.
    const walk = max(runs, min(1, abs(across) * 8)), stride = time * 15, rock = walk * sin(stride);
    const open_ = min(1, .13 * tongue + 1.05 * ease(licks, .15, .6) + .1 * punches);

    p.root.scale.setScalar(size); p.root.rotation.set(.09, -.75 * runs * Math.sign(flees || 1) * .8 + .1 * punches, 0);
    all.position.set(-3 * tongue * .4 + 5 * fist - 9 * punches - 5 * licks - 5 * shoves - 3 * pushes + 3 * hit, .4 * breath * (1 - sleeps), 0);
    door.position.set(0, FOOT + .5 * breath + walk * 2.4 * abs(cos(stride)) - 10 * sleeps + 2 * fist, 0);
    door.rotation.set(-.05 * fist + .1 * punches - .13 * sleeps + .04 * tongue, .16 * punches, -.06 + .13 * rock + shakes + crooked + .06 * fist - .09 * blow - .07 * pushes - .1 * shoves + .15 * sleeps + (still ? 0 : .008 * sin(at * .9)));
    leaf.rotation.y = -.62 * max(open_, .1 * (1 - down) * (1 - fist)) - (still ? 0 : .02 * max(0, sin(at * .7)) * calm); lever.rotation.z = .5 * ease(open_, .05, .3) + (still ? 0 : .3 * hit);

    // Its arms: each lets go by itself.
    arms.forEach((bones, n) => {
      const own_ = still ? 0 : sin(at * (1.1 + .13 * n) + n * 2.1), squeeze = still ? 0 : .5 + .5 * sin(at * .8 + n * 1.3);
      let line = HOLDS[n]!;
      if (n === 5) { const knocks: Line = blend(KNOCKS, KNOCKS.map(([x, y, z], k): Point => [x, y - (k > 4 ? 1.4 : 0) * rap, z + rap * [0, 0, .5, 2, 4, 6, 7.5][k]!]), 1); line = blend(line, knocks, idleKnock); line = blend(line, RAISED, max(fist, 0)); line = blend(line, RAPS, punches); if (measures > 0 || own > 0) line = blend(line, [[-14, 50, -13], [-29, 53, -11], [-37, 50, -2], [-40, 46, 8], [-42, 40, 15], [-46, 36, 15], [-49, 38, 11]], measures * (1 - own)); }
      if (n === 4) line = blend(line, [[-14, 22, -13], [-29, 24, -11], [-37, 22, -2], [-41, 18, 8], [-44, 14, 15], [-48, 12, 14], [-50, 15, 10]], measures * (1 - own));
      // The two that put a crooked door straight again.
      if (n === 0 || n === 3) line = blend(line, line.map(([x, y, z], k): Point => [x + (n === 3 ? 4 : -5) * (k > 1 ? 1 : 0), y + (n === 0 ? 4 : -4) * (k > 1 ? 1 : 0), z + 2]), min(1, crooked * 4.6));
      line = blend(line, TUCKED[n]!, tucks); line = blend(line, HANGS[n]!, sleeps);
      const moved = line.map(([x, y, z], k): Point => { const u = k / 6; return [x + own_ * .8 * u + sin(time * 60 + n + k) * .7 * fright * (still ? 0 : 1), y + (own_ * 1.5 + (squeeze - .5) * 1.4) * u * u * (1 - tucks), z + .7 * squeeze * (k === 3 ? 1 : 0)]; });
      winds(bones, moved, n === 5 && max(idleKnock, fist, punches) > .5 ? front : inner(n), u => 1 + .05 * sin(u * 9 - at * 2.4 + n) * (still ? 0 : 1));
    });

    // Its tongue: the claws on the edge of the door before, and all of it out in the blow.
    const out = ease(licks, .3, .95), peeks = tongue * (1 - licks), there = max(out, peeks);
    const curl = still ? 0 : sin(time * 17), path: Line = [[4, 14, -5], [6, 13.4, -4], [6 - 6 * out, 12 + 3 * out, 1 + 2 * out], [4 - 21 * out + 3 * peeks, 8 + 16 * out, 6 + 5 * out], [1 - 40 * out + 2 * peeks, 4.4 + 27 * out + curl * 1.5 * out, 9 + 6 * out], [-3 - 57 * out + peeks, 1.4 + 33 * out + curl * 2 * out, 9.4 + 7 * out], [-7 - 71 * out, -.6 + 32 * out, 9 + 8 * out]];
    winds(lick, path, under, () => (there > .02 ? 1 : .0001)); if (there <= .02) lick.forEach(b => b.position.set(5, 14, -3));
    claws.forEach((bone, k) => { bone.rotation.set(0, (k - 1) * -(.36 + .3 * out - .5 * trip(licks, .8, .95, .97, 1)), -.3 - .5 * peeks * (.7 + .3 * curl) + .3 * out); });

    // Behind the door it hangs and breathes; it goes where the door goes, a little late.
    body.forEach((bone, k) => { const u = k / 3, s = still ? 0 : sin(at * 1.5 - k * .8), w = still ? 0 : sin(stride - k * .9) * walk; bone.rotation.set(.03 * s - .25 * tucks * u + .1 * sleeps, .05 * s * u - .12 * w - .2 * hit * u, (.05 * s + .16 * w + .3 * hit - .12 * blow - .2 * sleeps + crooked * .6) * (.3 + u)); const g = 1 + .035 * s + .05 * shoves - .1 * tucks + .1 * ease(licks, 0, .3) * (1 - out); bone.scale.set(g, g, g); });
    feet.forEach((bone, k) => { const s = sides[k]!, lift = walk * max(0, sin(stride + (k ? PI : 0))); bone.position.set((k ? 31 : -23) + walk * 6 * cos(stride + (k ? PI : 0)) - (k === 0 ? 5 * (punches + licks * .7) : 0) + (k ? 3 * fist : 0) - s * 3 * tucks - all.position.x, 6 * lift - all.position.y, (k ? -7 : 9) + (k === 0 ? 3 * tongue : 0)); bone.rotation.set(-.25 * lift, 0, 0); });
    thighs.forEach((bone, k) => { bone.position.set(sides[k]! * 12, 38 - 5 * sleeps + .6 * breath, -18); });

    // The door of his cage beside its own; and then that one is its own, and it goes on in it.
    if (own > wears) wears = own; const put_ = ease(wears, .3, .9), has = measures > .02 && own < .02 || own > .02 && put_ < .98; gate.scale.setScalar(has ? 1.28 : .0001); gate.position.set(-50 + 50 * own, FOOT + 1 + 2 * (still ? 0 : sin(at * 2)) * (1 - own), 13 - 5 * own); gate.rotation.set(0, .1 * (1 - own), (still ? .05 : .06 * sin(at * 2.3)) * (1 - own));
    worn.scale.set(put_ > .5 ? WIDE / 34 : .0001, put_ > .5 ? HIGH / 62 : .0001, put_ > .5 ? 1.3 : .0001); leaf.scale.setScalar(put_ > .5 ? .0001 : 1);
  });

  /** Which of its two blows it is in: the one it was ready for, till that is over. */
  let fists = false;
  function fistLast(blow: number): boolean { if (kit.wears('braced_2', last) > .5) fists = true; else if (kit.wears('braced', last) > .5) fists = false; return blow > 0 && fists; }
};
type Hang = readonly (readonly [bone: THREE.Bone, share: number])[];
/** A round bar between two points. */
function limbOf(a: Point, b: Point, r: number): THREE.BufferGeometry { return new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(...a), new THREE.Vector3(...b)), 1, r, 8); }
