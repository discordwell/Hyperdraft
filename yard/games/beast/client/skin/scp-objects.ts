import * as THREE from "three";
import { Piece, blue, coat, cream, grape, ink, pool, sides, slate, steel, white, type Point } from "./kit.ts";
import type { Its, Trophy } from "./trophies.ts";
import { cut, disc, outlined, placed, post, pressed, tube } from "./shapes.ts";

// Nine of the trophies that are SCPs (the owner, 2026-12-25: "also for artifacts it would be cool to make some of them SCPs!"),
// each as its page describes it, in the hand of the trophies beside it (trophies.ts). A build is made once; its `move`
// moves its own parts (trophies.ts `Its`). (0, 0) is its picture.

const { PI, sin, cos } = Math;
const TAU = PI * 2;

const gold = coat(0xffc13b, .22, .26), red = coat(0xe23b3b, 0, .16), card = coat(0xcf9d63, 0, .08), black = coat(0x1b2233, .2, .04), pale = coat(0xf4f6fb, 0, .3);
const wool = coat(0xc9a36c, -.7, .09), seam = coat(0x846238, -.7, .03), lining = coat(0x120f16, -.9, 0), dull = coat(0x8d7a52, .5, .06);
const brass = coat(0xc99a3e, .42, .1), bright = coat(0xf0c566, .4, .16);
const NESTED = [coat(0x8a6526, .42, .04), coat(0x553c16, .4, .02), coat(0x2a1d0c, .3, 0)] as const;

const eased = (t: number, from: number, to: number): number => {
  const u = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return u * u * (3 - 2 * u);
};
/** How it moves, its rest gone into and out of slowly, for it stands still between one and the next. */
const moves = (its: Its, by: (rest: number, work: number) => void): void => its.move((rest, work) => by(eased(rest, 0, 1), work));
/** Up from 0 to 1 and down again between two moments. */
const swell = (t: number, from: number, to: number): number => sin(PI * eased(t, from, to));
/** Out over the first of two spans, there between them, and back over the second. */
const out = (t: number, from: number, there: number, leaves: number, back: number): number => eased(t, from, there) - eased(t, leaves, back);

/** A shape whose faces are each flat, as the kit takes one. */
const faceted = (g: THREE.BufferGeometry): THREE.BufferGeometry => g.setIndex(Array.from({ length: g.getAttribute("position").count }, (_, k) => k));
/** A sheet of card or metal with a hole or more in it. */
const plate = (outline: readonly THREE.Vector2[], holes: readonly THREE.Path[], thick: number, bevel = .5): THREE.BufferGeometry => {
  const flat = new THREE.Shape([...outline]);
  flat.holes.push(...holes);
  const g = new THREE.ExtrudeGeometry(flat, { depth: thick - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 30 }).translate(0, 0, bevel - thick / 2);
  return faceted(g);
};
const hole = (x: number, y: number, r: number): THREE.Path => new THREE.Path().absarc(x, y, r, 0, TAU, true);

// ---- SCP-184 -----------------------------------------------------------------------------------------------------------
/** The middles of a dodecahedron's faces, one of them straight down, and its corners. */
const FACES: readonly THREE.Vector3[] = [new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, -1, 0), ...sides.flatMap((up) => Array.from({ length: 5 }, (_, k) => {
  const a = k * TAU / 5 + (up < 0 ? PI / 5 : 0), r = 2 / Math.sqrt(5);
  return new THREE.Vector3(sin(a) * r, up / Math.sqrt(5), cos(a) * r);
}))];
const CORNERS: readonly THREE.Vector3[] = FACES.flatMap((a, i) => FACES.flatMap((b, j) => FACES.flatMap((c, k) => (i < j && j < k && a.dot(b) > .4 && b.dot(c) > .4 && a.dot(c) > .4 ? [a.clone().add(b).add(c).normalize()] : []))));
/** Its twelve faces as plates with a round hole each, its corners `size` from its middle. */
const twelve = (p: Piece, color: number, size: number, open: number, thick: number, rim?: number): void => {
  for (const n of FACES) {
    const five = [...CORNERS].sort((a, b) => b.dot(n) - a.dot(n)).slice(0, 5), up = five[0]!.clone().addScaledVector(n, -five[0]!.dot(n)).normalize(), across = new THREE.Vector3().crossVectors(up, n);
    const round = five.map((v) => new THREE.Vector2(v.dot(across), v.dot(up)).multiplyScalar(size)).sort((a, b) => Math.atan2(a.y, a.x) - Math.atan2(b.y, b.x));
    const at = new THREE.Matrix4().makeBasis(across, up, n).setPosition(n.clone().multiplyScalar(five[0]!.dot(n) * size - thick / 2));
    p.shape(color, plate(round, [hole(0, 0, size * open)], thick, thick * .16).applyMatrix4(at), 0, 0, 0);
    if (rim !== undefined) p.shape(rim, new THREE.TorusGeometry(size * open * 1.08, size * .03, 8, 36).translate(0, 0, thick / 2).applyMatrix4(at), 0, 0, 0);
  }
};
const architect = (p: Piece, its: Its): void => {
  const outer = its.joint(0, 0, 0), inner = NESTED.map((color, k) => { const it = its.joint(0, 0, 0); twelve(it, color, 50 * .7 ** (k + 1), .3, 3 - k * .7); return it; });
  twelve(outer, brass, 50, .29, 4.4, bright);
  for (const v of CORNERS) outer.shape(bright, new THREE.SphereGeometry(5.6, 20, 14).translate(v.x * 52, v.y * 52, v.z * 52), 0, 0, 0);
  p.ball(lining, 0, 0, 0, 8);
  moves(its, (rest, work) => {
    // A fifth of a turn has it stand as it stood.
    outer.rotation.y = eased(work, .1, .5) * TAU / 5;
    inner.forEach((it, k) => {
      it.rotation.y = (k % 2 === 0 ? -1 : 1) * (rest + eased(work, .1, .9)) * TAU / 5;
      it.scale.setScalar(1 - (.16 + k * .1) * out(work, .25, .5, .75, 1));
    });
  });
};

