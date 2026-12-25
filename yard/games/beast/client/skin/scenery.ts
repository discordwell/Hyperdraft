import * as THREE from 'three';
import { hasBody } from './body/man.ts';
import { handsOf } from './hands.ts';
import { Paws, Things } from './paws.ts';
import { Piece, chalk, coat, cream, grape, ink, lilac, navy, plum, pool, slate, steel, teal, white } from './kit.ts';

// What stands about in a card's picture that he does not hold (staged.ts): built from the kit's shapes in the cast's own
// gloss, in his build's units (about a hundred and fifteen to his height), each round its own middle with its face to us.

const wood = coat(0xb9814f, 0, .06), rose = coat(0xff5a9e, 0, .16), hemp = coat(0xe3c07e, 0, .1), card = coat(0xcf9d63, 0, .08), flap = coat(0xe0b378, 0, .1), shade = coat(0x8d6238, 0, .02), night = coat(0x14202e, 0, 0), dark = coat(0x150a1c, 0, 0), beam = coat(0xfff3bd, 0, 1), paper = coat(0xfff6df, 0, .3), red = coat(0xe0453a, 0, .12), sheet = coat(0xc9b8ea, 0, .1), gilt = coat(0xf2b632, .5, .16), tang = coat(0xff8a2a, 0, .16), noon = coat(0xf6e7a8, 0, 1), glowing = coat(0xffd98a, 0, .8);

const { PI } = Math;
/** A plain board, its sides as flat as card is: a wide one from the kit's own rounded box looks swollen. */
const board = (p: Piece, color: number, x: number, y: number, z: number, wide: number, high: number, thick: number): void => p.shape(color, new THREE.BoxGeometry(wide, high, thick), x, y, z);
const post = (p: Piece, color: number, x: number, y: number, z: number, thick: number, high: number): void => p.shape(color, new THREE.CylinderGeometry(thick, thick, high, 20), x, y, z);

/** Rope through these, its strands wound round it. */
const roped = (p: Piece, thick: number, through: readonly (readonly [number, number, number])[]): void => {
  const line = new THREE.CatmullRomCurve3(through.map((at) => new THREE.Vector3(...at))), many = Math.round(line.getLength() / (thick * 1.25));
  p.shape(hemp, new THREE.TubeGeometry(line, Math.max(8, many >> 1), thick, 10), 0, 0, 0);
  for (let k = 1; k < many; k++) {
    const at = line.getPointAt(k / many), on = line.getTangentAt(k / many), wound = new THREE.TorusGeometry(thick * 1.02, thick * .15, 5, 14);
    p.shape(shade, wound.rotateX(.6).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), on)), at.x, at.y, at.z);
  }
};

