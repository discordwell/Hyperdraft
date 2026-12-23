import * as THREE from 'three';
import { Piece, chalk, coat, cream, grape, lilac, navy, plum, pool, steel, teal } from './kit.ts';

// What stands about in a card's picture that he does not hold (staged.ts): built from the kit's shapes in the cast's own
// gloss, in his build's units (about a hundred and fifteen to his height), each round its own middle with its face to us.

const wood = coat(0xb9814f, 0, .06), card = coat(0xcf9d63, 0, .08), flap = coat(0xe0b378, 0, .1), shade = coat(0x8d6238, 0, .02), night = coat(0x14202e, 0, 0), dark = coat(0x150a1c, 0, 0);

const { PI } = Math;
/** A plain board, its sides as flat as card is: a wide one from the kit's own rounded box looks swollen. */
const board = (p: Piece, color: number, x: number, y: number, z: number, wide: number, high: number, thick: number): void => p.shape(color, new THREE.BoxGeometry(wide, high, thick), x, y, z);
const post = (p: Piece, color: number, x: number, y: number, z: number, thick: number, high: number): void => p.shape(color, new THREE.CylinderGeometry(thick, thick, high, 20), x, y, z);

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
} satisfies Readonly<Record<string, (p: Piece) => void>>;

export type SceneryName = keyof typeof BUILDS;
export const SCENERY_NAMES = Object.keys(BUILDS) as readonly SceneryName[];
export const isScenery = (name: string): name is SceneryName => Object.hasOwn(BUILDS, name);

export function buildScenery(name: SceneryName): Piece {
  const piece = new Piece();
  BUILDS[name](piece);
  return piece;
}
