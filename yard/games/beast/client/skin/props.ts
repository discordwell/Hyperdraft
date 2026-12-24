import * as THREE from 'three';
import { Piece, blue, chalk, coat, cream, emerald, grape, ink, lilac, navy, plum, pool, sides, slate, steel, teal, white } from './kit.ts';

// What the Beast holds for his cards (acts.ts names one for each), each built from the kit's shapes in his own gloss.
// Units are his build's: a hundred is his height, his hand is about ten. A thing is drawn round the grip, at 0, 0, 0, its
// front to the right (toward what he acts on) and its face to us; a thing he wears is drawn on his head's own middle.
// Big and plain on purpose: at 1728 by 934 a unit is under four pixels, and he is running.

const gold = coat(0xf2b632, .5, .16), red = coat(0xe23b3b, 0, .16), lemon = coat(0xffdf4d, 0, .2), wood = coat(0xb9814f, 0, .06), card = coat(0xcf9d63, 0, .08);
const black = coat(0x1b2233, .2, .04), glow = coat(0xfff3bf, 0, 1), flame = coat(0x8fd8ff, 0, 1), lit = coat(0xff4a4a, 0, .9), leaf = coat(0x59b85c, 0, .1), orange = coat(0xf38a2e, 0, .2), pale = coat(0xf4f6fb, 0, .3), skin = coat(0xffc699, 0, .1);

const { PI, sin, cos } = Math;

/** A round thing lying along the way he faces: its width where it starts and where it ends. */
const tube = (p: Piece, color: number, x: number, y: number, z: number, starts: number, ends: number, long: number, tilt = 0) =>
  p.shape(color, new THREE.CylinderGeometry(ends, starts, long, 22).rotateZ(-PI / 2), x + long / 2, y, z, tilt);
/** A round thing standing up. */
const post = (p: Piece, color: number, x: number, y: number, z: number, foot: number, top: number, high: number, tilt = 0) =>
  p.shape(color, new THREE.CylinderGeometry(top, foot, high, 22), x, y + high / 2, z, tilt);
/** A round plate with its face to us. */
const disc = (p: Piece, color: number, x: number, y: number, z: number, wide: number, thick: number) =>
  p.shape(color, new THREE.CylinderGeometry(wide, wide, thick, 30).rotateX(PI / 2), x, y, z);
/** Bars standing in a row between two rails. */
const railed = (p: Piece, bar: number, rail: number, many: number, wide: number, high: number, thick = 2.6) => {
  for (let k = 0; k < many; k++) post(p, bar, (k / (many - 1) - .5) * wide, -high / 2, 0, thick, thick, high);
  for (const side of sides) p.box(rail, 0, side * (high / 2 - 3), 0, wide + 10, 6, 7);
};
/** His own fist, and a finger of it from `x`, `y` to where it ends, with its nail. */
const fist = (p: Piece) => { p.ball(plum, 0, 0, 5, 11, 11, 10); p.ball(0x934387, 4, -4, 13, 8, 3.6, 5); };
const digit = (p: Piece, x: number, y: number, tipX: number, tipY: number) => { p.cord(plum, 3.9, [x, y, 6], [(x + tipX) / 2, (y + tipY) / 2, 7], [tipX, tipY, 6]); p.ball(plum, tipX, tipY, 6, 4.2); p.ball(lilac, tipX, tipY + 1, 9.4, 2.6, 3.2, 1.4); };
/** A box with its ribbon. */
const boxed = (p: Piece, paper: number, ribbon: number, size: number) => {
  p.box(paper, 0, 0, 0, size, size * .86, size * .86);
  p.box(ribbon, 0, 0, 0, size * .2, size * .9, size * .9);
  p.box(ribbon, 0, 0, 0, size * 1.04, size * .18, size * .9);
  for (const side of sides) p.ball(ribbon, side * size * .2, size * .52, 0, size * .2, size * .12, size * .09, side * .5);
};
/** A board on a stick. */
const sign = (p: Piece, face: number, edge: number, wide: number, high: number) => {
  post(p, wood, 0, -8, 0, 1.8, 1.8, 26);
  p.box(edge, 0, 18 + high / 2, 0, wide + 4, high + 4, 3);
  p.box(face, 0, 18 + high / 2, 2, wide, high, 2.4);
};
const lensed = (p: Piece, x: number, y: number, z: number, wide: number, long: number) => { tube(p, black, x, y, z, wide, wide * 1.12, long); tube(p, pool, x + long, y, z, wide * .9, wide * .8, 1.2); };
const speaker = (p: Piece, y: number, size: number) => {
  p.box(black, 0, y, 0, size, size * 1.2, size * .7);
  for (const [up, wide] of [[-.24, .36], [.34, .19]] as const) { disc(p, steel, 0, y + up * size, size * .36, size * wide, 2); disc(p, slate, 0, y + up * size, size * .39, size * wide * .8, 2); p.ball(ink, 0, y + up * size, size * .4, size * wide * .3); }
};

