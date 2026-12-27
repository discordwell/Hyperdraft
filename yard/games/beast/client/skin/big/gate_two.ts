import * as THREE from 'three';
import type { Build, Piece } from '../kit.ts';
import { coat, gloss } from '../kit.ts';
import { chainsNow } from '../chains-now.ts';
import { RING } from '../foe-acts.ts';
import { THROW, handAt, leansAt } from '../lock-throw.ts';
import { coated, lumps, painted, room } from '../fodder/coats.ts';
import { type Cut, type Hangs, type V3, along, clamp, dice, eases, frameOn, lay, mix, shaped, step, ticks } from './flesh.ts';
import { FINGERS, fingerAt, hand } from './five.ts';
import { type Eye, eyes, hill, hillAt, onHill } from './oil.ts';
import { hisHead } from './his-head.ts';
import { collared, porter } from './porter.ts';

// The Doorman Unlocked — “his second form becomes more shoggoth-like” and “Let it boil” (owner, 2026-12-21). Since 2026-12-24 as
// his painting has him: a hill of black oil that runs down without an end, in the two halves of his torn coat; doors in it that
// stand open, eyes, six long arms in his sleeves and his white gloves, the handle of a door in a hand for each card at
// work, and one hand that always offers the way. His own head on top is the one it was, and stays level whatever is under it.
const { sin, cos, abs, max, min, exp, PI } = Math;
const TAU = 2 * PI;

/** Where the eyes are in the painting. */
const EYES: readonly Eye[] = [
  [-5.7, 80.5, 1.5], [-8.9, 75, 1.2], [-10.4, 66.8, 1.6], [-14, 58.5, 3.2], [-23.6, 53, 1.4], [-8, 47.6, 1.5], [-6.2, 36, 3.8], [-31.5, 38, 1.5], [-34, 25.5, 1.9], [-10.2, 13.4, 5.6], [-30, 12.6, 2.2],
  [-3.6, 11, 1.8], [7.2, 74, 1.8], [11.8, 66.4, 2.3], [12.6, 57.4, 4.6], [22.6, 49.6, 1.6], [5.8, 47.6, 2.2], [6.2, 33.6, 1.7], [5.4, 26, 2.9], [3.6, 5.2, 3.2], [15.4, 11.6, 3.8], [29, 8.8, 1.7],
];
/** His doors: where the middle of its foot is, how wide and high, how far it is turned and leans, which side its leaf hangs on, and what is behind it. */
const DOORS = [
  { x: -1.2, up: 53.5, wide: 9.6, high: 25, turn: 0, lean: .03, hinge: 1, dark: false, open: 1.3 },
  { x: -21.5, up: 20, wide: 12.6, high: 29.5, turn: -.42, lean: -.08, hinge: 1, dark: true, open: 1.95 },
  { x: 18.5, up: 20.5, wide: 12.8, high: 29.5, turn: .40, lean: .08, hinge: 1, dark: false, open: 1.6 },
] as const;

/** His six arms: `side` of him, where each leaves him, and at rest its elbow, its wrist, which way its hand points, and which way its thumb is. The third on his right offers the way. */
type Reach = { readonly elbow: V3; readonly wrist: V3; readonly to: V3; readonly thumb: V3 };
const ARMS: readonly ({ readonly side: 1 | -1; readonly from: V3 } & Reach)[] = [
  { side: -1, from: [-9.5, 80.5, 2], elbow: [-24, 77, 7], wrist: [-31.5, 88.5, 11], to: [-.72, .30, .35], thumb: [.36, .92, .05] },
  { side: -1, from: [-12.5, 76, 4], elbow: [-30, 67.5, 10], wrist: [-42, 76.5, 14], to: [-.85, .22, .35], thumb: [.32, .94, .05] },
  { side: -1, from: [-15, 70, 6], elbow: [-31, 60, 13], wrist: [-43.5, 56.5, 18], to: [-1, -.06, .18], thumb: [.05, .5, .86] },
  { side: 1, from: [9.5, 80.5, 2], elbow: [22, 77.5, 7], wrist: [29, 87.5, 11], to: [.72, .30, .35], thumb: [-.26, .95, .05] },
  { side: 1, from: [12.5, 76, 4], elbow: [29.5, 66.5, 10], wrist: [39.5, 76, 14], to: [.85, .22, .35], thumb: [-.34, .93, .05] },
  { side: 1, from: [15, 70, 6], elbow: [28, 57.5, 13], wrist: [42, 63, 18], to: [.95, -.25, .2], thumb: [-.1, .35, .9] },
];
/** Which hand has the nth handle, and how it hangs there: five in fists, the last two beside the fifth from the same fingers. */
const HOLDS = [3, 0, 4, 1, 5, 5, 5] as const;
const OFFERS = 2;
/** How large his hands are, and in how many pieces an arm bends. */
const GLOVE = .56, PIECES = 7;
/** The bones of the coat: so many round each half of him, at two heights. */
const FALLS = 4;

const GOLD: V3 = [.56, .335, .105], WINE: V3 = [.185, .0105, .022], LINING: V3 = [.075, .006, .013], SLEEVE: V3 = [.038, .029, .035], WHITE: V3 = [.80, .80, .82];
const times = (c: V3, k: number): V3 => [c[0] * k, c[1] * k, c[2] * k];
const CLOTH: V3 = [-.8, .06, -.85], METAL: V3 = [.74, .08, -.5], GLOVES: V3 = [-.5, .10, -.35];
/** The nap of his coat, with a place in it that is plain white for all that is no cloth. */
let nap: THREE.DataTexture | null = null;
const PLAIN = [.985, .985, .001, .001] as const;
const cloth = (): THREE.DataTexture => (nap ??= painted(128, 128, (u, v) => { if (u > .94 && v > .94) return [1, 1, 1, 1]; const worn = lumps(u * 7, v * 9, 7), thread = .5 + .5 * sin(u * TAU * 64), k = .80 + .22 * worn + .10 * thread * (lumps(u * 64, v * 64, 64) - .3) + .16 * (lumps(u * 30, v * 34 + 9, 30) - .5); return [k, k, k, 1]; }));

