import * as THREE from "three";
import { unavailable } from "../../../../packages/shell/src/cinema/available.ts";
import { light } from "../../../../packages/shell/src/cinema/scene.tsx";
import { composed } from "./compose-away.ts";
import { Piece, blue, chalk, coat, cream, emerald, gloss, grape, ink, lilac, navy, pool, shut, sides, slate, steel, teal, white } from "./kit.ts";
import { buildProp, type PropName } from "./props.ts";
import { idleMoment, pictureQueue, type Pictures } from "./queue.ts";
import { CAGE_THINGS } from "./chain_things.ts";
import { hasBody } from "./body/man.ts";
import { hisFace } from "./paws.ts";
import { SECTION_THINGS, buildSectionThing } from "./wiki-things.ts";

// Each trophy as the object it is named for, built from the shapes the cast and his props are (kit.ts), and its picture
// for a locker, the machine and the bag. The same object as its small drawing (art.tsx `TROPHY_DRAWN`), which the bar
// keeps and which stands in where the page draws no 3D. Units are a prop's: about a hundred high, its face to us.

const gold = coat(0xffc13b, .22, .26), red = coat(0xe23b3b, 0, .16), lemon = coat(0xffdf4d, 0, .2), wood = coat(0xb9814f, 0, .06), card = coat(0xcf9d63, 0, .08);
const black = coat(0x1b2233, .2, .04), glow = coat(0xfff3bf, 0, 1), lit = coat(0xff4a4a, 0, .9), leaf = coat(0x59b85c, 0, .1), orange = coat(0xf38a2e, 0, .2), pale = coat(0xf4f6fb, 0, .3), skin = coat(0xffc699, 0, .1), umber = coat(0x9a5f3c, 0, .08);
const night = coat(0x8dff7a, 0, 1), brick = coat(0xb4583c, 0, .05), foam = coat(0x4a5a70, 0, .05), pig = coat(0xf592b8, .16, .1), rose = coat(0xe2608f, .1, .1), clay = coat(0xd9936a, 0, .04);

const { PI, sin, cos } = Math;
const TAU = PI * 2;

/** A round plate with its face to us. */
const disc = (p: Piece, color: number, x: number, y: number, z: number, wide: number, thick: number): void => p.shape(color, new THREE.CylinderGeometry(wide, wide, thick, 40).rotateX(PI / 2), x, y, z);
/** A round thing standing up on `y`. */
const post = (p: Piece, color: number, x: number, y: number, z: number, foot: number, top: number, high: number, tilt = 0): void => p.shape(color, new THREE.CylinderGeometry(top, foot, high, 28), x, y + high / 2, z, tilt);
/** A round thing lying across. */
const tube = (p: Piece, color: number, x: number, y: number, z: number, starts: number, ends: number, long: number, tilt = 0): void => p.shape(color, new THREE.CylinderGeometry(ends, starts, long, 28).rotateZ(-PI / 2), x + long / 2, y, z, tilt);
/** A thing turned on a lathe, standing on `y`: its outline from the foot up, as how wide and how high. */
const turned = (p: Piece, color: number, outline: readonly (readonly [wide: number, up: number])[], y = 0): void => p.shape(color, new THREE.LatheGeometry(outline.map(([r, up]) => new THREE.Vector2(r, up)), 64), 0, y, 0);
/** A biscuit with a crimped edge and its row of holes, its face to us before `at` lays it down. */
const baked = (p: Piece, wide: number, thick: number, at: THREE.Matrix4): void => {
  const crimped = (r: number, t: number): THREE.BufferGeometry => {
    const g = new THREE.CylinderGeometry(r * .97, r, t, 96, 1), at3 = g.getAttribute("position");
    for (let i = 0; i < at3.count; i++) { const [x, z] = [at3.getX(i), at3.getZ(i)], far = Math.hypot(x, z), k = far < r * .5 ? 1 : 1 + .055 * cos(16 * Math.atan2(x, z)); at3.setXYZ(i, x * k, at3.getY(i), z * k); }
    return g.rotateX(PI / 2);
  };
  p.shape(card, crimped(wide, thick).applyMatrix4(at), 0, 0, 0);
  p.shape(wood, crimped(wide * .76, thick * .3).translate(0, 0, thick * .5).applyMatrix4(at), 0, 0, 0);
  p.shape(card, crimped(wide * .68, thick * .3).translate(0, 0, thick * .56).applyMatrix4(at), 0, 0, 0);
  for (let k = 0; k < 7; k++) { const [x, y] = k === 6 ? [0, 0] : [sin(k * TAU / 6) * wide * .38, cos(k * TAU / 6) * wide * .38]; p.shape(ink, new THREE.CylinderGeometry(wide * .06, wide * .06, thick * .3, 10).rotateX(PI / 2).translate(x, y, thick * .62).applyMatrix4(at), 0, 0, 0); }
};
/** A smooth outline through its points and round to the first: what a thing pressed out of tin is cut to. */
const outlined = (...points: readonly (readonly [number, number])[]): readonly THREE.Vector2[] => {
  const round = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, "catmullrom", .5).getSpacedPoints(96).slice(0, -1).map((v) => new THREE.Vector2(v.x, v.y));
  return THREE.ShapeUtils.isClockWise(round) ? round.reverse() : round;
};
/** An outline with its corners left as they are cut. */
const cut = (...points: readonly (readonly [number, number])[]): readonly THREE.Vector2[] => {
  const sheet = points.map(([x, y]) => new THREE.Vector2(x, y));
  return THREE.ShapeUtils.isClockWise(sheet) ? sheet.reverse() : sheet;
};
/** A wedge that lies on `y`, its thin end to the left. */
const wedge = (long: number, high: number, deep: number): THREE.BufferGeometry => {
  const g = new THREE.BoxGeometry(long, high, deep).translate(0, high / 2, 0), at = g.getAttribute("position");
  for (let k = 0; k < at.count; k++) if (at.getX(k) < 0 && at.getY(k) > 0) at.setY(k, 2);
  g.computeVertexNormals();
  return g;
};
/** Something pressed out of tin: an outline `thick` from side to side, its edges rolled over by `roll`. */
const pressed = (outline: readonly THREE.Vector2[], thick: number, roll: number): THREE.BufferGeometry => {
  const n = outline.length, out = outline.map((_, k) => { const a = outline[(k + n - 1) % n]!, b = outline[(k + 1) % n]!; return new THREE.Vector2(b.y - a.y, a.x - b.x).normalize(); });
  const mid = outline.reduce((sum, v) => sum.add(v), new THREE.Vector2()).divideScalar(n), at: number[] = [], normal: number[] = [], index: number[] = [], steps = 7, rings = 2 * steps;
  for (let r = 0; r < rings; r++) {
    const side = r < steps ? -1 : 1, a = ((r < steps ? steps - 1 - r : r - steps) / (steps - 1)) * PI / 2, inset = roll * (1 - cos(a)), z = side * (thick / 2 - roll + roll * sin(a));
    outline.forEach((v, k) => { const o = out[k]!; at.push(v.x - o.x * inset, v.y - o.y * inset, z); normal.push(o.x * cos(a), o.y * cos(a), side * sin(a)); });
  }
  for (let r = 0; r + 1 < rings; r++) for (let k = 0; k < n; k++) { const a = r * n + k, b = r * n + (k + 1) % n; index.push(a, b, b + n, a, b + n, a + n); }
  for (const [r, side] of [[0, -1], [rings - 1, 1]] as const) { const c = at.length / 3; at.push(mid.x, mid.y, side * thick / 2); normal.push(0, 0, side); for (let k = 0; k < n; k++) { const a = r * n + k, b = r * n + (k + 1) % n; index.push(...(side > 0 ? [c, a, b] : [c, b, a])); } }
  const g = new THREE.BufferGeometry();
  g.setIndex(index); g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  return g;
};
const placed = (x: number, y: number, z: number, about: readonly [x: number, y: number, z: number] = [0, 0, 0], size = 1): THREE.Matrix4 => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...about, "YXZ")), new THREE.Vector3(size, size, size));
/** A clown's shoe on a leg in a striped sock, its sole's middle at `at`, its toe along x and its leg up. */
const clownShoe = (p: Piece, at: THREE.Matrix4, upper: number, toe: number, sock: readonly [number, number], leg: number): void => {
  const put = (color: number, g: THREE.BufferGeometry, x: number, y: number, z = 0): void => p.shape(color, g.translate(x, y, z).applyMatrix4(at), 0, 0, 0);
  const round = (w: number, h: number, d: number): THREE.BufferGeometry => new THREE.SphereGeometry(1, 28, 18).scale(w, h, d);
  put(wood, pressed(outlined([-17, 0], [-13, 7.4], [-3, 7], [8, 9.4], [20, 12.6], [30, 8], [32, 0], [30, -8], [20, -12.6], [8, -9.4], [-3, -7], [-13, -7.4]), 4.6, 1.8).rotateX(PI / 2), 0, 0);
  put(ink, pressed(outlined([-16.4, 0], [-12.6, 6.8], [-5, 6.4], [-4, 0], [-5, -6.4], [-12.6, -6.8]), 4, 1.4).rotateX(PI / 2), 0, -3);
  put(toe, round(11.4, 9, 10.8), 19, 8.4);
  put(upper, round(17, 8.4, 8.6), 0, 7.4);
  put(upper, round(8.4, 9.8, 7.8), -8, 9.6);
  put(gold, new THREE.TorusGeometry(9.6, .9, 8, 34).scale(1, .84, 1).rotateY(PI / 2), 10.4, 6.6);
  for (const x of [1, 6]) for (const lean of sides) put(white, new THREE.CylinderGeometry(.95, .95, 10, 8).rotateX(PI / 2).rotateY(lean * .5), x, 15.2 - x * .16);
  for (let k = 0; k * 5 < leg; k++) put(sock[k % 2]!, new THREE.CylinderGeometry(5.7, 5.7, 5.1, 24), -8, 18 + k * 5);
  put(upper, new THREE.TorusGeometry(6.4, 2, 10, 28).rotateX(PI / 2), -8, 16.4);
};
/** A stand's three legs under `y`. */
const legs = (p: Piece, color: number, y: number, high: number): void => { for (const [a, z] of [[-.5, 4], [.5, 4], [0, -8]] as const) p.box(color, sin(a) * high * .5, y - high / 2, z, 3, high * 1.08, 3, a); };
/** Lines of writing, one under another. */
const lines = (p: Piece, color: number, x: number, y: number, z: number, wide: number, many: number, step: number): void => { for (let k = 0; k < many; k++) p.box(color, x - (k % 3 === 2 ? wide * .14 : 0), y - k * step, z, wide * (k % 3 === 2 ? .72 : 1), 2.4, 1); };
/** A hand of foam with its finger up. */
const foamHand = (p: Piece, color: number): void => {
  p.box(color, 0, 0, 0, 40, 38, 15);
  post(p, color, -8, 14, 0, 8.6, 8, 40); p.ball(color, -8, 54, 0, 8);
  for (const x of [5, 15]) p.ball(color, x, 19, 3, 6, 9, 7);
  p.ball(color, 22, -1, 3, 7, 14, 7, .3);
  p.box(white, 0, -25, 0, 34, 12, 17);
  p.box(white, -3, 1, 8, 4.6, 19, 2); p.box(white, -6, 7, 8, 7, 4, 2, .7);
};
/** The figure 2, as a sign writer lays it out of bars. */
const two = (p: Piece, color: number, x: number, y: number, z: number, high: number): void => {
  const w = high * .56, t = high * .17;
  for (const up of sides) p.box(color, x, y + up * (high - t) / 2, z, w, t, 3);
  p.box(color, x, y, z, w, t, 3);
  p.box(color, x + (w - t) / 2, y + high * .24, z, t, high * .5, 3);
  p.box(color, x - (w - t) / 2, y - high * .24, z, t, high * .5, 3);
};
const cross = (p: Piece, color: number, x: number, y: number, z: number, wide: number, thick: number): void => { for (const side of sides) p.box(color, x, y, z, wide, thick, 3, side * PI / 4); };

