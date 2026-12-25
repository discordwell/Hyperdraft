import * as THREE from 'three';
import type { Build, Kit } from '../kit.ts';
import { Piece, coat, sides } from '../kit.ts';
import { heave } from '../foe-pose.ts';
import type { Ring } from '../man.ts';
import { block, flat, loft, rod } from '../man.ts';
import { Clock } from '../fodder/nap.ts';
import type { V3 } from './flesh.ts';
import { Air, Spring, bump, chance, lensOf, mix, rings, smooth, worn } from './flesh.ts';

// SCP-3899 (2026-12-24): a black long-nosed truck of no make that comes at night out of its own smoke, two lamps too bright, and in its
// cab the shape of a heavy man in a peaked cap with something moving about him. Painted steel, chrome gone dull, rivets, glass and
// rubber, each its own; its trailer hangs on it by a pin, so it folds, and in the cage it stands wedged with the trailer in the air.
const { sin, cos, PI, max, min, abs, floor, hypot, exp } = Math;

// ---- what it is made of ------------------------------------------------------------------------------------------------
const BLACK = coat(0x15171b, .1, .02, -.72), INNER = coat(0x090a0c, -.3, .01, -.6), CHROME = coat(0x9aa0a4, .55, .02, 0), DULL = coat(0x6f7478, .5, .02, 0), IRON = coat(0x24262a, .2, .01, -.4), RUBBER = coat(0x17171a, -.5, .01, -.2), TREAD = coat(0x0e0e10, -.7, .01, -.5), RIM = coat(0x7b7f82, .5, .02, 0), HOLE = coat(0x050506, -.6, 0, -1), LAMP_OFF = coat(0x8d948f, .3, .06), AMBER = coat(0xff9a2a, 0, .9), AMBER_OFF = coat(0x7a4a1c, .1, .05), REDS = coat(0xd4261c, 0, .7), MAN = coat(0x020203, -.9, 0, -1), SEAT = coat(0x3c3026, -.6, .1, -.6), BACK = coat(0x5d6a66, -.5, .3, -.8), RUBBERY = coat(0x101113, -.3, .01, -.4);

/** Paint, chrome and rubber: dust low down, scratches along, rust where water stood, and the lamps of the yard in what still shines. */
function metals(kit: Kit) {
  const head = 'varying vec3 vRest;', place = 'vRest = position;';
  const paint = worn(kit, 'truck paint', {
    head: `${head} float shine6 = 1.;`, place,
    tone: `float dust6 = smoothstep(.38, .72, fleshCloud(vRest * vec3(.11, .16, .11)) * .7 + fleshCloud(vRest * .5) * .3 + .34 * (1. - smoothstep(6., 44., vRest.y)) - .05), runs6 = smoothstep(.62, .8, fleshCloud(vec3(vRest.x * .9, vRest.y * .05, vRest.z * .9)));
      float near6 = 1. - smoothstep(.05, .35, length(fwidth(vRest))), cut6 = pow(1. - abs(2. * fleshCloud(vec3(vRest.x * .22, vRest.y * 5., vRest.z * .3 + 3.)) - 1.), 26.) * smoothstep(.45, .7, fleshCloud(vRest * .16 + 6.));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.066,.055,.045), .62 * dust6 + .3 * runs6); diffuseColor.rgb += vec3(.13) * cut6 * near6; shine6 = 1. - .8 * max(dust6, .6 * runs6);`,
    rough: 'roughnessFactor = mix(.62, .2, shine6);',
    light: 'float roof6 = smoothstep(.55, .98, normal.y); outgoingLight *= 1. - .72 * roof6; outgoingLight += roomIn(reflect(-geometryViewDir, normal)) * shine6 * (.055 + .5 * pow(1. - facing, 4.) * (1. - .85 * roof6));',
  }).material;
  const chrome = worn(kit, 'truck chrome', {
    head: `${head} float shine6 = 1.;`, place,
    tone: `float stain6 = smoothstep(.4, .74, fleshCloud(vRest * .34) * .6 + fleshCloud(vRest * 1.3 + 8.) * .4 + .16 * (1. - smoothstep(2., 26., vRest.y))), rust6 = smoothstep(.55, .72, fleshCloud(vRest * vec3(.3, .22, .3) + 4.) * .7 + fleshCloud(vRest * 1.6) * .3 + .13 * (1. - smoothstep(0., 20., vRest.y)));
      diffuseColor.rgb *= mix(1., .45, stain6); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16,.066,.024), .8 * rust6); shine6 = (1. - .75 * stain6) * (1. - rust6);`,
    normal: bump('.18 * fleshCloud(vRest * 1.1)', '.6'),
    rough: 'roughnessFactor = mix(.7, .22, shine6); metalnessFactor *= mix(.3, 1., shine6);',
    light: 'outgoingLight += roomIn(reflect(-geometryViewDir, normal)) * shine6 * (.42 + .5 * pow(1. - facing, 3.)) + diffuseColor.rgb * shine6 * (.05 + .16 * smoothstep(-.2, .9, normal.y));',
  }).material;
  return { paint, chrome };
}
type Metals = ReturnType<typeof metals>;
/** A body of rings that runs along x: each is where, half how wide, half how high, how high its middle is, how square. */
const long = (list: readonly (readonly [x: number, wide: number, high: number, up: number, square?: number])[], round = 40, steps = 3): THREE.BufferGeometry => {
  const g = loft(list.map(([x, wide, high, up, square = 6]): Ring => [x, wide, high, up, square]), { round, steps, shade: () => 1 }), p = g.getAttribute('position'), n = g.getAttribute('normal');
  for (const a of [p, n]) for (let i = 0; i < a.count; i++) a.setXYZ(i, a.getY(i), a.getZ(i), a.getX(i));
  return g;
};
/** A pipe along x or z in place of up. */
const lying = (g: THREE.BufferGeometry, along: 'x' | 'z'): THREE.BufferGeometry => (along === 'x' ? g.rotateZ(PI / 2) : g.rotateX(PI / 2));