/** One half of the coat at a place: `c` round it from its front edge to his back, `t` down it from his shoulder to its hem. `cape`: the short torn layer over the long one. */
function coatAt(side: number, c: number, t: number, cape: boolean): V3 {
  const salt = side > 0 ? 40 : 0, rag = (many: number, high: number): number => { const at = c * many, k = Math.floor(at); return high * (.35 + .65 * dice(k, salt + many)) * abs((at - k) * 2 - 1) ** .8; }, hem = cape ? 38 + rag(8, 17) + rag(21, 5) : .6 + rag(9, 11) * step(.0, .1, c) + rag(23, 5);
  const up = mix(86.5, hem, t), fall = 1 - up / 86.5;
  // Its front edge runs from his collar down the side of the hill, and is torn.
  const torn = 5 * (lumps(up * .22, 60 + salt) - .5) + 7 * max(0, lumps(up * .5, 80 + salt) - .62), from = mix(30, 62, step(0, .3, fall)) + torn * step(.1, .4, fall), turn = (from + (172 - from) * c ** 1.35) * PI / 180;
  const folds = sin(c ** .8 * 34 + salt + 5 * fall) * .62 + sin(c ** .8 * 61 + 2.4 * salt - 7 * fall) * .38, out = 1.6 + (cape ? 3.4 : 0) + 13 * fall ** 1.35 * (.12 + .88 * sin(PI * min(1, c * 1.5 + .05))) + folds * (.6 + 4.4 * fall) * step(0, .08, c + .03);
  // Along the floor its hem lies out behind the hill's foot.
  const drags = cape ? 0 : 9 * step(.86, 1, fall) * step(.02, .3, c), [x, , z] = onHill(turn, max(13, up), out + drags);
  return [side * x, up, z - 1.5 * (cape ? 0 : 1)];
}

/** How deep a crease of his `n`th sleeve is, so far down it and round it, 0 to 1. */
function creases(down: number, a: number, n: number): number {
  let deep = 0;
  for (let k = 0; k < 9; k++) { const at = k < 6 ? 13 + 13 * dice(k, n + 3) : 3 + 28 * dice(k, n + 3); if (abs(down - at) > 3) continue; const round = (k % 2 ? 1 : -1) * (.6 + 1.2 * dice(k, n + 7)), c = cos(a - round); if (c > 0) deep = max(deep, exp(-(((down - at - 1.5 * sin(a - round) * (dice(k, n + 11) - .3)) / .62) ** 2)) * Math.sqrt(c) * (.5 + .5 * dice(k, n + 9))); }
  return deep;
}