type Build = (p: Piece) => void;
/** One of his props as it is, or a build of its own; how it is turned: about its height, toward us, and in the picture's plane. */
export type Trophy = readonly [PropName | Build, turn?: number, nod?: number, lean?: number];
const TURN = -.5, NOD = .24;

const TROPHIES: Readonly<Record<string, Trophy>> = {
  // ---- common
  chalk: [(p) => { p.shape(chalk, new THREE.CylinderGeometry(9, 9.6, 84, 30), 0, 0, 0); p.ball(chalk, 1, 42, 0, 8.6, 3.4, 8.6); post(p, cream, 0, -38, 0, 10.6, 10.6, 34); for (const up of [-34, -8]) p.ring(teal, 0, up, 0, 10.7, 1, PI / 2); for (const [x, y] of [[17, 38], [22, 31], [15, 48]] as const) p.ball(chalk, x, y, 4, 2.4); }, -.3, .2, -.75],
  // 2026-12-23: a pressed tin, its lid on, and one that was taken out before.
  biscuit: [(p) => {
    turned(p, blue, [[0, 0], [38, 0], [40, 2], [40, 7], [38.4, 8.6], [38.4, 10], [40, 11.6], [40, 36], [38.4, 37.6], [38.4, 39], [40, 40.6], [40, 48]]);
    for (const [up, wide, thick] of [[1.6, 40, 1.8], [9.3, 39, 1.1], [38.3, 39, 1.1]] as const) p.ring(gold, 0, up, 0, wide, thick, PI / 2);
    for (let k = 0; k < 26; k++) { const a = k * TAU / 26; for (const [up, r] of [[23.8, 3.4], [16.4, 1.7], [31.2, 1.7]] as const) p.shape(k % 2 === 0 || up !== 23.8 ? gold : pale, new THREE.SphereGeometry(1, 14, 8).scale(r * .8, r * 1.3, 1.4).translate(0, 0, 39.8).rotateY(a), 0, up, 0); }
    // The lid: its skirt over the tin's neck, a rolled edge, a step up to its pressed top.
    turned(p, blue, [[41.4, 0], [42.4, .8], [42.4, 11], [41.4, 13], [38, 14.4], [34.6, 14.6], [33.4, 17], [30.6, 18.4], [0, 20]], 45);
    p.ring(gold, 0, 46, 0, 42.2, 1.8, PI / 2); p.ring(gold, 0, 60, 0, 35.4, 1.5, PI / 2);
    for (let k = 0; k < 20; k++) p.ball(gold, sin(k * TAU / 20) * 26, 63.8, cos(k * TAU / 20) * 26, 1.9, 1.1, 1.9);
    p.shape(cream, new THREE.CylinderGeometry(18.6, 19.4, 1.8, 48), 0, 64.4, 0); baked(p, 14.4, 3.4, new THREE.Matrix4().makeRotationX(-PI / 2).setPosition(0, 66, 0));
    // The one beside it, leaning on the tin.
    baked(p, 17, 6, new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-.42, .5, 0, "YXZ")).setPosition(30, 15.4, 42)); for (const [x, z, r] of [[3, 52, 1.9], [9, 57, 1.3], [48, 47, 1.6]] as const) p.ball(card, x, r * .7, z, r, r * .8, r);
  }, -.3, .42],
  ring_light: [(p) => { p.ring(black, 0, 34, -4, 30, 7); p.ring(glow, 0, 34, 1, 30, 6); post(p, steel, 0, -34, -4, 2.4, 2.4, 40); legs(p, black, -26, 32); p.box(black, 0, 34, -2, 15, 27, 4); p.box(pool, 0, 34, .4, 12, 23, 2); p.box(steel, 0, 13, -3, 4, 16, 3); }, -.4, .1],
  stunt_mat: [(p) => { for (const up of [-9, 9]) { p.box(up > 0 ? blue : navy, 0, up, 0, 92, 17, 60); for (const side of sides) p.box(white, side * 34, up, 0, 7, 17.6, 60.6); } for (const a of [.6, -.6]) p.shape(lemon, new THREE.BoxGeometry(44, 2, 9).rotateY(a), 0, 18, 0); p.cord(black, 2.4, [-11, 6, 30], [-9, -1, 36], [9, -1, 36], [11, 6, 30]); }, -.55, .5],
  boombox: [(p) => {
    p.box(slate, 0, 0, 0, 94, 50, 24); p.box(steel, 0, 17, 12, 86, 9, 3); p.cord(steel, 3, [-38, 22, 0], [-38, 40, 0], [38, 40, 0], [38, 22, 0]);
    for (const side of sides) { disc(p, black, side * 29, -6, 12, 17, 5); p.ring(steel, side * 29, -6, 15, 16, 1.8); disc(p, foam, side * 29, -6, 14, 12, 4); p.ball(chalk, side * 29, -6, 16, 5, 5, 3); }
    p.box(ink, 0, -6, 12, 22, 22, 3); p.box(pool, 0, -3, 13.6, 17, 10, 2); for (const side of sides) disc(p, white, side * 4.6, -3, 15, 2.6, 1);
    for (let k = 0; k < 6; k++) p.box([chalk, lemon, white][k % 3]!, -30 + k * 7, 17, 15, 5, 5, 3); post(p, steel, 36, 24, -6, 1, 1, 42, -.5);
  }, -.42, .2],
  creepy_doll: [(p) => {
    p.shape(grape, new THREE.CylinderGeometry(8, 27, 42, 26), 0, -26, 0); p.ring(white, 0, -46, 0, 26, 2.4, PI / 2); p.ring(white, 0, -5, 0, 9, 3, PI / 2);
    for (const side of sides) { p.ball(cream, side * 20, -16, 3, 5, 14, 5, side * .7); p.ball(cream, side * 9, -52, 2, 5, 9, 5); p.ball(black, side * 9, -60, 5, 6.4, 4.4, 9); }
    p.ball(cream, 0, 17, 0, 23, 22, 20); for (let k = -4; k <= 4; k++) p.tuft(black, k * 5.4, 33 - Math.abs(k) * 2.4, -2 + Math.abs(k), 6, 22, k * -.26); for (const side of sides) p.tuft(black, side * 22, 10, -2, 6, 34, side * .2 + PI);
    disc(p, black, -8, 18, 18.4, 5.6, 3); disc(p, red, 9, 18, 18, 5.6, 3); for (const x of [-8, 9]) cross(p, white, x, 18, 19.6, 7, 1.2);
    p.cord(ink, .9, [-9, 5, 18.6], [0, 3, 20], [9, 6, 18.4]); for (let k = -2; k <= 2; k++) p.box(ink, k * 4, 4.4 + Math.abs(k) * .5, 19.6, 1, 5, 1); p.cord(ink, .7, [6, 38, 11], [9, 31, 15.6], [5, 28, 18], [10, 24, 18.4]);
  }, -.3, .06],
  bedtime: [(p) => { for (let k = -2; k <= 2; k++) { p.box(steel, k * 15, 4, 0, 11, 66, 16); p.ball(steel, k * 15, 37, 0, 5.5, 5, 8); p.ball(steel, k * 15, -29, 0, 5.5, 5, 8); } for (const y of [26, -18]) p.box(slate, 0, y, 0, 74, 6, 8); for (const side of sides) p.box(black, side * 30, -40, 0, 8, 14, 20); p.ball(red, 42, -18, 0, 6, 8, 6); p.cord(ink, 3, [10, 44, 9], [-9, 14, 10], [10, 4, 10], [-14, -36, 9]); for (const [x, y, s] of [[-22, 20, 1], [24, -8, .8]] as const) for (let k = 0; k < 3; k++) p.box(white, x, y, 9.6, 17 * s, 2.8 * s, 1.6, k * PI / 3); }, -.36, .14],
  glow_stick: [(p) => { p.box(pool, 0, 0, 0, 80, 58, 16); for (const side of sides) p.box(blue, side * 41, 0, 0, 7, 58, 5); for (let k = 0; k < 3; k++) p.box(white, 0, 0, 9, 46, 6, 4, k * PI / 3 + PI / 2); for (let k = 0; k < 6; k++) for (const side of sides) p.box(white, sin(k * PI / 3) * 17 + cos(k * PI / 3) * side * 3.6, cos(k * PI / 3) * 17 - sin(k * PI / 3) * side * 3.6, 9, 9, 3.4, 4, PI / 2 - k * PI / 3 + side * -.9); }, -.36, .14],
  clicker: [(p) => { disc(p, steel, 0, 0, 0, 31, 18); p.ring(gold, 0, 0, 8, 29, 2.4); p.box(black, 0, 4, 9, 42, 18, 5); for (let k = 0; k < 4; k++) { p.box(white, -14.4 + k * 9.6, 4, 11.4, 8, 13, 2); p.box(ink, -14.4 + k * 9.6, 4, 12.6, k === 3 ? 4.6 : 1.8, 8, 1); if (k === 3) p.box(white, 14.4, 5.6, 13.2, 1.8, 2.4, 1); } post(p, steel, -8, 29, 0, 5, 5, 9); post(p, red, -8, 37, 0, 8, 7, 6); tube(p, gold, 30, 2, 0, 5, 5, 9); p.ring(steel, 0, -39, 0, 9, 2.4); }, -.4, .14],
  toolbox: ["toolbox", -.5, .34],
  hard_hat: [(p) => { p.shape(lemon, new THREE.SphereGeometry(1, 36, 14, 0, TAU, 0, PI / 2).scale(36, 34, 42), 0, 0, 0); p.shape(lemon, new THREE.CylinderGeometry(39, 42, 5, 40).scale(1, 1, 1.2), 0, -1, 3); for (const x of [-11, 0, 11]) p.shape(gold, new THREE.TorusGeometry(1, .09, 8, 30, PI).rotateY(PI / 2).scale(30, 35.4 - Math.abs(x) * .16, 41 - Math.abs(x) * .2), x, 0, 0); disc(p, white, 0, 13, 40, 9, 5); p.box(red, 0, 13, 43, 11, 4, 2); p.box(red, 0, 13, 43, 4, 11, 2); }, -.5, .22],
  poker_chip: [(p) => { for (const [x, y, z, c, a0] of [[13, 9, -13, blue, .2], [0, 0, 0, chalk, 0]] as const) { disc(p, c, x, y, z, 37, 9); for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + a0; p.box(white, x + sin(a) * 32, y + cos(a) * 32, z, 10, 11, 9.8, -a); } p.ring(white, x, y, z + 4.4, 21, 1.6); } disc(p, grape, 0, 0, 3, 18, 5); for (let k = 0; k < 5; k++) { const a = k * TAU / 5; p.tuft(gold, sin(a) * 6, cos(a) * 6, 6, 4, 11, -a); } }, -.5, .2],
  // 2026-12-23: a paper bag with its folds, tissue standing out of it, a bow, and a tag nobody has written on.
  gift_bag: [(p) => {
    const front = cut([-29, -38], [0, -38], [29, -38], [28, -8], [27, 21], [0, 21], [-27, 21], [-28, -8]);
    p.shape(lilac, pressed(front, 26, 1.6), 0, 0, 0);
    for (const x of [-22, -11, 0, 11, 22]) p.shape(white, pressed(cut([x - 2.6, -37.6], [x + 2.6, -37.6], [x * .94 + 2.4, 20.6], [x * .94 - 2.4, 20.6]), 26.6, .5), 0, 0, 0);
    p.shape(grape, pressed(cut([-26.6, 19], [26.6, 19], [26.6, 21.4], [-26.6, 21.4]), 23.4, .4), 0, 0, 0);
    for (const x of sides) { p.shape(grape, pressed(cut([-.5, -36], [.5, -36], [.5, 19], [-.5, 19]), 1, .3).rotateY(PI / 2), x * 28.6, 0, 0); }
    // Tissue, sheet behind sheet, each pulled up to its own points.
    for (const [k, [x, z, a, h, c]] of ([[-15, -7, .3, 24, pool], [2, -8, -.06, 29, white], [17, -6, -.32, 23, pool], [-20, 3, .42, 18, white], [-6, 3, .1, 24, chalk], [10, 4, -.16, 22, white], [21, 3, -.5, 16, chalk]] as const).entries()) p.shape(c, pressed(cut([-9, -6], [9, -6], [10, h * .5], [6, h * .78], [2.4, h * .66], [0, h], [-4, h * .7], [-8, h * .84], [-10, h * .46]), 1.6, .7).rotateY((k % 3 - 1) * .4), x, 20, z, a);
    for (const z of sides) { p.cord(gold, 1.5, [-13, 15, z * 13.6], [-14, 32, z * 12], [-8, 43, z * 9], [8, 43, z * 9], [14, 32, z * 12], [13, 15, z * 13.6]); for (const x of sides) p.ball(gold, x * 13, 15, z * 13.6, 2.4); }
    for (const x of sides) { p.shape(chalk, pressed(outlined([0, 0], [x * 7, 6], [x * 15, 6.4], [x * 17, 0], [x * 15, -6.4], [x * 7, -5]), 5, 2.2), 0, 7, 16, x * .16); p.shape(chalk, pressed(cut([0, 0], [x * 5, 0], [x * 13, -19], [x * 8, -17], [x * 4, -21]), 1.8, .7), 0, 6, 15); }
    p.ball(chalk, 0, 7, 18, 4.6, 5, 3.6);
    p.cord(white, .8, [3, 5, 19], [13, -3, 20], [16, -9, 18]); p.shape(gold, pressed(cut([-6, -11], [6, -11], [6, 7], [0, 12], [-6, 7]), 1.8, .6), 17, -20, 15.4, .16); p.ball(ink, 15.6, -11.6, 16.4, 1.3, 1.3, .6);
  }, -.5, .26],
  donation_box: [(p) => { p.box(teal, 0, -8, 0, 62, 48, 44); p.box(emerald, 0, 18, 0, 67, 7, 49); p.box(ink, 0, 21.6, 4, 30, 1.6, 7); disc(p, gold, 0, 30, 4, 13, 4); p.ring(cream, 0, 30, 6, 9, 1); p.box(white, 0, -9, 22, 44, 30, 2); for (const side of sides) p.ball(red, side * 4.6, -5, 24, 6.4, 6.4, 2); p.box(red, 0, -9.4, 24, 9.4, 9.4, 3.4, PI / 4); p.box(gold, 24, 10, 22, 7, 9, 3); }, -.5, .4],
  snack_bag: [(p) => { p.box(orange, 0, 0, 0, 54, 70, 12); p.ball(orange, 0, 0, 0, 25, 33, 15); for (const side of sides) { p.box(gold, 0, side * 38, 0, 58, 9, 4); for (let k = -6; k <= 6; k++) p.box(orange, k * 4.3, side * 38, 1.4, 1.6, 9, 3); } p.ball(white, 0, 4, 12, 21, 14, 3, .12); p.ball(lemon, -5, 4, 14, 10, 7, 3, .5); p.ball(gold, 7, 3, 15, 9, 6, 3, -.4); for (const [x, y, a] of [[-24, -45, .3], [20, -47, -.2], [36, -43, .7]] as const) p.ball(lemon, x, y, 16, 9, 6, 2.4, a); }, -.4, .14],
  clipboard: [(p) => { p.box(wood, 0, 0, 0, 62, 82, 4); p.box(white, 0, -4, 2.4, 53, 68, 2); p.box(steel, 0, 37, 4, 30, 11, 7); p.ring(steel, 0, 45, 4, 6, 2); for (let k = 0; k < 5; k++) { p.box(k < 3 ? chalk : slate, -18, 18 - k * 11, 4, 6, 6, 1.4); p.box(ink, 6, 18 - k * 11, 4, k % 2 === 0 ? 32 : 26, 2.8, 1); } }, -.4, .16],
  night_vision: [(p) => { p.box(slate, 0, 40, 0, 92, 13, 20); p.ball(white, -18, 48, 0, 26, 6, 12); p.ball(white, 22, 48, 0, 24, 5, 12); for (const [x, long, wide] of [[-34, 52, 9], [-13, 78, 11], [9, 44, 8], [30, 66, 10]] as const) { p.shape(pool, new THREE.CylinderGeometry(wide, .8, long, 20), x, 34 - long / 2, 0); p.cord(white, 1.5, [x - wide * .3, 30, wide * .86], [x - wide * .12, 34 - long * .5, wide * .5]); } }, -.3, .06],
  // ---- uncommon
  indoor: [(p) => { p.box(black, 0, -8, 0, 52, 66, 16); p.box(slate, 0, -8, 1, 46, 60, 16); disc(p, white, 0, 0, 9, 20, 3); for (let k = 0; k <= 8; k++) { const a = -1.7 + k * .425; p.box(k > 6 ? lit : k > 4 ? lemon : leaf, sin(a) * 16, cos(a) * 16, 11, 3.6, 6, 1.6, -a); } p.box(ink, -5, 5, 11.4, 2, 17, 1.4, .75); p.ball(red, 0, 0, 12, 3); p.box(ink, 0, -26, 9, 34, 9, 2); for (let k = 0; k < 3; k++) p.box(leaf, -11 + k * 7, -26, 10.4, 5, 5, 1.4); post(p, steel, 0, 25, 0, 4, 4, 8); p.ball(steel, 0, 40, 0, 10, 11, 10); p.ring(black, 0, 36, 0, 9.6, 1.6, PI / 2); }, -.42, .14],
  popper: [(p) => { tube(p, chalk, -26, 0, 0, 2, 17, 42); tube(p, gold, 15, 0, 0, 17, 18, 4); for (const x of [-12, 2]) tube(p, lemon, x, 0, 0, 7.4 + x * .36, 9 + x * .36, 4); for (const [c, y] of [[pool, 13], [lemon, 0], [white, -13]] as const) p.cord(c, 1.8, [18, y * .4, 0], [32, y, 4], [42, y * 1.5 + 6, 0], [54, y * 1.8, 3]); for (let k = 0; k < 11; k++) p.box([chalk, lemon, pool, white, leaf][k % 5]!, 32 + (k * 7) % 31, sin(k * 2.4) * 27, cos(k) * 9, 5, 5, 1.6, k); }, -.2, .1, .75],
  padlock: ["padlock", -.42, .16],
  spare_key: [(p) => { p.box(blue, 14, 16, -4, 50, 76, 10); p.ball(gold, -2, 10, 4, 5); p.shape(orange, wedge(84, 34, 34), -4, -40, 4); for (let k = 0; k < 4; k++) p.box(ink, 4 + k * 9, -30 + k * 1.6, 22, 3, 14 + k * 3, 1.4); }, -.34, .16],
  // 2026-12-23: a cage with its back and its sides quilted, a cushion for a floor, and sleeves on the bars.
  padded: [(p) => {
    const quilt = (turn: number, at: readonly [number, number, number], wide: number): void => {
      const to = placed(...at, [0, turn, 0]);
      p.shape(grape, new THREE.BoxGeometry(wide * 15.6, 66, 4).applyMatrix4(to), 0, 0, 0);
      for (let x = 0; x < wide; x++) for (let y = 0; y < 4; y++) {
        const px = (x - (wide - 1) / 2) * 15.4, py = (y - 1.5) * 16;
        p.shape(lilac, pressed(outlined([-7.4, -7.6], [0, -8.4], [7.4, -7.6], [8, 0], [7.4, 7.6], [0, 8.4], [-7.4, 7.6], [-8, 0]), 11, 5).translate(px, py, 4.6).applyMatrix4(to), 0, 0, 0);
        if (x > 0 && y > 0) p.shape(gold, new THREE.SphereGeometry(2, 14, 10).scale(1, 1, .7).translate(px - 7.7, py - 8, 7.6).applyMatrix4(to), 0, 0, 0);
      }
    };
    quilt(0, [0, 0, -24], 5); quilt(PI / 2, [-38, 0, 0], 3); quilt(-PI / 2, [38, 0, 0], 3);
    for (const up of [-39, 38]) { p.box(navy, 0, up, 0, 90, 8, 60); p.box(gold, 0, up - Math.sign(up) * 4.4, 0, 86, 1.6, 57); }
    p.shape(chalk, pressed(outlined([-35, -5], [0, -6], [35, -5], [37, 0], [34, 5], [0, 7], [-34, 5], [-37, 0]), 44, 9), 0, -28, 0);
    for (let k = -2; k <= 2; k++) {
      const x = k * 17;
      post(p, steel, x, -36, 26, 2.3, 2.3, 72);
      for (const up of [-19, -6.4, 6.2]) p.shape(k % 2 === 0 ? pool : white, new THREE.CapsuleGeometry(4.6, 7, 8, 20), x, up, 26);
    }
    for (const x of [-42, 42]) post(p, steel, x, -36, 26, 3.4, 3.4, 72);
  }, -.42, .22],
  confetti: [(p) => { tube(p, chalk, -24, 0, 0, 13, 15, 56); tube(p, gold, 30, 0, 0, 16.5, 18, 6); tube(p, gold, -26, 0, 0, 15, 14, 6); tube(p, pool, -6, 0, 0, 14.6, 15.2, 10); tube(p, ink, 35, 0, 0, 14, 14, 1.6); for (let k = 0; k < 22; k++) p.box([chalk, lemon, pool, white, leaf, orange][k % 6]!, 44 + (k * 11) % 47, sin(k * 2.4) * (12 + (k * 5) % 20), cos(k * 1.7) * 14, 6, 6, 1.6, k); for (const side of sides) p.box(wood, -8, -19, side * 13, 40, 8, 6); }, -.25, .12, .62],
  pleaser: [(p) => foamHand(p, lemon), -.36, .1],
  double: [(p) => { for (const [x, y, z] of [[14, 9, -12], [0, 0, 0]] as const) { disc(p, gold, x, y, z, 37, 9); p.ring(glow, x, y, z + 4.6, 31, 1.2); } cross(p, black, -13, -2, 5.4, 17, 4.4); two(p, black, 11, 0, 5.4, 32); }, -.45, .16],
  whistle: [(p) => { p.shape(steel, new THREE.CylinderGeometry(24, 24, 24, 40).rotateX(PI / 2), -14, -6, 0); disc(p, slate, -14, -6, 11.4, 17, 2); p.ball(red, -14, -6, 12, 8, 8, 4); p.box(steel, 18, 9, 0, 50, 17, 22); p.box(ink, 6, 17.4, 0, 10, 3, 17); p.box(black, 38, 9, 0, 11, 18, 23); p.ring(gold, -33, 16, 0, 7, 2); p.cord(chalk, 2.2, [-36, 22, 0], [-46, 34, 3], [-26, 46, 0], [2, 38, 4], [26, 46, 0]); }, -.42, .24],
  laugh_track: [(p) => { p.box(white, 0, 0, 0, 92, 60, 4); p.box(teal, 0, 21, .6, 92, 17, 4.4); for (const side of sides) { p.box(chalk, -22 + side * 10, -8, 3, 19, 30, 3, side * -.08); p.box(white, -22 + side * 9.4, -7, 4.6, 15, 25, 2, side * -.08); } p.box(ink, -22, -8, 5.4, 2, 28, 2); for (const [y, w] of [[0, 34], [-10, 34], [-20, 22]] as const) p.box(slate, 24 - (34 - w) / 2, y, 2.4, w, 4, 1.4); }, -.34, .16],
  catch_release: [(p) => { p.ring(wood, 0, 26, 0, 27, 2.8); for (let k = 0; k < 12; k++) { const a = k * TAU / 12; p.cord(white, .9, [sin(a) * 26, 26 + cos(a) * 26, 0], [sin(a) * 19 + 4, 22 + cos(a) * 19, -20], [8, 14, -36]); } for (const [r, z, m] of [[22.6, -10, 2], [16.6, -22, 5]] as const) p.ring(white, m, 26 - m * 1.2, z, r, .9); post(p, wood, 0, -66, 0, 3, 3, 66); post(p, red, 0, -70, 0, 4, 4, 20); for (const side of sides) p.ball(lemon, 9 + side * 9, 32, 6, 8, 11, 2, side * -.5); p.ball(cream, 9, 30, 8, 4, 8, 4); }, -.6, .1, -.5],
  foam_finger: [(p) => foamHand(p, pool), -.2, .1, -PI / 2],
  velvet_rope: [(p) => { for (const side of sides) { post(p, gold, side * 38, -44, 0, 15, 13, 5); post(p, gold, side * 38, -40, 0, 3.6, 3.6, 68); p.ball(gold, side * 38, 34, 0, 8); p.ring(gold, side * 38, 20, 0, 5, 1.8, PI / 2); } p.cord(red, 5.4, [-34, 19, 0], [-20, -4, 3], [0, -13, 5], [20, -4, 3], [34, 19, 0]); }, -.4, .18],
  name_tags: [(p) => { const wave = (s: number): readonly THREE.Vector2[] => outlined([-30 * s, 40 * s], [2 * s, 36 * s], [32 * s, 42 * s], [44 * s, 28 * s], [39 * s, 2 * s], [45 * s, -26 * s], [28 * s, -41 * s], [-2 * s, -36 * s], [-30 * s, -42 * s], [-45 * s, -28 * s], [-39 * s, 0], [-45 * s, 26 * s]); p.shape(gold, pressed(wave(1), 10, 3), 0, 0, 0); p.shape(pool, pressed(wave(.8), 4, 1), 0, 0, 4); for (const side of sides) { p.ball(grape, side * 15, 1, 8, 12.4, 15, 5); p.box(white, side * 15, -7, 12.6, 13, 4.4, 2); for (const eye of sides) { p.ball(white, side * 15 + eye * 4.6, 5, 12, 3.8, 4.6, 2); p.ball(ink, side * 15 + eye * 4.2, 4.6, 13.8, 1.5, 2, 1); } } }, -.24, .08],
  folding_chairs: [(p) => { for (let k = -1; k <= 1; k++) for (const side of sides) for (const y of sides) p.box(side > 0 ? wood : card, k * 30, y * 17, side * 2.4, 6, 47, 4, side * .7); for (let k = -1; k <= 1; k++) for (const y of sides) p.ball(steel, k * 30, y * 17, 5, 3.2); for (const side of sides) p.box(red, side * 48, 0, 0, 8, 88, 11); }, -.36, .12],
  gaffer: [(p) => { p.shape(foam, new THREE.CylinderGeometry(35, 35, 26, 44, 1, true).rotateX(PI / 2), 0, 0, 0); for (const z of [-13, 13]) for (let k = 0; k < 6; k++) p.ring(k % 2 === 0 ? foam : slate, 0, 0, z, 20 + k * 2.8, 1.8); p.shape(card, new THREE.CylinderGeometry(18, 18, 27, 40, 1, true).scale(-1, 1, 1).rotateX(PI / 2), 0, 0, 0); for (const z of [-13, 13]) p.ring(card, 0, 0, z, 18, 1.6); p.box(foam, 28, -34, 0, 56, 2.4, 25); for (let k = 0; k < 5; k++) p.box(foam, 57, -34, -10 + k * 5, 6, 2.2, 3.4); }, -.6, .24],
  tally_wall: [(p) => { p.box(cream, 0, 0, -3, 92, 68, 10); for (let row = 0; row < 4; row++) for (let k = -1; k <= 1; k++) { const x = k * 30 + (row % 2 === 0 ? 0 : 7); p.box(brick, x, -25.4 + row * 17, 1, 27, 14, 10); } for (let k = 0; k < 4; k++) p.cord(chalk, 2.8, [-24 + k * 14, 20, 8], [-26 + k * 14 + (k % 2) * 3, 0, 8], [-24 + k * 14, -21, 8]); p.cord(chalk, 3, [-36, -14, 9], [0, 1, 9.4], [32, 15, 9]); }, -.4, .18],
  prop_box: [(p) => {
    p.box(wood, 0, -16, 0, 66, 42, 44); for (const side of sides) { p.box(card, 0, -16 + side * 16, .6, 69, 8, 46); p.box(card, side * 29, -16, 1, 8, 43, 46); } p.box(ink, 0, 5.4, 0, 56, 1, 36);
    p.ball(pale, -14, 20, 4, 14, 17, 7, .2); for (const x of [-19, -9]) p.ball(ink, x, 23, 10.6, 3, 4, 2, .2); p.cord(ink, 1.4, [-20, 13, 10], [-13, 10, 11], [-7, 14, 10]);
    p.cord(white, 3, [14, 0, 0], [20, 34, 0], [27, 46, 0], [36, 40, 0], [35, 30, 0]); for (let k = 0; k < 4; k++) p.ring(red, 15.4 + k * 1.5, 11 + k * 8, 0, 3.1, 1, PI / 2);
    for (let k = 0; k < 5; k++) p.tuft(k % 2 === 0 ? chalk : lilac, -30 + k * 3, 24 + k * 3, -10, 4.4, 26, .7 - k * .16); p.ball(gold, 8, 13, 10, 9);
  }, -.5, .3],
  sticky_note: [(p) => { p.box(chalk, 7, 5, -4, 60, 60, 2, -.14); p.box(lemon, 0, 0, 0, 62, 62, 2.4, .05); p.shape(cream, new THREE.CylinderGeometry(3, 5, 22, 20, 1).rotateZ(-PI / 4), 25, -25, 2.4); lines(p, ink, -4, 14, 2, 38, 4, 10); p.ball(red, 0, 30, 5, 6, 6, 5); p.ball(red, 0, 30, 10, 4); }, -.36, .14],
  // ---- rare
  earplugs: [(p) => { for (const side of sides) { post(p, orange, side * 21, -24, 0, 14, 10, 34); p.ball(orange, side * 21, -24, 0, 14, 7, 14); p.ball(orange, side * 21, 10, 0, 10, 9, 10); p.ring(lemon, side * 21, -13, 0, 13.4, 1.6, PI / 2); } p.cord(pool, 2.2, [-21, -30, 0], [-26, -44, 6], [0, -48, 16], [26, -44, 6], [21, -30, 0]); }, -.4, .28],
  mixed_bag: [(p) => { p.ball(card, 0, -14, 0, 35, 33, 28); p.ball(card, 0, -30, 0, 38, 19, 30); post(p, card, 0, 12, 0, 17, 11, 15); for (let k = 0; k < 9; k++) { const a = k * TAU / 9; p.tuft(card, sin(a) * 9, 33, cos(a) * 9, 6, 20, -sin(a) * .5); } p.ring(chalk, 0, 23, 0, 12, 3.4, PI / 2); p.cord(chalk, 2, [6, 23, 12], [12, 12, 20], [10, 4, 24]); p.box(pool, -14, 40, 0, 16, 16, 14, .5); p.ball(red, 10, 41, 3, 9); p.box(white, 1, -12, 27, 5, 9, 4); p.cord(white, 3.4, [-10, 1, 25.6], [-3, 8, 26], [6, 5, 26], [6, -3, 27.4], [1, -8, 28]); p.ball(white, 1, -22, 29, 3.4); }, -.35, .14],
  teleprompter: [(p) => { p.box(black, 0, 24, 0, 82, 52, 6); p.box(blue, 0, 24, 3, 74, 44, 3); for (let k = 0; k < 4; k++) p.box(k === 1 ? lemon : white, k % 2 === 0 ? -3 : 1, 37 - k * 9, 5, k % 2 === 0 ? 56 : 62, 4, 1.4); for (const side of sides) p.box(black, side * 42, 27, 9, 3, 48, 16); p.box(black, 0, 52, 10, 87, 3, 18); post(p, steel, 0, -34, -2, 2.6, 2.6, 34); legs(p, black, -20, 34); }, -.42, .12],
  // 2026-12-23: five in two rows of red seats, all of them at the same joke.
  studio_audience: [(p) => {
    const sits = (x: number, y: number, z: number, shirt: number, face: number, hair: number, how: number): void => {
      p.shape(red, pressed(outlined([-15, -31], [15, -31], [16, -6], [12, 6], [0, 9], [-12, 6], [-16, -6]), 7, 3), x, y, z - 11);
      p.shape(shirt, pressed(outlined([-11, -29], [11, -29], [13, -12], [8, -4], [0, -2.4], [-8, -4], [-13, -12]), 17, 7.6), x, y, z);
      p.box(red, x, y - 30, z + 4, 32, 7, 25);
      post(p, face, x, y - 5, z, 4, 4, 6); p.ball(face, x, y + 9, z + 1, 12, 12.4, 11.4); for (const s of sides) p.ball(face, x + s * 12, y + 8, z, 2.6, 3.6, 2);
      // Eyes screwed shut, a mouth wide open, its teeth along the top.
      for (const s of sides) p.cord(ink, .95, [x + s * 7.6, y + 10.4, z + 10.4], [x + s * 5, y + 13, z + 11.8], [x + s * 2.4, y + 10.6, z + 12.4]);
      p.shape(ink, new THREE.SphereGeometry(1, 24, 14).scale(6, 5.4, 2.4), x, y + 3.6, z + 10.4); p.ball(red, x, y + 1, z + 12, 3.8, 2, 1.2); p.box(white, x, y + 7, z + 12.2, 8, 2, 1);
      if (how === 0) { p.shape(hair, new THREE.SphereGeometry(12.9, 28, 12, 0, TAU, 0, PI * .43), x, y + 9.6, z); p.ball(hair, x, y + 24.6, z - 2, 5.4); }
      else if (how === 1) for (let k = 0; k < 9; k++) p.ball(hair, x + sin(k * .7 - 2.8) * 11.4, y + 13 + cos(k * .7 - 2.8) * 9, z - 2 + (k % 2) * 3, 6.4);
      else { p.shape(hair, new THREE.SphereGeometry(12.8, 28, 12, 0, TAU, 0, PI * .4), x, y + 9.8, z); p.shape(hair, new THREE.CylinderGeometry(9, 9, 1.6, 28).scale(1, 1, 1.2), x + 2, y + 14.4, z + 11); }
      // Two have their hands up, the rest hold on to themselves.
      for (const s of sides) if (how === 1) { p.cord(shirt, 3.6, [x + s * 11, y - 9, z + 2], [x + s * 19, y - 1, z + 5], [x + s * 17, y + 15, z + 5]); p.ball(face, x + s * 17, y + 19, z + 5, 4.4, 5, 4); } else { p.cord(shirt, 3.8, [x + s * 11, y - 9, z + 3], [x + s * 14, y - 20, z + 9], [x + s * 4, y - 19, z + 14]); p.ball(face, x + s * 3.4, y - 19, z + 15, 4); }
    };
    sits(-19, 25, -30, orange, skin, black, 2); sits(20, 25, -30, white, umber, black, 1);
    sits(-37, -8, 0, chalk, umber, wood, 0); sits(0, -8, 0, lemon, skin, orange, 1); sits(37, -8, 0, pool, skin, blue, 2);
    p.box(slate, 0, -43, 2, 116, 9, 36); p.box(slate, 0, -22, -30, 84, 50, 26); for (let k = 0; k < 11; k++) p.ball(glow, -50 + k * 10, -43, 20.6, 1.9);
  }, -.3, .2],
  echo_chamber: [(p) => { p.box(grape, 34, 0, 0, 7, 78, 60); for (let y = -3; y <= 3; y++) for (let z = -2; z <= 2; z++) p.shape(lilac, new THREE.CylinderGeometry(0, 7.4, 12, 4).rotateY(PI / 4).rotateZ(PI / 2), 25, y * 10.6, z * 11); for (let k = 0; k < 4; k++) p.shape(k % 2 === 0 ? pool : white, new THREE.TorusGeometry(8 + k * 7, 1.9, 10, 40).rotateY(PI / 2), -26 + k * 11, 0, 0); p.box(black, -42, 0, 0, 17, 40, 32); p.shape(steel, new THREE.CylinderGeometry(12, 12, 3, 30).rotateZ(PI / 2), -33, 0, 0); p.ball(chalk, -32, 0, 0, 4, 6, 6); }, .62, .16],
  night_light: [(p) => { p.box(cream, 0, 0, -6, 46, 62, 5); p.box(white, 0, -14, 2, 27, 27, 13); p.ball(glow, 0, 9, 6, 22, 21, 14); p.ring(gold, 0, -4, 6, 17, 1.8, PI / 2); for (const [x, y] of [[-14, 24], [15, 22], [-17, -24], [18, -22]] as const) p.ball(gold, x, y, -3, 1.8); p.ball(lemon, 5, 13, 19, 7.4, 7.4, 3); p.ball(glow, 8.4, 15, 20.6, 6.2, 6.2, 3); p.ball(lemon, -8, 5, 19, 2); }, -.4, .1],
  blackout: [(p) => { p.box(white, 0, 0, -8, 78, 78, 4); p.box(navy, 0, 0, -6, 70, 70, 4); p.ball(glow, 9, 18, -3, 8, 8, 2); for (const [x, y] of [[-6, 26], [-10, 5], [4, -10]] as const) p.ball(white, x, y, -3, 1.8, 1.8, 1); for (const side of sides) for (let k = 0; k < 5; k++) post(p, k % 2 === 0 ? grape : 0x5b2f6c, side * (17 + k * 7.4), -44, k % 2 === 0 ? 4 : 0, 5.4, 4.6, 86); tube(p, gold, -56, 45, 4, 3, 3, 112); for (const side of sides) p.ball(gold, side * 57, 45, 4, 5.4); for (const side of sides) p.ring(gold, side * 31, -6, 3, 18, 1.8, PI / 2); }, -.36, .12],
  collector_shelf: [(p) => {
    p.box(wood, 0, 0, -14, 84, 84, 4); for (const y of [-40, 0, 40]) p.box(card, 0, y, 0, 86, 5, 30); for (const side of sides) p.box(card, side * 42, 0, 0, 5, 84, 30);
    post(p, gold, -24, 14, 2, 5, 11, 15); post(p, black, -24, 3, 2, 8, 8, 5); post(p, gold, -24, 7, 2, 2, 2, 8); p.ball(lilac, 2, 13, 3, 9, 10, 9); for (const side of sides) p.ball(ink, 2 + side * 3.4, 15, 12, 1.8); p.box(pool, 26, 13, 2, 17, 19, 15); p.box(chalk, 26, 13, 2.4, 4, 19.4, 15.4);
    for (let k = 0; k < 4; k++) post(p, steel, -33 + k * 6.4, -37, 6, 1.2, 1.2, 25); for (const y of [-37, -11]) p.box(navy, -23.4, y, 4, 25, 3, 12); p.ball(wood, 6, -26, 3, 9, 11, 8); p.ball(wood, 6, -12, 3, 7); for (const side of sides) p.ball(wood, 6 + side * 6, -6.4, 3, 3); p.ball(red, 28, -27, 4, 10.4); p.box(white, 28, -27, 5, 21, 4, 19);
  }, -.42, .2],
  prize_wheel: [(p) => { const slices = [chalk, lemon, pool, white, orange, leaf, lilac, gold]; for (const [k, c] of slices.entries()) p.shape(c, new THREE.CylinderGeometry(36, 36, 6, 8, 1, false, k * TAU / 8, TAU / 8).rotateX(PI / 2), 0, 12, 0); p.ring(black, 0, 12, 0, 37, 3); for (let k = 0; k < 16; k++) p.ball(glow, sin(k * TAU / 16) * 37, 12 + cos(k * TAU / 16) * 37, 3.4, 1.8); disc(p, black, 0, 12, 4, 8, 4); p.ball(gold, 0, 12, 7, 5); p.shape(red, new THREE.CylinderGeometry(7, 0, 17, 4), 0, 50, 4); for (const side of sides) p.box(wood, side * 14, -26, -6, 6, 74, 5, side * .36); p.box(wood, 0, -56, -5, 66, 6, 22); }, -.42, .1],
  must_go: [(p) => { p.box(wood, 0, -34, -3, 7, 62, 5); p.box(white, 0, 20, 0, 86, 58, 4); p.box(red, 0, 20, 1, 79, 51, 4); p.box(white, 0, 34, 4, 62, 9, 1.4); p.box(lemon, 0, 20, 4, 68, 11, 1.4); p.box(white, 0, 6, 4, 48, 9, 1.4); for (let k = 0; k < 10; k++) { const a = k * TAU / 10; p.tuft(lemon, 40 + sin(a) * 9, 44 + cos(a) * 9, 4, 5, 13, -a); } disc(p, lemon, 40, 44, 5, 10, 4); p.box(red, 40, 46, 8, 3.4, 10, 1.4); p.ball(red, 40, 38, 8, 2); }, -.4, .1],
  // 2026-12-23: three arms on a slanted hub, as they turn, with the arrow lit.
  turnstile: [(p) => {
    p.shape(slate, pressed(outlined([-15, -52], [15, -52], [15, -10], [15, 18], [12, 30], [0, 35], [-12, 30], [-15, 18], [-15, -10]), 34, 6), -14, 0, 0);
    p.shape(steel, pressed(outlined([-16.4, 12], [16.4, 12], [16.4, 20], [13, 32], [0, 37.6], [-13, 32], [-16.4, 20]), 37, 5), -14, 0, 0); p.box(black, -14, -51, 0, 40, 7, 44);
    p.shape(ink, new THREE.CylinderGeometry(11, 11, 4, 40).rotateX(PI / 2), -14, 1, 16); p.ring(gold, -14, 1, 18, 11, 1.5); p.shape(leaf, pressed(cut([-7, -2.4], [0, -2.4], [0, -6.4], [7.6, 0], [0, 6.4], [0, 2.4], [-7, 2.4]), 2.4, .8), -14, 1, 18.6);
    for (const y of [-19, -25, -31]) p.box(ink, -14, y, 16.6, 16, 2.2, 1.6);
    // The hub leans out and down, so one arm in three lies level across the way.
    const axis = new THREE.Vector3(1, -1, 0).normalize(), hub = new THREE.Vector3(8, 8, 0), up = new THREE.Vector3(0, 1, 0);
    p.shape(steel, new THREE.CylinderGeometry(11, 15, 13, 36).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, axis)), hub.x, hub.y, 0); p.shape(gold, new THREE.SphereGeometry(8.4, 28, 16), hub.x + 5.4, hub.y - 5.4, 0);
    for (let k = 0; k < 3; k++) {
      const way = new THREE.Vector3(1, 0, 0).applyAxisAngle(axis, k * TAU / 3 + .22), q = new THREE.Quaternion().setFromUnitVectors(up, way), from = hub.clone().addScaledVector(axis, 5);
      const mid = from.clone().addScaledVector(way, 29), end = from.clone().addScaledVector(way, 53);
      p.shape(steel, new THREE.CapsuleGeometry(3.7, 50, 8, 22).applyQuaternion(q), mid.x, mid.y, mid.z); p.shape(chalk, new THREE.CapsuleGeometry(4.6, 11, 8, 22).applyQuaternion(q), end.x, end.y, end.z);
    }
  }, -.35, .2],
  reading_glasses: [(p) => { for (const side of sides) { p.ring(red, side * 23, 0, 0, 18, 3.4); disc(p, pool, side * 23, 0, -1, 16.4, 1.2); p.box(white, side * 23 - 5, 5, 1, 3, 11, 1, -.6); p.box(red, side * 42, 4, -26, 4, 5, 54); p.ball(red, side * 42, 0, -53, 3, 7, 5); } p.cord(red, 3, [-6, 4, 0], [0, 8, 2], [6, 4, 0]); }, -.42, .34],
  // ---- a boss's
  bullhorn: ["megaphone", .5, .12, .12],
  second_camera: [(p) => { p.box(black, -4, 24, 0, 54, 34, 28); p.box(slate, -4, 24, 1, 48, 28, 28); tube(p, black, 22, 25, 0, 12, 15, 20); tube(p, steel, 41, 25, 0, 15, 15, 3); tube(p, pool, 43.4, 25, 0, 12, 12, 1.4); p.box(black, -14, 46, 0, 36, 7, 8); p.box(black, -22, 24, 16, 5, 25, 4); p.box(pool, -36, 30, 14, 17, 14, 2); p.ball(lit, 12, 35, 15, 3.4); post(p, steel, 0, -14, 0, 5, 5, 22); legs(p, black, -8, 50); }, .55, .1],
  seekers_lamp: [(p) => { p.shape(lemon, new THREE.CylinderGeometry(11, 11, 58, 30).rotateX(PI / 2), 0, 0, -30); for (let k = 0; k < 4; k++) p.shape(black, new THREE.TorusGeometry(11.4, 1.4, 8, 30), 0, 0, -50 + k * 7); p.shape(black, new THREE.CylinderGeometry(25, 12, 24, 34).rotateX(PI / 2), 0, 0, 10); p.ring(gold, 0, 0, 22, 25, 2.4); disc(p, glow, 0, 0, 21, 23, 3); p.ball(white, 0, 0, 22, 10, 10, 3); p.box(red, 0, 12.6, -20, 7, 4, 12); }, -.75, .3],
  // 2026-12-23: a wind-up tin car, with its clowns in it the way they went in.
  clown_car: [(p) => {
    const body = outlined([-47, -13], [-46, 1], [-38, 9], [-24, 11], [0, 11], [22, 10], [40, 5], [48, -3], [48, -13], [30, -17], [-30, -17]), cabin = outlined([-31, 7], [-26, 24], [-13, 32], [4, 32], [16, 25], [25, 7], [0, 5]);
    p.shape(red, pressed(body, 44, 9), 0, 0, 0); p.shape(lemon, pressed(cabin, 37, 8), 0, 0, 0);
    // The seam its two halves are folded together at, the tin band along its side, a door in each, and spots on it.
    p.shape(gold, pressed(body.map((v) => v.clone().multiplyScalar(1.012)), 1.6, .7), 0, 0, 0); p.shape(gold, pressed(cabin.map((v) => new THREE.Vector2(v.x * 1.02 + .1, (v.y - 19) * 1.03 + 19)), 1.6, .7), 0, 0, 0);
    for (const z of sides) {
      p.box(white, 0, -2.6, z * 22, 78, 2.6, 1.2);
      p.shape(ink, pressed(outlined([-22, 11], [-19, 22], [-12, 27], [-5, 27], [-5, 11]), 1.4, .6), 0, 0, z * 18.6); p.shape(ink, pressed(outlined([-1, 11], [-1, 27], [6, 26.6], [12, 21], [17, 11]), 1.4, .6), 0, 0, z * 18.6);
      for (const x of [-3.4, 18.6]) p.box(brick, x, 0, z * 22, .9, 17, .9);
      p.box(gold, 1.4, 3, z * 23, 5, 1.8, 2);
      for (const [x, y, c] of [[-34, 1.6, lemon], [31, -.4, pool], [8, -9.4, lemon], [-14, 4.6, pool]] as const) disc(p, c, x, y, z * 21.9, 3.6, 1);
      // Mudguards over four wheels with white walls, and a lamp each side of the bonnet.
      for (const x of [-27, 28]) {
        p.shape(blue, new THREE.TorusGeometry(14.4, 4.4, 12, 30, PI).scale(1, 1, 1.5), x, -17, z * 20);
        disc(p, black, x, -20, z * 20, 11.8, 9); disc(p, white, x, -20, z * 24.2, 8.8, 1.4); disc(p, red, x, -20, z * 24.8, 5.6, 1.6); p.ball(gold, x, -20, z * 25.6, 2.4, 2.4, 1.6);
        for (let k = 0; k < 6; k++) p.box(gold, x + sin(k * TAU / 6) * 4, -20 + cos(k * TAU / 6) * 4, z * 25.6, 1, 3, .8, -k * TAU / 6);
      }
      p.shape(gold, new THREE.CylinderGeometry(6.2, 4, 8, 28).rotateZ(-PI / 2), 44, 6, z * 14); p.shape(glow, new THREE.SphereGeometry(5.4, 22, 14).scale(.5, 1, 1), 48, 6, z * 14);
      for (const x of [-50, 51]) p.box(steel, x, -13, z * 8, 6, 3, 3);
    }
    for (const x of [-53, 54]) p.shape(steel, new THREE.CapsuleGeometry(2.6, 42, 6, 16).rotateX(PI / 2), x, -13, 0);
    for (let k = -3; k <= 3; k++) p.box(gold, 48.4, -5, k * 2.7, 1.6, 9, 1.2);
    // The crank it is wound with, in its boot.
    tube(p, steel, -60, 0, 0, 1.8, 1.8, 14); p.shape(steel, new THREE.CapsuleGeometry(1.8, 11, 6, 14), -66, 5.5, 0); tube(p, red, -72, 11, 0, 2.6, 2.6, 10);
    // Who is in it: two upside down through the roof, one out of the near window, one out of the boot.
    p.shape(ink, new THREE.CylinderGeometry(15, 15, 2, 36).scale(1.15, 1, .8), -5, 32.4, 0); p.shape(gold, new THREE.TorusGeometry(15, 1.3, 8, 40).rotateX(PI / 2).scale(1.15, 1, .8), -5, 33.2, 0);
    clownShoe(p, placed(-22, 78, 4, [0, .35, PI + .3]), blue, lemon, [white, chalk], 36);
    clownShoe(p, placed(9, 74, -3, [0, -.5, PI - .3]), leaf, orange, [lemon, blue], 34);
    clownShoe(p, placed(-15, 14, 42, [0, 0, 0], .84).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-PI / 2 + .3, -2.5, 0))), orange, pool, [white, leaf], 26);
  }, -.62, .2],
  commentary: [(p) => { post(p, black, 0, -44, 0, 30, 26, 8); p.ring(gold, 0, -37, 0, 25, 1.4, PI / 2); p.ball(lit, 14, -35, 14, 3.6); p.cord(steel, 3, [0, -37, 0], [-9, -14, 0], [-7, 8, 0], [5, 22, 0]); p.ball(steel, 13, 34, 0, 15, 19, 15, -.6); for (const s of [-.4, 0, .4]) p.shape(slate, new THREE.TorusGeometry(15.4 - Math.abs(s) * 5, 1, 8, 34).rotateX(PI / 2), 13 + s * 18, 34 + s * 25, 0, -.6); p.shape(red, new THREE.CylinderGeometry(9.4, 7, 9, 26), 5, 22, 0, -.6); }, -.35, .16],
  late_checkout: [(p) => { for (const side of sides) { p.box(white, side * 14, -12, 4, 25, 50, 20, side * .06); p.ball(white, side * 42, -6, 0, 21, 9, 21, side * -.75); p.ball(red, side * 34, 9, 0, 29, 12, 26, side * -.5); p.cord(gold, 1.6, [side * 12, 16, 17], [side * 32, 13, 25], [side * 52, -4, 18]); } for (const y of [-28, -16, -4]) p.box(ink, 0, y, 15, 14, 3.4, 2); }, -.24, .3],
  // 2026-12-23: a glazed pig, painted by hand, its slot worn down to the clay by all that went in.
  prize_budget: [(p) => {
    const smooth = (...points: readonly (readonly [number, number])[]): THREE.Vector2[] => new THREE.CatmullRomCurve3(points.map(([r, up]) => new THREE.Vector3(r, up, 0))).getSpacedPoints(60).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y));
    const along = (g: THREE.BufferGeometry): THREE.BufferGeometry => g.rotateZ(-PI / 2);
    p.shape(pig, along(new THREE.LatheGeometry(smooth([0, -41], [13, -39.6], [25, -31], [32, -15], [33.4, 1], [30.6, 15], [24, 26], [17, 33], [14, 38], [13.6, 43], [12.4, 45.6], [0, 46]), 60)).scale(1, 1, .97), 0, 0, 0);
    p.shape(rose, along(new THREE.TorusGeometry(12.6, 1.6, 10, 40).rotateX(PI / 2).translate(0, 44.6, 0)), 0, 0, 0);
    for (const z of sides) {
      p.shape(grape, new THREE.SphereGeometry(1, 16, 12).scale(1.2, 4, 2.4), 45.8, 1, z * 4.8);
      // An eye painted on, with its lashes and a glint; a cheek; an ear folded over.
      p.shape(ink, new THREE.SphereGeometry(1, 20, 14).scale(3.6, 4.8, 2), 26.4, 11, z * 17.8); p.ball(white, 28.4, 13, z * 19, 1.4);
      for (let k = 0; k < 3; k++) p.cord(ink, .7, [24 + k * 2, 14.6 + k * .4, z * 19], [20.6 + k * 3, 19 + k * .7, z * 20.4]);
      p.shape(rose, new THREE.SphereGeometry(1, 22, 14).scale(5.4, 4.6, 1.6).rotateY(z * .62), 29.4, -1.4, z * 18.6);
      const ear = pressed(outlined([-8, 0], [-9, 10], [-3, 21], [3, 24], [6, 14], [8, 1], [0, -3]), 5, 2.2).applyMatrix4(placed(14, 24, z * 17, [z * .5, z * -.35, -.32]));
      p.shape(pig, ear, 0, 0, 0); p.shape(rose, pressed(outlined([-4.6, 3], [-5, 10], [-1, 17], [2, 18], [3.6, 11], [4.4, 3], [0, 1]), 5.8, 2.4).applyMatrix4(placed(14.6, 24, z * 17, [z * .5, z * -.35, -.32])), 0, 0, 0);
      for (const x of [-18, 16]) { p.shape(pig, new THREE.LatheGeometry([[0, -12], [7.4, -12], [8.4, -10], [8, -2], [9.6, 8], [11, 14]].map(([r, up]) => new THREE.Vector2(r!, up!)), 34), x, -28, z * 15); p.shape(rose, new THREE.LatheGeometry([[0, -12.4], [7.8, -12.4], [8.9, -10], [8.6, -6.6]].map(([r, up]) => new THREE.Vector2(r!, up!)), 34), x, -28, z * 15); }
      // Flowers on its flank, by a brush with three hairs.
      for (const [x, y, s, c] of [[-12, 4, 1, white], [6, -9, .72, lemon], [2, 14, .5, white]] as const) {
        const on = (dx: number, dy: number, r: number, color: number, flat: number): void => { const px = x + dx, py = y + dy, wide = 33.4 * Math.sqrt(Math.max(.05, 1 - ((px - 1) / 44) ** 2)); p.shape(color, new THREE.SphereGeometry(1, 16, 10).scale(r, r, flat), px, py, z * Math.sqrt(Math.max(1, wide * wide - py * py)) * .97); };
        for (let k = 0; k < 6; k++) on(sin(k * TAU / 6) * 5.4 * s, cos(k * TAU / 6) * 5.4 * s, 3.2 * s, c, 1.1);
        on(0, 0, 2.7 * s, c === white ? gold : red, 1.7);
      }
    }
    // Its slot: the glaze gone round it, and a coin that will not go down.
    p.shape(clay, new THREE.SphereGeometry(1, 36, 14).scale(19, 2.2, 7.4), -2, 32, 0); for (const [x, z, r] of [[-20, 4, 3], [16, -4, 2.6], [11, 6, 2]] as const) p.shape(clay, new THREE.SphereGeometry(1, 14, 8).scale(r * 1.5, 1.4, r), x, 31, z);
    p.box(ink, -2, 33.4, 0, 27, 2.6, 4.4);
    p.shape(gold, new THREE.CylinderGeometry(13, 13, 2.8, 48).rotateX(PI / 2), -3, 42, 0, .12); p.ring(glow, -3, 42, 1.5, 10.4, .8); p.ring(glow, -3, 42, -1.5, 10.4, .8); p.ball(glow, -3, 42, 1.4, 4.4, 4.4, 1.2);
    p.cord(pig, 2.3, ...Array.from({ length: 15 }, (_, k): [number, number, number] => { const a = k * .82; return [-39 - k * .95, 6 + 5.4 * sin(a) + k * .35, 5.4 * cos(a) - 5.4]; }));
  }, -.62, .3],
  found_footage: [(p) => { p.box(black, 0, 0, 0, 94, 56, 20); p.box(foam, 0, 0, 1, 88, 50, 20); p.box(ink, 0, -6, 11, 74, 24, 2); for (const side of sides) { disc(p, white, side * 22, -6, 11.6, 11, 2); disc(p, black, side * 22, -6, 12, side > 0 ? 9.6 : 6, 2); for (let k = 0; k < 6; k++) p.box(white, side * 22 + sin(k * TAU / 6) * 4, -6 + cos(k * TAU / 6) * 4, 13, 1.8, 3, 1, -k * TAU / 6); } p.box(white, 0, 17, 11, 74, 13, 2, 0); p.box(red, -28, 17, 12.4, 9, 7, 1); p.cord(ink, 1.3, [-16, 15, 12.6], [-8, 20, 12.6], [-2, 14, 12.6], [7, 20, 12.6], [14, 15, 12.6], [28, 19, 12.6]); }, -.42, .24],
  clearance: [(p) => { p.box(lemon, 5, 0, 0, 74, 46, 4); p.box(lemon, -32, 0, 0, 33, 33, 4.2, PI / 4); p.ring(gold, -39, 0, 2, 6, 2); disc(p, ink, -39, 0, 1.6, 4.4, 1.6); p.cord(white, 1.4, [-39, 0, 3], [-56, 14, 5], [-58, 32, 0], [-42, 40, -4]); p.box(ink, 6, 11, 3, 40, 8, 1.6); p.box(red, 6, 11, 4.4, 52, 3.4, 1.6, .2); p.box(red, 8, -9, 3, 48, 14, 1.6); p.box(white, 8, -9, 4, 36, 4, 1.6); }, -.36, .14, .22],
  feedback_loop: [(p) => { p.box(black, -20, -8, 0, 40, 62, 32); for (const [y, r] of [[-20, 15], [13, 8.4]] as const) { disc(p, foam, -20, y, 16, r, 3); p.ring(steel, -20, y, 17, r, 1.8); p.ball(ink, -20, y, 17, r * .42, r * .42, 4); } p.cord(chalk, 3.4, [0, 16, 0], [26, 40, 0], [50, 20, 0], [44, -16, 0], [22, -28, 0], [2, -18, 0]); p.shape(chalk, new THREE.CylinderGeometry(0, 9, 16, 20), 7, -20, 0, PI / 2 - .3); p.ball(steel, 49, 11, 0, 9.4, 11, 9.4); post(p, black, 49, -14, 0, 4, 6, 18); }, -.36, .14],
};
/** The held things that a trophy is drawn as. */
export const TROPHY_PROPS: ReadonlySet<PropName> = new Set(Object.values(TROPHIES).flatMap(([build]) => (typeof build === 'string' ? [build] : [])));