/** One part of it: what is painted, what is chrome and what the cast's own coat will do for. */
class Part {
  readonly at: Piece;
  readonly paint = new Piece();
  readonly chrome = new Piece();
  private readonly of: Metals;
  constructor(kit: Kit, of: Metals, parent: THREE.Group, at: V3 = [0, 0, 0]) { this.at = kit.joint(parent, ...at); this.of = of; }
  done(): this { for (const [piece, material] of [[this.paint, this.of.paint], [this.chrome, this.of.chrome]] as const) { piece.finish(material); this.at.add(piece); } return this; }
}
/** Rivets along a line, `every` so far. */
function riveted(on: Piece, color: number, a: V3, b: V3, every = 2.6, size = .42): void { const l = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = max(1, floor(l / every)); for (let k = 0; k <= n; k++) on.shape(color, new THREE.SphereGeometry(size, 6, 4), mix(a[0], b[0], k / n), mix(a[1], b[1], k / n), mix(a[2], b[2], k / n)); }

/** A wheel that turns about z, its middle at 0, its outer side to +z: a tyre with its tread, a steel rim with holes, a hub and its nuts. */
function wheel(on: Piece, chrome: Piece, r: number, wide: number, side: number): void {
  const line: [number, number][] = [[r * .6, -wide / 2], [r * .8, -wide / 2 - .4], [r * .95, -wide / 2 + .2], [r, -wide / 2 + 1.4], [r, wide / 2 - 1.4], [r * .95, wide / 2 - .2], [r * .8, wide / 2 + .4], [r * .6, wide / 2]];
  on.shape(RUBBER, new THREE.LatheGeometry(line.map(([x, y]) => new THREE.Vector2(x, y)), 44).rotateX(PI / 2), 0, 0, 0);
  for (let k = 0; k < 30; k++) for (const s of [-1, 0, 1]) { const a = (k + (s === 0 ? .5 : 0)) / 30 * 2 * PI, g = block(r * .155, .7, wide * .27, .12); g.translate(0, r + .12, s * wide * .3).rotateZ(a); on.shape(TREAD, g, 0, 0, 0); }
  for (const q of [.72, .88]) on.shape(TREAD, new THREE.TorusGeometry(r * q, .16, 5, 40), 0, 0, side * (wide / 2 + .36));
  // The rim is a dish, its holes dark.
  const dish = new THREE.LatheGeometry([[r * .645, .3], [r * .62, .5], [r * .54, -.4], [r * .46, -1.6], [r * .24, -.6], [r * .2, 1.4], [0, 1.4]].map(([x, y]) => new THREE.Vector2(x!, y! + wide / 2)), 40).rotateX(PI / 2);
  if (side < 0) dish.rotateY(PI);
  chrome.shape(RIM, dish, 0, 0, 0);
  for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * PI; on.shape(HOLE, new THREE.CylinderGeometry(r * .075, r * .075, .5, 14).rotateX(PI / 2).translate(cos(a) * r * .4, sin(a) * r * .4, side * (wide / 2 - 1.15)), 0, 0, 0); chrome.shape(DULL, new THREE.CylinderGeometry(.5, .5, 1, 6).rotateX(PI / 2).translate(cos(a + .4) * r * .155, sin(a + .4) * r * .155, side * (wide / 2 + 1.6)), 0, 0, 0); }
  chrome.shape(DULL, new THREE.SphereGeometry(r * .1, 12, 8).scale(1, 1, .7), 0, 0, side * (wide / 2 + 1.6));
}
/** A fender over a front wheel: from before it, over it and down to the step, its outer edge rolled. `s` which side. */
function fender(s: number): THREE.BufferGeometry {
  const points: number[] = [], index: number[] = [], A = 34, W = 12;
  for (let i = 0; i <= A; i++) for (let j = 0; j <= W; j++) {
    const a = mix(PI * 1.13, -PI * .13, i / A), w = j / W, back = smooth(-cos(a) * -1, .2, 1), r = 18.4 + 3.4 * back - 3.2 * w ** 6 - (j === W ? 1.6 : 0), z = mix(13, 32.6, min(1, w * 1.06));
    points.push(-45.6 + cos(a) * r * (1 + .1 * back), 13.6 + max(-.5, sin(a)) * r * 1.02 + 1.5 * (1 - w), s * z);
  }
  for (let i = 0; i < A; i++) for (let j = 0; j < W; j++) { const a = i * (W + 1) + j, b = a + 1, c = a + W + 1, d = c + 1; if (s > 0) index.push(a, b, c, b, d, c); else index.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setIndex(index); g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); g.computeVertexNormals();
  return g;
}

