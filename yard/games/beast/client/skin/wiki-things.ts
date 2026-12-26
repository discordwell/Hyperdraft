import * as THREE from "three";
import { hasBody } from "./body/man.ts";
import { makeCast } from "./cast.ts";
import { Piece, blue, chalk, coat, cream, emerald, gloss, grape, ink, navy, pool, sides, slate, steel, white } from "./kit.ts";
import { hisFace as faceOf } from "./paws.ts";
import { buildProp } from "./props.ts";

// What stands for each section of the wiki (../skin-wiki.tsx; asked for 2026-12-24: "a thing of the game's own for each
// section on the index", so that somebody who cannot read knows which section it is). Built from the shapes, the props and
// the cast the game has. Units are a prop's: about a hundred high, its face to us.

const gold = coat(0xffc13b, .22, .26), red = coat(0xe23b3b, 0, .16), lemon = coat(0xffdf4d, 0, .2), glow = coat(0xfff3bf, 0, 1), black = coat(0x1b2233, .2, .04), leaf = coat(0x59b85c, 0, .1), sky = coat(0x8fd6ea, 0, .2), orange = coat(0xf38a2e, 0, .2), lit = coat(0xbdfcf4, 0, .8);

const { PI, sin, cos } = Math;
const TAU = PI * 2;

type Put = (thing: THREE.Object3D, x: number, y: number, z: number, high: number, turn?: number) => void;
type Build = (p: Piece, put: Put) => void;
/** `small`: what is left of a group where it is drawn small (../skin-wiki.tsx `SMALL`): the front one alone (as asked, 2026-12-24). */
type Row = { readonly build: Build; readonly small?: Build; readonly turn?: number; readonly nod?: number };

/** An outline cut out of a sheet so thick, its face to us. */
const sheet = (thick: number, outline: readonly (readonly [number, number])[]): THREE.BufferGeometry => {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y))), { depth: thick, bevelEnabled: false });
  return g.setIndex(Array.from({ length: g.getAttribute("position").count }, (_, k) => k));
};
/** A star of a fright, flat, its face to us. */
const burst = (p: Piece, color: number, x: number, y: number, z: number, wide: number, points = 9, thick = 3): void => {
  p.shape(color, sheet(thick, Array.from({ length: points * 2 }, (_, k) => { const a = -k * PI / points, r = k % 2 === 0 ? wide : wide * .6; return [sin(a) * r, cos(a) * r] as const; })), x, y, z);
};
/** The Beast's own face, small (paws.ts); as the drawn one had it where a build is without his body: his mane, two eyes and his teeth. */
const hisFace = (p: Piece, x: number, y: number, z: number, wide: number): void => {
  if (hasBody()) return faceOf(p, x, y, z, wide * .92);
  for (let k = 0; k < 9; k++) { const a = (k - 4) * .36; p.tuft(grape, x + sin(a) * wide * .92, y + cos(a) * wide * .86, z - wide * .2, wide * .3, wide * .74, -a); }
  p.ball(grape, x, y, z, wide, wide * .92, wide * .34);
  for (const side of sides) { p.ball(white, x + side * wide * .34, y + wide * .3, z + wide * .3, wide * .27, wide * .3, wide * .12); p.ball(ink, x + side * wide * .3, y + wide * .28, z + wide * .42, wide * .11); }
  p.box(white, x, y - wide * .34, z + wide * .32, wide * 1.2, wide * .4, wide * .16);
  for (let k = -2; k <= 2; k++) p.box(ink, x + k * wide * .22, y - wide * .34, z + wide * .41, wide * .035, wide * .38, wide * .02);
};
/** Four bars between two rails, as he puts them up. */
const barsSign = (p: Piece, color: number, x: number, y: number, z: number, wide: number): void => {
  for (const up of sides) p.box(color, x, y + up * wide * .84, z, wide * 2, wide * .3, 3);
  for (let k = 0; k < 4; k++) p.box(color, x + (k - 1.5) * wide * .5, y, z, wide * .22, wide * 1.6, 2.6);
};
/** A loudspeaker with two waves of its noise. */
const loudSign = (p: Piece, color: number, x: number, y: number, z: number, wide: number): void => {
  p.box(color, x - wide * .82, y, z, wide * .5, wide * .66, 3);
  p.shape(color, sheet(3, [[-.7 * wide, .33 * wide], [-.7 * wide, -.33 * wide], [-.05 * wide, -.95 * wide], [-.05 * wide, .95 * wide]]), x, y, z - 1.5);
  for (const r of [.42, .86]) p.shape(color, new THREE.TorusGeometry(wide * r, wide * .1, 7, 16, 1.7).rotateZ(-.85), x + wide * .08, y, z);
};
/** One of the Site's enamelled plates. */
const plate = (p: Piece, y: number, tilt: number, ground: number, high = 34): void => {
  p.box(ink, 0, y, -1, 68, high, 4, tilt); p.box(ground, 0, y, .4, 63, high - 5, 4, tilt);
  for (const side of sides) p.ball(steel, side * 27, y + side * 27 * tilt, 3, 1.8);
};
/** A question mark. */
const asks = (p: Piece, color: number, x: number, y: number, z: number, high: number): void => {
  const k = high / 40;
  p.cord(color, 4.2 * k, [x - 11 * k, y + 9 * k, z], [x - 6 * k, y + 18 * k, z], [x + 4 * k, y + 18.5 * k, z], [x + 10.5 * k, y + 10 * k, z], [x + 4 * k, y + 1 * k, z], [x, y - 7 * k, z]);
  p.ball(color, x - 11 * k, y + 9 * k, z, 4.2 * k); p.ball(color, x, y - 7 * k, z, 4.2 * k); p.ball(color, x, y - 18 * k, z, 5.4 * k);
};
/** A card of his: its picture and the lines under it. */
const cardOf = (p: Piece, x: number, y: number, z: number, lean: number, ground: number, picture: (at: (across: number, up: number) => readonly [number, number]) => void): void => {
  const at = (a: number, b: number): readonly [number, number] => [x + a * cos(lean) - b * sin(lean), y + a * sin(lean) + b * cos(lean)];
  const slab = (color: number, a: number, b: number, front: number, w: number, h: number, thick: number): void => { const [px, py] = at(a, b); p.box(color, px, py, z + front, w, h, thick, lean); };
  slab(ink, 0, 0, -1.4, 55, 77, 3); slab(white, 0, 0, 0, 51, 73, 3.4);
  slab(ground, 0, 10, 1.6, 44, 36, 2);
  for (const [k, w] of [36, 30].entries()) slab(slate, 0, -19 - k * 9, 1.6, w, 4, 1.6);
  picture(at);
};