/** What stands in the Rest room's bays (rest-room.tsx), on its own floor: the bunk with his slippers by it, and the table where cards are made better. */
export const ROOM_THINGS = {
  "room/bunk": [(p) => {
    for (const x of [-57, 57]) for (const z of sides) { post(p, steel, x, 0, z * 27, 3.2, 3.2, x < 0 ? 66 : 47); p.ball(gold, x, x < 0 ? 68 : 49, z * 27, 4.6); }
    for (const [x, up] of [[-57, 60], [57, 41]] as const) { p.box(steel, x, up, 0, 5, 5, 54); for (const z of [-13, 0, 13]) post(p, steel, x, 20, z, 1.7, 1.7, up - 20); }
    for (const z of sides) p.box(navy, 0, 20, z * 27, 114, 8, 5);
    p.box(slate, 0, 19, 0, 110, 4, 50);
    p.box(cream, 0, 29, 0, 108, 14, 51); for (let k = 0; k < 7; k++) p.box(blue, -48 + k * 16, 29, 0, 3.4, 14.5, 51.6);
    p.box(white, -37, 41, 0, 27, 13, 43, .16); p.ball(cream, -36, 47.4, 2, 9, 2.4, 13, .16);
    p.box(emerald, 21, 36, 0, 71, 12, 55); p.box(emerald, 21, 25, 27.6, 71, 27, 5); p.box(chalk, -12, 38, 0, 12, 12, 56); p.box(chalk, -12, 26, 28, 12, 28, 6);
    p.box(lilac, 34, 24, 30.6, 17, 15, 2, .2); for (const [x, y] of [[-7, 5], [7, 5], [-7, -5], [7, -5]] as const) p.box(grape, 34 + x, 24 + y, 32, 5, 1.4, 1, x * y > 0 ? .7 : -.7);
    p.ball(cream, -33, 56, 8, 7, 9, 6.4); for (const side of sides) { p.ball(lemon, -33 + side * 13, 58, 5, 11, 8.6, 2.6, side * .4); p.ball(pool, -33 + side * 14, 59, 7.4, 4.4, 4, 1.4); p.ball(ink, -33 + side * 3, 59, 13.6, 1.9); p.cord(ink, .8, [-33 + side * 2, 64, 8], [-33 + side * 5, 71, 9], [-33 + side * 9, 73, 9]); }
    for (const side of sides) { p.ball(grape, 12 + side * 11, 5, 50, 8.6, 5.6, 14); p.ball(ink, 12 + side * 11, 8.6, 46, 6, 3, 8); p.ball(chalk, 12 + side * 11, 10.4, 58, 3.8); }
  }, -.42, .3],
  "room/table": [(p) => {
    for (const x of [-52, 52]) for (const z of sides) post(p, steel, x, 0, z * 22, 3, 3, 41);
    p.box(wood, 0, 43, 0, 120, 7, 58); p.box(card, 0, 46.4, 0, 112, 1.6, 50); p.box(wood, 26, 31, 3, 46, 17, 48); p.box(card, 26, 31, 27, 40, 12, 3); p.ball(gold, 26, 31, 30, 3);
    for (const [k, face] of [pool, lemon, lilac].entries()) {
      const x = -35 + k * 28, lean = (1 - k) * .07;
      p.box(white, x, 66, -4 + k * 2, 25, 37, 3, lean); p.box(face, x + lean * -7, 72.6, -2 + k * 2, 20, 16, 1.6, lean); if (hasBody()) hisFace(p, x + lean * -7, 71, k * 2, 5.2); else p.ball(grape, x + lean * -7, 71, -1 + k * 2, 6, 5.4, 1.6);
      for (const [up, wide] of [[59, 17], [55, 13]] as const) p.box(slate, x + lean * 9, up, -2 + k * 2, wide, 1.8, 1.4, lean);
      p.ball(chalk, x + 10, 84, 1 + k * 2, 7.4, 7.4, 2.6); for (const [w, h] of [[8.4, 2.4], [2.4, 8.4]] as const) p.box(white, x + 10, 84, 3.4 + k * 2, w, h, 1.4);
    }
    tube(p, chalk, -16, 50, 20, 3.4, 3.2, 27); p.ball(chalk, 11, 50, 20, 3.2); tube(p, white, -12, 50, 20, 3.7, 3.7, 10);
    post(p, blue, -47, 47, 15, 6.6, 7.4, 14); p.ring(blue, -55, 54, 15, 4, 1.4); p.ball(grape, -47, 60.6, 15, 6, 1.4, 6);
    post(p, black, 49, 47, -10, 11, 9, 4); p.cord(steel, 2, [49, 50, -10], [59, 74, -11], [49, 100, -9]); p.ball(steel, 49, 100, -9, 3.6);
    p.shape(red, new THREE.CylinderGeometry(6, 16, 17, 30), 40, 98, -7, -.7); p.ball(glow, 35, 92, -6, 9, 7, 9, -.7);
  }, -.3, .26],
} as const satisfies Readonly<Record<string, Trophy>>;