// ---- SCP-262 -----------------------------------------------------------------------------------------------------------
const SKIN = coat(0xffc699, 0, .1), DARK = coat(0x8a5636, 0, .06), OLIVE = coat(0xd49b6b, 0, .08), scales = coat(0x4f9a5a, .1, .08), under = coat(0xb7cf8a, 0, .1), tiger = coat(0xf08c2c, -.2, .1), stripe = coat(0x2b1a14, -.2, 0), pads = coat(0xf4a5b4, 0, .12), carved = coat(0xb77a42, -.1, .06), grain = coat(0x7d4f28, -.1, .02);
/** A hand at the end of an arm that comes along z: its palm to us, its fingers up. */
const palm = (p: Piece, color: number, z: number, size: number, of: "hand" | "scaled" | "paw" | "carved"): void => {
  const s = size;
  if (of === "paw") {
    p.ball(color, 0, 0, z, 11 * s, 10.4 * s, 6 * s);
    for (const [x, y] of [[-7.6, 6], [-2.8, 9.6], [2.8, 9.6], [7.6, 6]] as const) { p.ball(color, x * s, y * s, z + s, 4 * s, 4.4 * s, 4.6 * s); p.ball(pads, x * s, (y + .6) * s, z + 4.6 * s, 2.1 * s, 2.5 * s, 1.6 * s); p.tuft(white, x * s, (y + 5) * s, z + 2 * s, 1.1 * s, 4 * s, 0); }
    p.ball(pads, 0, -2 * s, z + 4.6 * s, 5.4 * s, 4 * s, 2.4 * s);
    return;
  }
  const inside = of === "scaled" ? under : color;
  p.box(color, 0, 0, z, 15 * s, 14 * s, 6 * s); p.ball(inside, 0, 0, z + 2.4 * s, 6.4 * s, 6.2 * s, 2 * s);
  for (const [x, long, lean] of [[-6, 11, .16], [-2, 14, .04], [2.2, 13, -.06], [6.2, 10, -.2]] as const) {
    const at = [x * s, 6 * s, z] as const, to = [(x - sin(lean) * long) * s, (6 + long) * s, z + s] as const;
    p.cord(color, 2.1 * s, [at[0], at[1], at[2]], [(at[0] + to[0]) / 2, (at[1] + to[1]) / 2, z + .8 * s], [to[0], to[1], to[2]]); p.ball(color, to[0], to[1], to[2], 2.1 * s);
    if (of === "scaled") p.tuft(cream, to[0], to[1] + 2.6 * s, to[2], 1.4 * s, 5 * s, 0);
    if (of === "carved") p.ball(grain, (at[0] + to[0]) / 2, (at[1] + to[1]) / 2, z + 1.4 * s, 2.5 * s, .7 * s, 2.4 * s);
  }
  p.cord(color, 2.4 * s, [-6 * s, -3 * s, z], [-11 * s, 1 * s, z + s], [-13 * s, 6 * s, z + 2 * s]); p.ball(color, -13 * s, 6 * s, z + 2 * s, 2.4 * s);
};
const coatOfArms = (p: Piece, its: Its): void => {
  // The cloth from the collar to the hem, open in front as far as `gap` to each side, and its lining inside it.
  const gap = .62, outside = [[33, -50], [31, -30], [27, -8], [26, 8], [27.4, 22], [26, 31], [19, 37], [11.4, 40]] as const;
  const round = (outline: readonly (readonly [number, number])[], inside: boolean): THREE.BufferGeometry =>
    new THREE.LatheGeometry((inside ? [...outline].reverse() : outline).map(([r, y]) => new THREE.Vector2(inside ? r - 1.6 : r, y)), 48, gap, TAU - gap * 2).scale(1, 1, .66);
  p.shape(wool, round(outside, false), 0, 0, 0); p.shape(lining, round(outside, true), 0, 0, 0);
  // Down each edge it is folded back, with its row of buttons; the collar stands up round nobody's neck.
  for (const side of sides) {
    const edge = outside.map(([r, y]) => [sin(gap) * r * side, y, cos(gap) * r * .66] as const);
    p.shape(wool, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge.map(([x, y, z]) => new THREE.Vector3(x + side * 1.6, y, z))), 30, 3.2, 10), 0, 0, 0);
    p.shape(seam, pressed(cut([0, 0], [side * 13, 10], [side * 9, 17], [side * 12, 22], [side * 3, 24]), 2.4, .8).rotateY(side * .5), side * 15.4, 12, 15.6);
    for (const y of [4, -10, -24]) p.ball(dull, side * (22.4 + (4 - y) * .07), y, 19 + (4 - y) * .1, 3.1, 3.1, 1.8);
    p.box(seam, side * 27, -20, 9.6, 12, 4, 3, side * -.06);
    // An empty sleeve, its cuff open.
    p.cord(wool, 8.2, [side * 26, 27, 0], [side * 35, 18, 1], [side * 38, 0, 3], [side * 38.6, -16, 5]); p.ball(wool, side * 26.6, 27.4, 0, 9, 8, 9);
    p.shape(seam, new THREE.CylinderGeometry(9, 9.2, 5, 24), side * 38.6, -15, 5); p.shape(lining, new THREE.CylinderGeometry(7.6, 7.6, 1, 24), side * 38.7, -17.4, 5);
  }
  p.shape(seam, new THREE.LatheGeometry([[13, 36], [16.4, 40], [18.4, 46], [16.6, 47.4], [13, 43], [10.4, 37]].map(([r, y]) => new THREE.Vector2(r!, y!)), 36, gap, TAU - gap * 2).scale(1, 1, .76), 0, 0, -1);
  // Out of the black, each from its own place, to its own length.
  const ARMS = [
    { at: [-2, 20, -12], to: [-21, 12, 36], color: SKIN, of: "hand", size: .92, thick: 4 }, { at: [3, 16, -12], to: [23, 9, 42], color: DARK, of: "hand", size: 1.02, thick: 4.4 },
    { at: [-3, 0, -12], to: [-27, -4, 44], color: scales, of: "scaled", size: .96, thick: 4.6 }, { at: [3, -8, -12], to: [25, -7, 40], color: tiger, of: "paw", size: 1.08, thick: 6 },
    { at: [-2, -24, -12], to: [-19, -10, 38], color: carved, of: "carved", size: .92, thick: 4 }, { at: [2, -30, -12], to: [15, -12, 42], color: OLIVE, of: "hand", size: .84, thick: 3.6 },
  ] as const;
  const arms = ARMS.map(({ at, to, color, of, size, thick }) => {
    const arm = its.joint(at[0], at[1], at[2]), [x, y, z] = to;
    arm.cord(color, thick, [0, 0, 0], [x * .3, y * .3 - 2, z * .55], [x * .75, y * .6 - 5, z * .9], [x, y - 7 * size, z - 1]);
    if (of === "paw") for (const t of [.5, .66, .82]) arm.shape(stripe, new THREE.TorusGeometry(thick * .98, .9, 6, 20).rotateY(.5), x * t * .9, y * t - 4, z * (t * .5 + .46));
    if (of === "scaled") for (let k = 0; k < 5; k++) arm.ball(under, x * (.4 + k * .11), (y - 4) * (.4 + k * .11) - 2.4, z * (.72 + k * .06) + thick * .8, 1.7, 1.1, .8);
    if (of === "carved") for (const t of [.55, .8]) arm.shape(grain, new THREE.TorusGeometry(thick * 1.05, .7, 6, 20).rotateY(-.6), x * t, y * t - 4.4, z * (t * .4 + .56));
    const hand = its.joint(x, y, z, arm);
    palm(hand, color, 0, size, of);
    return { arm, hand };
  });
  moves(its, (rest, work) => {
    const push = out(work, .08, .36, .66, 1), shove = .1 * swell(work, .36, .66);
    arms.forEach(({ arm, hand }, k) => {
      const a = rest * TAU + k * 1.9;
      arm.rotation.set(.05 * sin(a), .06 * cos(a) * (1 - push), 0);
      arm.scale.set(1, 1, 1 + (.22 + shove) * push);
      // They hang from the wrist, and the first of them feels for a button; at work every palm is flat.
      hand.rotation.set((k === 0 ? .34 + .1 * sin(a * 3) : .22 + .08 * sin(a)) * (1 - push), 0, [.5, -.34, .3, -.24, .16, -.5][k]! * (1 - push));
      hand.scale.z = 1 / arm.scale.z;
    });
  });
};