export const SECTION_THINGS = {
  // A thing in his cage, behind the bars he has put up: what a fight is.
  how: { turn: -.42, nod: .2, build: (p, put) => {
    for (const x of sides) for (const z of sides) p.box(steel, x * 50, 50, z * 34, 8, 104, 8);
    for (const y of [0, 100]) { for (const z of sides) p.box(steel, 0, y, z * 34, 108, 9, 9); for (const x of sides) p.box(steel, x * 50, y, 0, 9, 9, 68); }
    p.box(navy, 0, -3, 0, 100, 4, 66);
    for (const x of [-30, -10, 10, 30]) p.shape(steel, new THREE.CylinderGeometry(3, 3, 96, 14), x, 50, 34);
    p.box(chalk, 40, 101, 39.5, 30, 12, 1.4, -.06); p.box(cream, 41, 86, 40, 23, 19, 1.2, -.06); p.ball(gold, 36, 86.4, 41, 4.4, 4.4, 1); p.box(ink, 46, 86, 41, 2.6, 9, 1);
    put(makeCast("enemy/hall_moth").root, -2, 4, 2, 80, .36);
  } },
  cards: { turn: -.16, nod: .06, build: (p) => {
    cardOf(p, -33, 44, -8, .3, sky, (at) => { const [x, y] = at(0, 10); barsSign(p, steel, x, y, -4, 13); });
    cardOf(p, 33, 44, -4, -.3, leaf, (at) => { const [x, y] = at(0, 10); loudSign(p, white, x + 2, y, 0, 14); });
    cardOf(p, 0, 52, 4, 0, orange, () => { burst(p, chalk, 0, 62, 6, 20, 10); hisFace(p, 0, 61, 11, 10.5); });
  } },
  // Three that got out.
  foes: { turn: 0, nod: .08, build: (p, put) => {
    p.box(navy, 0, -4, 0, 4, 1, 4);
    put(makeCast("enemy/beast_scp_173").root, -38, 0, -30, 104, .2);
    put(makeCast("enemy/beast_chair").root, 40, 0, -26, 88, -.35);
    put(makeCast("enemy/hall_moth").root, 0, 0, 20, 74, 0);
  }, small: (_, put) => put(makeCast("enemy/hall_moth").root, 0, 0, 0, 100, 0) },
  relics: { turn: -.34, nod: .14, build: (p, put) => {
    p.box(navy, 0, -5, 0, 124, 9, 44); p.box(steel, 0, -1, 21, 124, 3, 4);
    const cup = buildProp("cup"), teddy = buildProp("teddy"), corn = new Piece();
    corn.shape(white, new THREE.CylinderGeometry(15, 11, 26, 20), 0, 0, 0);
    for (let k = 0; k < 10; k++) { const a = k * PI / 5; corn.box(red, sin(a) * 12.6, 0, cos(a) * 12.6, 3.4, 26, 3.4); }
    for (let k = 0; k < 14; k++) corn.ball(k % 3 === 0 ? lemon : cream, sin(k * 2.4) * (3 + k * .7), 15 + (k % 4) * 2, cos(k * 2.4) * (3 + k * .7), 4.6);
    put(teddy, -42, 0, -8, 52, .3); put(corn, 43, 0, -8, 52, -.2); put(cup, 0, 0, 6, 86, .1);
  }, small: (_, put) => put(buildProp("cup"), 0, 0, 0, 100, .1) },
  // A room's door, standing open on what nobody knows yet.
  events: { turn: -.3, nod: .1, build: (p) => {
    for (const side of sides) p.box(navy, side * 36, 52, 0, 9, 110, 14);
    p.box(navy, 0, 104, 0, 81, 9, 14); p.box(slate, 0, -3, 2, 92, 5, 22);
    p.box(lit, 0, 50, -5, 64, 100, 2);
    p.box(slate, -5, 50, 4, 54, 98, 5); p.box(steel, -5, 50, 6, 46, 90, 4); p.box(slate, -5, 50, 7.6, 40, 84, 4);
    p.ball(gold, 15, 40, 13, 4.4); p.box(navy, 15, 40, 9, 7, 16, 3);
    asks(p, chalk, -5, 58, 13, 54);
  } },
  // The signs of his cards, on the Site's plates.
  words: { turn: -.3, nod: .1, build: (p) => {
    p.shape(steel, new THREE.CylinderGeometry(3.4, 3.4, 118, 14), 0, 52, -6); p.shape(slate, new THREE.CylinderGeometry(20, 24, 7, 28), 0, -6, -6);
    plate(p, 94, .05, white); burst(p, chalk, 0, 94, 2.6, 13.5, 9); plate(p, 57, -.05, emerald); loudSign(p, white, 1, 57, 4, 11.5); plate(p, 20, .03, white); barsSign(p, blue, 0, 20, 4, 10);
  }, small: (p) => { plate(p, 0, 0, white, 46); burst(p, chalk, 0, 0, 2.6, 21, 9); } },
  // A lamp of the hall, lit.
  hints: { turn: -.24, nod: .06, build: (p) => {
    p.shape(steel, new THREE.CylinderGeometry(13, 13, 17, 24), 0, 13, 0); for (const y of [7, 13, 19]) p.ring(slate, 0, y, 0, 13, 2, PI / 2); p.ball(ink, 0, 3, 0, 8, 5);
    p.shape(glow, new THREE.LatheGeometry([[12, 0], [14, 8], [23, 22], [28, 36], [27, 50], [19, 62], [9, 67.4], [0, 68.4]].map(([r, y]) => new THREE.Vector2(r, y)), 40), 0, 21, 0);
    p.cord(chalk, 1.8, [-7, 32, 26], [-9, 54, 28], [-3, 46, 29], [0, 56, 29], [3, 46, 29], [9, 54, 28], [7, 32, 26]);
    for (let k = 0; k < 7; k++) { const a = (k - 3) * .58; p.box(lemon, sin(a) * 49, 57 + cos(a) * 49, 0, 6, 17, 6, -a); }
  } },
  // The Site's plan with his way through it.
  plan: { turn: -.26, nod: .12, build: (p) => {
    p.box(slate, 0, 48, -3, 128, 100, 6); p.box(blue, 0, 48, 0, 118, 90, 5);
    const room = (x: number, y: number, w: number, h: number, filled?: number): void => { p.box(white, x, y, 2.4, w, h, 3); p.box(filled ?? blue, x, y, 3.4, w - 6, h - 6, 3); };
    for (const [x, y, w, h] of [[0, 48, 100, 5], [-34, 48, 5, 40], [2, 48, 5, 44], [37, 48, 5, 40]] as const) p.box(sky, x, y, 2, w, h, 2);
    room(-36, 72, 30, 24); room(0, 74, 30, 24, emerald); room(37, 72, 28, 24); room(-38, 22, 30, 24, emerald); room(0, 21, 30, 24); room(38, 22, 28, 24, red);
    p.cord(chalk, 2.8, [-38, 24, 7], [-37, 47, 7], [-16, 48, 7], [1, 50, 7], [1, 66, 7]); p.cord(chalk, 2.8, [1, 66, 7], [3, 49, 7], [22, 48, 7], [37, 46, 7], [38, 24, 7]);
    hisFace(p, 1, 73, 10, 11);
    for (const side of sides) { p.ball(white, 38 + side * 5, 23, 7, 4.6, 5.4, 2); p.ball(ink, 38 + side * 4.4, 22.4, 9, 1.9, 2.2, 1); }
  } },
} as const satisfies Readonly<Record<string, Row>>;

/** The thing of a section as its picture shows it, or the front one of a group (`small`); null for a section that has none. */
export function buildSectionThing(section: string, material: THREE.Material, small = false): THREE.Group | null {
  const row = (SECTION_THINGS as Readonly<Record<string, Row>>)[section];
  if (row === undefined) return null;
  const root = new THREE.Group(), p = new Piece();
  (small ? (row.small ?? row.build) : row.build)(p, (thing, x, y, z, high, turn = 0) => {
    if (thing instanceof Piece) thing.finish(material);
    const own = new THREE.Group();
    own.add(thing);
    own.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(own, true), k = high / (box.max.y - box.min.y);
    own.scale.setScalar(k);
    own.rotation.y = turn;
    own.position.set(x, y - box.min.y * k, z);
    root.add(own);
  });
  p.finish(material);
  root.add(p);
  root.rotation.set(row.nod ?? .14, row.turn ?? -.3, 0);
  return root;
}

export const sectionGloss = (): THREE.Material => gloss().material;