const rowOf = (name: string): Trophy | undefined => TROPHIES[nameOf(name)] ?? (ROOM_THINGS as Readonly<Record<string, Trophy>>)[name] ?? (CAGE_THINGS as Readonly<Record<string, Trophy>>)[name];

/** What a picture is drawn under: a trophy's own name, and a section's once, where it looks the same small as large. */
const nameOf = (name: string): string => {
  const section = sectionIn(name);
  return section === null ? name.replace(/^beast_/, "") : `section/${section}${name.endsWith("/small") && "small" in SECTION_THINGS[section] ? "/small" : ""}`;
};

/** A picture's side, in pixels: the largest a locker shows a trophy at, and a bay of the Rest room its thing, on a sharp screen. */
const SIDE = 512, BAY_SIDE = 1024;

type Studio = { readonly renderer: THREE.WebGLRenderer; readonly scene: THREE.Scene; readonly camera: THREE.OrthographicCamera; readonly material: THREE.Material };

function open(): Studio {
  const renderer = new THREE.WebGLRenderer({ alpha: true });
  renderer.debug.checkShaderErrors = false;
  renderer.setClearColor(0x000000, 0);
  renderer.setSize(1, 1, false);
  const scene = new THREE.Scene();
  light(scene, { rim: 0x84ffff, key: 0xffdcc8 });
  return { renderer, scene, camera: new THREE.OrthographicCamera(-1, 1, 1, -1, .01, 1000), material: gloss().material };
}