// ---- SCP-2980 ----------------------------------------------------------------------------------------------------------
const devil = coat(0xc22f2a, -.2, .12), shade = coat(0x8c1d20, -.2, .08), horn = coat(0xb89474, .05, .06), ember = coat(0xff4a3a, 0, .95), glassy = coat(0xffb3a0, 0, .5), plug = coat(0xd9282f, .05, .2), leather = coat(0x241d2c, 0, .04), paper = coat(0xf3e6c8, 0, .2);
const nightlight = (p: Piece, its: Its): void => {
  // Him, behind it and not much bigger: broad, his horns curled, his spectacles on his nose, at his book.
  p.ball(devil, 8, -20, -22, 37, 24, 18); p.ball(devil, 8, -4, -20, 15, 12, 13);
  for (const side of sides) p.ball(devil, 8 + side * 27, -10, -20, 13, 12, 13);
  const head = its.joint(8, 12, -14);
  head.ball(devil, 0, 4, 0, 18, 19, 17); head.ball(devil, 0, -7, 5, 14.6, 10, 13);
  for (const side of sides) {
    head.cord(horn, 5, [side * 11, 17, 0], [side * 22, 25, -1], [side * 31, 19, 1], [side * 29, 8, 5]); head.cord(horn, 3.6, [side * 30, 14, 3], [side * 29, 7, 5], [side * 23, 5, 8]); head.ball(horn, side * 22.6, 5, 8.2, 2.6);
    head.tuft(devil, side * 20, 2, 0, 5, 16, side * -1.3);
    head.ball(white, side * 7, 4, 15, 4.6, 5, 2.6); head.ball(ink, side * 6.4, 2, 17.4, 1.9, 2.3, 1.2);
    head.ring(gold, side * 7.2, 3.6, 18.6, 6.8, 1.05);
    head.cord(shade, 2, [side * 2.6, 12.6, 15.6], [side * 8, 13, 15.2], [side * 13, 16, 11.4]);
    head.cord(gold, .8, [side * 13.8, 4, 18], [side * 18, 5, 8]);
  }
  head.cord(gold, .9, [-1.4, 4, 19], [0, 5, 19.6], [1.4, 4, 19]); head.ball(shade, 0, -1.6, 18, 4.4, 3.4, 3.6); head.cord(ink, .8, [-6, -9.6, 17.4], [0, -11.4, 18.4], [6, -9.6, 17.4]); head.tuft(horn, 0, -19, 12, 4.4, 13, PI);
  // The book, open toward him, and a page of it that turns.
  const book = its.joint(27, -19, 6), page = its.joint(0, 0, .8, book);
  for (const side of sides) { book.shape(leather, new THREE.BoxGeometry(23, 30, 2).translate(side * 11.5, 0, 0).rotateY(side * .34), 0, 0, 0); book.shape(paper, new THREE.BoxGeometry(21, 27, 2.4).translate(side * 10.6, 0, -2).rotateY(side * .34), 0, 0, 0); }
  book.shape(leather, new THREE.CylinderGeometry(1.6, 1.6, 30, 12), 0, 0, 1); book.shape(gold, pressed(cut([0, 6], [2, 1.8], [6, 1.4], [3, -1.4], [4, -6], [0, -3.4], [-4, -6], [-3, -1.4], [-6, 1.4], [-2, 1.8]), 1, .3).rotateY(.34), 11.4, 1, -2.4);
  book.rotation.set(.12, -.2, -.05);
  page.shape(paper, new THREE.BoxGeometry(20, 26, .7).translate(10, 0, -3.6), 0, 0, 0);
  for (const [x, y, z, a] of [[8, -24, 8, 0], [47, -21, 5, 0]] as const) { p.ball(devil, x, y, z, 7, 7.6, 6); for (let k = 0; k < 3; k++) { p.ball(devil, x + (x < 20 ? 5 : -5), y + 5 - k * 4.4, z + 5, 4.6, 2.1, 2.4, a); p.ball(horn, x + (x < 20 ? 9 : -9), y + 5 - k * 4.4, z + 5.6, 1.6, 1.2, 1.2); } }
  // The light in front: a clear bulb on a red plug with a plain happy face.
  const lamp = its.joint(-25, -20, 24), burns = its.joint(0, 20, 0, lamp);
  lamp.shape(plug, new THREE.CylinderGeometry(17, 18.6, 25, 40), 0, -16, 0); lamp.shape(plug, new THREE.SphereGeometry(1, 36, 12, 0, TAU, 0, PI / 2).scale(17, 5, 17), 0, -3.6, 0); lamp.ring(gold, 0, 1, 0, 11, 1.8, PI / 2);
  disc(lamp, gold, 0, -16, 17.4, 9.4, 2.4); for (const side of sides) lamp.ball(ink, side * 3.2, -13.6, 19, 1.3, 1.9, 1); lamp.cord(ink, .95, [-5, -17.4, 19], [-2.6, -20.4, 19.2], [2.6, -20.4, 19.2], [5, -17.4, 19]);
  lamp.box(black, 14.4, -20, 12, 4, 7, 4); lamp.box(steel, 15, -18.6, 13.6, 2, 3, 2.4);
  burns.ball(ember, 0, 0, 0, 13, 15, 13); burns.ball(glassy, 0, -1, 0, 7, 9, 13.4);
  lamp.shape(ember, new THREE.LatheGeometry([[10, 1], [11, 5], [16.4, 13], [17, 21], [13.6, 30], [7, 35], [0, 36.4]].map(([r, y]) => new THREE.Vector2(r!, y!)), 40), 0, 0, 0);
  lamp.ball(white, -7, 27, 12.4, 2.6, 5, 1.6, .5);
  moves(its, (rest, work) => {
    burns.scale.setScalar(1 + .06 * sin(rest * TAU));
    head.rotation.set(.16 - .06 * sin(rest * TAU) - .1 * swell(work, 0, 1), .22, .02 * sin(rest * TAU));
    // From his right to his left, and the one that is then on top lies where this one lay.
    page.rotation.y = work <= 0 || work >= 1 ? .34 : .34 - eased(work, .15, .8) * (PI + .68);
  });
};