/** His head stands on his neck, a third as large again as he was painted with: it is what one knows him by. */
const HEAD_AT: V3 = [0, 91.4, 2.4], HEAD_SIZE = 1.32, HEAD = new THREE.Matrix4().makeScale(HEAD_SIZE, HEAD_SIZE, HEAD_SIZE).setPosition(...HEAD_AT);
function cutAll(cut: Cut, b: { readonly arms: readonly { readonly from: number; readonly hand: number; readonly fingers: readonly (readonly [number, number])[] }[]; readonly falls: number}): void {
  const plain = PLAIN;
  // What is left of his livery on his chest: black, with its gold buttons, till it runs into the oil.
  cut.sheet(12, 26, (u, v) => { const up = mix(89, 60, u), a = v * TAU, r = u < .12 ? mix(3.2, 4.6, u / .12) : mix(4.6, 14.2, ((u - .12) / .88) ** .8); return [sin(a) * r, up, cos(a) * r * .72 + 1.0]; }, [[0, 1]], { uv: [0, 0, 1, .6], coat: CLOTH, tint: () => [.022, .017, .024] });
  for (const [k, up] of [86.2, 82.4, 78.4].entries()) { const z = [5.4, 7.7, 9.9][k]!; cut.sheet(5, 12, (u, v) => { const a = v * TAU, r = u; return [cos(a) * r * 1.05, up + sin(a) * r * 1.05, z + .8 * Math.sqrt(max(0, 1 - r * r)) + .1]; }, [[0, 1]], { uv: plain, coat: METAL, tint: u => times(GOLD, 1.1 - .35 * u) }); }
  const from = cut.points;
  collared(cut, plain);
  cut.moved(from, HEAD);
  // The two halves of his coat, each in two layers, on bones that let it swing.
  for (const side of [-1, 1]) for (const cape of [false, true]) {
    const first = b.falls + (side > 0 ? 2 * FALLS : 0), rows = cape ? 13 : 24, cols = cape ? 66 : 80;
    const hangs = (c: number, t: number): Hangs => {
      const fall = cape ? t * .42 : t, col = min(FALLS - 1.001, c * (FALLS - 1)), k = Math.floor(col), f = col - k, mid = step(.06, .52, fall), low = step(.50, .98, fall), row = (n: number, s: number): Hangs => [[first + n * FALLS + k, s * (1 - f)], [first + n * FALLS + k + 1, s * f]];
      return low > 0 ? [...row(0, 1 - low), ...row(1, low)] : [[0, 1 - mid], ...row(0, mid)];
    };
    const at = (u: number, v: number): V3 => coatAt(side, side > 0 ? v : 1 - v, u, cape);
    cut.sheet(rows, cols, at, (u, v) => hangs(side > 0 ? v : 1 - v, u), {
      uv: [0, 0, 6, 5], coat: CLOTH, both: true, tint: (u, v, p) => {
        const c = side > 0 ? v : 1 - v, fall = 1 - p[1] / 86.5, folds = sin(c ** .8 * 34 + (side > 0 ? 40 : 0) + 5 * fall) * .62 + sin(c ** .8 * 61 + 2.4 * (side > 0 ? 40 : 0) - 7 * fall) * .38, frays = step(.93, 1, u) + step(.035, 0, c), k = .80 + .62 * folds * step(0, .3, fall) + .12 * (lumps(c * 14, fall * 9) - .5);
        const w = times(WINE, k * (1 - .22 * step(.6, 1, fall)));
        return [mix(w[0], .20, frays * .5), mix(w[1], .030, frays * .5), mix(w[2], .036, frays * .5)];
      },
    }, false);
  }
  // His arms: sleeves like rope, a red cuff with two gold lines, a white glove.
  for (const [n, arm] of ARMS.entries()) {
    const { from: first, hand: its, fingers } = b.arms[n]!;
    const LONG = 40, near = [[0, 4.2, 3.9], [4, 3.9, 3.6], [11, 3.2, 3.05], [17, 2.8, 2.75], [20, 2.95, 2.9], [23, 2.8, 2.75], [30, 2.3, 2.25], [35, 1.85, 1.85], [40, 1.75, 1.75]] as const, here: number[] = [];
    cut.sheet(58, 11, (u, v) => {
      const down = u * LONG, a = v * TAU; along(near, down, here);
      // The cloth lies in creases, most of them in the bend of the elbow, none of them all the way round.
      const rings = -.85 * creases(down, a, n) + .55 * (lumps(v * 4, down * .30 + n * 9, 4) - .5), end = u === 1 ? 0 : 1;
      return [sin(a) * (here[0]! + rings) * end, -down, cos(a) * (here[1]! + rings) * end];
    }, u => { const at = u * PIECES - .5, k = Math.floor(at), f = at - k, last = PIECES - 1; return k < 0 ? [[first, 1]] : k >= last ? [[first + last, 1]] : [[first + k, 1 - f], [first + k + 1, f]]; }, { uv: [0, 0, 1, 3], coat: CLOTH, tint: (u, v) => times(SLEEVE, (.62 + .9 * lumps(v * 3, u * LONG * .5 + n * 5, 3)) * (1.35 - 1.15 * creases(u * LONG, v * TAU, n))) });
    const last = first + PIECES - 1;
    cut.sheet(9, 16, (u, v) => { const down = mix(33, 41, u), a = v * TAU, r = (u === 0 || u === 1 ? 2.1 : 2.95) + .25 * u; return [sin(a) * r, -down, cos(a) * r]; }, [[last, 1]], { uv: [0, 0, 1, .4], coat: CLOTH, tint: () => times(WINE, 1.15) });
    for (const down of [34.6, 36.2]) cut.sheet(4, 16, (u, v) => { const a = v * TAU, r = 3.05 + .34 * sin(PI * u); return [sin(a) * r, -down - .7 * u, cos(a) * r]; }, [[last, 1]], { uv: plain, coat: METAL, tint: u => times(GOLD, .7 + .5 * sin(PI * u)) });
    const glove = cut.points;
    hand(cut, arm.side, its, last, fingers, { rows: 7, cols: 13, ring: 8, fine: 10, full: 1.42, tone: WHITE, coat: GLOVES, uv: plain });
    cut.moved(glove, new THREE.Matrix4().makeScale(GLOVE, GLOVE, GLOVE).setPosition(0, -LONG, 0));
  }
}

/** The handle of a door, torn off it, for no door is shut to him (2026-12-25, a ruling: no keys): a brass lever, the pin it turned on, and the long plate it stood on, as high as his forearm. Lit is one whose door he has reached through. */
const handleShape = (lit: boolean): THREE.BufferGeometry => shaped(lit ? 'porter handle, lit' : 'porter handle', cut => {
  const GILT: V3 = lit ? [.62, .92, 1] : GOLD, on: Hangs = [[0, 1]], gold = { coat: [.80, .07, -.5] as V3, tint: (_u: number, v: number): V3 => times(GILT, .82 + .34 * abs(sin(v * PI))) };
  // The lever, a scroll at its foot, bent over at its head to the pin.
  cut.cord([[-1.7, -7.4, 0, .35], [-1.5, -8.5, 0, .6], [-.5, -8.9, 0, .8], [.2, -7.8, 0, .9], [0, -5, 0, .82], [0, 0, 0, .86], [0, 4.6, 0, 1.0], [.4, 6.6, 0, 1.15], [1.6, 7.7, 0, 1.2], [3.4, 7.9, 0, 1.2]], 34, 10, on, gold);
  const round = (x: number, r: number, thick: number): void => cut.sheet(5, 18, (u, v) => { const a = v * TAU, [dx, dr] = ([[0, 0], [0, 1], [.35, 1.06], [.7, 1.04], [1, .9], [1, 0]] as const)[Math.round(u * 5)]!; return [x + dx * thick, 7.9 + cos(a) * r * dr, sin(a) * r * dr]; }, on, gold);
  round(3.1, 2.1, .9);
  // The plate, its edge raised, a screw at either end.
  const slab = (x: number, thick: number, y0: number, y1: number, z: number, bright: number): void => { const cuts = 1.1, side: V3[] = ([[y0, -z + cuts], [y0, z - cuts], [y0 + cuts, z], [y1 - cuts, z], [y1, z - cuts], [y1, -z + cuts], [y1 - cuts, -z], [y0 + cuts, -z]] as const).map(([y, w]): V3 => [x, y, w]), far = side.map((p): V3 => [p[0] + thick, p[1], p[2]]); cut.faces([[...side].reverse(), far, ...side.map((_, k) => { const n = (k + 1) % side.length; return [side[k]!, side[n]!, far[n]!, far[k]!]; })], on, { coat: [.80, .06, -.5], tint: () => times(GILT, bright) }); };
  slab(4.0, .8, .5, 15, 2.1, .95); slab(3.75, .3, 1.3, 14.2, 1.5, .7);
  for (const y of [2.4, 13.2]) cut.sheet(3, 8, (u, v) => { const a = v * TAU, r = .5 * (1 - u); return [3.7 - .25 * u, y + cos(a) * r, sin(a) * r]; }, on, gold);
});