/** A trophy by its id, or a thing of the Rest room by its name, turned as its picture shows it; null for one with no build here. */
export function buildTrophy(relic: string, material: THREE.Material): THREE.Group | null {
  const row = rowOf(relic);
  if (row === undefined) return null;
  const [build, turn = TURN, nod = NOD, lean = 0] = row;
  const it = typeof build === "string" ? buildProp(build) : new Piece();
  if (typeof build !== "string") build(it);
  it.finish(material);
  const leaning = new THREE.Group(), root = new THREE.Group();
  leaning.rotation.z = lean;
  leaning.add(it);
  root.rotation.set(nod, turn, 0);
  root.add(leaning);
  return root;
}

/**
 * Puts it before the camera, as large as the picture takes it, and draws it; `stands`: on the picture's foot, and not in its
 * middle. What was drawn comes some frames later. Regression (measured 2026-12-23): the canvas itself was written out, which
 * waits for all the graphics card has to do, and the page stood still for it: 8.6 of the 10.2 s in which twelve cards got
 * their pictures, on a machine whose card is a program. What it is drawn on goes as soon as it is asked back: the two sizes
 * of it, some 50 MB of graphics memory, stood for the page's life (measured 2026-12-24).
 */
function shoot({ renderer, scene, camera }: Studio, root: THREE.Group, stands: boolean): Promise<Uint8Array<ArrayBuffer>> {
  const side = stands ? BAY_SIDE : SIDE, on = new THREE.WebGLRenderTarget(side, side, { samples: 4, colorSpace: THREE.SRGBColorSpace });
  scene.add(root);
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root, true), middle = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
  const half = Math.max(size.x, size.y) * .51;
  Object.assign(camera, { left: -half, right: half, top: half, bottom: -half });
  camera.position.set(middle.x, stands ? box.min.y + half : middle.y, box.max.z + 5);
  camera.updateProjectionMatrix();
  renderer.setRenderTarget(on);
  renderer.render(scene, camera);
  const coming = renderer.readRenderTargetPixelsAsync(on, 0, 0, side, side, new Uint8Array(side * side * 4));
  renderer.setRenderTarget(null);
  on.dispose();
  scene.remove(root);
  root.traverse((node) => { if (node instanceof THREE.Mesh) node.geometry.dispose(); });
  return coming as Promise<Uint8Array<ArrayBuffer>>;
}