// ---- SCP-4602 ----------------------------------------------------------------------------------------------------------
const china = coat(0xfffaf0, .12, .24), scarlet = coat(0xd8262c, .1, .2), throat = coat(0x4a0f1c, 0, .06), note = coat(0x86c98a, 0, .16), bill = coat(0x4e9a5c, 0, .1);
const moneyCat = (p: Piece, its: Its): void => {
  const cat = its.joint(0, -48, 0), body = its.joint(0, 0, 0, cat), head = its.joint(0, 60, 2, body);
  body.shape(china, new THREE.LatheGeometry([[0, 0], [26, 0], [32, 4], [34, 14], [31, 28], [24, 42], [17, 50], [0, 54]].map(([r, y]) => new THREE.Vector2(r!, y!)), 48).scale(1, 1, .86), 0, 0, 0);
  for (const side of sides) { body.ball(china, side * 19, 5, 21, 11, 7, 12); for (const x of [-3.4, 0, 3.4]) body.cord(ink, .6, [side * 19 + x, 6.4, 32.2], [side * 19 + x, 3.4, 32.6]); }
  // Its collar and bell, and the gold coin it holds before it.
  body.shape(scarlet, new THREE.TorusGeometry(18.4, 3, 10, 40).rotateX(PI / 2).scale(1, 1, .92), 0, 45, 1); body.ball(gold, 0, 41, 18, 4.6); body.box(ink, 0, 39.4, 22, 5, .9, 1);
  body.shape(gold, new THREE.CylinderGeometry(1, 1, 1, 40).rotateX(PI / 2).scale(12, 16, 4), 1, 20, 28.4); body.shape(bright, new THREE.TorusGeometry(1, .1, 8, 40).scale(10.4, 14.2, 12), 1, 20, 30.6); body.box(brass, 1, 20, 30.6, 3, 15, 1.6); for (const y of [15, 25]) body.box(brass, 1, y, 30.6, 9, 2.4, 1.6);
  body.ball(china, 22, 24, 21, 9, 8, 8); body.cord(china, 7, [25, 36, 4], [28, 28, 12], [22, 24, 20]);
  head.shape(china, new THREE.SphereGeometry(1, 40, 28).scale(27, 23, 22), 0, 0, 0);
  for (const side of sides) {
    head.shape(china, new THREE.ConeGeometry(9.4, 17, 4).rotateY(PI / 4).scale(1, 1, .6), side * 17, 21, 0, side * -.34); head.shape(scarlet, new THREE.ConeGeometry(6, 12, 4).rotateY(PI / 4).scale(1, 1, .5), side * 17, 20.4, 3, side * -.34);
    head.cord(ink, 1.5, [side * 6, 3.4, 20.6], [side * 10.4, 6.6, 19.6], [side * 15, 3, 18]);
    head.ball(coat(0xf7a1a6, 0, .2), side * 16.6, -4.4, 16.4, 4, 2.6, 2);
    for (const up of [0, 1]) head.cord(ink, .55, [side * 15, -3 - up * 4, 17.6], [side * 27, -1 - up * 6, 15]);
  }
  head.ball(scarlet, 0, 0, 22, 2.7, 1.9, 1.6);
  // Shut, its mouth is a line; it opens as wide as its face.
  const mouth = its.joint(0, -6.6, 16.4, head), smile = its.joint(0, 0, 0, head);
  mouth.ball(throat, 0, 0, 0, 14, 11, 6.4); for (const side of sides) for (const up of sides) mouth.tuft(white, side * 7, up * 7.4, 5, 1.7, 6, up > 0 ? PI : 0); mouth.ball(red, 0, -5, 3, 7, 4, 4);
  smile.cord(ink, 1.1, [-6, -5, 20.6], [-3, -7.4, 21], [0, -4.4, 21.8], [3, -7.4, 21], [6, -5, 20.6]);
  // The paw it beckons with, on its pin.
  const paw = its.joint(-28, 38, 2, body);
  paw.shape(gold, new THREE.CylinderGeometry(3.4, 3.4, 9, 20).rotateZ(PI / 2), -5, 0, 0); paw.cord(china, 7.4, [0, 0, 0], [-1, 16, 3], [0, 29, 6]); paw.ball(china, 0, 31, 8, 9, 9.4, 8.4); for (const x of [-3.2, 0, 3.2]) paw.cord(ink, .6, [x, 33, 16.2], [x, 29.6, 16.6]); paw.shape(scarlet, new THREE.TorusGeometry(7.6, 1.5, 8, 24).rotateX(PI / 2 + .1), -.4, 20, 4);
  // What it is given, and what it gives for it.
  const money = its.joint(0, 0, 0), slip = its.joint(31, -46, 25);
  money.box(bill, 0, 0, 0, 26, 14, 1.6); money.box(note, 0, 0, .6, 22, 10.4, 1.4); disc(money, bill, 0, 0, 1.6, 3.4, .8);
  slip.shape(white, pressed(cut([-7, -13], [-3.5, -11], [0, -13], [3.5, -11], [7, -13], [7, 13], [-7, 13]), 1, .3).rotateX(-PI / 2 + .1), 0, 0, 0); for (let k = 0; k < 4; k++) slip.shape(slate, new THREE.BoxGeometry(k === 3 ? 5 : 9.6, .8, 1.5), k === 3 ? 2 : 0, .9 - k * .5 + .4, -8 + k * 5);
  slip.rotation.y = -.24;
  moves(its, (rest, work) => {
    const wide = out(work, .12, .3, .46, .54);
    cat.rotation.z = .07 * sin(rest * TAU) * (1 - swell(work, 0, 1));
    paw.rotation.x = .3 * (1 - cos(rest * TAU * 2)) + eased(work, 0, .85) * TAU * 3;
    mouth.scale.set(.4 + .8 * wide, Math.max(.02, 1.1 * wide), .6 + .5 * wide); mouth.visible = wide > .01; smile.visible = !mouth.visible;
    head.rotation.x = -.16 * wide;
    const comes = work <= 0 ? 1 : eased(work, .12, .46);
    // Out of sight it is in its mouth, where it makes the picture no wider.
    money.visible = comes > 0 && comes < 1; money.position.set(52 * (1 - comes), 20 - 13 * comes + 14 * sin(PI * comes), 48 - 22 * comes); money.rotation.set(.3, 0, .5 - comes * .5); money.scale.setScalar(1 - .5 * comes ** 4);
    // The slip that lay there is gone as the next comes out from under it.
    const gives = eased(work, .62, .92);
    slip.position.z = 25 - (work > .5 && work < 1 ? (1 - gives) * 30 : 0); slip.position.x = 31 - (work > .5 && work < 1 ? (1 - gives) * 14 : 0) + 40 * eased(work, .3, .5) * (work <= .5 ? 1 : 0); slip.visible = !(work > .42 && work <= .56);
  });
};