/** A star of five points, `thick` from its back to its face. */
const starred = (far: number, near: number, thick: number): THREE.BufferGeometry => {
  const at: number[] = [], normal: number[] = [];
  for (let k = 0; k < 10; k++) {
    const [a, b] = [k, k + 1].map((n) => { const turn = n * PI / 5, r = n % 2 === 0 ? far : near; return [Math.sin(turn) * r, Math.cos(turn) * r] as const; }) as [readonly [number, number], readonly [number, number]];
    at.push(0, 0, thick, b[0], b[1], 0, a[0], a[1], 0); for (let n = 0; n < 3; n++) normal.push(0, 0, 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  return g.setIndex(at.map((_, k) => k).slice(0, at.length / 3));
};

/** A thick stack of notes with a band round it, seen from over its edge. */
const wad = (p: Piece, x: number, y: number, z: number): void => {
  const inks = [0x86ad75, 0xb4cfa2, 0x9ac088], long = 58, deep = 32;
  for (let k = 0; k < 8; k++) p.shape(inks[k % 3]!, new THREE.BoxGeometry(long, 3.4, deep + (k % 2)), x + Math.sin(k * 2.4) * 1.1, y - 12 + k * 3.5, z, .08);
  p.shape(0xcfe2bd, new THREE.BoxGeometry(long - 6, .6, deep - 6), x - 1, y + 14.6, z, .08);
  p.shape(paper, new THREE.BoxGeometry(12, 29.4, deep + 2.6), x, y + .4, z, .08);
};

const BUILDS = {
  /** One bar of the cage, and one near enough to be a wall of its own. */
  bar: (p) => post(p, steel, 0, 0, 0, 5, 150),
  dark_bar: (p) => post(p, navy, 0, 0, 0, 7, 240),
  /** A crate taller than he is broad. */
  tall_crate: (p) => {
    p.box(wood, 0, 0, 0, 92, 92, 70);
    for (const z of [-1, 1]) {
      for (const side of [-1, 1]) { p.box(card, 0, side * 40, z * 35, 96, 12, 5); p.box(card, side * 41, 0, z * 35.6, 12, 92, 5); }
      p.box(card, 0, 0, z * 35, 9, 104, 4, .78);
    }
    for (const x of [-1, 1]) for (const side of [-1, 1]) { p.box(card, x * 46, side * 40, 0, 5, 12, 72); p.box(card, x * 46.6, 0, side * 30, 5, 92, 12); }
  },
  /** A shut box with the slot of its handle cut out of the side we see, so that what is in it looks out. */
  shut_box: (p) => {
    const wide = 128, high = 92, slot = [66, 37] as const, up = 6;
    const side = (wide - slot[0]) / 2, over = high / 2 - up - slot[1] / 2, below = high / 2 + up - slot[1] / 2;
    for (const k of [-1, 1]) { board(p, card, k * (slot[0] + side) / 2, 0, 0, side, high, 4); board(p, shade, k * (slot[0] / 2 + 1.4), up, -2, 3, slot[1] + 6, 6); }
    board(p, card, 0, high / 2 - over / 2, 0, slot[0], over, 4);
    board(p, card, 0, -high / 2 + below / 2, 0, slot[0], below, 4);
    for (const k of [-1, 1]) board(p, shade, 0, up + k * (slot[1] / 2 + 1.4), -2, slot[0] + 6, 3, 6);
    // The rest of it: what it is dark with, its sides, its lid and the tape over that.
    board(p, night, 0, 0, -72, wide, high, 3);
    for (const k of [-1, 1]) board(p, shade, k * (wide / 2 - 1), 0, -36, 3, high, 70);
    board(p, flap, 0, high / 2 + 2, -34, wide + 7, 5, 78);
    board(p, flap, 0, high / 2 - 5, 3.2, wide + 7, 11, 2.4);
    board(p, cream, 0, high / 2 + 2.6, -34, 22, 5.6, 79);
    board(p, cream, 0, high / 2 - 10, 5, 22, 22, 1.6);
  },
  /** His own hand shut round something that stands up, its fingers to us; his arm goes off to the left. */
  grip: (p) => {
    p.ball(grape, -19, -2, -5, 20, 21, 15);
    p.ball(plum, -9, 0, -8, 15, 21, 12);
    for (let k = 0; k < 3; k++) {
      const y = 14 - k * 13.4, out = k === 1 ? 2 : 0;
      p.cord(plum, 6.6, [-15, y, -2], [-5, y, 10 + out], [8, y - 1, 10 + out], [14 + out, y - 1.4, 1]);
      p.ball(plum, 14 + out, y - 1.4, 1, 6.6);
      p.ball(lilac, 10 + out, y - 1.2, 11 + out, 5, 3.8, 5.4, 0);
    }
    p.cord(plum, 7, [-16, 12, 4], [-8, 27, 10], [5, 31, 10]);
    p.ball(chalk, 6, 31, 10, 7.2);
    p.ball(0xff96db, 7.4, 33, 15, 4.4, 2.8, 2.4);
    // His arm, its hair, and the end of his sleeve.
    p.cord(plum, 15, [-22, -4, -8], [-52, -12, -10], [-92, -24, -12]);
    for (let k = 0; k < 9; k++) for (const [up, turn] of [[13, 1.1], [-14, 2.0]] as const) p.tuft(k % 2 === 0 ? plum : 0x934387, -30 - k * 8, -6 + up - k * 2.4, -2 - (k % 3) * 4, 6, 19, turn + PI);
    p.ball(teal, -104, -28, -12, 26, 27, 24, .2);
    p.ring(pool, -80, -21, -11, 17, 2.4, 0);
  },
  /** The end of a dark hall: all wall but for the doorway, through which the ground is seen. */
  doorway: (p) => {
    const wide = 118, high = 132, far = 900;
    for (const k of [-1, 1]) board(p, dark, k * (wide + far) / 2, 0, 0, far, far, 2);
    board(p, dark, 0, (high + far) / 2, 0, wide, far, 2);
    board(p, dark, 0, -(high + far) / 2, 0, wide, far, 2);
  },
  /** Two eyes in the dark, wide open. */
  eyes: (p) => { for (const k of [-1, 1]) { p.ball(paper, k * 10, 0, 0, 9.4, 10.6, 5); p.ball(ink, k * 9, -.6, 5, 3.4, 4.2, 2); } },
  /** A round spot of torch light on the wall. */
  spot: (p) => p.shape(beam, new THREE.CylinderGeometry(62, 62, 1, 48).rotateX(PI / 2), 0, 0, 0),
  /** A knob as big as a plate with its marks round it, the last ones red, and his finger and thumb on it, turned past them. */
  knob: (p) => {
    p.shape(navy, new THREE.CylinderGeometry(64, 66, 5, 48).rotateX(PI / 2), 0, 0, -8);
    for (let k = 0; k <= 12; k++) { const a = -2.4 + k * .4; p.box(k > 8 ? red : pool, Math.sin(a) * 50, Math.cos(a) * 50, -4, 4.6, 13, 4, -a); }
    p.shape(steel, new THREE.CylinderGeometry(36, 40, 16, 48).rotateX(PI / 2), 0, 0, 2);
    p.shape(navy, new THREE.CylinderGeometry(30, 30, 10, 40).rotateX(PI / 2), 0, 0, 10);
    p.box(paper, 13, -20, 17, 6, 22, 4, .6);
  },
  /** His thumb and two fingers come down on something round, their tips forty apart. */
  pinch: (p) => {
    p.cord(plum, 10, [-62, 34, 22], [-40, 50, 26], [-14, 42, 22], [2, 26, 16]);
    p.cord(plum, 10, [-60, 18, 26], [-32, 38, 34], [-4, 36, 28], [20, 20, 18]);
    p.cord(plum, 11, [-64, 0, 22], [-52, -18, 26], [-40, -24, 22], [-26, -20, 16]);
    for (const [x, y, z] of [[3, 24, 16], [21, 18, 18], [-25, -19, 16]] as const) { p.ball(chalk, x, y, z, 10.6); p.ball(lilac, x - 1, y - 2, z + 8, 5, 5, 3); }
    p.ball(grape, -74, 16, 14, 26, 30, 20);
    p.cord(plum, 22, [-84, 18, 12], [-124, 28, 8], [-180, 40, 4]);
    for (let k = 0; k < 10; k++) for (const [up, turn] of [[21, 1.1], [-22, 2]] as const) p.tuft(k % 2 === 0 ? plum : 0x934387, -88 - k * 9, 20 + up + k * 2.2, 10, 8, 24, turn + PI);
  },
  /** A bed from below: its boards, its legs, and the blanket that hangs down before it. */
  bed: (p) => {
    board(p, night, 0, 92, -60, 400, 60, 130);
    for (let k = -8; k <= 8; k++) p.ball(k % 2 === 0 ? sheet : 0xa994d6, k * 24, 62 - 4 * (k % 3 === 0 ? 1 : 0), 6, 15, 44, 7);
    for (const k of [-1, 1]) post(p, wood, k * 116, -10, 0, 9, 110);
  },
  /** The rules, a sheet as big as a door: every line of them struck through, or underlined by hand. */
  rules: (p) => {
    board(p, paper, 0, 0, 0, 190, 110, 1.4);
    for (let k = 0; k < 6; k++) { const y = 26 - k * 14, long = [120, 96, 128, 84, 116, 70][k]!; p.box(chalk, -64, y, 1.6, 7, 7, 1.4); board(p, ink, -52 + long / 2, y, 1.4, long, 4.2, 1); }
    p.box(red, 0, 42, 1.8, 92, 9, 1.4);
    for (const [y, to] of [[12, 44], [-2, 74]] as const) p.cord(chalk, 1.8, [-50, y, 3], [0, y + 3, 3], [to, y - 1, 3]);
  },
  /** Three of his fingers from behind the edge of a sheet, round it to the right. */
  clasp: (p) => {
    for (let k = -1; k <= 1; k++) { p.cord(plum, 6.4, [-14, k * 13, -6], [-9, k * 13, 7], [12, k * 13 - 1, 7]); p.ball(chalk, 13, k * 13 - 1, 7, 6.8); }
    p.ball(plum, -18, 0, -10, 14, 24, 10);
  },
  /** A box with its lid thrown open and the spring that came out of it, its top at y 60. */
  spring_box: (p) => {
    board(p, chalk, 0, -34, 24, 62, 46, 3); board(p, chalk, 0, -34, -24, 62, 46, 3);
    for (const k of [-1, 1]) { board(p, chalk, k * 30, -34, 0, 3, 46, 48); p.box(sheet, k * 44, -4, 0, 30, 4, 46, k * -.6); }
    board(p, paper, 0, -34, 25.8, 11, 46, 1);
    for (let k = 0; k < 7; k++) p.ring(steel, 0, -14 + k * 12, 0, 15, 2.6, PI / 2 - .22);
  },
  /** A telephone held up, its screen a hole that we look through, and his fingers round it. */
  phone_up: (p) => {
    const wide = 104, high = 66, rim = 9;
    for (const k of [-1, 1]) { p.box(ink, k * (wide + rim) / 2, 0, 0, rim, high + 2 * rim, 6); p.box(ink, 0, k * (high + rim) / 2, 0, wide + 2 * rim, rim, 6); }
    p.ball(red, wide / 2 - 7, high / 2 - 8, 1, 3.6, 3.6, 1.4);
    for (let k = 0; k < 3; k++) { p.cord(plum, 6.6, [-80, -26 + k * 14, -8], [-72, -26 + k * 14, 8], [-56, -25 + k * 14, 8]); p.ball(chalk, -55, -25 + k * 14, 8.4, 6.9); }
    p.ball(grape, -86, -14, -8, 16, 30, 13); p.cord(plum, 15, [-88, -24, -8], [-108, -50, -8], [-130, -90, -8]);
  },
  /** The inside of a box of his, seen from its floor: four walls that lean away, and the light over them. */
  gift_walls: (p) => {
    for (const k of [-1, 1]) { board(p, 0xa0266f, k * 62, 0, 40, 3, 90, 100); board(p, k > 0 ? 0xc23488 : 0x7c1a56, 0, k * 40, 40, 127, 3, 100); p.box(chalk, k * 64, 0, -10, 9, 90, 7); p.box(chalk, 0, k * 42, -10, 136, 9, 7); }
  },
  /** A stool, low, for one. */
  stool: (p) => { p.box(wood, 0, 0, 0, 46, 8, 34); for (const x of [-1, 1]) post(p, wood, x * 17, -18, 0, 3.4, 34); },
  /** His open hand, its palm to us, waving; the arm goes down out of the picture. */
  wave: (p) => {
    p.ball(plum, 0, 0, 0, 24, 24, 10); p.ball(lilac, 0, -1, 6, 18, 18, 6);
    for (const [x, y, a] of [[-19, 16, .42], [-7, 23, .12], [7, 23, -.14], [19, 16, -.44]] as const) { const out = [x - Math.sin(a) * 30, y + Math.cos(a) * 30, 2] as [number, number, number]; p.cord(plum, 7.6, [x * .7, y * .6, 0], [(x + out[0]) / 2, (y + out[1]) / 2, 1], out); p.ball(chalk, ...out, 8.2); }
    p.cord(plum, 7.8, [20, -8, 2], [32, -4, 5], [40, 7, 6]); p.ball(chalk, 40, 7, 6, 8.2);
    p.cord(plum, 16, [0, -18, -4], [-4, -56, -8], [-12, -110, -12]);
    for (let k = 0; k < 8; k++) for (const side of [-1, 1]) p.tuft(k % 2 === 0 ? plum : 0x934387, side * 16 - 2 - k * .6, -30 - k * 9, -8, 6, 20, PI + side * -.4);
  },
  /** Both his hands side by side, held up open like a bowl. */
  cupped: (p) => {
    for (const side of [-1, 1]) {
      p.ball(plum, side * 26, -4, 0, 30, 15, 26, side * .3); p.ball(lilac, side * 23, 2, 3, 24, 11, 21, side * .3);
      for (let k = 0; k < 3; k++) { p.cord(plum, 6.8, [side * (10 + k * 13), -7 + k * 2, 18], [side * (11 + k * 14), -4 + k * 3, 32], [side * (10 + k * 14), 7 + k * 4, 37]); p.ball(chalk, side * (10 + k * 14), 8 + k * 4, 37, 7.2); }
      p.cord(plum, 7, [side * 50, 0, 4], [side * 60, 10, 10], [side * 57, 23, 12]); p.ball(chalk, side * 57, 23, 12, 7.6);
      p.cord(plum, 15, [side * 44, -10, -6], [side * 66, -34, -10], [side * 86, -84, -14]);
      for (let k = 0; k < 5; k++) p.tuft(k % 2 === 0 ? plum : 0x934387, side * (66 + k * 5), -22 - k * 11, -10, 6, 20, PI + side * -.5);
    }
  },
  /** The ring that turns while one waits, its first beads bright and its last ones nearly gone. */
  wheel: (p) => { for (let k = 0; k < 12; k++) { const a = -k * PI / 6; p.ball(k < 3 ? chalk : k < 6 ? plum : k < 9 ? lilac : sheet, Math.sin(a) * 56, Math.cos(a) * 56, 0, 9.6 - k * .5); } },
  /** One finger of his held out to the left, the hand behind it, and his arm off to the right. */
  taps: (p) => {
    p.ball(grape, 34, 4, -2, 20, 19, 14);
    p.cord(plum, 7, [28, 10, 4], [10, 16, 6], [-6, 6, 4], [-14, -8, 2]);
    p.ball(chalk, -14, -9, 2, 7.6); p.ball(lilac, -17, -11, 4, 4, 4, 4);
    for (let k = 0; k < 3; k++) { p.cord(plum, 6.6, [30, -2 - k * 8, 8], [17, -4 - k * 8, 14], [26, -8 - k * 8, 15]); p.ball(lilac, 17, -4 - k * 8, 19, 4.6, 4, 3); }
    p.cord(plum, 15, [40, 4, -4], [74, 14, -8], [130, 30, -12]);
    for (let k = 0; k < 9; k++) for (const [up, turn] of [[14, -1.1], [-13, -2]] as const) p.tuft(k % 2 === 0 ? plum : 0x934387, 48 + k * 8, 6 + up + k * 2.2, -2, 6, 19, turn + PI);
  },
  /** His hand from above, open and coming down, a finger on every side. */
  grab: (p) => {
    p.ball(plum, 0, 24, -6, 36, 20, 22); p.ball(lilac, 0, 14, 0, 26, 12, 18);
    for (const [x, top, tip, z] of [[-30, 50, 38, 8], [-14, 31, 25, 24], [14, 31, 25, 24], [30, 50, 38, 8]] as const) {
      const side = Math.sign(x), out: [number, number, number] = [side * tip, -26, z];
      p.cord(plum, 9.4, [x, 24, z * .4], [side * top, 12, z], out); p.ball(chalk, ...out, 10);
    }
    p.cord(plum, 24, [0, 30, -10], [2, 64, -14], [4, 130, -20]);
    for (let k = 0; k < 7; k++) for (const side of [-1, 1]) p.tuft(k % 2 === 0 ? plum : 0x934387, side * 24, 48 + k * 9, -10, 8, 24, PI + side * -.5);
  },
  /** A velvet rope between its two posts. */
  rope: (p) => {
    for (const k of [-1, 1]) { post(p, gilt, k * 60, -10, 0, 3.4, 76); p.ball(gilt, k * 60, 32, 0, 7.4); p.ball(gilt, k * 60, -49, 0, 15, 4.4, 15); }
    p.cord(red, 5.4, [-60, 22, 0], [-34, 2, 5], [0, -6, 7], [34, 2, 5], [60, 22, 0]);
  },
  /** A tray of little cakes, each with a cherry on it. */
  cake_tray: (p) => {
    p.box(steel, 0, 0, 0, 84, 4, 50);
    for (let k = 0; k < 6; k++) { const x = (k % 3 - 1) * 26, z = k < 3 ? -11 : 12; p.shape([pool, gilt, chalk][(k + (k < 3 ? 0 : 1)) % 3]!, new THREE.CylinderGeometry(10, 7.6, 10, 20), x, 7, z); p.ball(cream, x, 14, z, 10.6, 6.4, 10.6); p.ball(red, x, 21, z, 4); }
  },
  /** A cage for one, whole, its front open to the eye between the bars. */
  small_cage: (p) => {
    for (const x of [-1, -.5, 0, .5, 1]) for (const z of [-1, 1]) post(p, steel, x * 52, 0, z * 44, 2.8, 116);
    for (const z of [-.33, .33]) for (const x of [-1, 1]) post(p, steel, x * 52, 0, z * 44, 2.8, 116);
    for (const y of [-1, 1]) { for (const z of [-1, 1]) p.box(navy, 0, y * 60, z * 44, 114, 7, 7); for (const x of [-1, 1]) p.box(navy, x * 52, y * 60, 0, 7, 7, 94); }
    board(p, navy, 0, -61, 0, 104, 3, 88);
  },
  /** A tower of poles and planks, four floors of it. */
  tower: (p) => {
    for (const x of [-1, 1]) for (const z of [-1, 1]) post(p, tang, x * 40, 0, z * 26, 3, 320);
    for (let k = -2; k <= 2; k++) { p.box(wood, 0, k * 78, 0, 104, 6, 66); for (const z of [-1, 1]) p.box(tang, 0, k * 78 - 39, z * 27, 4, 106, 4, k % 2 === 0 ? .82 : -.82); }
  },
  /** One loudspeaker of a wall of them. */
  speaker_box: (p) => {
    p.box(night, 0, 0, 0, 58, 78, 30);
    for (const [y, r] of [[-14, 22], [23, 11]] as const) { p.shape(steel, new THREE.CylinderGeometry(r, r, 3, 32).rotateX(PI / 2), 0, y, 15); p.shape(ink, new THREE.CylinderGeometry(r - 3, r - 3, 4, 32).rotateX(PI / 2), 0, y, 15.4); p.ball(navy, 0, y, 16, r * .36, r * .36, 5); }
  },
  /** His flat hand from the left, pushing. */
  shove: (p) => {
    p.ball(plum, 0, 0, 0, 10, 23, 20); p.ball(lilac, 5, 0, 0, 8, 18, 16);
    for (const [z, y] of [[-15, 20], [-5, 26], [6, 26], [16, 19]] as const) { p.cord(plum, 6.8, [0, y * .5, z * .7], [2, y + 6, z], [4, y + 24, z * 1.3]); p.ball(chalk, 4, y + 25, z * 1.3, 7.2); }
    p.cord(plum, 7, [0, -6, 16], [4, 0, 30], [7, 12, 36]); p.ball(chalk, 7, 13, 36, 7.4);
    p.cord(plum, 15, [-6, -8, 0], [-44, -22, 0], [-120, -44, 0]);
    for (let k = 0; k < 9; k++) for (const [up, turn] of [[14, 1.1], [-14, 2]] as const) p.tuft(k % 2 === 0 ? plum : 0x934387, -20 - k * 9, -14 + up - k * 2.8, 0, 6, 19, turn + PI);
  },
  /** The arm that comes up into a puppet. */
  sleeve: (p) => {
    p.cord(plum, 15, [0, 10, 0], [2, -30, 0], [8, -100, 0]);
    for (let k = 0; k < 8; k++) for (const side of [-1, 1]) p.tuft(k % 2 === 0 ? plum : 0x934387, side * 14 + k * .6, -8 - k * 9, 4, 6, 19, PI + side * -.4);
  },
  /** The end of a black dress coat's sleeve, limp, with nobody's arm in it: folds, a white cuff open at its foot, a gilt link, and red lining that goes dark further in. */
  empty_sleeve: (p) => {
    const limp = (color: number, outline: readonly (readonly [wide: number, high: number])[]): void => {
      const g = new THREE.LatheGeometry(outline.map((at) => new THREE.Vector2(...at)), 48), at = g.getAttribute("position");
      for (let k = 0; k < at.count; k++) at.setXYZ(k, at.getX(k) - Math.max(0, at.getY(k) - 20) ** 2 * .0012, at.getY(k), at.getZ(k) * .8);
      g.computeVertexNormals(); p.shape(color, g, 0, 0, 0);
    };
    const folds = Array.from({ length: 56 }, (_, k): [number, number] => [41 + k * .42 + Math.sin(k * .8 + (k > 14 ? 1.7 : 0)) * .7 + (k === 6 || k === 7 || k === 19 ? 2 : 0), k * 4.4]);
    limp(ink, [[36, 1], [40, -2], ...folds]);
    limp(paper, [[32.6, 12], [33, -17], [33.6, -21], [35.6, -21], [37, -18], [36.5, 8], [34, 10]]);
    limp(red, [[31, 46], [32, 26], [32.5, 4]]); limp(dark, [[.1, 50], [18, 48], [31.4, 38]]);
    p.ball(gilt, 6, -8, 30, 5); for (const k of [0, 1, 2]) p.ball(gilt, 12, 12 + k * 14, 34 + k * .6, 4.2);
  },
  /** A card of his from its back: a plum field in a cream edge, and a cage's bars on it. */
  one_card: (p) => {
    board(p, paper, 0, 0, 0, 46, 66, 2.4); board(p, plum, 0, 0, 1.2, 38, 58, 1.4);
    for (const k of [-1, 0, 1]) board(p, lilac, k * 10, 0, 2.2, 3.4, 40, 1); for (const k of [-1, 1]) board(p, lilac, 0, k * 20, 2.3, 28, 3.4, 1);
  },
  /** A box from straight over it, its four flaps thrown back, and the light that comes up out of it. */
  from_over: (p) => {
    board(p, beam, 0, 0, -30, 82, 60, 2);
    for (const k of [-1, 1]) {
      board(p, shade, k * 42, 0, -14, 3, 62, 32); board(p, shade, 0, k * 31, -14, 86, 3, 32);
      p.shape(card, new THREE.BoxGeometry(34, 60, 2.4).rotateY(k * -.35), k * 59, 0, 8); p.shape(flap, new THREE.BoxGeometry(84, 26, 2.4).rotateX(k * .35), 0, k * 44, 8);
    }
  },
  /** One of a pair of dice, a big one, six sides of it. */
  die: (p) => {
    p.box(red, 0, 0, 0, 44, 44, 44);
    const dot = (x: number, y: number, z: number): void => p.ball(paper, x, y, z, Math.abs(x) > 21 ? 1.6 : 5, Math.abs(y) > 21 ? 1.6 : 5, Math.abs(z) > 21 ? 1.6 : 5);
    for (const [a, b] of [[-11, 11], [11, -11], [-11, -11], [11, 11], [0, 0]] as const) dot(a, b, 22);
    for (const [a, b] of [[-11, 11], [0, 0], [11, -11]] as const) { dot(22, a, b); dot(-22, a, b); }
    for (const [a, b] of [[-11, 11], [11, -11]] as const) { dot(a, 22, b); dot(a, -22, b); }
  },
  /** What a pair of glasses shows of a room: two rounds that meet, and black. */
  two_rounds: (p) => { board(p, dark, 0, 0, -4, 700, 400, 2); for (const k of [-1, 1]) p.shape(noon, new THREE.CylinderGeometry(52, 52, 1, 48).rotateX(PI / 2), k * 34, 0, 0); },
  /** A lamp made as a ring, to stand behind somebody. */
  halo: (p) => { p.ring(beam, 0, 0, 0, 62, 8); p.ring(steel, 0, 0, -5, 62, 9.4); post(p, steel, 0, -110, -6, 3, 90); },
  /** A film camera from behind, on its legs: its two reels, its finder lit, and the red lamp. */
  film_camera: (p) => {
    p.box(ink, 0, 0, 0, 64, 50, 40); p.box(steel, 0, -28, 0, 26, 8, 26);
    for (const k of [-1, 1]) { p.shape(navy, new THREE.CylinderGeometry(25, 25, 12, 36).rotateX(PI / 2), k * 24, 46, -4); p.shape(steel, new THREE.CylinderGeometry(8, 8, 13, 24).rotateX(PI / 2), k * 24, 46, -4); for (let n = 0; n < 3; n++) { const a = n * 2 * PI / 3; p.shape(ink, new THREE.CylinderGeometry(5, 5, 13, 16).rotateX(PI / 2), k * 24 + Math.sin(a) * 15, 46 + Math.cos(a) * 15, -4); } }
    p.box(beam, -10, 2, 20.4, 30, 22, 1.6); p.ball(red, 20, 12, 21, 6);
    for (const x of [-1, 0, 1]) p.cord(steel, 3.4, [0, -30, 0], [x * 18, -64, x === 0 ? 14 : 0], [x * 36, -110, x === 0 ? 28 : 0]);
  },
  /** A tent with a lamp in it, from the front. */
  tent: (p) => {
    p.shape(glowing, new THREE.CylinderGeometry(1, 96, 130, 4).rotateY(PI / 4).scale(1.1, 1, .4), 0, 0, -30);
    for (const k of [-1, 1]) p.cord(wood, 3, [k * 78, -66, 0], [k * 39, 2, -6], [k * -6, 78, -14]);
    p.box(wood, 0, -66, 4, 170, 5, 5);
  },
  /** The foot of a bed, from the pillow: a hill of blanket with two small feet in it, and the rail. */
  bed_foot: (p) => {
    for (const k of [-1, 1]) { p.ball(sheet, k * 26, -10, 0, 22, 24, 20); post(p, wood, k * 100, 0, -40, 6, 96); }
    p.ball(sheet, 0, -46, 14, 116, 36, 50); p.box(wood, 0, 24, -40, 200, 9, 7); p.box(wood, 0, -8, -40, 200, 6, 5);
  },
  /** The way of the air into a room: its frame, and slats that one can see between. */
  grille: (p) => {
    for (const k of [-1, 1]) { p.box(steel, k * 98, 0, 0, 14, 112, 12); p.box(steel, 0, k * 52, 0, 208, 14, 12); for (const n of [-1, 1]) p.ball(navy, k * 98, n * 52, 7, 3.6); }
    for (let k = -2; k <= 2; k++) p.shape(slate, new THREE.BoxGeometry(186, 9, 3).rotateX(-.7), 0, k * 18, 0);
    board(p, dark, 0, 0, -70, 230, 130, 2);
  },
  /** A blanket with him under it, whose own head looks out (staged.ts `under_covers`): the hill behind him, its edge over his hair, and what lies before his mouth. */
  den: (p) => {
    p.ball(red, 0, 4, -26, 88, 58, 46); p.ball(red, 60, -20, -10, 48, 34, 40); p.ball(red, -60, -22, -10, 46, 32, 40);
    p.ball(dark, 0, -8, 12, 50, 34, 10);
    p.shape(red, new THREE.TorusGeometry(47, 9, 12, 48, PI).scale(1, .8, 1), 0, -8, 22);
    p.ball(red, 0, -27, 64, 78, 21, 26); p.ball(0xb52a3a, 0, -52, 70, 92, 20, 26); p.ball(red, 0, -70, 74, 96, 14, 24);
  },
  /** One of his paws by itself, held out open (hands.ts): to tap a shoulder, on a table for whoever dares, and with money in it. */
  reaches: (p) => { p.cord(plum, 12, [26, 4, 0], [70, 18, -6], [130, 30, -10]); p.cord(plum, 6, [20, 4, 4], [0, 0, 6], [-20, -4, 8]); },
  wrestles: (p) => { p.cord(plum, 12, [0, -10, 0], [-4, -50, -4], [-8, -100, -6]); p.ball(plum, 0, 8, 0, 16, 18, 12); },
  pays: (p) => { p.cord(plum, 12, [-20, -10, 0], [-60, -30, -4], [-120, -60, -8]); p.ball(plum, 0, -4, 0, 18, 8, 14); wad(p, 1, 8, 20); },
  /** Two long shelves on a wall. */
  shelves: (p) => { for (const y of [-1, 1]) { p.box(wood, 0, y * 34, 0, 330, 7, 34); for (const x of [-1, 0, 1]) p.box(shade, x * 110, y * 34 - 9, -4, 6, 16, 20); } },
  /** A table's top, seen along it. */
  table: (p) => { p.box(wood, 0, 0, 0, 330, 12, 90); p.box(shade, 0, -14, -4, 300, 18, 70); },
  /** A heap of parcels, one hill of them. */
  heap: (p) => {
    const inks = [chalk, pool, gilt, sheet, red];
    for (let row = 0; row < 3; row++) for (let k = 0; k <= 5 - row * 2; k++) {
      const x = (k - (5 - row * 2) / 2) * 40 + (row % 2) * 6, y = -40 + row * 32, ink = inks[(k * 2 + row) % 5]!, tilt = ((k * 7 + row * 3) % 5 - 2) * .07;
      p.box(ink, x, y, (k % 2) * 10, 40, 34, 34, tilt); p.box(paper, x, y, (k % 2) * 10, 7, 34.6, 34.8, tilt); p.box(paper, x, y, (k % 2) * 10, 40.6, 7, 34.8, tilt);
    }
  },
  /** The two halves of a stage's curtain, drawn a little way back, and his fingers on the edges. */
  curtain_gap: (p) => {
    for (const side of [-1, 1]) {
      for (let k = 0; k < 7; k++) p.shape(k % 2 === 0 ? red : 0xb52a3a, new THREE.CylinderGeometry(13, 15, 260, 18), side * (44 + k * 21), 0, k % 2 === 0 ? 4 : -4);
      for (let n = 0; n < 3; n++) { p.cord(plum, 6.4, [side * 26, 12 - n * 13, -8], [side * 28, 12 - n * 13, 17], [side * 50, 11 - n * 13, 21]); p.ball(chalk, side * 51, 11 - n * 13, 21, 6.8); }
    }
  },
  /** A silver tray on the tips of his fingers, his arm up from below. */
  salver: (p) => {
    p.shape(steel, new THREE.CylinderGeometry(66, 60, 5, 48), 0, 0, 0); p.shape(paper, new THREE.CylinderGeometry(56, 56, 1, 48), 0, 3, 0);
    for (const [x, z] of [[-24, 10], [-9, 20], [9, 20], [24, 10]] as const) { p.cord(plum, 7, [x * .5, -34, 2], [x * 1.1, -22, z], [x, -7, z]); p.ball(chalk, x, -8, z, 7.6); }
    p.ball(plum, 0, -40, 0, 20, 14, 16); p.cord(plum, 15, [0, -46, 0], [-8, -80, -4], [-20, -140, -8]);
    for (let k = 0; k < 7; k++) for (const side of [-1, 1]) p.tuft(k % 2 === 0 ? plum : 0x934387, side * 15 - 4 - k * 1.2, -60 - k * 9, 0, 6, 19, PI + side * -.4);
  },
  /** A hanging lamp, its shade wide. */
  low_lamp: (p) => {
    p.cord(ink, 2, [0, 24, 0], [0, 80, 0], [0, 160, 0]); p.shape(gilt, new THREE.CylinderGeometry(12, 74, 44, 40), 0, 0, 0); p.shape(beam, new THREE.CylinderGeometry(70, 70, 1, 40), 0, -22.4, 0);
  },
  /** One of a pair of cymbals, as it comes at us, its strap in the middle. */
  cymbal: (p) => {
    p.shape(gilt, new THREE.CylinderGeometry(44, 42, 3, 48).rotateX(PI / 2), 0, 0, 0);
    for (const r of [22, 30, 37]) p.ring(tang, 0, 0, 1.4, r, .7);
    p.ball(gilt, 0, 0, 1, 15, 15, 8); p.ball(red, 0, 0, 8, 5, 5, 3);
  },
  /** A sheet over somebody, two holes in it. */
  sheeted: (p) => {
    p.ball(paper, 0, 26, 0, 34, 32, 28); p.shape(paper, new THREE.CylinderGeometry(33.6, 48, 78, 30), 0, -12, 0);
    for (let k = 0; k < 14; k++) { const a = k * PI / 7; p.ball(paper, Math.sin(a) * 41, -50, Math.cos(a) * 41, 11, 9, 11); }
    for (const side of [-1, 1]) p.ball(dark, side * 12, 28, 26, 7, 10, 4);
  },
  /** His two hands, the fingers bent to each other over and the thumbs under, a heart between them. */
  heart_hands: (p) => {
    // His own paws are too thick to make one: they hold it.
    if (hasBody()) p.cord(rose, 5.6, ...Array.from({ length: 41 }, (_, k): [number, number, number] => { const t = k * PI / 20; return [3 * 16 * Math.sin(t) ** 3, 3 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) + 4, 0]; }));
    for (const side of [-1, 1]) {
      for (let k = 0; k < 3; k++) { const z = 2 - k * 11; p.cord(plum, 8.6, [side * 58, 6 - k, z], [side * 47, 40 - k * 2, z], [side * 22, 48 - k * 2, z + 1], [side * 7, 27 - k * 2, z + 2]); p.ball(chalk, side * 7, 27 - k * 2, z + 2, 9); }
      p.cord(plum, 9, [side * 56, -8, 6], [side * 34, -26, 10], [side * 8, -44, 8]); p.ball(chalk, side * 8, -44, 8, 9.4);
      p.ball(plum, side * 64, -6, -6, 18, 25, 18); p.cord(plum, 16, [side * 66, -16, -8], [side * 82, -50, -12], [side * 104, -110, -18]);
      for (let k = 0; k < 6; k++) p.tuft(k % 2 === 0 ? plum : 0x934387, side * (84 + k * 5), -36 - k * 11, -10, 7, 21, PI + side * -.5);
    }
  },
  /** A red carpet that comes at us, its gold posts and their ropes down both sides of it. */
  carpet: (p) => {
    board(p, red, 0, 0, 0, 74, 2, 420); for (const side of [-1, 1]) {
      board(p, gilt, side * 35, .6, 0, 3, 2, 420);
      for (let k = -2; k <= 3; k++) { post(p, gilt, side * 56, 20, k * 62, 2.6, 40); p.ball(gilt, side * 56, 42, k * 62, 4.6); if (k < 3) p.cord(plum, 2.6, [side * 56, 36, k * 62], [side * 56, 22, k * 62 + 31], [side * 56, 36, k * 62 + 62]); }
    }
  },
  /** Eleven columns of a sound, each higher than the last, and red at the end. */
  columns: (p) => { for (let k = 0; k < 11; k++) for (let n = 0; n <= k; n++) p.box(n > 8 ? red : n > 5 ? gilt : pool, (k - 5) * 21, n * 11 - 62, 0, 18, 9, 18); },
  /** His teeth, two rows of them, for somebody else to wear. */
  grin: (p) => {
    for (const up of [1, -1]) for (let k = -3; k <= 3; k++) p.box(up > 0 ? paper : cream, k * 8.4, up * 5 + k * k * .8, -k * k * .7, 7.8, up > 0 ? 10 : 8, 6, k * .06);
    p.ball(dark, 0, 1, -7, 30, 11, 6);
  },
  /** The largest cup there is, full, and his fingers round it from behind. */
  big_mug: (p) => {
    p.shape(paper, new THREE.CylinderGeometry(42, 40, 88, 40), 0, 0, 0); p.shape(shade, new THREE.CylinderGeometry(38, 38, 2, 40), 0, 44, 0); p.ring(paper, 0, 44, 0, 40, 3.4, PI / 2);
    p.cord(paper, 8, [-38, 24, 0], [-66, 22, 4], [-70, -6, 6], [-60, -24, 4], [-37, -26, 0]); p.ball(red, 0, -4, 38, 17, 17, 5);
    for (let k = 0; k < 3; k++) { p.cord(plum, 7, [46, 24 - k * 15, -14], [44, 24 - k * 15, 18], [27, 23 - k * 15, 37]); p.ball(chalk, 26, 23 - k * 15, 37.4, 7.6); }
  },
  /** His hand from above just after it has let go. */
  let_go: (p) => {
    p.ball(plum, 0, 20, 0, 24, 17, 15); p.ball(lilac, 0, 14, 8, 17, 12, 9);
    for (const [x, tip, down] of [[-20, -38, -6], [-8, -14, -20], [8, 14, -20]] as const) { p.cord(plum, 7.4, [x, 16, 2], [(x + tip) / 2 * 1.15, 2, 8], [tip, down, 8]); p.ball(chalk, tip, down, 8, 8.2); }
    p.cord(plum, 7.6, [20, 20, 2], [36, 14, 8], [42, 2, 10]); p.ball(chalk, 42, 2, 10, 8.4);
    p.cord(plum, 16, [0, 30, -4], [-3, 62, -6], [-10, 150, -10]);
    for (let k = 0; k < 9; k++) for (const side of [-1, 1]) p.tuft(k % 2 === 0 ? plum : 0x934387, side * 16 - 3, 44 + k * 9, -4, 7, 21, PI + side * -.5);
  },
  /** His hand with a can turned over in it, and the green that runs out. */
  pouring: (p) => {
    p.box(0x3f7f3a, 20, 6, 0, 62, 44, 26, .5); for (const a of [-1, 1]) p.box(0x2f6130, 20, 6, 12, 5, 50, 5, .5 + a * .9);
    p.cord(ink, 5, [-6, -14, 0], [-22, -20, 0], [-32, -20, 0]); p.cord(0x7dff5a, 5, [-31, -20, 0], [-34, -32, 0], [-34, -64, 0]);
    for (let k = 0; k < 3; k++) { p.cord(plum, 7, [46 + k * 2, 28 - k * 13, -10], [38 + k * 2, 26 - k * 13, 20], [16, 20 - k * 13, 21]); p.ball(chalk, 15, 20 - k * 13, 21, 7.4); }
    p.ball(plum, 60, 18, 0, 20, 24, 18); p.cord(plum, 15, [66, 20, 0], [96, 34, -4], [180, 60, -8]);
    for (let k = 0; k < 9; k++) for (const [up, turn] of [[14, -1], [-14, -2]] as const) p.tuft(k % 2 === 0 ? plum : 0x934387, 78 + k * 9, 26 + up + k * 3.2, 0, 7, 21, turn);
  },
  funnel: (p) => { p.shape(steel, new THREE.CylinderGeometry(40, 9, 34, 32, 1, true), 0, 0, 0); p.shape(night, new THREE.CylinderGeometry(39, 8, 33, 32, 1, true).scale(-1, 1, 1), 0, 0, 0); p.ring(steel, 0, 17, 0, 40, 3, PI / 2); p.shape(steel, new THREE.CylinderGeometry(9, 6, 26, 20), 0, -28, 0); },
  /** A strip of film, two pictures of it lit. */
  film: (p) => {
    board(p, ink, 0, 0, -10, 520, 100, 3); for (let k = -3; k <= 2; k++) board(p, noon, k * 85 + 42.5, 0, -8, 76, 64, 2);
    for (let k = -14; k <= 14; k++) for (const y of [-1, 1]) p.box(paper, k * 17, y * 41, -8, 8, 8, 3);
  },
  /** A tin with its lid rolled back. */
  tin: (p) => {
    const round = (grow: number, high: number): THREE.BufferGeometry => { const s = new THREE.Shape(), w = 92 + grow, h = 48 + grow, r = 34 + grow; s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -PI / 2, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, PI / 2); s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, PI / 2, PI); s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, PI, PI * 1.5); const solid = new THREE.ExtrudeGeometry(s, { depth: high, bevelEnabled: false, curveSegments: 10 }).rotateX(-PI / 2); return solid.setIndex([...Array(solid.attributes["position"]!.count).keys()]); };
    p.shape(steel, round(5, 26), 0, -26, 0); p.shape(gilt, round(0, 1), 0, 0, 0); p.shape(night, round(-4, 1), 0, .6, 0);
    p.shape(steel, new THREE.CylinderGeometry(13, 13, 176, 24).rotateZ(PI / 2), 0, 12, -52); p.shape(red, new THREE.CylinderGeometry(13.4, 13.4, 120, 24).rotateZ(PI / 2), 0, 12, -52);
    p.ring(steel, 104, 12, -52, 12, 3);
  },
  /** Two of them at it: all one can see is dust, a fist, a boot and a wing. */
  fray: (p) => {
    for (const [x, y, r] of [[0, 0, 34], [-28, 10, 22], [27, 12, 23], [-20, -20, 24], [22, -20, 24], [0, 26, 24], [-2, -30, 20]] as const) p.ball(paper, x, y, 0, r, r, r * .7);
    for (const [x, y, a] of [[-10, 8, 0], [14, -8, 2]] as const) p.shape(sheet, new THREE.TorusGeometry(11, 1.8, 8, 24, 4.4).rotateZ(a), x, y, 27);
    p.cord(plum, 10, [-26, 18, 4], [-46, 34, 16], [-54, 44, 24]); p.ball(red, -60, 52, 28, 17, 16, 15); p.ball(red, -46, 57, 32, 7, 8, 7); p.ring(paper, -50, 40, 22, 9, 4);
    // His leg out of the dust: in fur and a white shoe, or the drawn one's.
    if (hasBody()) { p.cord(plum, 12, [44, -38, 14], [20, -22, 2]); p.ball(white, 56, -45, 20, 21, 12, 13, -.5); p.ball(white, 64, -52, 24, 13, 8, 13, -.5); p.cord(steel, 1.6, [50, -36, 30], [57, -39, 33], [63, -45, 33]); } else p.cord(teal, 12, [24, -24, 2], [44, -38, 14]);
    if (!hasBody()) p.ball(plum, 56, -46, 24, 18, 11, 20); if (!hasBody()) for (let k = -1; k <= 1; k++) p.ball(lilac, 58 + k * 9, -44, 42, 5);
    for (const [x, y, a] of [[38, 36, -.7], [52, 24, -1.1]] as const) p.ball(0xeee96b, x + 6, y + 6, 6, 13, 24, 3, a); p.cord(navy, 2.4, [6, 40, 6], [12, 56, 8], [24, 64, 8]); p.cord(navy, 2.4, [-6, 40, 6], [-10, 58, 8], [-20, 66, 8]);
  },
  /** A cage of gold with a dome on it, a cushion, and a ring to hang it by. */
  gilt_cage: (p) => {
    for (let k = 0; k < 16; k++) { const a = k * PI / 8 + .1, x = Math.sin(a) * 46, z = Math.cos(a) * 46; p.cord(gilt, 1.9, [x, -46, z], [x, 0, z], [x, 18, z], [x * .8, 40, z * .8], [x * .4, 54, z * .4], [0, 59, 0]); }
    for (const [y, r] of [[-46, 47], [-10, 46.4], [18, 46.4]] as const) p.ring(gilt, 0, y, 0, r, 2.8, PI / 2);
    p.shape(gilt, new THREE.CylinderGeometry(50, 54, 9, 40), 0, -51, 0); p.ball(red, 0, -42, 0, 38, 8, 34); p.ball(gilt, 0, 60, 0, 6); p.ring(gilt, 0, 72, 0, 8, 2.4);
    for (const x of [-1, 1]) p.ball(gilt, x * 45, -58, 20, 7);
  },
  /** A sack barrow with more on it than it can carry, and all of that leaning. */
  trolley: (p) => {
    const inks = [card, pool, flap, chalk, card, gilt, flap];
    for (let k = 0; k < 7; k++) { const x = k * k * 1.5, a = -k * .045; p.box(inks[k]!, x, -52 + k * 27, 0, 52 - k * 2.4, 26, 40, a); p.box(paper, x, -52 + k * 27, 0, 8, 26.6, 40.8, a); }
    p.box(navy, 0, -69, 0, 66, 6, 44); for (const x of [-1, 1]) p.shape(ink, new THREE.CylinderGeometry(10, 10, 8, 24).rotateX(PI / 2), x * 24, -76, 22);
    p.cord(red, 3.4, [-32, -68, 16], [-36, -20, 16], [-46, 6, 16]);
  },
  /** The ground cut through, a hole in it. */
  soil: (p) => {
    for (const [x, wide] of [[-128, 200], [146, 200]] as const) { board(p, shade, x, -20, 0, wide, 120, 40); board(p, 0x4e8f3f, x, 43, 0, wide, 8, 44); for (let k = 0; k < 6; k++) p.ball(k % 2 === 0 ? card : steel, x - 80 + k * 31, -4 - (k * 37) % 60, 20, 6 + k % 3 * 2, 5, 4); }
    board(p, shade, 9, -66, 0, 80, 28, 40); board(p, dark, 9, 0, -18, 78, 106, 2);
  },
  /** A cassette, face to us. */
  tape: (p) => { p.box(ink, 0, 0, 0, 72, 44, 9); p.box(chalk, 0, 5, 3, 60, 24, 6); p.box(paper, 0, 3, 5, 40, 13, 5); for (const x of [-1, 1]) { p.ring(ink, x * 12, 3, 8, 4.6, 1.6); } p.box(slate, 0, -17, 3, 40, 8, 7); },
  /** A ball one can stand on, a star on it. */
  ball: (p) => { p.ball(pool, 0, 0, 0, 38); for (const a of [0, PI / 3, 2 * PI / 3]) p.shape(red, new THREE.TorusGeometry(38, 2.6, 8, 48).rotateY(a), 0, 0, 0); p.ball(gilt, 0, 37, 0, 10, 4, 10); },
  /** A chute from up there to down here. */
  slide: (p) => {
    p.box(pool, 0, 0, 0, 330, 8, 56, -.5); for (const z of [-1, 1]) p.box(red, 0, 6, z * 28, 334, 18, 7, -.5);
    for (const [x, high] of [[-86, 160], [30, 90]] as const) for (const z of [-1, 1]) post(p, gilt, x, -x * .546 - high / 2 - 4, z * 24, 4, high);
  },
  /** What he called, on its way back to him: three arcs, each higher than the last. */
  echo: (p) => { for (const [far, thick] of [[30, 5], [66, 7], [104, 9]] as const) p.shape(beam, new THREE.TorusGeometry(far, thick, 10, 40, 1.5).rotateZ(PI - .75), 0, 0, 0); },
  /** A star of light, five points, its face to us. */
  star: (p) => p.shape(beam, starred(62, 28, 6), 0, 0, 0),
  /** The end of the ground, cut through: grass on it, and nothing after it. */
  ledge: (p) => {
    board(p, shade, -110, -70, 0, 220, 140, 80); board(p, wood, -112, -78, 1.5, 216, 100, 80);
    for (const [x, y, wide] of [[-20, -30, 13], [-52, -70, 9], [-88, -40, 11], [-14, -78, 8]] as const) p.ball(slate, x, y, 41, wide, wide * .6, 4);
    board(p, 0x59b85c, -108, 2, 0, 226, 11, 84);
  },
  /** Its legs over the edge, all that holds it. */
  holds_on: (p) => { for (const k of [0, 1]) p.cord(navy, 3.4, [-14 + k * 9, 7, k * 16], [4 + k * 7, 9, k * 16], [12 + k * 10, -5, k * 14], [30 + k * 12, -20, k * 8]); },
  /** A door of steel that somebody is behind: it stands open by a hand, the dark in the gap, and eyes in the dark. */
  forced_door: (p) => {
    board(p, dark, 0, 0, -30, 150, 170, 2);
    for (const k of [-1, 1]) post(p, slate, k * 78, 0, -20, 9, 180);
    p.shape(steel, new THREE.BoxGeometry(128, 150, 7).rotateZ(-.1), -6, -22, 0);
    for (const y of [-1, 0, 1]) p.box(navy, -6, -22 + y * 50, 5, 122, 9, 5, -.1);
    for (const [x, y] of [[-42, 72], [6, 76], [50, 68]] as const) for (const k of [-1, 1]) { p.ball(paper, x + k * 9, y, -20, 8.6, 9.6, 5); p.ball(ink, x + k * 8, y - 2, -15, 3.2, 4, 2); }
  },
  /** A door in its frame, shut. */
  shut_door: (p) => {
    for (const k of [-1, 1]) p.box(cream, k * 46, 0, 0, 10, 134, 10);
    p.box(cream, 0, 66, 0, 104, 10, 10); board(p, red, 0, 0, -2, 84, 126, 6); for (const y of [34, -20]) board(p, shade, 0, y, 1.4, 56, 34, 2); p.ball(gilt, 32, 6, 5, 5);
  },
  /** The rope of the tug, taut from the teeth at its near end to those at its far one, and the rag at its middle. */
  tug_rope: (p) => { roped(p, 3.4, [[-54, -32, 18], [-35, -36, 9], [22, -39, -42], [80, -39, -92], [97, -40, -109]]); p.ball(red, 22, -39, -42, 6, 6, 6); p.box(red, 22, -51, -41, 9, 20, 2.4, .12); },
  /** A loop of rope round something long, drawn shut: its knot on top, and the rest of it taut off to the upper left. */
  noose: (p) => {
    const ring = Array.from({ length: 13 }, (_, k) => [Math.sin(k * PI / 6) * 15, Math.cos(k * PI / 6) * 13, 0] as const);
    roped(p, 3.6, ring); roped(p, 3.6, ring.map(([x, y]) => [x * 1.03, y * 1.03, 6.4]));
    p.ball(hemp, 0, 15, 4, 7, 6, 7);
    roped(p, 3.6, [[0, 15, 4], [-30, 34, 26], [-90, 72, 70], [-170, 122, 130]]);
  },
  /** The cage's door, wide open: its two posts and what is over it. */
  way_out: (p) => { for (const k of [-1, 1]) post(p, steel, k * 78, 0, 0, 7, 190); p.box(steel, 0, 84, 0, 176, 13, 13); },
  /** One side of the cage that turns about its own middle, half round, on a plate in the floor. */
  turn_gate: (p) => {
    for (const k of [-1, 1]) post(p, steel, k * 84, 0, 0, 6.4, 150);
    p.box(steel, 0, 78, 0, 182, 12, 12);
    p.shape(slate, new THREE.CylinderGeometry(76, 76, 5, 48), 0, -74, 0);
    for (let k = -3; k <= 3; k++) post(p, steel, k * 22 * Math.cos(.7), -2, k * 22 * Math.sin(.7), k === 0 ? 5.4 : 3.8, 142);
    for (const y of [-66, 66]) p.cord(steel, 5, [-70 * Math.cos(.7), y, -70 * Math.sin(.7)], [0, y, 0], [70 * Math.cos(.7), y, 70 * Math.sin(.7)]);
  },
  /** His own head by itself (hands.ts), for a page with him on it. */
  own_head: () => {},
} satisfies Readonly<Record<string, (p: Piece) => void>>;