/** What stands for a section of the wiki: `section/foes`, and `section/foes/small`. */
const sectionIn = (name: string): keyof typeof SECTION_THINGS | null => { const [at, section = ""] = name.split("/"); return at === "section" && section in SECTION_THINGS ? (section as keyof typeof SECTION_THINGS) : null; };
function build(name: string, material: THREE.Material): THREE.Group {
  const section = sectionIn(name);
  return (section === null ? buildTrophy(name, material) : buildSectionThing(section, material, name.endsWith("/small")))!;
}

/** The pictures of the wiki's shelf, the large and the small. */
const SHELF: readonly string[] = [...new Set(Object.keys(SECTION_THINGS).flatMap((id) => [nameOf(`section/${id}`), nameOf(`section/${id}/small`)]))];

/** Each trophy's picture by its id, each thing's of the Rest room and of the wiki's sections by its name, drawn once for the page's life; `none` for one with no build here. */
function makeTrophies(): Omit<Pictures, "soon"> & { /** Has every one drawn in the page's idle moments, so no locker, tray, bay or shelf of the wiki stands empty as it opens: the shelf's first, since it opens over any page. */ readonly soon: () => void } {
  let studio: Studio | null = null;
  const queue = pictureQueue(async (relic, pause) => {
    await pause();
    if (studio?.renderer.getContext().isContextLost()) studio = null;
    studio ??= open();
    const { renderer } = studio, stands = relic in ROOM_THINGS, pixels = await shoot(studio, build(relic, studio.material), stands);
    if (renderer.getContext().isContextLost()) throw new Error("the browser took the canvas back");
    // Decoded before a page has it, and held with it (stills.ts), so its place is never empty for a frame.
    const url = URL.createObjectURL(await composed({ name: `trophy/${relic}`, side: stands ? BAY_SIDE : SIDE, pixels }, pause)), image = new Image();
    image.src = url;
    await image.decode();
    return { url, image };
  }, idleMoment, () => {
    if (studio !== null) shut(studio.renderer);
    studio = null;
  });
  const none = (relic: string): boolean => unavailable() || (rowOf(relic) === undefined && sectionIn(relic) === null);
  return {
    of: (relic) => (none(relic) ? "none" : queue.of(nameOf(relic))),
    ask: (relic, told) => (none(relic) ? () => {} : queue.ask(nameOf(relic), told)),
    soon: () => { if (!unavailable()) queue.soon([], [...SHELF, ...Object.keys(ROOM_THINGS), ...Object.keys(TROPHIES), ...Object.keys(CAGE_THINGS)]); },
  };
}
export const trophies = makeTrophies();