// ---- SCP-649 -----------------------------------------------------------------------------------------------------------
const board = coat(0xe9e4d8, -.3, .1), inside = coat(0xc9bfa9, -.3, .06), frost = coat(0x4fa9e0, 0, .3), ice = coat(0xa9e6fb, .1, .5), snow = coat(0xffffff, -.2, .5), stick = coat(0xe6c288, -.2, .1), strike = coat(0x5b4a49, -.6, .02);
/** A snow crystal, its face to us. */
const crystal = (p: Piece, color: number, x: number, y: number, z: number, r: number, wire: number): void => {
  for (let k = 0; k < 6; k++) { const a = k * PI / 3, tip = [x + sin(a) * r, y + cos(a) * r] as const; p.box(color, x + sin(a) * r / 2, y + cos(a) * r / 2, z, wire, r, 1.2, -a); if (r > 6) for (const side of sides) p.box(color, x + sin(a) * r * .7 + sin(a + side * .9) * r * .17, y + cos(a) * r * .7 + cos(a + side * .9) * r * .17, z, wire * .8, r * .36, 1.2, -a - side * .9); p.ball(color, tip[0], tip[1], z, wire * .55, wire * .55, .6); }
};
const matchbox = (p: Piece, its: Its): void => {
  // The cover, a rubbing strip along its lower edge, and the tray slid half out of it, matches lying in it.
  p.box(board, -20, -14, 0, 58, 52, 22); p.shape(strike, new THREE.BoxGeometry(56, 1.6, 15), -20, -40.2, 0); p.shape(inside, new THREE.BoxGeometry(1.2, 46, 17), 9, -14, 0);
  crystal(p, frost, -20, -14, 11.4, 21, 3.4);
  for (const [y, h] of [[-37, 2.6], [9, 2.6]] as const) p.box(inside, 23, y, 0, 46, h, 18);
  p.box(inside, 23, -14, -8, 46, 46, 2.4); p.box(inside, 45, -14, 0, 2.6, 48, 18);
  for (let k = 0; k < 6; k++) { p.box(stick, 14, -33 + k * 7.6, 2 + (k % 2) * 2.4, 46, 3, 3, (k % 3 - 1) * .02); p.ball(red, 38, -33 + k * 7.6, 2 + (k % 2) * 2.4, 4.4, 3.1, 3.1); }
  // Snow that has gathered in the tray and along the edges.
  for (const [x, y, z, w, h] of [[-32, 13, 2, 15, 3], [-14, 13.4, 3, 11, 4], [2, 12.8, 0, 8, 2.8], [24, 11.4, 2, 9, 3], [42, 11.4, 1, 6, 3.4], [33, -34.6, 6, 11, 3.4], [22, -35, 6, 7, 2.4], [47, -38, 4, 7, 3]] as const) p.ball(snow, x, y, z, w, h, 8);
  // The one that stands out of it, struck.
  const match = its.joint(21, -4, 12);
  match.box(stick, 0, 22, 0, 4, 52, 4); match.ball(ice, 0, 50, 0, 7.6, 8.4, 7.4); for (const [x, y, z, r] of [[-5, 46, 3, 3.6], [5, 45, 3, 4], [3, 56, 2, 4], [-4, 55, -1, 3.6], [0, 43, 4, 3.4]] as const) match.ball(ice, x, y, z, r); match.shape(ice, new THREE.ConeGeometry(2.2, 9, 8).rotateZ(PI), -4.4, 38, 2); match.shape(ice, new THREE.ConeGeometry(1.7, 7, 8).rotateZ(PI), 3.6, 38, 3); match.ball(snow, -2, 54, 5, 3.4, 2.4, 2);
  const flakes = Array.from({ length: 9 }, (_, k) => { const it = its.joint(0, 0, 0); if (k % 3 === 0) crystal(it, snow, 0, 0, 0, 5.6, 1.5); else it.ball(snow, 0, 0, 0, 1.6 + (k % 3) * .7); return it; });
  moves(its, (rest, work) => {
    const back = out(work, 0, .2, .5, .8);
    match.rotation.z = -.36 - .34 * back + .9 * swell(work, .16, .4); match.position.y = -4 - 6 * swell(work, .16, .4);
    const lean = match.rotation.z, x0 = match.position.x - sin(lean) * 52, y0 = match.position.y + cos(lean) * 52, blows = swell(work, .26, 1);
    flakes.forEach((it, k) => {
      const t = (rest + k / 9) % 1, a = k * 2.4;
      // They come off it and drift down; as it is struck they go straight out to the side.
      const drift: Point = [x0 - 6 - t * (20 + 10 * (k % 3)), y0 + 9 * sin(a) + 8 - 26 * t * t, 8 + 6 * cos(a)];
      it.position.set(drift[0] - 34 * blows * (.4 + (k % 4) * .22), drift[1] + blows * 12 * sin(a), drift[2]);
      it.scale.setScalar(sin(PI * Math.min(1, t * 1.04)) ** .5 * (1 + .7 * blows)); it.rotation.z = a + rest * TAU;
    });
  });
};

// ---- SCP-465 -----------------------------------------------------------------------------------------------------------
const printed = coat(0xd9a552, -.3, .08), rust = coat(0xd8682a, -.3, .1), mustard = coat(0xf2c23c, -.3, .14), umber = coat(0x7a4526, -.3, .04), label = coat(0xf3ead2, -.3, .16), hollow = coat(0x2a1a12, -.8, 0), mirror = coat(0xcfe3ee, .55, .3);
const partyBox = (p: Piece, its: Its): void => {
  const confetti = (on: Piece, wide: number, high: number, z: number, many: number, from: number): void => { for (let k = 0; k < many; k++) { const c = [rust, umber, mustard][k % 3]!, x = ((k * .618 + from) % 1 - .5) * wide * .94, y = ((k * .377 + from) % 1 - .5) * high * .74; if (k % 2 === 0) disc(on, c, x, y, z, 3.1, .8); else on.shape(c, new THREE.BoxGeometry(7, 2.8, .8), x, y, z, k * 1.3); } };
  p.box(printed, 0, -31, 0, 104, 28, 62); p.shape(hollow, new THREE.BoxGeometry(97, 1, 55), 0, -16.8, 0); confetti(p, 104, 28, 31, 22, .1);
  { const end = its.joint(52, -31, 0); end.rotation.y = PI / 2; confetti(end, 62, 28, 0, 13, .35); const other = its.joint(-52, -31, 0); other.rotation.y = -PI / 2; confetti(other, 62, 28, 0, 13, .6); }
  // The lid turns on its back edge; its label is blank.
  const lid = its.joint(0, -17, -31), on = its.joint(0, 0, 34, lid);
  on.box(printed, 0, 6, 0, 110, 13, 68); confetti(on, 110, 13, 34, 20, .3); on.shape(hollow, new THREE.BoxGeometry(103, .8, 61), 0, -.6, 0);
  for (const side of sides) { const end = its.joint(side * 55, 6, 0, on); end.rotation.y = side * PI / 2; confetti(end, 68, 13, 0, 10, .2); }
  p.box(label, -14, -31, 31, 40, 18, 1.6); p.shape(rust, new THREE.BoxGeometry(32, 1.2, .8), -14, -35, 32);
  // Who is in it: arms up, no faces; a table's leg, a mirror ball and a string of paper flags.
  const guests = its.joint(0, -20, 0);
  const ARMS = [[-37, 6, 34, .2, coat(0xffc699, 0, .1), rust], [-16, -6, 43, .06, coat(0x8a5636, 0, .06), mustard], [5, 8, 33, -.08, coat(0xd49b6b, 0, .08), pool], [41, 2, 40, -.2, coat(0xffc699, 0, .1), grape]] as const;
  const arms = ARMS.map(([x, z, long, lean, skin, sleeve]) => { const arm = its.joint(x, -4, z, guests); arm.cord(sleeve, 5, [0, 0, 0], [0, long * .56, 0]); arm.shape(sleeve, new THREE.CylinderGeometry(6.6, 5, 4, 20), 0, long * .56, 0); arm.cord(skin, 3.3, [0, long * .5, 0], [0, long, 0]); arm.ball(skin, 0, long + 4, 0, 5, 5.6, 3.6); for (let f = 0; f < 4; f++) arm.cord(skin, 1.4, [-3.6 + f * 2.4, long + 7, 0], [-4.8 + f * 3.2, long + 14, 0]); arm.cord(skin, 1.5, [4, long + 2, 0], [8, long + 6, 1]); return { arm, lean }; });
  const ball = its.joint(24, 17, 16, guests); ball.shape(mirror, faceted(new THREE.IcosahedronGeometry(12.4, 2)), 0, 0, 0);
  const strung = its.joint(0, 0, 0), line: Point[] = [[50, -14, 24], [55, -20, 34], [46, -31, 37], [30, -35, 37.4], [14, -27, 37], [8, -15, 32]];
  strung.cord(white, .8, ...line);
  const curve = new THREE.CatmullRomCurve3(line.map((v) => new THREE.Vector3(...v)));
  for (let k = 0; k < 6; k++) { const at = curve.getPoint(.12 + k * .165); strung.shape([rust, mustard, pool, red, mustard, rust][k]!, pressed(cut([-5, 0], [5, 0], [0, -11]), 1, .3), at.x, at.y, at.z + .6); }
  const leg = its.joint(50, 0, -8, guests); leg.cord(steel, 2.4, [-4, 0, 0], [12, 34, 6]); leg.ball(black, 12.6, 35.4, 6, 3.6);
  moves(its, (rest, work) => {
    const beat = Math.max(0, sin(rest * TAU * 2)) ** 2, up = out(work, .06, .26, .74, 1), bounce = .06 * swell(work, .24, .44);
    lid.rotation.x = -.98 - .05 * beat - (.5 + bounce) * up;
    guests.position.y = -20 + 1.6 * beat + 9 * up;
    arms.forEach(({ arm, lean }, k) => { arm.rotation.z = lean + (.07 + .12 * up) * sin(rest * TAU * 2 + k * 1.7 + work * TAU * 2); });
    ball.rotation.y = rest * TAU + work * TAU; ball.position.y = 17 + 9 * up;
  });
};