/** The light behind a door: a mist that moves. */
let mist: THREE.DataTexture | null = null;
const fog = (): THREE.DataTexture => (mist ??= painted(48, 48, (u, v) => { // Without an edge, for it goes round and round.
  const k = .10 + 1.05 * step(.22, .86, .5 + .27 * sin(TAU * (u + v) + 1.9 * sin(TAU * v + 1)) + .23 * sin(TAU * (2 * u - v) + 1.5 * sin(TAU * (u + 2 * v)))); return [k * .56, k * .76, k * .95, 1]; }));
/** What of the light behind it one sees through a doorway: none at its posts, for it comes from far in, and most of it over its sill. */
let deepIn: THREE.DataTexture | null = null;
const within = (): THREE.DataTexture => (deepIn ??= painted(48, 96, (u, v) => { const x = abs(u * 2 - 1), k = (1 - .88 * step(.45, 1, x)) * (.42 + .58 * exp(-(((v - .42) / .34) ** 2))) * step(1.02, .86, v); return [k * .82, k * .93, k, 1]; }, false));
/** The mist that falls out of it on the oil. */
let falling: THREE.DataTexture | null = null;
const spilt = (): THREE.DataTexture => (falling ??= painted(48, 48, (u, v) => { const x = abs(u * 2 - 1), k = step(1, .15, x + .35 * (1 - v)) * step(0, .75, v) * step(1, .86, v) * (.45 + .55 * lumps(u * 5, v * 4, 5)); return [k * .55, k * .78, k, 1]; }, false));

const night = coat(0x030409, -1, 0, -1), mahogany = coat(0x5a1d10, .34, .05, -.8), darker = coat(0x260b06, .20, .03, -.8), brass = coat(0x7d5a22, .6, .06, -.6), bright = coat(0xc79a45, .66, .12, -.4);