export type SceneryName = keyof typeof BUILDS;
export const SCENERY_NAMES = Object.keys(BUILDS) as readonly SceneryName[];
export const isScenery = (name: string): name is SceneryName => Object.hasOwn(BUILDS, name);

/** What of these is a hand of his by itself, or an arm. */
const HIS: ReadonlySet<string> = new Set(['grip', 'pinch', 'clasp', 'phone_up', 'wave', 'cupped', 'taps', 'grab', 'shove', 'sleeve', 'curtain_gap', 'salver', 'heart_hands', 'big_mug', 'let_go', 'pouring', 'fray', 'own_head', 'reaches', 'wrestles', 'pays'] satisfies readonly SceneryName[]);

/** Whether a piece holds his own paws, which have bones: such a one is built anew for each place it stands in. */
export const isHeld = (piece: THREE.Object3D): boolean => piece.userData['held'] === true;
/** With his own paws where they are his: cut out of his body once that is here (hands.ts), or drawn (paws.ts), in a build that has it. */
export function buildScenery(name: SceneryName): Piece {
  const hands = HIS.has(name) ? handsOf(name) : null, piece = hands !== null ? new Things() : hasBody() && HIS.has(name) ? new Paws() : new Piece();
  BUILDS[name](piece);
  if (hands !== null) piece.add(...hands);
  piece.userData['held'] = hands !== null;
  return piece;
}