// ---- SCP-159 -----------------------------------------------------------------------------------------------------------
const unlit = coat(0x9c2a33, .15, .1), lights = coat(0xff4038, 0, 1), unlitBlue = coat(0x2c5a9e, .15, .1), lightsBlue = coat(0x4fa0ff, 0, 1), frame = coat(0x20242e, .3, .02);
/** The word it says, each letter one bent tube. */
const OPEN: readonly (readonly (readonly [x: number, y: number])[])[] = [
  [[-22, 0], [-24.4, 9], [-30, 12], [-35.6, 9], [-38, 0], [-35.6, -9], [-30, -12], [-24.4, -9], [-22, 0]],
  [[-15.6, -12], [-15.6, 0], [-15.6, 12], [-6, 12], [-2.6, 6], [-6, 0], [-15.6, 0]],
  [[15, 12], [4, 12], [4, 0], [12.6, 0], [4, 0], [4, -12], [15, -12]],
  [[21.4, -12], [21.4, 12], [36, -12], [36, 12]],
];
const openSign = (p: Piece, its: Its): void => {
  const sign = its.joint(0, 46, 0);
  const bent = (on: Piece, color: number, points: readonly (readonly [number, number])[], r: number, z: number, round: boolean): void => {
    const path = points.map(([x, y]) => new THREE.Vector3(x, y - 46, z));
    if (round) on.shape(color, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path), 40, r, 10), 0, 0, 0);
    else { path.slice(1).forEach((b, k) => on.shape(color, new THREE.TubeGeometry(new THREE.LineCurve3(path[k]!, b), 1, r, 10), 0, 0, 0)); for (const v of path) on.shape(color, new THREE.SphereGeometry(r, 12, 8), v.x, v.y, v.z); }
  };
  // A black frame behind the tubes, and the chain it hangs by.
  const oval = (w: number, h: number): THREE.Vector2[] => Array.from({ length: 72 }, (_, k) => new THREE.Vector2(sin(k * TAU / 72) * w, cos(k * TAU / 72) * h));
  sign.shape(frame, plate(oval(53, 32), [new THREE.Path(oval(43.6, 23).reverse())], 5, .8), 0, -46, 0); for (const y of [13, -13]) sign.shape(frame, new THREE.BoxGeometry(92, 2.6, 2.6), 0, y - 46, -1);
  for (const x of [-30, -9, 9, 29]) for (const y of [13, -13]) sign.shape(steel, new THREE.CylinderGeometry(1.4, 1.4, 6, 10).rotateX(PI / 2), x, y * .92 - 46, 2.4);
  for (const side of sides) for (let k = 0; k < 6; k++) sign.shape(steel, new THREE.TorusGeometry(2.6, .8, 6, 14).scale(.8, 1.3, 1).rotateY(k % 2 === 0 ? 0 : PI / 2), side * (31 - k * 5.4), -17.6 + k * 3.1, 0, side * 1);
  sign.shape(steel, new THREE.CylinderGeometry(3, 3, 5, 16).rotateX(PI / 2), 0, 1.6, 0);
  const dark = its.joint(0, 0, 0, sign), burning = its.joint(0, 0, 0, sign);
  for (const [on, letters, ring] of [[dark, unlit, unlitBlue], [burning, lights, lightsBlue]] as const) { OPEN.forEach((letter, k) => bent(on, letters, letter, 2.5, 5.4, k === 0)); on.shape(ring, new THREE.TorusGeometry(1, .001, 4, 4), 0, -46, -4); on.shape(ring, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(oval(48, 27.4).filter((_, k) => k % 3 === 0).map((v) => new THREE.Vector3(v.x, v.y, 0)), true), 90, 2.6, 10, true), 0, -46, 4.6); }
  // Its cable hangs in front, and the plug at its end is in nothing.
  const cable = its.joint(40, -62, 6, sign);
  cable.cord(black, 1.7, [0, 0, 0], [6, -10, 5], [2, -24, 7], [-9, -29, 7], [-14, -38, 6]);
  cable.box(black, -15, -44, 6, 10, 11, 8, -.24); for (const x of [-2.6, 2.6]) cable.box(gold, -17 + x, -53, 6, 1.8, 8, 2.4, -.24);
  moves(its, (rest, work) => {
    // Red comes twice for a blink and then for a moment.
    const on = (work > .12 && work < .17) || (work > .22 && work < .26) || (work > .32 && work < .72);
    burning.visible = on; dark.visible = !on;
    cable.rotation.z = .16 * sin(rest * TAU) + .1 * swell(work, .3, .8);
    sign.rotation.z = .02 * sin(rest * TAU + 1) + .03 * sin(work * TAU * 3) * (work > 0 && work < 1 ? 1 - work : 0);
  });
};