export const truck: Build = kit => {
  const { mood } = kit, TURN = .92, of = metals(kit), stage = kit.joint(kit.body);
  kit.turn(TURN);
  const all = kit.joint(stage), rig = new Part(kit, of, all), { paint, chrome, at: plain_ } = rig;
  // Its nose: a long bonnet that opens down its middle, and the grille, taller than it is wide.
  paint.shape(BLACK, long([[-73, 15.4, 17.6, 38, 7], [-71, 16.6, 18.8, 38.4, 7], [-52, 18, 20, 39.6, 6], [-32, 20, 20.8, 41, 6], [-13, 23, 21.4, 42.4, 6]], 48), 0, 0, 0);
  chrome.shape(DULL, flat(new THREE.BoxGeometry(59, .8, 1)), -43, 60.2, 0, .124);
  for (const s of sides) { riveted(paint, BLACK, [-70, 48, s * 16.9], [-14, 51, s * 22.9], 3); chrome.shape(DULL, block(1.2, 5, 1, .2), -30, 45, s * 20.8); for (let k = 0; k < 5; k++) paint.shape(INNER, block(1.4, 8, .8, .2), -24 + k * 2.6, 40, s * 21.4, -.2); }
  const G = -74.2, bars = 13;
  for (const s of sides) chrome.shape(CHROME, block(4, 40, 3.2, .7), G, 37.4, s * 16.4);
  chrome.shape(CHROME, block(4, 3.4, 36, .8), G, 57.6, 0); chrome.shape(CHROME, block(4, 3, 36, .7), G, 18.4, 0);
  plain_.box(INNER, G + 2, 38, 0, 1.4, 38, 31);
  for (let k = 0; k < bars; k++) chrome.shape(CHROME, block(2.6, 37, 1, .3), G - .6, 38, (k - (bars - 1) / 2) * 2.42);
  chrome.shape(DULL, new THREE.SphereGeometry(1.3, 12, 8).scale(1.6, 1, 1), G + 1, 60.4, 0);
  // Its bumper, a plank of steel that has been into things.
  chrome.shape(DULL, dented(), -80, 10.6, 0);
  for (const z of [-24, -10, 10, 24]) for (const y of [6, 15.4]) chrome.shape(CHROME, new THREE.SphereGeometry(1.1, 10, 6), -83.4, y, z);
  for (const s of sides) {
    paint.shape(BLACK, fender(s), 0, 0, 0);
    // A lamp in a round chrome pot, on a foot on the fender.
    chrome.shape(CHROME, lying(new THREE.CylinderGeometry(5.4, 7.6, 9, 32), 'x').rotateY(PI), -67, 33, s * 24.6); chrome.shape(CHROME, new THREE.TorusGeometry(7.4, .9, 8, 34).rotateY(PI / 2), -71.4, 33, s * 24.6); chrome.shape(DULL, block(3, 6, 3, .5), -65, 26, s * 24);
    plain_.shape(AMBER_OFF, block(2.6, 2.6, 5, .5), -64, 23.4, s * 31.4);
  }
  // The cab, its split glass and what is behind that.
  paint.shape(BLACK, long([[-13, 25, 19.4, 41, 8], [-11, 26.4, 20.6, 41.6, 8], [13, 27, 21, 42, 8]], 44), 0, 0, 0);
  paint.shape(BLACK, block(26, 4, 54, 1.4), 2, 80.4, 0); paint.shape(BLACK, block(6, 2, 54, .8), -13.4, 79, 0, .24);
  for (const s of sides) { paint.shape(BLACK, block(3, 20, 3.4, .7), -9.6, 70, s * 25, -.17); paint.shape(BLACK, block(4, 20, 3, .7), 12.6, 70, s * 25.6); paint.shape(BLACK, block(20, 2.4, 2.6, .6), 2, 61.4, s * 26); }
  paint.shape(BLACK, block(1.8, 18, 1.8, .4), -10.8, 70, 0, -.17); paint.shape(BLACK, block(2.4, 58 - 38, 52, .6), 13.4, 70, 0);
  plain_.box(BACK, 11.6, 69, 0, .8, 19, 49); plain_.box(SEAT, 8, 62, 11, 5, 12, 14); plain_.box(SEAT, 8, 62, -11, 5, 12, 14); plain_.box(INNER, -9, 60.4, 0, 6, 2, 50);
  // Five small lamps over it.
  for (const z of [-20, -10, 0, 10, 20]) { chrome.shape(DULL, block(3, 1.4, 4, .4), -10, 82.8, z); }
  for (const s of sides) {
    // Its door, its handle, its steps, its mirror on two arms.
    paint.shape(INNER, block(22, .5, .5, .1), 1, 60, s * 27); for (const x of [-10, 11]) paint.shape(INNER, block(.6, 34, .5, .1), x, 43, s * 26.9);
    chrome.shape(CHROME, block(5, 1.2, 1.4, .3), 7, 54, s * 27.6);
    for (const [y, x, w] of [[20, -1, 20], [10.6, 0, 22]] as const) { paint.shape(BLACK, block(w, 7, 9, .8), x, y, s * 26.4); chrome.shape(DULL, block(w + .6, 1.2, 10, .3), x, y + 3.9, s * 26.8); for (let k = 0; k < 6; k++) chrome.shape(DULL, block(1.4, .5, 8, .15), x - w / 2 + 2.4 + k * (w - 4) / 5, y + 4.7, s * 26.8); }
    for (const y of [66, 76]) rod(chrome, CHROME, [-9, y, s * 26], [-17, y, s * 35], .55, .55, 8);
    chrome.shape(CHROME, block(3, 16, 6.4, 1), -17.4, 71, s * 36); plain_.shape(HOLE, block(.4, 13.6, 5, .1), -15.7, 71, s * 36);
    // The pot of its air, and its pipe: a sleeve with holes in it, and the bend at the top.
    chrome.shape(CHROME, new THREE.CylinderGeometry(6.2, 6.2, 19, 30), -15.6, 48, s * 31); for (const y of [38.4, 57.6]) chrome.shape(CHROME, new THREE.CylinderGeometry(6.8, 6.8, 1.6, 30), -15.6, y, s * 31); chrome.shape(DULL, new THREE.SphereGeometry(6.2, 24, 8, 0, 2 * PI, 0, PI / 2).scale(1, .4, 1), -15.6, 58.4, s * 31);
    chrome.shape(CHROME, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[17, 20, 30], [17, 40, 31], [17, 80, 31], [17, 98, 31], [18.4, 103, 31], [22, 106, 31]].map(([x, y, z]) => new THREE.Vector3(x!, y!, s * z!))), 40, 2.7, 18), 0, 0, 0); plain_.shape(HOLE, new THREE.CylinderGeometry(2.3, 2.3, .6, 16).rotateZ(-.95), 21.8, 105.8, s * 31);
    chrome.shape(DULL, new THREE.CylinderGeometry(4, 4, 30, 24), 17, 43, s * 31.4);
    for (let k = 0; k < 11; k++) for (let i = 0; i < 10; i++) { const a = (i + .5 * (k % 2)) / 10 * 2 * PI; plain_.shape(HOLE, new THREE.SphereGeometry(.62, 6, 4).scale(1, 1.5, 1), 17 + cos(a) * 3.9, 31 + k * 2.5, s * 31.4 + sin(a) * 3.9); }
    // Its tank, in two straps.
    chrome.shape(DULL, lying(new THREE.CylinderGeometry(9.4, 9.4, 27, 34), 'x'), 27, 14.6, s * 26); for (const x of [13.4, 40.6]) chrome.shape(CHROME, lying(new THREE.SphereGeometry(9.4, 26, 10).scale(1, .26, 1), 'x'), x, 14.6, s * 26); for (const x of [19, 27, 35]) chrome.shape(CHROME, lying(new THREE.TorusGeometry(9.7, .55, 6, 32), 'x').rotateY(PI / 2).rotateZ(PI / 2), x, 14.6, s * 26);
  }
  // Where he sleeps, if he does.
  paint.shape(BLACK, long([[14, 28, 31, 54, 9], [16, 30, 33, 55, 9], [42, 30, 33, 55, 9], [44, 28.6, 31.6, 55, 9]], 48), 0, 0, 0);
  for (const s of sides) { for (const x of [16.6, 41.4]) riveted(paint, BLACK, [x, 26, s * 30.1], [x, 82, s * 30.1]); for (const y of [30, 55, 80]) riveted(paint, BLACK, [18, y, s * 30.1], [40, y, s * 30.1]); paint.shape(INNER, block(11, 10, .5, .4), 31, 68, s * 30.1); chrome.shape(DULL, flat(new THREE.TorusGeometry(6.6, .4, 4, 4).rotateZ(PI / 4).scale(1.16, 1.06, 1)), 31, 68, s * 30.3); chrome.shape(DULL, block(2, 1, 1, .2), 37, 38, s * 30.6); }
  for (const s of sides) { paint.shape(IRON, block(120, 6, 4, .8), 18, 17, s * 9); }
  paint.shape(IRON, block(14, 2, 30, .6), 62, 22, 0);
  // Its axles.
  const spins: { readonly at: Piece; readonly r: number }[] = [];
  const axle = (parent: THREE.Group, x: number, y: number, z: number, r: number, wide: number, twin: boolean): void => { for (const s of sides) { const part = new Part(kit, of, parent, [x, y, s * z]); wheel(part.at, part.chrome, r, wide, s); if (twin) { const inner = new Piece(); wheel(part.at, inner, r, wide * .9, -s); } part.done(); spins.push({ at: part.at, r }); } };
  axle(all, -45.6, 13, 25, 13, 9.4, false); axle(all, 56, 13, 25, 13, 12, false); axle(all, 83 - 4, 13, 25, 13, 12, false);
  rig.done();

  // The trailer, on its pin.
  const box = new Part(kit, of, all, [62, 24, 0]), X0 = -9, X1 = 74, Y1 = 64;
  box.paint.shape(BLACK, block(X1 - X0, Y1 - 4, 62, 1.4), (X0 + X1) / 2, (Y1 + 4) / 2 + 2, 0); box.paint.shape(IRON, block(X1 - X0, 5, 50, .8), (X0 + X1) / 2, 3, 0);
  for (const s of sides) { for (let k = 0; k <= 9; k++) { const x = mix(X0 + 2, X1 - 2, k / 9); box.paint.shape(BLACK, block(2, Y1 - 8, 1, .3), x, Y1 / 2 + 3, s * 31.3); if (k < 9) riveted(box.paint, BLACK, [x + 2.4, 8, s * 31.2], [x + 2.4, Y1 - 3, s * 31.2], 5, .4); } for (const y of [6.4, Y1 + .4]) box.chrome.shape(DULL, block(X1 - X0, 2.4, 1.8, .5), (X0 + X1) / 2, y, s * 31.2); }
  for (const z of [-15, 15]) { box.paint.shape(INNER, block(.6, Y1 - 10, 29, .3), X0 - .2, Y1 / 2 + 3, z); }
  for (const s of sides) riveted(box.paint, BLACK, [X0 - .4, 8, s * 29], [X0 - .4, Y1 - 2, s * 29], 3.4, .5);
  riveted(box.paint, BLACK, [X0 - .4, Y1 - 1, -28], [X0 - .4, Y1 - 1, 28], 3.4, .5);
  for (const s of sides) { rod(box.paint, IRON, [16, 2, s * 18], [16, -16, s * 18], 2, 2, 8); box.paint.shape(IRON, block(5, 1.6, 7, .4), 16, -16.6, s * 18); rod(box.paint, IRON, [16, 0, s * 18], [30, 0, s * 14], 1, 1, 6); box.at.shape(RUBBERY, block(.8, 12, 13, .2), X1 + 1, -5, s * 23); }
  axle(box.at, 58, -11, 24, 13, 12, false);
  box.done();

  // What is lit: two lamps, five small ones, four on the trailer, and the one in the cab.
  const glow = kit.joint(all, -72, 33, 0), dark = kit.joint(all, -72, 33, 0), eyes = sides.map(s => { const on = kit.joint(glow, 0, 0, s * 24.6), off = kit.joint(all, -72, 33, s * 24.6), crack = kit.joint(all, -73.6, 33, s * 24.6), face = new THREE.SphereGeometry(6.8, 26, 10, 0, 2 * PI, 0, PI / 2).scale(1, .3, 1).rotateZ(PI / 2); on.shape(LIT, face.clone(), 0, 0, 0); off.shape(LAMP_OFF, face.clone().scale(.99, 1, 1), .3, 0, 0); dark.shape(LAMP_OFF, face, .1, 0, s * 24.6); for (let k = 0; k < 5; k++) { const a = k * 1.3 + .4; crack.cord(HOLE, .16, [0, 1, .6], [-.3, 1 + 2.6 * cos(a), .6 + 2.6 * sin(a)], [.6, 1 + 5.4 * cos(a + .3), .6 + 5.4 * sin(a + .3)]); } crack.visible = false; return { on, off, crack }; });
  // They are its eyes: out while it sleeps.
  kit.lids(glow, dark);
  const small = kit.joint(all); for (const z of [-20, -10, 0, 10, 20]) small.ball(AMBER, -11.4, 84.2, z, 1.7, 1.2, 1.7); for (const s of sides) { small.ball(AMBER, -66, 23.6, s * 32, 1, 1, 2); }
  const tail = kit.joint(box.at); for (const s of sides) { tail.ball(AMBER, X0 + 1, Y1 + 1.4, s * 29, 1.2, 1, 1.2); tail.ball(REDS, X1 - 2, Y1 + 1.4, s * 30, 1.2, 1, 1.2); tail.ball(REDS, X1 - 1, 8, s * 31.6, 1.4, 1.2, 1); tail.ball(AMBER, 30, 6, s * 32.4, 1, .8, .6); }
  // The man: his shoulders, his cap, and both hands on the wheel. Never a face.
  const him = kit.joint(all, 1, 61, 9);
  him.ball(MAN, 1, 2, 0, 5.4, 8, 12.4); him.ball(MAN, 0, 9, 0, 3.2, 4, 3.6); him.ball(MAN, -.6, 11.6, 0, 3.6, 4, 3.7); him.cord(MAN, 2.4, [0, 6, 9], [-4, 1, 10.6], [-8, 1.4, 6]); him.cord(MAN, 2.4, [0, 6, -9], [-4, 1, -10.6], [-8, 1.4, -6]);
  him.shape(MAN, new THREE.CylinderGeometry(5.2, 4, 2.6, 22), 0, 15.6, 0, .06); him.shape(MAN, new THREE.CylinderGeometry(3.9, 3.9, 2, 20), 0, 13.8, 0); him.shape(MAN, new THREE.SphereGeometry(4.2, 16, 8).scale(1, .16, .9), -3, 13, 0, .24);
  him.shape(MAN, new THREE.TorusGeometry(6.4, .55, 6, 26).rotateY(PI / 2), -8.4, 1.4, 0, -.5);
  const cabin = kit.joint(all); cabin.box(LIT_WARM, 10.6, 74.6, 0, .4, 6, 40); cabin.ball(LIT_WARM, 3, 77.6, 0, 3, .8, 5);

  // Its glass, over all of that.
  const pane = worn(kit, 'truck glass', { through: true, both: true, light: 'vec3 in7 = roomIn(reflect(-geometryViewDir, normal)); float edge7 = pow(1. - facing, 3.); outgoingLight = in7 * (.5 + edge7) + vec3(.02,.03,.035); diffuseColor.a = clamp(.16 + 1.4 * max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)), 0., .8);' }).material, glass = new Piece();
  for (const s of sides) { const g = new THREE.PlaneGeometry(22.6, 17.4).rotateY(-PI / 2); glass.shape(0x223038, g, -10.4, 70, s * 12.4, -.17); glass.shape(0x223038, new THREE.PlaneGeometry(19, 15.6).rotateY(s > 0 ? 0 : PI), 2, 70, s * 26.4); }
  glass.finish(pane); all.add(glass);

  const air = new Air(stage, 57), light = new Air(stage, 8, { lit: true }), beam = beams(all);
  kit.reaches(-62);

  const clock = new Clock(), dips = new Spring(), folds = new Spring(), lifts = new Spring(), from = new THREE.Vector3(), lensward = new THREE.Vector3(), bright = sides.map(() => 1);
  let was = 0, rolled = 0, struck = -9, breaks = 0, wasHit = 0, wasBlow = 0, stops = -9, ran = 0, which = 1;
  kit.move((raw, attack, hit) => {
    const time = clock.at(raw), dt = max(0, min(.1, time - was)), t = time; was = time;
    const first = kit.stands('braced', raw), second = kit.stands('braced_2', raw), penned = kit.stands('penned', raw) * (1 - mood.down), shoves = kit.stands('shoves', raw) * (1 - mood.down), sleeps = kit.stands('sleeps', raw), leans = kit.stands('leans', raw), down = mood.down, w1 = kit.wears('braced', raw), w2 = kit.wears('braced_2', raw);
    if (max(w1, w2) > .2) which = w2 > w1 ? 2 : 1;
    const blow = min(1, max(0, attack)) * (1 - min(1, 3 * shoves)), flees = max(0, mood.flees), out = max(0, -mood.flees), lens = lensOf(kit, TURN, raw), off = max(sleeps, down), h = heave(raw * 1000), revs = max(first, second, leans * .8, shoves * (.4 + .6 * h), blow, flees, out);
    if (hit > .5 && wasHit <= .5) { struck = time; breaks = (breaks + 1) % 2; }
    wasHit = hit;
    if (ran > .5 && flees < .4) stops = time;
    ran = flees;
    const halts = rings(time - stops, 1.5, 3.4), caged = max(penned, shoves);

    // It idles, and all of it shakes; the harder it runs, the finer.
    const shakes = (1 - off) * (.22 + .5 * revs) * sin(t * (26 + 30 * revs)) + (1 - off) * .3 * sin(t * 3.1), nose = dips.to(3.2 * first + 1.4 * second - 5 * blow - 4 * leans - 3 * shoves * h + 3 * hit + 7 * out - 1.4 * flees, dt, 11, .6);
    const wedged = caged * (1 - .1 * h);
    // The whole of it, and the trailer on its pin: up in the air behind one that has run into something.
    all.position.set(-4 * leans * (.6 + .4 * sin(t * 2.2)) - 3 * h * shoves - 5 * halts, abs(shakes) * .5 + 6 * wedged, 0);
    all.rotation.set(.02 * shakes * revs, 0, .012 * nose + .13 * wedged - .05 * halts + .004 * shakes);
    box.at.rotation.set(0, folds.to(.05 * sin(t * .5) + .26 * caged + .2 * off - .1 * blow + .16 * second, dt, 6, .5), lifts.to(.03 * second + .36 * caged + .15 * halts + .2 * (which === 2 ? blow : .3 * blow) + .13 * leans, dt, 7, .55) + .003 * shakes);
    box.at.position.set(62 + 34 * abs(lifts.now), 24 + 13 * abs(lifts.now), 0);
    const yaw = mix(TURN, 1.32, lens * (1 - off)) - .1 * sleeps - .1 * flees - .3 * caged;
    stage.quaternion.copy(kit.body.quaternion).invert().multiply(Q.setFromEuler(E.set(.13, yaw, 0)));
    rolled += dt * (flees * 26 - out * 20 + 34 * max(second, leans, shoves * h) + 9 * blow);
    for (const { at, r } of spins) at.rotation.z = rolled * 13 / r;

    // Gone in its own smoke, and there again.
    const gone = blow > .03 && blow < .62 && time > 0 && wasBlow < blow ? 1 : 0; wasBlow = blow;
    all.visible = gone === 0;

    // Its lamps: full before it comes, one of them out for a moment when it is struck, both off while it sleeps.
    const full = max(first, blow * (which === 1 ? 1 : .6), .7 * second, .35), flick = time - struck < .7 && time > 0 ? (sin(time * 60) > .1 ? .15 : .7) : 1;
    eyes.forEach((e, k) => { bright[k] = (1 - off) * (.62 + .38 * full) * (k === breaks && time - struck < 1.1 && time > 0 ? .12 * flick : 1); e.on.visible = bright[k]! > .3; e.crack.visible = k === breaks && time - struck < 2.4 && time > 0; });
    small.visible = off < .5; tail.visible = off < .5; cabin.visible = max(off, caged) > .4;
    him.rotation.set(0, .12 * sin(t * .6) + .5 * lens, .03 * sin(t * 1.1)); him.position.y = 61 + .3 * shakes;
    beam.group.visible = bright[0]! > .3 && all.visible; beam.group.scale.set(.7 + .8 * full + .02 * sin(t * 40), 1, 1); beam.much.value = (.16 + .5 * max(first, which === 1 ? blow : 0)) * (1 - off);

    stage.updateMatrixWorld(true);
    lensward.set(0, 0, 1).applyQuaternion(Q.invert());
    // What glows round them is before all of its nose: a pane of light that steel stuck through had an edge there.
    light.begin();
    eyes.forEach((e, k) => { from.set(-76, 33, sides[k]! * 24.6).applyMatrix4(all.matrix); const on = all.visible ? bright[k]! : 0, big = 1 + .8 * first + 1.1 * (which === 1 ? blow : 0); from.addScaledVector(lensward, 7); light.put(k * 3 + 1, from.x, from.y, from.z, 13 * big, 1 * on, 0xfff6e0); from.addScaledVector(lensward, 42); light.put(k * 3, from.x, from.y, from.z, 30 * big, .46 * on, 0xffe2b0); light.put(k * 3 + 2, from.x, from.y, from.z, 60 * big, .1 * on * (.4 + full), 0xffd9a0, 0, 1.8); });
    from.set(4, 72, 24).applyMatrix4(all.matrix); light.put(6, from.x, from.y, from.z + 8, 40, .3 * max(off, caged), 0xffb765); light.none(7);
    light.end();

    // Black smoke out of both pipes, back over it; where it has just been; and grey from its tyres as they spin.
    air.begin();
    for (let k = 0; k < 26; k++) {
      const s = k % 2 === 0 ? 1 : -1, u = (t * (.34 + .16 * revs) + k / 26 + .03 * chance(k)) % 1; from.set(22, 107, s * 31).applyMatrix4(all.matrix);
      const w = 8 + 40 * u ** .7, blown = 86 * u ** 1.3 * (1 + 1.2 * flees - 2 * out), there = (1 - off * .9) * (.72 + .25 * revs) * smooth(u, 0, .05) * (1 - smooth(u, .5, 1));
      air.put(k, from.x + blown + 5 * sin(k * 7 + t * .7) * u, from.y + 1 + 26 * u - 30 * u * u + 9 * sin(k * 3.1) * u, from.z - 8 + 10 * sin(k * 5) * u, w, there, k % 3 === 0 ? 0x3a3a42 : k % 3 === 1 ? 0x24242a : 0x18181c, k * 1.7 + t * .3 * s);
    }
    for (let k = 0; k < 12; k++) { const u = (t * .16 + k / 12) % 1, a = k * 2.4; from.set(118 + 18 * cos(a) * .6, 30 + 30 * sin(a) * .8 + 12 * u, -14 + 20 * sin(a * 1.7)).applyMatrix4(all.matrix); air.put(26 + k, from.x + 10 * u, max(9, from.y), from.z - 20, 34 + 26 * u, (1 - off * .8) * .5 * smooth(u, 0, .2) * (1 - smooth(u, .6, 1)), k % 2 === 0 ? 0x2b2b32 : 0x1c1c21, a + t * .1); }
    const spinning = max(second, leans, shoves * h, .8 * out), hidden = max(gone, blow > 0 ? 1 - smooth(blow, .6, 1) : 0) * (time > 0 ? 1 : 0);
    for (let k = 0; k < 16; k++) {
      const u = (t * .9 + k / 16) % 1, a = k * 2.4;
      if (hidden > .02) air.put(38 + k, 6 + 84 * cos(a) * (.3 + .7 * chance(k, 3)), 42 + 40 * sin(a) * (.3 + .7 * chance(k, 4)), 60, 74 + 24 * chance(k, 5), .85 * hidden, k % 3 === 0 ? 0x2a2a30 : 0x15151a, a + t);
      else { from.set(k % 2 === 0 ? -45.6 : 60, 4, 30).applyMatrix4(all.matrix); air.put(38 + k, from.x + 40 * u + 6 * sin(k * 5), 5 + 15 * u * chance(k, 6), from.z + 6, 11 + 22 * u, .34 * spinning * smooth(u, 0, .1) * (1 - u), 0x8f959c, a + t); }
    }
    // Something moves about him in there.
    for (let k = 0; k < 3; k++) { from.set(-3, 66 + 5 * sin(t * .5 + k * 2), 9 + 9 * cos(t * .37 + k * 2.1)).applyMatrix4(all.matrix); air.put(54 + k, from.x, from.y, from.z, 13 + 3 * sin(t + k), all.visible ? .3 : 0, 0x9aa6a4, t * .4 + k * 2); }
    air.end();
  });
};
const LIT = coat(0xfff4d8, 0, 1), LIT_WARM = coat(0xffc27a, 0, .95), Q = new THREE.Quaternion(), E = new THREE.Euler();
/** The bumper: thick plate, bent at its ends, bowed and dented. */
function dented(): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(5, 17, 68, 2, 12, 44), p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), end = max(0, abs(z) - 25), hits = 2.2 * exp(-(((z - 14) / 7) ** 2) - ((y + 3) / 6) ** 2) + 1.6 * exp(-(((z + 21) / 6) ** 2) - ((y - 3) / 7) ** 2); p.setXYZ(i, x + .1 * end * end + hits - (abs(y) < 7 ? .7 : 0), y - (y < 0 ? .06 * end : 0), z); }
  g.computeVertexNormals();
  return g;
}
/** Light one sees in the air before its lamps: two long cones, soft at their edges, that fade. How much of it there is stands in its alpha: the stage's canvas lies over the page, and light that says it is all there is black on it (filmed 2026-12-24). */
function beams(on: Piece): { readonly group: THREE.Group; readonly much: { value: number } } {
  const group = new THREE.Group(), much = { value: .2 }, material = new THREE.ShaderMaterial({
    uniforms: { much }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 vLooks; varying float vAlong; void main() { vLooks = normalMatrix * normal; vAlong = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float much; varying vec3 vLooks; varying float vAlong; void main() { float soft = pow(abs(normalize(vLooks).z), 2.2); gl_FragColor = vec4(1., .86, .62, soft * pow(vAlong, 2.) * much); }',
  });
  for (const s of sides) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(7, 24, 64, 26, 1, true).translate(0, -32, 0).rotateZ(-PI / 2 + .05), material);
    m.position.set(0, 0, s * 24.6); m.getVertexPosition = (_i, v) => v.set(0, 0, 0); m.renderOrder = 3; m.frustumCulled = false;
    group.add(m);
  }
  group.position.set(-73, 33, 0);
  on.add(group);
  return { group, much };
}