export const unlocked: Build = kit => {
  const { mood } = kit, whole = kit.joint(kit.body), tick = ticks();
  whole.matrixAutoUpdate = false;
  room(kit.joint(kit.body), [-54, 0, 0], [54, 106, 0]);
  const stage = kit.joint(whole), oil = hill(kit, whole, DOORS.map(({ x, up, wide, high }) => ({ x, up, wide: wide + 3, high })), EYES);
  const f = frameOn(kit, stage), root = f.bone(), head = f.bone(HEAD_AT);
  const arms = ARMS.map(arm => {
    const LONG = 40 / PIECES, pieces = Array.from({ length: PIECES }, (_, k) => f.bone([0, -k * LONG, 0])), its = f.bone([0, -40, 0]);
    const fingers = FINGERS.map((g, k) => { const { root: at, turn } = fingerAt(k, arm.side), a = f.bone([at[0] * GLOVE, at[1] * GLOVE, 0], its, [0, 0, turn]); return [a, f.bone([0, -g.long * .5 * GLOVE, 0], a)] as const; });
    return { ...arm, pieces, its, fingers, elbow: new THREE.Vector3(), wrist: new THREE.Vector3(), to: new THREE.Vector3(), thumb: new THREE.Vector3(), root: new THREE.Vector3(...arm.from), long: LONG };
  });
  // The coat hangs from bones round him, a row at his hips and a row at its hem.
  const falls = [-1, 1].flatMap(side => [44, 10].flatMap(up => Array.from({ length: FALLS }, (_, k) => { const [x, , z] = onHill((70 + 34 * k) * PI / 180, up, 3); return f.bone([side * x, up + 26, z]); })));
  const homes = falls.map(b => b.position.clone());
  const number = (b: THREE.Bone): number => f.bones.indexOf(b), lit = gloss();
  lit.material.map = cloth();
  f.wears(shaped('unlocked', cut => cutAll(cut, { falls: number(falls[0]!), arms: arms.map(a => ({ from: number(a.pieces[0]!), hand: number(a.its), fingers: a.fingers.map(([p, q]) => [number(p), number(q)] as const) })) })), lit.material);
  kit.move((_t, attack) => { lit.flinch.value = mood.pale; lit.charge.value = max(0, attack) * .3; });
  const drawn = new THREE.Mesh(shaped('porter', cut => { porter(cut, PLAIN); cut.moved(0, new THREE.Matrix4().makeScale(HEAD_SIZE, HEAD_SIZE, HEAD_SIZE)); }), lit.material), his = hisHead(head, drawn);
  head.add(drawn);
  kit.move(() => { his.now(lit.material.color, mood.pale); });
  kit.face(head as unknown as Piece);
  // His gloves land on whom he strikes, and his hill stays before him.
  kit.reaches(-52);

  // His doors.
  const glow = (map: THREE.DataTexture): THREE.MeshBasicMaterial => { const m = map.clone(); m.wrapS = m.wrapT = THREE.RepeatWrapping; return new THREE.MeshBasicMaterial({ map: m, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }); };
  const doors = DOORS.map(d => {
    const foot = hillAt(d.x, d.up, 1.6).at, top = hillAt(d.x, d.up + d.high, 1.6).at, frame = kit.joint(whole, d.x, d.up, max(foot[2], .5 * (foot[2] + top[2]) + 1.5)), w = d.wide / 2, h = d.high, k = d.wide / 17;
    frame.rotation.set(-Math.atan2(foot[2] - top[2], d.high) * .8, d.turn, d.lean, 'ZYX');
    frame.box(night, 0, h / 2, -4.4, d.wide + 1, h + 1, 1);
    for (const s of [-1, 1]) {
      frame.box(brass, s * (w + .9 * k), h / 2 - .4, .1, 1.9 * k, h + 1, 2.4 * k); frame.box(bright, s * (w + .9 * k), h / 2 - .4, 1.3 * k, .7 * k, h, .5 * k); frame.box(brass, s * (w + 1.1 * k), .5, .3, 2.8 * k, 1.6 * k, 3 * k);
      frame.ball(bright, s * (w + 1.2 * k), h + 2.4 * k, .3, .95 * k, 1.15 * k, .95 * k);
      // The wall it goes through, as deep as a hand is long, brown at its edge and lit along it.
      frame.box(darker, s * (w - .15), h / 2, -1.6, .9 * k, h, 4.4); frame.box(brass, s * (w - .55 * k), h / 2, -3.4, .22, h, .3);
    }
    frame.box(brass, 0, h + .7 * k, .1, d.wide + 4.4 * k, 2 * k, 2.6 * k); frame.box(bright, 0, h + 1.8 * k, .3, d.wide + 5.6 * k, .7 * k, 3.4 * k); frame.box(brass, 0, -.6 * k, .3, d.wide + 3.4 * k, 1 * k, 3 * k);
    const behind = new THREE.Mesh(new THREE.PlaneGeometry(d.wide, h).translate(0, h / 2, -3.7), glow(fog()));
    frame.add(behind);
    const deep = new THREE.Mesh(new THREE.PlaneGeometry(d.wide, h).translate(0, h / 2, -3.6), glow(within())), spill = new THREE.Mesh(new THREE.PlaneGeometry(d.wide * 1.7, h * .62).translate(0, -h * .22, 3.6), glow(spilt()));
    spill.rotation.x = -.18; (spill.material as THREE.MeshBasicMaterial).depthTest = false; spill.renderOrder = 3;
    frame.add(deep, spill);
    // Two pairs of eyes wait in the dark one.
    const waits = !d.dark ? null : (() => { const at: number[] = [], index: number[] = []; for (const [x, y, s, tilt] of [[-2.2, 21.5, .8, .26], [.6, 21.4, .8, -.26], [-3.2, 12, .7, .2], [-.8, 12, .7, -.2]] as const) { const n = at.length / 3; at.push(x - s, y + tilt * s, -1.7, x, y - .34 * s, -1.7, x + s, y - tilt * s, -1.7, x, y + .30 * s, -1.7); index.push(n, n + 1, n + 2, n, n + 2, n + 3); } const g = new THREE.BufferGeometry(); g.setIndex(index); g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(at.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xf2f8ff, transparent: true, depthWrite: false, side: THREE.DoubleSide })); frame.add(m); return m; })();
    // The leaf, hung at one side, its face with four panels.
    const leaf = kit.joint(frame, d.hinge * w, 0, .6), x = -d.hinge * w;
    leaf.box(mahogany, x, h / 2, 0, d.wide - .3, h - .3, 1.1);
    for (const [px, py, pw, ph] of [[-.25, .74, .34, .36], [.25, .74, .34, .36], [-.25, .30, .34, .38], [.25, .30, .34, .38]] as const) for (const z of [1, -1]) { leaf.box(darker, x + px * d.wide, py * h, z * .5, pw * d.wide + .7, ph * h + .7, .3); leaf.box(mahogany, x + px * d.wide, py * h, z * .62, pw * d.wide - .5, ph * h - .5, .5); }
    for (const z of [1, -1]) { leaf.box(brass, x - d.hinge * d.wide * .40, h * .48, z * .7, 1.2 * k, 4.6 * k, .4); leaf.cord(bright, .34 * k, [x - d.hinge * d.wide * .40, h * .50, z * .8], [x - d.hinge * d.wide * .40, h * .50, z * 1.9], [x - d.hinge * d.wide * .24, h * .49, z * 2.0]); }
    return { ...d, frame, leaf, behind, deep, spill, waits, shows: 1 };
  });

  const seen = eyes(kit, whole, EYES);
  // The handles of the doors that stand open: brass, and lit once he has reached through them.
  const gold = coated(kit, 'worn'), turned = coated(kit, 'worn'), handles = RING.map((n, k) => {
    const which = HOLDS[k]!, arm = arms[which]!, on = new THREE.Object3D(), hung = new THREE.Mesh(handleShape(false), gold), light = new THREE.Mesh(handleShape(true), turned);
    hung.name = 'handle'; light.name = 'handle, lit';
    arm.its.add(on); on.add(hung, light);
    // In a fist it stands up through it, its plate over the thumb; from the last hand the others hang by their pins.
    if (which === 5) { on.position.set((k - 5) * 1.5 * GLOVE, -11.5 * GLOVE, -1.2 * GLOVE); } else { on.position.set(0, -6.6 * GLOVE, -2.7 * GLOVE); on.rotation.z = -arm.side * PI / 2; }
    return { n, k, on, hung, light, hangs: which === 5 };
  });
  turned.emissive.setRGB(.10, .42, .58);
  // The bell he rings for service, in the hand that offers the way.
  const bell = kit.joint(whole), BELL = [[0, 0], [3.9, 0], [3.7, .7], [2.7, 2.2], [2.3, 4], [1.5, 5.4], [0, 5.8]] as const;
  bell.shape(brass, new THREE.LatheGeometry(BELL.map(([r, y]) => new THREE.Vector2(r, y - 5.8)), 22), 0, 0, 0); bell.shape(bright, new THREE.TorusGeometry(3.85, .36, 6, 24).rotateX(PI / 2), 0, -5.7, 0); bell.ball(bright, 0, -6.2, 0, 1); bell.cord(darker, .62, [0, 0, 0], [0, 2.4, 0], [0, 4.4, 0]); bell.ball(brass, 0, 4.8, 0, .9);

  const S = new THREE.Vector3(), W = new THREE.Vector3(), E = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), side = new THREE.Vector3(), q = new THREE.Quaternion(), p = new THREE.Vector3();
  let clock = 0, wound = 0, struck = 0, hurt = 0, hurts = 9, since = 9, ran = 0, slides = 0, drag = 0;
  kit.move((time, attack, hit) => {
    const dt = tick(time), still = time === 0, { flees, down, eyes: wide, goes } = mood;
    clock = still ? 0 : clock + dt;
    const t = clock, blow = max(0, attack);
    since = still ? 9 : blow > .4 && struck < .3 ? 0 : since + dt;
    struck = still ? step(.3, .8, blow) : eases(struck, step(.25, .7, blow) * (1 - step(.75, 1.15, since)), dt, 26, 7);
    wound = still ? 0 : eases(wound, attack < -.05 || (blow > .02 && blow < .25) ? 1 : 0, dt, 16, 12);
    hurts = still ? 9 : hit > .5 && hurt < .3 ? 0 : hurts + dt;
    hurt = still ? hit : eases(hurt, hit, dt, 60, 11);
    const so = (s: Parameters<typeof kit.stands>[0]): number => kit.stands(s, time), rings = so('rings'), flaps = so('flaps'), winds = so('winds'), reaches = max(so('reaches'), so('bows')), opens = so('opens'), shut = max(step(0, 1, down), so('sleeps')), sleeps = so('sleeps');
    const caged = max(kit.wears('penned', time), kit.wears('shoves', time)) * (1 - shut);
    // With the chains his open hand takes the lock that has sprung open off the rail and throws it (../lock-throw.ts); with the fire it shows him in what that takes (foe-acts.ts `feeds`).
    const lock = mood.throws === null ? undefined : chainsNow()?.throws, thrown = lock === undefined ? null : handAt(mood.throws! * THROW.ms, lock), feeds = mood.own;
    // How fast he glides, to the right: everything that hangs from him comes after.
    const speed = flees !== 0 ? -2.4 * flees : clamp(goes, -3, 3);
    slides = still ? 0 : eases(slides, speed, dt, 9, 6); drag = still ? 0 : eases(drag, slides, dt, 5);

    // The hill: it runs down without an end, faster as he moves, and slumps under a blow, shut in and asleep. His head stays level.
    const slump = clamp(.10 * hurt + .20 * shut + .05 * reaches - .05 * winds - .04 * wound), swell = still ? 0 : .010 * sin(t * 1.3), stands = 1 - slump + swell + .03 * struck, broad = 1 + .45 * slump - .5 * swell;
    ran += dt * (.045 + .10 * abs(slides) + .30 * hurt + .16 * struck + .05 * winds) * (1 - .7 * sleeps);
    oil.runs(ran, .82 + .20 * (still ? 0 : sin(t * .8)) + .5 * hurt + .35 * struck + .25 * winds);
    // The stage tips whoever stands ready so (foe-acts.ts `STANCES`), and a hill has its foot on the floor: he is set upright again, and leans over from
    // the floor up instead, back before his hardest blow, and to him in it.
    const tips = -.17 * winds + .13 * so('reaches') + .06 * so('bows') + .05 * flaps - .05 * opens, leans = .20 * winds - .13 * reaches - .10 * feeds - .30 * struck + .10 * wound + .16 * hurt - .10 * drag + (still ? 0 : .012 * sin(t * .7));
    whole.matrix.makeRotationZ(-tips).multiply(SHEAR.set(broad, leans, 0, 2.4 * hurt - 2 * struck, 0, stands, 0, 0, 0, 0, broad, 0, 0, 0, 0, 1));
    whole.matrixWorldNeedsUpdate = true;

    head.scale.set(1 / broad, 1 / stands, 1 / broad);
    head.position.set(-3 * struck, 91.4 + (still ? 0 : .4 * sin(t * 1.3)) + 1.5 * winds / stands, 2.4 + 3 * struck);
    const looks = still ? 0 : .16 * sin(t * .43) + .06 * sin(t * 1.1);
    head.quaternion.setFromEuler(EULER.set(.06 + .12 * reaches + .24 * feeds + .08 * shut - .10 * winds - .16 * hurt + (still ? 0 : .02 * sin(t * .9)), -.46 + looks - .10 * struck + .30 * shut, -.05 + .07 * reaches - .06 * opens, 'YXZ'));

    // His coat: it breathes, and comes after him.
    falls.forEach((b, n) => {
      const s = n < 2 * FALLS ? -1 : 1, low = Math.floor(n / FALLS) % 2, k = n % FALLS, late = still ? 0 : sin(t * 1.15 - low * .9 + k * 1.1 + s) * (.022 + .030 * low);
      b.rotation.z = s * late - drag * (.05 + .10 * low) + s * (.05 * struck + .06 * opens - .04 * winds) * (.5 + low);
      b.rotation.x = (still ? 0 : .5 * sin(t * .9 + k + low * 1.3) * (.02 + .02 * low)) - .06 * struck * low;
      const home = homes[n]!;
      b.position.copy(home); b.position.x += s * (1.6 * opens + 1.4 * struck) * (1 + low) - 2.2 * drag * (1 + low); b.position.y += (still ? 0 : .3 * sin(t * 1.3 + k)) + 2.5 * hurt * low;
    });

    // His doors: ajar at rest; clapping; pulled shut before his hardest blow, and all of them burst open in it; shut while he is.
    const bursts = max(struck, 0);
    doors.forEach((d, k) => {
      const airs = still ? 0 : .06 * sin(t * (.7 + .13 * k) + k * 2), claps = flaps * (.5 + .5 * sin(time * 9 - k * 1.4)), want = clamp(1 + airs - .92 * winds - claps * .85 - .93 * shut - .5 * hurt * (hurts < .2 ? 1 : 0) + .42 * opens + .55 * bursts, .02, 1.6);
      d.shows = still ? want : eases(d.shows, want, dt, 16, 14);
      d.leaf.rotation.y = d.hinge * d.open * d.shows;
      const light = clamp(d.shows * (d.dark ? .10 + .9 * max(bursts, .55 * opens) : .95 + .3 * opens + .5 * bursts), 0, 1.6);
      const m = d.behind.material as THREE.MeshBasicMaterial; m.opacity = .42 * light; m.map!.offset.set(.04 * sin(t * .3 + k), .05 * t);
      (d.deep.material as THREE.MeshBasicMaterial).opacity = .52 * light; (d.spill.material as THREE.MeshBasicMaterial).opacity = (d.dark ? .5 : .62) * light * (.85 + .15 * sin(t * .9 + k * 2));
      if (d.waits) { const blinks = still ? 1 : step(0, .06, abs(((t * .21) % 1) - .5)); (d.waits.material as THREE.MeshBasicMaterial).opacity = clamp(d.shows * 1.4) * (.55 + .45 * blinks); d.waits.visible = blinks > .4; d.waits.position.x = still ? 0 : .7 * sin(t * .5); }
    });

    // Its eyes: each looks by itself and shuts by itself, and all of them at him as he strikes; screwed up as he is hurt, half shut behind a door.
    for (let n = 0; n < EYES.length; n++) {
      // They shut and open again one after another, and all of them are on him.
      const own = dice(n, 5), turn = ((t * .11 + n * .382) % 1 + 1) % 1, blink = still ? 1 : 1 - step(.055, .030, abs(turn - .5)), all = max(struck, wound, winds, .8 * shut);
      const across = -.72 - .20 * all + (still ? 0 : .10 * sin(t * .5 + own * 9)), up = .18 + (still ? 0 : .22 * sin(t * .37 + own * 14));
      const open = clamp(blink * (1 - .92 * hurt * (hurts < .22 ? 1 : 0)) * (1 - .55 * shut) * (1 - .4 * sleeps) * (1 + .3 * max(struck, wide - 1)) * (still ? 1 : .92 + .08 * sin(t + n)), 0, 1.25);
      seen.at(n, open, across, up, .12 * max(struck, winds) + (still ? 0 : .04 * sin(t * 1.1 + n * 2)));
    }
    seen.done();

    // His arms, one after another and calmly; six of them out at him in a blow.
    arms.forEach((arm, n) => {
      const s = arm.side, offers = n === OFFERS, own = ARMS[n]!, beat = still ? 0 : sin(t * .8 - n * 1.05), slow = still ? 0 : sin(t * .5 + n * 2.1), row = n % 3;
      S.set(own.from[0], own.from[1], own.from[2]);
      E.set(...own.elbow); W.set(...own.wrist); A.set(...own.to); B.set(...own.thumb);
      W.y += 1.6 * beat; W.x += 1.1 * slow; E.y += 1.2 * slow; E.x += .8 * beat;
      const goes_ = (e: V3, w: V3, to: V3, thumb: V3, much: number): void => { if (much <= 0) return; E.lerp(p.set(...e), much); W.lerp(p.set(...w), much); A.lerp(p.set(...to), much); B.lerp(p.set(...thumb), much); };
      // The way in: an open hand that sweeps it wide, now and then.
      if (offers) { const bids = still ? 0 : max(0, sin(t * .45)) ** 4; W.x -= 3.5 * bids; W.z += 3 * bids; A.z += .5 * bids; }
      goes_([s * 26, 86 - row * 9, 10], [s * (27 - 2 * row), 101 - 12 * row, 14], [s * -.1, 1, .1], [s * -.4, .1, .9], .85 * winds);
      if (s < 0) goes_([-36, 78 - row * 13, 14], [-60 + 4 * row, 76 - row * 15, 18], [-1, -.12 + .12 * row, .1], [.1, .7, .7], reaches); else goes_([22, 80 - row * 9, 6], [30 - 3 * row, 92 - row * 13, 8], [.3, .95, .1], [-.2, .2, .9], .6 * reaches);
      goes_([s * 34, 74 - row * 8, 14], [s * (50 - 3 * row), 82 - row * 14, 20], [s * .8, .25, .5], [s * -.2, .6, .7], .9 * opens);
      if (offers) goes_([-27, 82, 14], [-36, 97 + 1.5 * sin(time * 14), 18], [-.35, .9, .1], [.6, .3, .7], rings);
      goes_([s < 0 ? -30 : 4, 84 - 8 * row, 20], [s < 0 ? -62 + 5 * row : -40 + 6 * row, 84 - 17 * row - (s > 0 ? 6 : 0), s < 0 ? 18 : 30], [-1, -.35, .15], [.1, .5, .85], struck);
      goes_([s * 31, 88 - 6 * row, 0], [s * (41 + 3 * row), 101 - 9 * row, -4], [s * .7, .8, -.3], [s * -.5, .3, .8], .8 * hurt * (1 - struck));
      goes_([s * (24 - row * 2), 52 - row * 5, 24], [s * (17 + 4 * row), 38 - 7 * row, 34], [s * -.3, -.9, .3], [s * -.6, .2, .7], shut);
      goes_([s * (24 - row), 74 - 9 * row, 20], [s * (22 - 5 * row), 80 - 15 * row, 34], [0, .8, .6], [s * -1, .1, .1], .85 * caged);
      if (offers) goes_([-30, 58, 16], [-54, 48, 24], [-1, -.05, .2], [.05, .2, .97], feeds);
      if (offers && thrown !== null) {
        const rig = kit.body.parent!, at = p.set(thrown.x - leansAt(mood.throws! * THROW.ms) - rig.position.x, thrown.y - rig.position.y, .3).divideScalar(rig.scale.x).applyQuaternion(q.setFromEuler(EULER.set(TILT, 0, 0)).invert()).applyMatrix4(OUT_OF.copy(whole.matrix).invert()), x = at.x, y = at.y, z = at.z, long = Math.hypot(x - S.x, y - S.y, z - S.z), to: V3 = [(x - S.x) / long, (y - S.y) / long, (z - S.z) / long];
        goes_([mix(S.x, x, .5), mix(S.y, y, .5) - 5, mix(S.z, z, .6) + 4], [x - 5 * to[0], y - 5 * to[1], z - 5 * to[2]], to, [.2, .3, .9], thrown.held);
      }
      W.x -= 6 * drag * (.6 + .2 * row); E.x -= 3 * drag;
      arm.wrist.copy(W); A.normalize();
      // Rope from his shoulder to the wrist: out of him, over the elbow, into the hand.
      for (let k = 0; k < PIECES; k++) { bend(S, E, W, A, k / PIECES, p); q0.copy(p); bend(S, E, W, A, (k + 1) / PIECES, p); side.set(0, 0, 1); lay(arm.pieces[k]!, q0, p, side, arm.long); }
      lay(arm.its, W, p.copy(W).add(A), side.copy(B).multiplyScalar(s));
      arm.its.scale.setScalar(1);
      // A fist round its handle; the one that offers is open, and so is one that has none.
      const held = RING.some((n_, k) => HOLDS[k] === n && kit.wears(`key_${n_}`, time) > .5), grips = offers ? max(rings, thrown !== null && mood.throws! * THROW.ms < THROW.lets ? .8 : 0) : held || still ? 1 : max(.35, struck * .2);
      arm.fingers.forEach(([one, two], k) => { const thumb = k === 0, wave = still ? 0 : .10 * sin(t * 1.4 - k * .7 + n); const g = n === 5 && !offers ? .72 * grips : grips; one.rotation.x = mix(.05 + .10 * k * .3 + wave, thumb ? .55 : 1.32, g) - .5 * hurt * (1 - g); two.rotation.x = mix(.16 + wave, thumb ? .7 : 1.75, g); one.rotation.z = arm.side * FINGERS[k]!.turn * mix(.52, thumb ? .75 : .18, g); });
    });

    // A handle in a hand for each card at work; one whose door he has reached through is lit, and turned.
    for (const key of handles) {
      const on = kit.wears(`key_${key.n}`, time), lit_ = kit.wears(`lit_${key.n}`, time);
      key.on.visible = on > .01; key.hung.visible = lit_ < .5; key.light.visible = lit_ >= .5;
      key.on.scale.setScalar(max(.01, on) * (1 + .14 * sin(PI * lit_)));
      if (key.hangs) { arms[5]!.its.getWorldQuaternion(q).invert(); whole.getWorldQuaternion(q1); key.on.quaternion.copy(q).multiply(q1); const swings = (still ? 0 : .10 * sin(t * 1.9 + key.k)) - .25 * drag + (key.k - 5) * .20; key.on.quaternion.multiply(q1.setFromEuler(EULER.set(0, lit_ * PI / 2, swings, 'ZYX'))); key.hung.position.y = key.light.position.y = -8.4; } else { key.hung.rotation.y = key.light.rotation.y = (.95 - .45 * lit_) * arms[HOLDS[key.k]!]!.side; }
    }
    bell.visible = rings > .02;
    if (bell.visible) { const it = arms[OFFERS]!; bell.scale.setScalar(max(.01, rings) * 1.25); bell.position.copy(it.wrist).add(p.set(-1.6, 4.2, 2.2)); bell.rotation.set(0, 0, .5 * sin(time * 14) * rings); }
    kit.body.rotation.set(TILT, 0, 0);
  });
};
/** How far all of him is turned up to whoever looks. */
const TILT = .12;
const EULER = new THREE.Euler(), SHEAR = new THREE.Matrix4(), OUT_OF = new THREE.Matrix4(), q0 = new THREE.Vector3(), q1 = new THREE.Quaternion();
/** A place on an arm: out of the shoulder sideways, through the elbow, and into the hand the way it points. */
function bend(s: THREE.Vector3, e: THREE.Vector3, w: THREE.Vector3, to: THREE.Vector3, t: number, out: THREE.Vector3): void {
  // Two quadratic bows that meet at the elbow, smooth there.
  const mx = (w.x - s.x) * .05, my = (w.y - s.y) * .05, mz = (w.z - s.z) * .05;
  if (t < .5) { const u = t * 2, a = (1 - u) ** 2, b = 2 * u * (1 - u), c = u * u; out.set(s.x * a + (e.x - mx * 1.4) * b + e.x * c, s.y * a + (e.y - my * 1.4) * b + e.y * c, s.z * a + (e.z - mz) * b + e.z * c); } else { const u = t * 2 - 1, a = (1 - u) ** 2, b = 2 * u * (1 - u), c = u * u; out.set(e.x * a + ((e.x + mx * 1.4) * .6 + (w.x - to.x * 9) * .4) * b + w.x * c, e.y * a + ((e.y + my * 1.4) * .6 + (w.y - to.y * 9) * .4) * b + w.y * c, e.z * a + ((e.z + mz) * .6 + (w.z - to.z * 9) * .4) * b + w.z * c); }
}