// ---- SCP-117 -----------------------------------------------------------------------------------------------------------
const hide = coat(0x8a5a35, -.4, .05), stitch = coat(0xd8b07a, -.4, .1), edge = coat(0xdfeaf0, .5, .12), grey = coat(0x7f93a3, .5, .05);
const multitool = (p: Piece, its: Its): void => {
  // The pouch it came in, under it.
  p.shape(hide, pressed(outlined([-26, -50], [-4, -52], [18, -50], [22, -30], [20, -12], [-24, -12], [-28, -32]), 9, 3).rotateZ(-.1), 2, -2, -12); p.shape(stitch, pressed(outlined([-23, -47.6], [-4, -49.4], [15.6, -47.6], [19.4, -30], [17.6, -14.6], [-21.6, -14.6], [-25.2, -32]), 9.4, 3).rotateZ(-.1), 2, -2, -12); p.shape(hide, pressed(outlined([-22, -46.4], [-4, -48], [14.4, -46.4], [18, -30], [16.4, -16], [-20.4, -16], [-24, -32]), 9.8, 3).rotateZ(-.1), 2, -2, -12);
  // Jaws, and the two handles spread under them.
  const jaws = sides.map((side) => { const jaw = its.joint(0, 14, 0); jaw.shape(edge, pressed(cut([0, -8], [side * 9, -7], [side * 10.6, 6], [side * 7.4, 22], [side * 3, 38], [side * .7, 38], [side * .7, 21], [side * 2.4, 17], [side * 2.4, 11], [side * .7, 7]), 8, 1.6), 0, 0, 0); for (let k = 0; k < 4; k++) jaw.box(grey, side * 1.5, 24 + k * 3.4, 0, 2, 1.2, 8.6); return jaw; });
  disc(p, grey, 0, 12, 4.4, 5.6, 2.4); disc(p, steel, 0, 12, 5.8, 3, 1.4);
  const grips = sides.map((side) => { const grip = its.joint(side * 6, 6, 0); grip.rotation.z = side * .62; grip.shape(red, pressed(outlined([-5.6, 2], [-6.4, -22], [-6, -46], [0, -50], [6, -46], [6.4, -22], [5.6, 2], [0, 4]), 11, 3), 0, 0, 0); grip.shape(steel, pressed(outlined([-3, -1], [-3.6, -22], [-3, -42], [3, -42], [3.6, -22], [3, -1]), 12, 1.2), 0, 0, 0); for (const y of [-4, -40]) disc(grip, grey, 0, y, 6.4, 2.4, 1.6); return grip; });
  // What folds out of them. A small blade, a corkscrew's worth of small ones, and four that would never fit.
  const [left, right] = grips as [Piece, Piece];
  const hammer = its.joint(-4, -36, -3, left), saw = its.joint(4, -34, -3, right), spanner = its.joint(-3, -12, 3, left), gun = its.joint(3, -8, 3, right), driver = its.joint(-2, -26, 5, left), blade = its.joint(2, -22, 5, right);
  hammer.shape(card, new THREE.CylinderGeometry(3, 3.8, 42, 18), 0, 22, 0); hammer.shape(grey, new THREE.CylinderGeometry(6.4, 7.4, 13, 24).rotateZ(PI / 2), -12, 45, 0); hammer.box(grey, 0, 45, 0, 13, 10, 10); hammer.cord(grey, 3.2, [4, 47, 2.4], [13, 47, 2.6], [22, 39, 2.8]); hammer.cord(grey, 3.2, [4, 47, -2.4], [13, 47, -2.6], [22, 39, -2.8]);
  { const teeth = Array.from({ length: 41 }, (_, k) => { const a = PI * k / 40, r = k % 2 === 0 ? 27 : 23.4; return new THREE.Vector2(cos(a) * r, sin(a) * r); }); saw.shape(edge, plate([...teeth, new THREE.Vector2(-6, 0), new THREE.Vector2(6, 0)], [hole(0, 10, 3)], 2.4, .3), 4, 21, 0); saw.box(grey, 0, 10, 0, 7, 24, 3); }
  spanner.box(grey, 0, 16, 0, 6, 34, 4); spanner.shape(grey, pressed(cut([-7, 0], [-9, 8], [-7, 16], [-3.4, 18], [-3.4, 9], [3.4, 9], [3.4, 18], [7, 16], [9, 8], [7, 0], [0, -4]), 5, 1.2), 0, 34, 0);
  gun.box(red, 0, 22, 0, 13, 22, 10); gun.shape(steel, new THREE.CylinderGeometry(2.6, 4, 12, 18), 0, 38, 0); gun.box(red, 11, 15, 0, 18, 7, 8, -.3); gun.box(black, 9, 24, 0, 3, 9, 4, .4); gun.box(grey, 0, 8, 0, 6, 16, 5);
  driver.shape(steel, new THREE.CylinderGeometry(1.5, 1.5, 22, 12), 0, 12, 0); driver.box(steel, 0, 24, 0, 4.6, 5, 1.4);
  blade.shape(edge, pressed(cut([-2.6, 0], [2.6, 0], [2.8, 18], [0, 27], [-2.6, 22]), 1.6, .5), 0, 0, 0);
  moves(its, (rest, work) => {
    const nips = .05 + .05 * Math.max(0, sin(rest * TAU)) ** 8 * 2 + .14 * swell(work, .7, .92);
    jaws.forEach((jaw, k) => { jaw.rotation.z = -sides[k]! * nips; });
    // The spanner folds in, and the hammer that takes its place is bigger yet; at the end each stands where it stood.
    const goes = out(work, .05, .28, .72, .95), grows = out(work, .22, .46, .68, .92);
    hammer.rotation.z = .92 - .1 * grows; hammer.scale.setScalar(1 + .42 * grows);
    spanner.rotation.z = .74 + 2.2 * goes; spanner.scale.setScalar(1 - .5 * goes);
    saw.rotation.z = -.98; gun.rotation.z = -.66 - .06 * swell(work, .3, .6);
    driver.rotation.z = 1.5 - 1.9 * swell(work, .1, .9); blade.rotation.z = -1.62 + 1.7 * swell(work, .2, .8);
  });
};