const BUILDS = {
  // ---- the cage
  bars: (p) => railed(p, steel, navy, 4, 34, 58),
  // One bar by itself, pushed toward us: it stands before his palm.
  one_bar: (p) => post(p, steel, 0, -78, 11, 5, 5, 156),
  gold_bars: (p) => { railed(p, gold, gold, 4, 36, 60, 3.2); for (const side of sides) p.ball(gold, side * 20, 33, 0, 5); },
  gift_bars: (p) => { railed(p, steel, navy, 4, 34, 58); p.box(red, 0, 0, 3, 42, 7, 7); for (const side of sides) p.ball(red, side * 10, 5, 7, 10, 6, 4, side * .5); p.ball(chalk, 0, 2, 9, 4); },
  crossed_bars: (p) => { for (const side of sides) { p.box(steel, 0, 0, side * 2, 7, 74, 7, side * .72); p.box(navy, 0, 0, side * 2, 8.4, 9, 8.4, side * .72); } p.ball(gold, 0, 0, 7, 5); },
  bar_panel: (p) => railed(p, steel, navy, 6, 62, 74),
  barrier: (p) => { railed(p, steel, steel, 8, 66, 34, 1.7); for (const side of sides) p.box(steel, side * 26, -22, 0, 5, 12, 20); p.box(lemon, 0, 0, 3, 46, 11, 2); },
  carton: (p) => { p.box(card, 0, 0, 0, 42, 34, 32); p.box(cream, 0, 0, 0, 8, 35, 33); for (const side of sides) p.box(card, side * 25, 19, 0, 17, 2, 30, side * -.5); },
  plank: (p) => { p.box(wood, 0, 0, 0, 15, 80, 7, .5); p.box(card, 0, 0, 3, 3, 70, 3, .5); for (const side of sides) p.ball(steel, -side * 17, side * 31, 5, 2.2); },
  domino: (p) => { p.box(black, 0, 4, 0, 32, 64, 12); p.box(white, 0, 4, 6.4, 27, 2, 1); for (const [x, y] of [[-7, 26], [7, 26], [-7, 14], [7, 14], [0, -12]] as const) disc(p, white, x, y, 6.6, 3.6, 1.4); },
  scaffold: (p) => { for (const side of sides) { post(p, orange, side * 22, -46, 0, 2.2, 2.2, 92); p.box(steel, 0, side * 24, 0, 48, 4, 4); p.box(orange, 0, 0, 0, 3, 62, 3, side * .75); } p.box(wood, 0, 4, 0, 50, 4, 20); },
  set_wall: (p) => { p.box(lilac, 0, 6, 0, 60, 76, 4); p.box(cream, 0, -28, 2, 60, 9, 3); p.box(pool, -12, 14, 3, 21, 25, 2); for (const [w, h] of [[21, 2], [2, 25]] as const) p.box(white, -12, 14, 4.2, w, h, 1.5); p.box(wood, 17, -5, 3, 17, 42, 2); p.ball(gold, 11, -7, 5, 1.8); },
  speaker: (p) => speaker(p, 0, 42),
  speaker_stack: (p) => { speaker(p, -26, 40); speaker(p, 18, 32); speaker(p, 50, 23); },
  door: (p) => { railed(p, steel, navy, 5, 42, 76); p.box(navy, 22, 0, 0, 7, 78, 8); p.box(gold, 17, 0, 5, 9, 13, 5); p.ball(ink, 17, 0, 8, 2, 3.4, 1); },
  padlock: (p) => { p.box(gold, 0, -8, 0, 38, 32, 14); p.ring(steel, 0, 10, 0, 13, 3.6); p.ball(ink, 0, -5, 8, 4.4); p.box(ink, 0, -12, 8, 3.6, 10, 2); },
  crate_seat: (p) => { p.box(wood, 0, 0, 0, 34, 42, 30); for (const up of [-14, 0, 14]) p.box(card, 0, up, 1, 36, 7, 31); for (const side of sides) p.box(card, side * 15, 0, 2, 5, 43, 31); },
  plunger: (p) => { tube(p, wood, -34, 0, 0, 2, 2, 40); tube(p, red, 6, 0, 0, 5, 14, 14); p.ring(red, 0, 0, 0, 1, .5); },
  full_sign: (p) => { p.box(black, 0, 4, 0, 60, 30, 5); p.box(lit, 0, 4, 2, 55, 25, 3); for (const [x, w, bars] of [[-19, 9, [1, .05]], [-6, 9, [-1]], [6, 8, [-1]], [18, 8, [-1]]] as const) { p.box(white, x - w / 2 + 1, 4, 4.4, 2.6, 16, 2); for (const up of bars) p.box(white, x, 4 + up * 7, 4.4, w, 2.6, 2); } p.box(white, -2.8, 4, 4.4, 2.6, 16, 2); },
  toolbox: (p) => { p.box(red, 0, -4, 0, 42, 20, 20); p.box(steel, 0, 7, 0, 43, 4, 21); p.ring(black, 0, 10, 0, 9, 2); p.box(gold, 0, 5, 11, 7, 7, 2); post(p, steel, 14, 8, 0, 1.8, 1.8, 14, -.3); p.box(steel, 18, 22, 0, 9, 6, 4, -.3); },
  torch: (p) => { tube(p, steel, -8, 0, 0, 3.4, 3, 26); tube(p, gold, 17, 0, 0, 3.4, 1.8, 7); tube(p, flame, 24, 0, 0, 3.4, .4, 15); p.cord(black, 1.8, [-8, 0, 0], [-20, -8, 2], [-18, -30, 2]); p.box(red, -2, -7, 0, 4, 10, 4, .2); },
  chalk: (p) => { tube(p, white, -4, 0, 0, 3.8, 3.4, 24); tube(p, chalk, -5, 0, 0, 4, 4, 5); },
  keys: (p) => { p.ring(steel, 0, 2, 0, 11, 1.6); for (const a of [-.7, 0, .7]) { const x = sin(a) * 12, y = -cos(a) * 12 + 2; p.ring(gold, x, y - 3, 0, 4, 1.7); p.box(gold, x + sin(a) * 12, y - 14, 0, 3, 18, 3, a); p.box(gold, x + sin(a) * 15 + 3, y - 20, 0, 6, 3, 3, a); } },
  ruler: (p) => { tube(p, lemon, -30, 0, 0, .1, .1, .1); p.box(lemon, 10, 0, 0, 74, 11, 2.4); for (let k = 0; k < 12; k++) p.box(ink, -24 + k * 6, k % 3 === 0 ? 2 : 3.4, 1.6, 1.1, k % 3 === 0 ? 7 : 4, 1); },
  plug: (p) => { tube(p, black, -6, 0, 0, 7, 9, 16); for (const side of sides) tube(p, steel, 10, side * 4, 0, 1.7, 1.7, 11); tube(p, flame, 21, 0, 0, 3, .3, 8); p.cord(orange, 2.2, [-6, 0, 0], [-22, -4, 2], [-30, -26, 2], [-20, -46, 2]); },
  pipe: (p) => { tube(p, steel, -14, 0, 0, 3.2, 3.2, 58); tube(p, red, -16, 0, 0, 4, 4, 14); tube(p, navy, 40, 0, 0, 4.6, 4.6, 6); },

  // ---- the shout and the noise
  megaphone: (p) => { tube(p, white, -2, 2, 0, 4.5, 17, 34); tube(p, red, 31, 2, 0, 17, 20, 5); tube(p, red, -7, 2, 0, 5.4, 5.4, 6); p.cord(black, 2.2, [6, -2, 0], [7, -13, 0], [14, -11, 0], [15, -2, 0]); },
  gramophone: (p) => { p.cord(gold, 3, [-4, -4, 0], [-2, 6, 0], [6, 10, 0]); tube(p, gold, 4, 10, 0, 4, 12, 16); tube(p, gold, 19, 10, 0, 12, 28, 13); tube(p, plum, 28, 10, 0, 20, 24, 4.4); p.box(wood, -4, -10, 0, 20, 10, 18); },
  mic: (p) => { tube(p, black, -24, -7, 0, 2.6, 3.4, 24, .3); p.ball(steel, 3, 2, 0, 7.6); p.ring(gold, 0, 0, 0, 3, 1); },
  air_horn: (p) => { post(p, red, 0, -18, 0, 7.5, 7.5, 24); post(p, white, 0, -12, 0, 7.8, 7.8, 8); post(p, steel, 0, 6, 0, 3, 3, 6); tube(p, white, -3, 14, 0, 3, 13, 26); tube(p, white, 22, 14, 0, 13, 15, 3); },
  fan: (p) => { post(p, slate, 0, -10, 0, 2.6, 2.6, 24); p.ring(steel, 0, 34, 0, 23, 2); p.ring(steel, 0, 34, 3, 14, 1); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + .4; p.ball(pool, sin(a) * 11, 34 + cos(a) * 11, 0, 5.4, 10, 1.6, -a + .5); } p.ball(red, 0, 34, 4, 4.4); },
  hanky: (p) => { p.ball(pale, 4, 2, 0, 13, 9, 5, .2); for (const [x, y, a] of [[-8, -7, .5], [2, -11, 0], [13, -8, -.4]] as const) p.tuft(pale, x, y, 0, 7, 17, PI + a); p.box(leaf, 5, 3, 5, 8, 2, 1, .4); },
  cymbals: (p) => { p.shape(gold, new THREE.CylinderGeometry(20, 20, 1.8, 30).rotateZ(PI / 2 - .2), 6, 2, 0); p.shape(gold, new THREE.SphereGeometry(7, 16, 9).scale(.5, 1, 1), 8, 2, 0); p.ball(red, 0, 1, 0, 4.4); },
  alarm: (p) => { p.box(slate, 30, 4, -4, 58, 66, 4); disc(p, red, 30, 8, 0, 26, 5); p.ball(red, 30, 8, 2, 23, 23, 13); p.ring(white, 30, 8, 4, 20, 1.6); p.ball(steel, 30, 8, 14, 6, 6, 4); for (const x of sides) for (const y of sides) p.ball(steel, 30 + x * 25, 4 + y * 29, 0, 2.4); p.box(black, 30, -23, 1, 14, 9, 7); tube(p, wood, -14, -8, 9, 2, 2, 34, .45); p.ball(steel, 18, 8, 15, 7); },
  ring_bell: (p) => { p.box(navy, 26, -18, 0, 34, 7, 14); p.ball(gold, 26, -10, 0, 17, 13, 13); post(p, steel, 26, 1, 0, 2, 2, 6); tube(p, wood, -12, 8, 5, 2, 2, 30, -.3); p.ball(steel, 18, 2, 6, 5.4); },
  hand_bell: (p) => { post(p, wood, 0, -4, 0, 3, 2.6, 18); p.shape(gold, new THREE.CylinderGeometry(6, 17, 22, 24), 0, -15, 0); p.ring(gold, 0, -26, 0, 17, 2, PI / 2); p.ball(steel, 0, -28, 0, 4.4); },
  broom: (p) => { tube(p, wood, -34, 0, 0, 2, 2, 66); p.box(red, 35, 0, 0, 7, 22, 9); for (let k = -3; k <= 3; k++) p.box(lemon, 46, k * 3.4, 0, 17, 3, 7, k * -.05); },
  shovel: (p) => { tube(p, wood, -30, 0, 0, 2.2, 2.2, 56); p.ring(black, -34, 0, 0, 6, 1.8); p.ball(steel, 37, 0, 0, 15, 11, 3); p.box(steel, 27, 0, 0, 10, 20, 3); },

  // ---- the party
  popper: (p) => { tube(p, chalk, -13, 0, 0, 1.6, 11, 27); tube(p, gold, 12, 0, 0, 11, 12, 3); for (const x of [-5, 3]) p.ring(gold, x, 0, 0, 1, .4); tube(p, pool, -4, 0, 0, 5.6, 7.4, 4); p.cord(white, .9, [-13, 0, 0], [-20, -4, 0], [-22, -14, 0]); p.ring(white, -22, -17, 0, 3.4, 1); },
  cannon: (p) => { tube(p, chalk, -24, 0, 0, 13, 15, 56); tube(p, gold, 30, 0, 0, 16.5, 18, 6); tube(p, gold, -26, 0, 0, 15, 14, 6); tube(p, pool, -6, 0, 0, 14.6, 15.2, 10); tube(p, ink, 35, 0, 0, 14, 14, 1.6); },
  open_box: (p) => { p.box(card, 0, -8, 0, 40, 28, 32); p.box(glow, 0, 6, 0, 34, 3, 26); for (const side of sides) p.box(card, side * 25, 13, 0, 18, 2, 31, side * .7); p.box(chalk, 0, -8, 1, 8, 29, 32); },
  jerrycan: (p) => { p.box(leaf, 0, -4, 0, 28, 34, 15); for (const side of sides) p.box(emerald, 0, -4, 6, 4, 34, 6, side * .62); p.cord(black, 2.2, [-9, 13, 0], [-4, 20, 0], [4, 20, 0], [7, 13, 0]); tube(p, black, 11, 14, 0, 3.6, 2.6, 15, .5); },
  crate: (p) => { p.box(wood, 0, 0, 0, 48, 42, 38); for (const side of sides) { p.box(card, 0, side * 17, 1, 50, 7, 39); p.box(card, side * 20, 0, 2, 7, 43, 39); p.box(card, 0, 0, 2, 6, 48, 38, side * .8); } },
  pompoms: (p) => { for (let k = 0; k < 16; k++) p.tuft(k % 2 === 0 ? chalk : lemon, sin(k * 2.4) * 8, cos(k * 2.4) * 8, (k % 3 - 1) * 6, 4.4, 17, -k * 2.4); p.ball(chalk, 0, 0, 0, 9); },
  towel: (p) => { p.cord(white, 3, [0, 0, 0], [10, 12, 0], [26, 14, 2]); p.box(white, 32, 12, 0, 30, 17, 3, -.25); for (const x of [23, 40]) p.box(chalk, x, 12 - (x - 32) * .25, .6, 4, 17.6, 3.2, -.25); },
  maracas: (p) => { post(p, wood, 0, -6, 0, 2.4, 2.4, 18); p.ball(red, 0, 20, 0, 9.4, 12, 9.4); p.ring(lemon, 0, 20, 0, 9.6, 1.6, PI / 2); },
  guitar: (p) => { p.ball(red, 0, -4, 0, 15, 13, 4); p.ball(red, 13, 1, 0, 11, 10, 4); p.ball(white, 4, -2, 3, 8, 6, 2); tube(p, wood, 18, 3, 1, 2.8, 2.4, 40, .12); p.box(black, 60, 10, 1, 12, 8, 4, .12); for (const up of [-1.4, 1.4]) tube(p, steel, 2, up, 5, .5, .5, 56, .12); },
  chair: (p) => { p.box(gold, 0, 0, 0, 28, 4, 24); p.box(red, 0, 3, 0, 25, 4, 21); for (const x of sides) for (const z of sides) post(p, gold, x * 12, -26, z * 9, 1.8, 1.8, 26); for (const x of sides) post(p, gold, x * 12, 0, -10, 1.8, 1.8, 34); p.box(red, 0, 25, -10, 22, 15, 3); p.box(gold, 0, 35, -10, 28, 4, 4); },
  balloon: (p) => { p.cord(white, .8, [0, 0, 0], [3, 20, 0], [0, 40, 0]); p.ball(red, 0, 60, 0, 18, 22, 18); p.tuft(red, 0, 37, 0, 4, 8, 0); p.ball(white, -7, 68, 14, 4, 6, 2, .4); },
  popcorn: (p) => { p.shape(white, new THREE.CylinderGeometry(15, 11, 26, 20), 0, 0, 0); for (let k = 0; k < 10; k++) { const a = k * PI / 5; p.box(red, sin(a) * 12.6, 0, cos(a) * 12.6, 3.4, 26, 3.4); } for (let k = 0; k < 14; k++) p.ball(k % 3 === 0 ? lemon : cream, sin(k * 2.4) * (3 + k * .7), 15 + (k % 4) * 2, cos(k * 2.4) * (3 + k * .7), 4.6); },
  drinks: (p) => { p.box(steel, 0, 0, 0, 44, 3, 26); for (const [x, color] of [[-14, chalk], [0, lemon], [14, pool]] as const) { post(p, color, x, 2, 0, 4, 6.4, 15); p.ball(red, x + 5, 18, 2, 2.6); p.box(leaf, x - 3, 20, 0, 1.4, 12, 1.4, .3); } },
  tray: (p) => { p.box(steel, 0, 0, 0, 48, 3, 28); for (let k = 0; k < 6; k++) { const x = (k % 3 - 1) * 14, z = k < 3 ? -6 : 7; p.box([orange, cream, chalk][k % 3]!, x, 5, z, 9, 7, 8); p.box(wood, x, 12, z, 1.2, 9, 1.2); p.box(red, x + 2.6, 15, z, 5, 3.4, .8); } },

  // ---- gifts
  prize: (p) => boxed(p, pool, chalk, 40),
  parcel: (p) => { boxed(p, card, red, 27); p.box(white, 6, -4, 12, 9, 6, 1.4); },
  house: (p) => { p.box(cream, 0, -6, 0, 42, 30, 32); p.shape(red, new THREE.CylinderGeometry(0, 34, 22, 4).rotateY(PI / 4), 0, 20, 0); p.box(wood, 0, -13, 16, 9, 16, 2); for (const side of sides) p.box(pool, side * 13, -3, 16, 8, 8, 2); p.box(slate, 12, 25, 0, 6, 16, 6); p.box(chalk, 0, -6, 0, 5, 31, 34); },
  envelope: (p) => { p.box(white, 0, 0, 0, 40, 26, 2.4); for (const side of sides) p.box(lilac, side * 9, 5, 1.6, 23, 2, 1.4, -side * .62); p.ball(red, 0, -1, 2, 4.6, 4.6, 1.6); },
  bin: (p) => { p.shape(emerald, new THREE.CylinderGeometry(19, 14, 34, 20), 0, 0, 0); for (const up of [-10, 0, 10]) p.ring(teal, 0, up, 0, 16.4 + up * .14, 1.4, PI / 2); p.box(red, -7, 21, 0, 10, 14, 9, .4); p.ball(lemon, 7, 21, 3, 7); p.box(blue, 2, 25, -5, 7, 18, 6, -.3); },
  spy_camera: (p) => { p.cord(black, 2.4, [-14, -11, 0], [-12, 0, 0], [12, 0, 0], [14, -11, 0]); p.box(white, 2, -22, 0, 42, 21, 17); p.box(slate, 2, -11, 0, 44, 4, 19); lensed(p, 23, -22, 0, 8, 10); p.ball(lit, -10, -20, 9, 6, 6, 3); p.ring(black, -10, -20, 8, 6, 1.6); p.box(black, 8, -28, 9, 14, 3, 1); },
  armful: (p) => { p.box(card, -6, -4, 0, 32, 24, 22, .12); p.box(blue, 17, 5, 3, 22, 26, 16, -.2); p.ball(lemon, -4, 16, 2, 10); p.box(cream, 8, 25, -3, 20, 13, 5, .5); post(p, leaf, -22, 6, 0, 5, 6, 15, .4); p.ring(leaf, -31, 13, 0, 5, 1.6); p.ball(red, 26, 23, 4, 6.4); p.ring(steel, 18, -12, 10, 9, 2.4); },
  dice: (p) => { for (const [x, y, tilt] of [[-12, -4, .3], [12, 7, -.35]] as const) { p.box(red, x, y, 0, 20, 20, 20, tilt); for (const [a, b] of [[-5, 5], [0, 0], [5, -5]] as const) p.ball(white, x + a * cos(tilt) - b * sin(tilt), y + a * sin(tilt) + b * cos(tilt), 10, 2.3, 2.3, 1); } },
  teddy: (p) => { p.ball(wood, 0, -8, 0, 12, 14, 10); p.ball(wood, 0, 11, 0, 11); p.ball(cream, 0, 8, 9, 5, 4, 3); p.ball(ink, 0, 10, 11, 1.8); for (const side of sides) { p.ball(wood, side * 9, 20, 0, 4.6); p.ball(wood, side * 12, -3, 3, 5, 9, 5, side * .6); p.ball(wood, side * 8, -20, 4, 6, 8, 6); p.ball(ink, side * 4, 14, 9, 1.6); } p.ball(red, 0, 1, 9, 5, 3, 2); },
  ticket: (p) => { p.box(gold, 0, 8, 0, 44, 21, 2.4); p.box(cream, 0, 8, .8, 34, 14, 2.4); p.box(red, 0, 8, 2, 12, 3, 1.4); p.box(red, 0, 8, 2, 3, 12, 1.4); },
  cheque: (p) => { p.box(leaf, 0, 6, 0, 84, 38, 3); p.box(pale, 0, 6, 1, 78, 32, 3); p.box(ink, -12, 14, 3, 40, 3, 1); p.box(ink, -8, 5, 3, 48, 3, 1); p.box(chalk, 24, -3, 3, 22, 2.4, 1, .2); p.box(gold, 27, 13, 3, 16, 10, 1.4); },

  // ---- the camera
  phone: (p) => { p.box(black, 0, 14, 0, 19, 34, 3.6); p.box(pool, 0, 14, 1.4, 16, 29, 2.4); p.ball(ink, 5, 26, -3, 2.6); post(p, slate, 0, -16, 0, 1.8, 1.8, 16); },
  frame: (p) => { for (const side of sides) { p.box(lemon, side * 41, 14, 0, 7, 62, 5); p.box(lemon, 0, 14 + side * 28, 0, 88, 7, 5); } p.box(red, 27, 22, 4, 25, 7, 4, .6); p.box(red, 16, 14, 4, 17, 7, 4, .02); p.box(red, 17, 14, 4, 7, 17, 4, .02); },
  camera: (p) => { p.box(black, 0, 2, 0, 34, 22, 16); lensed(p, 16, 1, 0, 7.4, 13); for (const x of [-9, 9]) disc(p, slate, x, 20, 0, 9.4, 5); for (const x of [-9, 9]) disc(p, steel, x, 20, 2, 3, 3); p.ball(lit, -11, 6, 9, 2.6); },
  old_camera: (p) => { p.box(wood, 0, 0, 0, 30, 30, 20); for (let k = 0; k < 4; k++) p.box(k % 2 === 0 ? black : red, 17 + k * 3.4, 0, 0, 3.4, 26 - k * 2, 17); lensed(p, 30, 0, 0, 7.4, 8); p.box(black, -22, -2, 0, 16, 36, 24, .2); post(p, steel, -4, 15, 0, 1.6, 1.6, 20); p.box(glow, -4, 38, 0, 24, 9, 6); },
  tripod: (p) => { p.box(black, 0, 18, 0, 30, 19, 4); p.box(pool, 0, 18, 2, 26, 15, 2.4); p.ring(glow, 0, 18, -3, 24, 3); post(p, steel, 0, -14, 0, 1.7, 1.7, 23); for (const a of [-.45, 0, .45]) p.box(steel, sin(a) * 15, -28, a === 0 ? 7 : 0, 2.4, 33, 2.4, a); },
  live_lamp: (p) => { p.box(black, 0, 6, 0, 46, 24, 11); p.box(lit, 0, 6, 4, 41, 19, 5); for (const [x, w] of [[-14, 7], [-4, 0], [5, 8], [15, 7]] as const) { if (w > 0 && x !== 5) p.box(white, x - 2.6, 6, 7, 2.4, 11, 1.4); if (x === -14) p.box(white, x, 1.6, 7, 7, 2.4, 1.4); if (x === -4) p.box(white, x, 6, 7, 2.4, 11, 1.4); if (x === 5) for (const side of sides) p.box(white, x + side * 1.9, 6, 7, 2.2, 11.4, 1.4, -side * .3); if (x === 15) for (const up of [-4.4, 0, 4.4]) p.box(white, x + .6, 6 + up, 7, 7, 2.2, 1.4); } },
  clapper: (p) => { p.box(black, 0, -2, 0, 42, 30, 3); p.box(black, -1, 19, 0, 44, 7, 4, .22); p.box(black, 0, 13, 0, 42, 6, 4); for (let k = -2; k <= 2; k++) { p.box(white, k * 9, 13, 1, 4, 6.4, 4, -.5); p.box(white, k * 9 - 1, 19 + k * 2, 1, 4, 7.2, 4, .72); } p.box(white, 0, -1, 2, 34, 1.4, 1); p.box(white, 0, -9, 2, 34, 1.4, 1); },
  spotlight: (p) => { tube(p, black, -14, 6, 0, 11, 16, 26); tube(p, glow, 11, 6, 0, 14, 14, 2); for (const up of sides) p.box(slate, 16, 6 + up * 17, 0, 15, 2, 26, up * .5); p.cord(steel, 2, [-10, 6, 13], [-4, -10, 13], [0, -13, 0]); },
  projector: (p) => { p.box(slate, 0, 0, 0, 34, 22, 18); lensed(p, 16, 0, 0, 5.6, 10); for (const [x, y] of [[-12, 21], [9, 24]] as const) { p.ring(steel, x, y, 0, 11, 2); for (const a of [0, PI / 3, 2 * PI / 3]) p.box(steel, x, y, 0, 2.4, 21, 2, a); } p.box(glow, 28, 0, 0, 1.5, 7, 7); },
  flashlight: (p) => { tube(p, lemon, -15, 0, 0, 4.6, 4.6, 26); tube(p, black, 10, 0, 0, 5, 9.4, 8); tube(p, glow, 18, 0, 0, 8.8, 8.8, 1.8); p.box(red, 0, 5, 0, 6, 2.4, 3.6); },
  binoculars: (p) => { for (const side of sides) { tube(p, black, -10, 4, side * 7, 5, 7.6, 24); tube(p, pool, 14, 4, side * 7, 6.6, 6.6, 1.6); } p.box(slate, 0, 4, 0, 10, 5, 8); },
  television: (p) => { p.box(wood, 0, 6, 0, 46, 36, 20); p.box(ink, -5, 6, 9, 32, 27, 4); p.box(pale, -5, 6, 11, 28, 22, 2); for (const side of sides) p.tuft(slate, -5 + side * 5, 6, 12.4, 6, 11, -side * PI / 2); for (const up of [12, 3]) disc(p, gold, 16.5, up, 11, 2.6, 2); for (const side of sides) p.cord(steel, .9, [0, 24, 0], [side * 15, 46, 0]); },

  spinner: (p) => { for (let k = 0; k < 9; k++) { const a = k * 2 * PI / 9; p.ball(k < 3 ? white : k < 6 ? steel : slate, sin(a) * 21, 30 + cos(a) * 21, 0, 6 - k * .45); } post(p, slate, 0, -8, 0, 1.6, 1.6, 18); },

  // ---- papers and signs
  scroll: (p) => { p.box(cream, 0, -12, 0, 32, 66, 1.8); tube(p, wood, -20, 21, 0, 3.6, 3.6, 40); tube(p, cream, -17, -46, 2, 5, 5, 34); for (let k = 0; k < 7; k++) p.box(ink, -1 + (k % 2) * 2, 12 - k * 8, 1.4, 22 - (k % 3) * 4, 2, 1); },
  story_book: (p) => { for (const side of sides) { p.box(plum, side * 14, 0, -1.6, 28, 36, 3, side * .12); p.box(cream, side * 13, 1, 1, 25, 32, 3, side * .12); for (let k = 0; k < 4; k++) p.box(ink, side * 13, 9 - k * 6, 3, 17, 1.6, .8, side * .12); } p.ball(glow, 0, 6, 9, 5.4); },
  clicker: (p) => { p.box(wood, 0, 4, 0, 32, 42, 2.6); p.box(white, 0, 1, 1.6, 27, 34, 2); p.box(steel, 0, 24, 2, 13, 6, 4); for (let k = 0; k < 4; k++) { p.box(ink, 4, 12 - k * 8, 3, 13, 1.8, .8); for (let n = 0; n < 2; n++) p.box(chalk, -10 + n * 3, 12 - k * 8, 3, 1.4, 5, .8); } },
  abacus: (p) => { for (const side of sides) { p.box(wood, side * 25, 4, 0, 4, 42, 6); p.box(wood, 0, 4 + side * 20, 0, 54, 4, 6); } for (let k = 0; k < 4; k++) { const y = 17 - k * 9; tube(p, steel, -24, y, 0, .8, .8, 48); for (let n = 0; n < 5; n++) p.ball([red, lemon, pool, chalk][k]!, -20 + n * 6 + (n > 2 - k % 3 ? 15 : 0), y, 0, 2.9, 3.9, 3.9); } },
  quiet_sign: (p) => { sign(p, red, white, 42, 24); p.ball(white, 0, 30, 4, 8.4, 8.4, 1.6); p.box(red, 0, 30, 6, 2.6, 13, 1.4); },
  stop_sign: (p) => { post(p, steel, 0, -8, 0, 1.8, 1.8, 26); p.shape(white, new THREE.CylinderGeometry(22, 22, 3, 8).rotateY(PI / 8).rotateX(PI / 2), 0, 38, 0); p.shape(red, new THREE.CylinderGeometry(19.6, 19.6, 3, 8).rotateY(PI / 8).rotateX(PI / 2), 0, 38, 1.4); p.box(white, 0, 38, 3.4, 25, 6.4, 1.4); },
  flags: (p) => { post(p, wood, 0, -8, 0, 1.6, 1.6, 42); p.box(lemon, 12, 25, 0, 23, 17, 1.6, .1); p.box(chalk, 12, 25, .6, 8, 17.4, 1.8, .1); },
  wands: (p) => { post(p, black, 0, -7, 0, 2.8, 2.8, 14); post(p, lit, 0, 6, 0, 3.6, 3, 28); p.ball(lit, 0, 34, 0, 3); },
  stopwatch: (p) => { disc(p, gold, 0, 8, 0, 17, 5); disc(p, white, 0, 8, 2.4, 14, 2); p.box(ink, 0, 13, 4, 1.8, 10, 1); p.box(red, 4, 8, 4, 9, 1.8, 1); post(p, gold, 0, 24, 0, 2.4, 2.4, 6); p.ring(gold, 0, 33, 0, 4.4, 1.3); },

  // ---- hands and disguises
  foam_hand: (p) => { tube(p, wood, -26, 0, 0, 1.8, 1.8, 34); p.box(white, 14, 0, 0, 17, 15, 6); tube(p, white, 20, 4, 0, 3.4, 3, 19); for (const up of [-1, -5.6]) p.ball(white, 23, up, 1, 4, 2.6, 3); p.ball(white, 12, 9, 1, 3, 6, 3, -.5); },
  big_finger: (p) => { p.box(blue, 0, 7, 0, 30, 28, 11); post(p, blue, -5, 18, 0, 6.6, 6, 34); p.ball(blue, -5, 52, 0, 6); for (const x of [4.6, 11.6]) p.ball(blue, x, 21, 2, 4.4, 7, 5); p.ball(blue, 17, 7, 2, 5, 10, 5, .3); p.box(white, -4, 7, 6, 3.4, 14, 1.6); },
  big_glove: (p) => { p.box(red, 6, 0, 0, 23, 25, 13); tube(p, red, 14, 6, 0, 5.6, 5, 34); p.ball(red, 48, 6, 0, 5); for (const up of [-1, -8]) p.ball(red, 20, up, 2, 7, 4.4, 6); tube(p, white, -14, 0, 0, 11, 12, 11); },
  pointers: (p) => { p.box(white, 3, 0, 0, 13, 13, 8); tube(p, white, 7, 3, 0, 3.6, 3, 24); tube(p, black, -9, 0, 0, 7, 7.4, 8); },
  thumb: (p) => { p.box(blue, 0, 6, 0, 28, 24, 12); post(p, blue, -7, 14, 0, 6.6, 6, 22); p.ball(blue, -7, 37, 0, 6.2); for (const up of [-1, 6, 13]) p.ball(blue, 13, up, 3, 6, 3.6, 6); p.box(white, 0, -10, 0, 26, 9, 14); },
  // His own hand, shut, its thumb up.
  thumb_up: (p) => { p.ball(plum, 0, 0, 5, 11, 11, 10); for (const up of [-7, -.5, 6]) p.ball(0x934387, 4, up, 12, 7.6, 3.3, 5.4); p.cord(plum, 4.6, [-4, 6, 6], [-5, 15, 7], [-3, 24, 6]); p.ball(plum, -3, 24, 6, 4.9); p.ball(lilac, -3, 25, 10, 3.1, 3.8, 1.5); },
  // His own hand again: one finger out, and three, four and five of them up.
  finger: (p) => { fist(p); digit(p, -4, 6, -5, 27); p.ball(0x934387, 3, 8, 11, 5, 3.4, 5); },
  up_3: (p) => { fist(p); for (const k of [-1, 0, 1]) digit(p, k * 6, 6, k * 12, 27 - Math.abs(k) * 2); },
  up_4: (p) => { fist(p); for (const k of [-1.5, -.5, .5, 1.5]) digit(p, k * 5, 6, k * 10, 28 - Math.abs(k) * 3); },
  up_5: (p) => { fist(p); for (const k of [-1.5, -.5, .5, 1.5]) digit(p, k * 5, 6, k * 10, 28 - Math.abs(k) * 3); digit(p, -8, -2, -19, 9); },
  // Flat, its palm down: so tall.
  flat_hand: (p) => { p.ball(plum, 0, 0, 4, 12, 5, 11); for (const k of [-1.5, -.5, .5, 1.5]) p.cord(plum, 3.4, [k * 5, 0, 10], [k * 6, 1, 18], [k * 7, 0, 25]); p.cord(plum, 3.4, [-9, 0, 4], [-16, 1, 8], [-20, 0, 13]); },
  grabber: (p) => { tube(p, orange, -24, 0, 0, 2.2, 2.2, 50); for (const side of sides) p.cord(steel, 2.4, [26, 0, 0], [34, side * 11, 0], [47, side * 4, 0]); p.box(black, -22, -5, 0, 5, 12, 5); },
  gloves: (p) => { p.ball(red, 4, 4, 0, 14, 13, 12); p.ball(red, -2, 12, 6, 6, 7, 6); tube(p, white, -17, 1, 0, 8, 9, 9); },
  puppet: (p) => { p.ball(leaf, 0, 18, 0, 14, 12, 12); p.ball(ink, 7, 14, 4, 9, 4.4, 8); for (const side of sides) { p.ball(white, side * 6, 28, 5, 5.4); p.ball(ink, side * 6 + 1.5, 28, 10, 2.2); } for (let k = -2; k <= 2; k++) p.tuft(orange, k * 5, 32 - Math.abs(k) * 2, -3, 3, 13, -k * .3); post(p, leaf, 0, -10, 0, 10, 9, 20); p.box(red, 14, 13, 5, 10, 2, 5, -.3); },
  mask: (p) => { p.ball(pale, 0, 1, 23, 25, 27, 8); for (const side of sides) { p.ball(ink, side * 9, 8, 30, 6, 8.4, 3, side * .3); p.ball(red, side * 9, 7, 32.6, 1.8); p.box(ink, side * 10, 20, 28, 12, 2.4, 3, side * .5); } p.ball(ink, 0, -13, 29, 14, 5, 3); for (let k = -3; k <= 3; k++) p.tuft(white, k * 3.7, -11 + .3 * k * k, 32, 1.8, 6, PI); p.box(red, 9, -3, 31, 1.6, 9, 1.4); },
  shades: (p) => { for (const side of sides) { p.box(black, side * 9.6, 5, 28, 16, 11, 4, side * .06); p.box(pool, side * 9.6 - 3, 8, 30.4, 5, 2, 1, .4); p.box(black, side * 19, 8, 18, 3, 3, 22); } p.box(black, 0, 8, 28, 6, 3, 3); },
  pumpkin: (p) => { for (let k = 0; k < 9; k++) { const a = k * 2 * PI / 9; p.ball(orange, sin(a) * 13, 0, cos(a) * 12, 19, 25, 17); } post(p, leaf, 0, 22, 0, 4, 2.6, 12, .2); for (const side of sides) p.shape(glow, new THREE.CylinderGeometry(6.4, 6.4, 2, 3).rotateX(PI / 2), side * 10, 7, 29); p.box(glow, 0, -9, 29, 26, 5, 2); for (const x of [-7, 4]) p.box(orange, x, -7.4, 30, 4, 4, 2); },
  // His lids held up with two clothes pegs, so he cannot blink.
  pegs: (p) => { for (const side of sides) { p.ball(white, side * 10.5, 5, 25, 10.4); p.ball(ink, side * 10.5 + 2, 5, 34.4, 3.6, 4.4, 2); for (const lap of sides) p.box(lemon, side * 13 + lap * 3, 27, 30, 4.4, 28, 7, side * -.2 + lap * .07); p.ring(steel, side * 13, 25, 34, 4.4, 1.6); } },
  pop_eyes: (p) => { p.box(red, 0, 6, 27, 42, 8, 5); for (const side of sides) { for (let k = 0; k < 6; k++) p.ring(steel, side * (11 + k * 1.1), 6 + k * .5, 30 + k * 2.4, 5.4, 1.1); p.ball(white, side * 18, 10, 47, 13); p.ball(ink, side * 18 + 4, 10, 58, 5.4, 6.4, 3); p.ball(red, side * 18 - 7, 3, 56, 1.6); } },
  headband: (p) => { p.ring(chalk, 0, 9, 3, 27, 3, PI / 2); for (const side of sides) p.box(chalk, 27 + side * 2, 4 - side * 3, -8, 16, 4, 2, -.6 - side * .3); },
  nightcap: (p) => { p.shape(blue, new THREE.CylinderGeometry(3, 25, 34, 22), -6, 32, 2, .3); p.ring(white, 0, 17, 2, 24, 4, PI / 2); p.cord(blue, 4, [-11, 47, 2], [-24, 50, 4], [-34, 36, 6]); p.ball(white, -36, 31, 6, 6.4); for (const [x, y] of [[-6, 27], [5, 31], [-11, 38]] as const) p.ball(lemon, x, y, 21 - (y - 27) * .7, 2.4); },
  ghost: (p) => { p.ball(pale, 0, 4, 1, 33, 28, 27); p.shape(pale, new THREE.CylinderGeometry(33, 44, 58, 26), 0, -25, 1); for (let k = 0; k < 13; k++) { const a = k * 2 * PI / 13; p.ball(pale, sin(a) * 38, -54, cos(a) * 38 + 1, 10, 8, 10); } for (const side of sides) p.ball(ink, side * 10, 7, 26, 5.4, 8.4, 3); p.ball(ink, 0, -10, 29, 7, 9, 4); },
  bed_sheet: (p) => { p.ball(lilac, 0, 9, -5, 35, 25, 25); for (let k = 0; k < 11; k++) { const a = PI * (.34 + k * .132); p.ball(k % 2 === 0 ? lilac : chalk, sin(a) * 34, -18, cos(a) * 30 - 3, 10, 36, 10); } for (let k = -3; k <= 3; k++) p.ball(white, k * 10, 24 - k * k * 1.5, 15 - k * k * .9, 7, 5, 6); },
  blanket: (p) => { p.ball(red, 0, 5, -4, 36, 28, 27); for (let k = 0; k < 13; k++) { const a = PI * (.3 + k * .117), x = sin(a) * 36, z = cos(a) * 32 - 3; p.ball(k % 2 === 0 ? red : 0xb52a3a, x, -28, z, 11, 44, 11); for (const up of [0, -30]) p.ball(lemon, x * 1.05, up, z * 1.05, 9.6, 3.4, 10); } },

  // ---- the dark, and what is left of the house
  cord: (p) => { p.cord(cream, 1.6, [0, 0, 0], [0, 40, 0], [1, 92, 0]); p.ball(wood, 0, -4, 0, 5.4, 8, 5.4); p.ball(gold, 0, 5, 0, 3); },
  bulb: (p) => { p.cord(black, 1.3, [0, 16, 0], [1, 50, 0], [0, 88, 0]); post(p, black, 0, 8, 0, 5, 4, 10); p.ball(glow, 0, 0, 0, 10.5, 12, 10.5); },
  fader: (p) => { p.box(black, 0, 4, 0, 28, 58, 8); p.box(ink, 0, 4, 4, 5, 48, 2); for (let k = -3; k <= 3; k++) p.box(k > 0 ? lit : pool, 9, 4 + k * 7, 5, 6, 3, 1.4); p.box(red, 0, 18, 7, 19, 8, 8); },
  dial: (p) => { p.box(black, 0, 4, 0, 52, 50, 8); disc(p, steel, 0, 4, 5, 19, 6); disc(p, slate, 0, 4, 9, 15, 4); p.box(white, 7, 11, 12, 4, 15, 2, -.8); for (let k = 0; k <= 10; k++) { const a = -2.3 + k * .46; p.ball(k > 8 ? lit : pool, sin(a) * 23, 4 + cos(a) * 21, 5, k > 8 ? 3 : 1.8); } },
  curtain: (p) => { for (let k = 0; k < 7; k++) post(p, k % 2 === 0 ? red : 0xb52a3a, (k - 3) * 7.4, -34, k % 2 === 0 ? 2 : -1, 5.6, 4.6, 76); p.box(gold, 0, 43, 1, 60, 5, 7); p.box(gold, 0, -34, 2, 58, 4, 8); },
  lampshade: (p) => { p.shape(lemon, new THREE.CylinderGeometry(12, 24, 26, 26), 0, 14, 0); p.ring(gold, 0, 1, 0, 24, 1.5, PI / 2); p.ball(glow, 0, 0, 0, 8); post(p, gold, 0, -24, 0, 2, 2, 24); p.ball(gold, 0, -25, 0, 11, 3.4, 11); for (let k = -3; k <= 3; k++) p.ball(red, k * 7, -1, 20 - k * k * 1.6, 2); },
  lantern: (p) => { p.ring(steel, 0, 2, 0, 8, 1.4); p.box(black, 0, -9, 0, 19, 4, 19); p.box(glow, 0, -21, 0, 14, 20, 14); for (const x of sides) for (const z of sides) p.box(black, x * 8, -21, z * 8, 2.4, 22, 2.4); p.box(black, 0, -33, 0, 21, 4, 21); },
  vent: (p) => { for (const side of sides) { p.box(steel, side * 28, 6, 0, 6, 46, 6); p.box(steel, 0, 6 + side * 22, 0, 60, 6, 6); } for (let k = -3; k <= 3; k++) p.box(slate, 0, 6 + k * 5.4, 1, 52, 2.6, 6); for (const x of sides) for (const y of sides) p.ball(ink, x * 28, 6 + y * 22, 4, 1.8); },
  door_frame: (p) => { for (const side of sides) p.box(cream, side * 30, 2, -2, 7, 92, 9); p.box(cream, 0, 49, -2, 67, 7, 9); p.box(wood, 23, 1, 7, 13, 86, 26); p.ball(gold, 17, -2, 21, 3); },
  shield: (p) => { p.ball(steel, 8, 8, 6, 30, 32, 5); p.ring(navy, 8, 8, 8, 29, 2.6); p.ring(navy, 8, 8, 10, 15, 1.4); p.cord(navy, 2.4, [0, 8, 11], [8, 13, 16], [16, 8, 11]); },
  mug: (p) => { p.shape(white, new THREE.CylinderGeometry(9.4, 9, 20, 22), 4, 8, 0); p.ring(white, -8, 8, 0, 6, 2.2); disc(p, wood, 4, 17.4, 0, .1, .1); p.shape(wood, new THREE.CylinderGeometry(8, 8, 1, 20), 4, 18, 0); p.ball(red, 4, 8, 9, 4.6, 4.6, 1.4); for (const x of [0, 7]) p.cord(pale, 1.2, [x, 21, 0], [x + 3, 27, 0], [x - 1, 33, 0]); },
  barbell: (p) => { tube(p, steel, -46, 0, 0, 1.9, 1.9, 92); for (const side of sides) { tube(p, black, side * 40 - 3, 0, 0, 19, 19, 6); tube(p, red, side * 33 - 2.4, 0, 0, 14, 14, 4.8); } },
  cup: (p) => { p.shape(gold, new THREE.CylinderGeometry(15, 6.4, 24, 26), 0, 20, 0); p.ring(gold, 0, 32, 0, 15, 1.7, PI / 2); for (const side of sides) p.ring(gold, side * 17, 22, 0, 7, 2); post(p, gold, 0, -1, 0, 3, 3, 10); p.box(black, 0, -5, 0, 20, 8, 16); p.ball(chalk, 0, 22, 12, 4.4, 4.4, 2); },
  bone: (p) => { tube(p, cream, -20, 2, 0, 5, 5, 40); for (const x of sides) for (const y of sides) p.ball(cream, x * 23, 2 + y * 5.6, 0, 7.4); },
  camp_chair: (p) => { p.box(blue, 0, 0, 0, 38, 5, 26); p.box(blue, -4, 22, -12, 36, 31, 4, .06); for (const side of sides) { p.box(steel, side * 17, -14, 0, 3, 38, 3, side * .55); p.box(steel, side * 20, 11, 3, 5, 3, 28); } p.box(white, -4, 27, -9.4, 22, 4, 1.4, .06); },
} satisfies Readonly<Record<string, (p: Piece) => void>>;

export type PropName = keyof typeof BUILDS;
export const PROP_NAMES = Object.keys(BUILDS) as readonly PropName[];

/** What has letters on it, which read the right way round whichever way he faces. */
export const LETTERED: ReadonlySet<PropName> = new Set<PropName>(['full_sign', 'live_lamp']);
/** What he wears, drawn on his head, and what he holds one of in each hand. */
export const HEAD_WORN: ReadonlySet<PropName> = new Set<PropName>(['mask', 'shades', 'pop_eyes', 'pegs', 'pumpkin', 'headband', 'nightcap', 'ghost', 'bed_sheet', 'blanket']);
export const PAIRED: ReadonlySet<PropName> = new Set<PropName>(['pompoms', 'maracas', 'flags', 'wands', 'gloves', 'cymbals', 'pointers']);

export function buildProp(name: PropName): Piece {
  const piece = new Piece();
  BUILDS[name](piece);
  return piece;
}