// ---- SCP-8042 ----------------------------------------------------------------------------------------------------------
const fur = coat(0x6b452c, -.8, .05), dusk = coat(0x513220, -.8, .03), belly = coat(0xa27a52, -.8, .07), beak = coat(0x7e8794, -.1, .08), nail = coat(0xe9d9b8, 0, .1), web = coat(0x3f3a42, -.2, .04), pen = coat(0x1f57d6, .1, .2);
const accountant = (p: Piece, its: Its): void => {
  // Upright on his tail.
  p.shape(dusk, pressed(outlined([-15, 0], [-17, 18], [-11, 34], [0, 38], [11, 34], [17, 18], [15, 0], [0, -4]), 8, 3).rotateX(-1.25).rotateY(-1.1).scale(1.25, 1, 1.25), 8, -47, -4);
  p.shape(fur, new THREE.LatheGeometry([[0, -46], [17, -44], [24, -34], [25.4, -18], [22, 0], [17, 12], [13, 20], [0, 26]].map(([r, y]) => new THREE.Vector2(r!, y!)), 44).scale(1, 1, .84), 0, 0, 0);
  p.ball(belly, 0, -18, 9.6, 17, 25, 12.4);
  for (const side of sides) { p.ball(web, side * 14, -46, 15, 10, 3.4, 12); for (const x of [-6, 0, 6]) { p.cord(web, 2.2, [side * 14 + x * .5, -46, 16], [side * 14 + x * 1.3, -47, 28]); p.tuft(nail, side * 14 + x * 1.36, -47, 30.6, 1.3, 5, 0); } }
  // His coat of hair, and on one side it has been chewed.
  for (let k = 0; k < 17; k++) { const a = -2.3 + k * .29, y = [-31, -17, -3][k % 3]!, r = 22.6 - Math.max(0, y + 14) * .3; if (Math.abs(a) > .75) p.tuft(k % 2 === 0 ? fur : dusk, sin(a) * r, y, cos(a) * r * .84, 4.6, 15, PI + sin(a) * .12); }
  for (const [x, y, z, a] of [[22.6, -17, 9, 2.5], [24, -24, 7, 2.9], [21.6, -10, 9, 2.1]] as const) { p.ball(belly, x - 2.4, y, z - 1, 4, 3.4, 4); p.tuft(belly, x, y, z, 1.9, 7, -a); }
  const head = its.joint(0, 26, 2);
  head.ball(fur, 0, 6, 0, 17, 15, 16); head.ball(dusk, 0, 14, -3, 12, 8, 11);
  for (const side of sides) { head.ball(white, side * 9.4, 10.4, 12, 4.2, 4.6, 2.8); head.ball(ink, side * 9.2, 10.2, 14, 2.5, 3, 1.7); head.ball(white, side * 9.2 - 1, 11.8, 15.4, .9); head.cord(dusk, 1.6, [side * 5, 15.4, 13.6], [side * 10, 16.6, 12.4], [side * 14, 14, 9.4]); }
  head.shape(beak, pressed(outlined([-10, -4], [-13, 6], [-15.4, 18], [-11, 26], [0, 28.4], [11, 26], [15.4, 18], [13, 6], [10, -4]), 5.4, 2.2).rotateX(PI / 2 + .1), 0, 2.6, 9); head.shape(coat(0x5c6470, -.1, .04), pressed(outlined([-8, -2], [-11, 7], [-12.6, 17], [-9, 23], [0, 25], [9, 23], [12.6, 17], [11, 7], [8, -2]), 4, 1.8).rotateX(PI / 2 + .26), 0, -1.6, 8);
  for (const side of sides) head.ball(ink, side * 3.2, 5.6, 29, 1.1, .8, 1.4);
  // His forms under one arm, a pen stuck in them, and his card in the other hand.
  const files = its.joint(-25, -10, 13), sheet = its.joint(-9, 14, 5.4, files);
  for (let k = 0; k < 5; k++) files.shape(k % 2 === 0 ? white : paper, new THREE.BoxGeometry(25, 33, 1.9), (k % 2) * 1.6 - .8, (k % 3) * .9, -4 + k * 2.1, (k % 3 - 1) * .035);
  files.shape(red, new THREE.BoxGeometry(27, 35, 1.6), 0, 0, -6);
  sheet.shape(white, new THREE.BoxGeometry(24, 31, .8).translate(9, -14, 0), 0, 0, 0); for (let k = 0; k < 5; k++) { sheet.shape(slate, new THREE.BoxGeometry(k === 0 ? 11 : 13, k === 0 ? 2.6 : 1.4, .5), k === 0 ? 4 : 11, -4 - k * 5, .6); if (k > 0) sheet.shape(blue, new THREE.BoxGeometry(3, 3, .5), 1, -4 - k * 5, .6); }
  // The two he makes on the form that lies under the first.
  const ticks = [2, -9].map((y) => { const tick = its.joint(0, y, 5.6, files); tick.box(red, -2.6, 0, 0, 1.8, 5, .8, .7); tick.box(red, 1.6, 2.6, 0, 1.8, 10.4, .8, -.6); return tick; });
  files.rotation.set(-.08, .2, .1);
  p.cord(fur, 6, [-18, 10, 4], [-30, 2, 12], [-30, -14, 21], [-22, -22, 23]); p.ball(web, -21, -22.6, 24, 6, 5, 4.6); for (const x of [-3, 0, 3]) p.tuft(nail, -17, -22 + x, 27, 1.1, 5, -PI / 2);
  { const wrote = its.joint(8, 17, 1, files); wrote.cord(pen, 1.6, [0, -4, 0], [2, 11, 0]); wrote.ball(gold, 2.2, 12.4, 0, 1.9); }
  const arm = its.joint(18, 10, 4), fore = its.joint(12, -10, 10, arm);
  arm.cord(fur, 6, [0, 0, 0], [8, -5, 5], [12, -10, 10]); fore.cord(fur, 5.4, [0, 0, 0], [6, 3, 7], [11, 8, 12]); fore.ball(web, 12, 9, 13, 5.6, 5, 4.6); for (const x of [-3, 0, 3]) fore.tuft(nail, 12 + x, 14, 16, 1.1, 5, 0);
  const cardOut = its.joint(14, 17, 17, fore); cardOut.shape(white, new THREE.BoxGeometry(23, 14, 1.2), 0, 0, 0, .1); cardOut.shape(ink, new THREE.BoxGeometry(12, 2, .6), 2, 2.6, .8, .1); cardOut.shape(slate, new THREE.BoxGeometry(15, 1.2, .6), 1, -2, .8, .1); disc(cardOut, scarlet, -7.4, 1.6, .8, 2.6, .6);
  moves(its, (rest, work) => {
    // From the card to you and back; then a claw to his bill, a form turned over, and two ticks on the next.
    const looks = .5 - .5 * cos(rest * TAU), licks = out(work, .04, .16, .24, .34), turns = out(work, .3, .48, .88, 1), writes = out(work, .5, .58, .8, .9);
    head.rotation.set(.1 * (1 - looks) + .12 * writes, .34 * (1 - looks) * (1 - writes) - .5 * writes, -.08 * (1 - looks));
    arm.rotation.set(-.25 * licks, -.84 * licks - .9 * writes, .46 * licks); fore.rotation.set(.08 * licks, -.41 * licks, .06 * licks - .2 * writes);
    cardOut.visible = work < .06 || work > .96;
    sheet.rotation.x = -turns * 2.7;
    ticks.forEach((it, k) => { it.visible = work > [.6, .72][k]! && work < 1; });
  });
};
/** Nine of them, by their keys. */
export const SCP_OBJECTS = {
  clown_car: [architect, -.34, .3],
  spare_key: [coatOfArms, -.3, .12],
  night_light: [nightlight, -.22, .1],
  donation_box: [moneyCat, .3, .14],
  glow_stick: [matchbox, -.3, .22],
  mixed_bag: [partyBox, -.26, .2],
  padlock: [openSign, -.2, .06],
  toolbox: [multitool, -.24, .1],
  clicker: [accountant, -.3, .12],
} as const satisfies Readonly<Record<string, Trophy>>;
