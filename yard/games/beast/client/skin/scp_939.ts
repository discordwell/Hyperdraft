import * as THREE from 'three';
import type { Build, Piece } from './kit.ts';
import { coat, sides } from './kit.ts';
import { ease } from './foe-pose.ts';
import type { Bead } from './soft.ts';
import { Soft, through } from './soft.ts';

// SCP-939 (2026-12-24, after the painter's seven pictures): low and long, pale and bare, its ribs showing, a flat jaw of
// teeth and no eyes at all, and two ears as large as its body, dark red inside with ribs across. All it does it does with
// the ears: they go after whatever was loud, one and then the other, and never both at once. It stands so and listens; it has
// heard him, a paw up and both ears on him; it is down in front with its jaw open before it leaps; it leaps; in a fright it
// is up on its hind legs with both paws pressing its ears shut, as asked for ("in number 6 of SCP-939 it holds its ears shut
// with both paws"); and in a cage it lies with its ears out over the top.
const { sin, cos, PI, min, max, exp } = Math;
const hide = coat(0xd9bfba, 0, .05), paw = coat(0x8f727a, 0, .03), claw = coat(0xf1e6cd, 0, .1);
const flesh = coat(0x8c2830, 0, .07), vein = coat(0xb4474a, 0, .08), throat = coat(0x6d1a22, 0, .05);

type Two = readonly [x: number, y: number];
type Three = readonly [x: number, y: number, z: number];
/** How one ear stands: leaning to its front from straight up, where its inside looks (0 to the lens, a quarter turn to its front), and out to its side. */
type Ear = readonly [lean: number, looks: number, out: number];
/** One way it stands, facing left with its feet at 0: every line of it by the points it runs through. */
type Stand = {
  /** From inside its head along its back to its rump. */
  readonly back: readonly Two[];
  readonly tail: readonly Three[];
  /** The front and the hind leg on this side, and those on the far side: hip, knee, hock, ankle and foot. */
  readonly legs: readonly (readonly Three[])[];
  /** How far each foot is tipped down, in radians. */
  readonly feet: readonly number[];
  readonly head: readonly [x: number, y: number, tilt: number, jaw: number];
  /** The ear on this side and the far one. */
  readonly ears: readonly [Ear, Ear];
  /** How much thicker its belly is than as it stands, for one that lies on it. */
  readonly full: number;
};

/** As it stands and listens (picture 1). */
const LISTENS: Stand = {
  back: [[-46, 30], [-38, 33], [-28, 39], [-14, 43], [1, 42], [18, 45], [34, 50], [46, 52], [55, 50]],
  tail: [[54, 52, 0], [70, 46, 1], [78, 30, 2], [86, 17, 2], [97, 13, 1]],
  legs: [
    [[-19, 40, 8], [-12, 33, 11], [-7.5, 24, 12], [-14, 9, 12], [-18, 4.6, 12]],
    [[39, 47, 8], [34, 34, 12], [38, 25, 13], [45, 19, 12], [36, 4.6, 12]],
    [[-18, 38, -7], [-20, 31, -10], [-25, 23, -11], [-37, 9, -11], [-41, 4.6, -11]],
    [[46, 46, -7], [47, 34, -11], [55, 25, -12], [62, 19, -12], [57, 4.6, -12]],
  ],
  feet: [0, 0, 0, 0],
  head: [-49, 29, .13, .06],
  ears: [[-.52, -.25, .5], [.3, -.5, -.1]],
  full: 1,
};
/** It has heard him (3): a paw up, and both ears on him. */
const HEARS: Stand = {
  ...LISTENS,
  back: [[-35, 41], [-26, 41], [-16, 43], [-5, 44], [9, 43], [23, 46], [36, 50], [46, 52], [55, 50]],
  legs: [
    [[-9, 41, 8], [-4, 33, 11], [-1.5, 24, 12], [-8, 9, 12], [-12, 4.6, 12]],
    LISTENS.legs[1]!,
    [[-9, 38, -7], [-8, 33, -10], [-10, 28.5, -11], [-24, 24, -11], [-29, 20, -11]],
    LISTENS.legs[3]!,
  ],
  feet: [0, 0, .75, 0],
  head: [-38, 41, .02, .2],
  ears: [[.72, -.55, .12], [.92, -.65, -.12]],
};
/** Before the leap (4): down in front, its jaw open. */
const SPRINGS: Stand = {
  back: [[-28, 26], [-19, 25.5], [-6, 26], [9, 30], [21, 34], [31, 41], [40, 47], [47, 50], [55, 50]],
  tail: [[54, 52, 0], [69, 51, 1], [77, 34, 2], [83, 19, 2], [91, 12, 1]],
  legs: [
    [[3, 26, 9], [10, 20, 12], [14, 15.5, 13], [0, 8, 13], [-6, 4.6, 13]],
    [[42, 43, 8], [35, 31, 12], [45, 22, 13], [57, 17, 12], [48, 4.6, 12]],
    [[1, 25, -8], [4, 18, -11], [4, 13, -12], [-19, 7, -12], [-25, 4.6, -12]],
    [[44, 42, -7], [34, 30, -11], [37, 20, -12], [43, 15, -12], [31, 4.6, -12]],
  ],
  feet: [0, 0, 0, 0],
  head: [-29, 25, -.34, .8],
  ears: [[.68, -.5, .14], [.96, -.6, -.14]],
  full: 1,
};
/** The leap itself (5): stretched right out, its ears laid back. */
const LEAPS: Stand = {
  back: [[-32, 41], [-22, 40], [-11, 39], [1, 39], [13, 38], [27, 40], [38, 44], [45, 46], [52, 46]],
  tail: [[51, 48, 0], [66, 54, 0], [79, 52, 0], [90, 46, 0], [101, 42, 0]],
  legs: [
    [[-5, 37, 8], [-17, 32, 10], [-27, 27, 11], [-42, 22, 11], [-48, 20, 11]],
    [[43, 42, 8], [47, 33, 11], [57, 30, 11], [64, 20, 11], [66, 13, 11]],
    [[-8, 37, -7], [-20, 35, -9], [-32, 31, -10], [-54, 26, -10], [-60, 25, -10]],
    [[45, 43, -7], [52, 37, -10], [63, 33, -11], [73, 25, -11], [76, 19, -11]],
  ],
  feet: [.15, 1.35, .1, 1.7],
  head: [-34, 41, 0, .12],
  ears: [[-1.2, -.12, .46], [-1.06, -.3, -.1]],
  full: 1,
};
/** In a fright (6): up on its hind legs, its head thrown back, and both paws pressing its ears shut along its neck. */
const SHUTS_ITS_EARS: Stand = {
  back: [[-13, 86], [-5, 83], [3, 78], [13, 68], [20, 57], [21, 47], [18, 40], [20, 35], [26, 34]],
  tail: [[25, 35, 0], [40, 39, 0], [55, 43, 0], [70, 45, 0], [84, 47, 0]],
  legs: [
    [[9, 69, 9], [-1, 60, 13], [-9, 60, 15], [1, 68, 18], [7, 73.5, 16]],
    [[17, 36, 8], [6, 27, 11], [16, 19, 12], [24, 15, 12], [17, 4.6, 12]],
    [[4, 71, -7], [-8, 67, -8], [-17, 72, -5], [-6, 86, 1], [0, 90, 5]],
    [[14, 36, -7], [-6, 28, -11], [-4, 20, -12], [0, 16, -12], [-13, 4.6, -12]],
  ],
  feet: [2.75, 0, 2.6, 0],
  head: [-15, 86, -.4, .04],
  ears: [[-2.0, 2.86, .1], [-1.86, 3.34, -.04]],
  full: 1,
};
/** The same way of standing, `by` further along. */
const along = (so: Stand, by: number): Stand => ({
  ...so,
  back: so.back.map(([x, y]): Two => [x + by, y]),
  tail: so.tail.map(([x, y, z]): Three => [x + by, y, z]),
  legs: so.legs.map((leg) => leg.map(([x, y, z]): Three => [x + by, y, z])),
  head: [so.head[0] + by, so.head[1], so.head[2], so.head[3]],
});
/** In a cage (7): it lies, its body between the bars and its snout out through them, and its ears are out over the top. */
const LIES: Stand = along({
  back: [[-26, 24], [-19, 24], [-12, 23], [0, 21], [12, 20], [24, 18.5], [34, 18], [41, 17.5], [48, 16]],
  tail: [[47, 13, 3], [53, 7, 13], [40, 3, 21], [21, 2, 23], [-1, 2.4, 22]],
  legs: [
    [[-12, 18, 10], [-7, 12, 14], [-5, 6.5, 15], [-25, 5.4, 15], [-31, 4.6, 15]],
    [[35, 19, 9], [22, 14, 14], [30, 6, 16], [16, 5.4, 16], [9, 4.6, 16]],
    [[-13, 17, -9], [-9, 12, -12], [-9, 7, -13], [-30, 5.4, -12], [-36, 4.6, -12]],
    [[36, 18, -9], [24, 13, -13], [31, 6, -14], [18, 5.4, -14], [11, 4.6, -14]],
  ],
  feet: [0, 0, 0, 0],
  head: [-28, 23, .2, .05],
  ears: [[-.4, -.3, .34], [.2, -.5, -.1]],
  full: 1.5,
}, -7);

/** From the front (2), as it comes in: spread on its feet, its ears wide. */
const FACES: Stand = {
  ...LISTENS,
  back: LISTENS.back.map(([x, y], i): Two => [x, y - (i < 3 ? 5 - i : 0)]),
  legs: LISTENS.legs.map((leg) => leg.map(([x, y, z], i): Three => [x, y, z * (1 + .16 * i)])),
  head: [-49, 25, .1, .1],
  ears: [[-.1, -1.5, .4], [-.1, -1.5, -.4]],
};

/** How thick its back is at each of its points, up and down and across. */
const BACK: readonly Two[] = [[6.4, 7], [7.6, 7.6], [10.4, 9], [13.2, 11.4], [12, 11.4], [7.6, 8.4], [10.6, 10.6], [11.6, 11.2], [7, 7.4]];
const TAIL = [4.6, 3.5, 2.5, 1.7, .5];
/** The same for a front and a hind leg. */
const LEGS: readonly (readonly Two[])[] = [[[9, 6.4], [6.8, 5.4], [4.6, 4.4], [3.7, 3.7], [4.2, 4.6]], [[11.6, 7.4], [8.2, 6.6], [4.8, 4.6], [3.7, 3.6], [4.2, 4.6]]];

/** Its walk in, in ms from its first moment in the room: when it begins to turn to him, and has. */
const COMES = { turns: 1150, there: 1600 } as const;

const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const mixed = <T extends readonly number[]>(a: T, b: T, k: number): T => a.map((x, i) => mix(x, b[i]!, k)) as unknown as T;
/** `k` of the way from one way it stands to another. */
const between = (a: Stand, b: Stand, k: number): Stand => k <= 0 ? a : k >= 1 ? b : {
  back: a.back.map((x, i) => mixed(x, b.back[i]!, k)),
  tail: a.tail.map((x, i) => mixed(x, b.tail[i]!, k)),
  legs: a.legs.map((l, n) => l.map((x, i) => mixed(x, b.legs[n]![i]!, k))),
  feet: mixed(a.feet, b.feet, k),
  head: mixed(a.head, b.head, k),
  ears: [mixed(a.ears[0], b.ears[0], k), mixed(a.ears[1], b.ears[1], k)],
  full: mix(a.full, b.full, k),
};

/** How long an ear is, and half as wide at each place along it, and which way its middle bends there. */
const EAR = 64;
const wideAt = (t: number): number => 2.6 * (1 - t) + 9.4 * max(0, sin(PI * t ** .9)) ** 1.1;
const bendAt = (t: number): number => 7 * sin(PI * t) - 3 * t;

/** An ear on `piece`, from its root up: a pale cup with a thick rim, dark red inside, five ribs across; `side` for which edge its middle bends to. */
function ear(piece: Piece, side: number): void {
  const along = 22, across = 10, thick = 1.5;
  const cup = (t: number, s: number, back: number): Three => {
    const w = wideAt(t);
    return [side * (bendAt(t) + s * w), t * EAR, -.4 * w * (1 - s * s) - back * (1 - .7 * t)];
  };
  const skin = (color: number, back: number, inside: boolean): void => {
    const points: number[] = [], shades: number[] = [], index: number[] = [];
    for (let i = 0; i <= along; i++) for (let k = 0; k <= across; k++) {
      const t = i / along, s = k / across * 2 - 1;
      points.push(...cup(t, s, back));
      const deep = inside ? .62 + .38 * min(1, 1.5 * t) * (.55 + .45 * s * s) : 1;
      shades.push(deep, deep, deep);
    }
    for (let i = 0; i < along; i++) for (let k = 0; k < across; k++) {
      const a = i * (across + 1) + k, b = a + 1, c = a + across + 1, d = c + 1;
      if (inside === side > 0) index.push(a, b, c, b, d, c); else index.push(a, c, b, b, c, d);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setIndex(index);
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(shades, 3));
    geometry.computeVertexNormals();
    piece.shape(color, geometry, 0, 0, 0);
  };
  skin(flesh, 0, true);
  skin(hide, thick, false);
  // Its rim, up one edge and down the other, thicker toward the head on the side its middle bends to.
  for (const edge of sides) {
    const line = Array.from({ length: 9 }, (_, i) => { const [x, y, z] = cup(i / 8, edge, thick * .4); return new THREE.Vector3(x, y, z); });
    const rim = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line), 30, 1, 8), at = rim.getAttribute('position'), curve = new THREE.CatmullRomCurve3(line);
    for (let i = 0; i <= 30; i++) {
      const mid = curve.getPointAt(i / 30), r = mix(edge > 0 ? 3 : 2, .8, (i / 30) ** .7);
      for (let k = 0; k <= 8; k++) {
        const j = i * 9 + k;
        at.setXYZ(j, mid.x + (at.getX(j) - mid.x) * r, mid.y + (at.getY(j) - mid.y) * r, mid.z + (at.getZ(j) - mid.z) * r);
      }
    }
    rim.computeVertexNormals();
    piece.shape(hide, rim, 0, 0, 0);
  }
  for (const [t, slope] of [[.2, -.05], [.34, -.03], [.48, 0], [.62, .02], [.76, .035]] as const) {
    piece.cord(vein, .95, ...[-.86, -.45, 0, .45, .86].map((s): [number, number, number] => { const [x, y, z] = cup(t + slope * s, s, -.7); return [x, y, z]; }));
  }
  piece.ball(hide, 0, -.4, -.8, 3.9, 4.6, 3.6);
}

/** What is red in the corners of an open mouth: a wedge from the hinge out along both jaws, as open as half a radian to either side, hollow in front. */
function corners(): THREE.BufferGeometry {
  const points: number[] = [], index: number[] = [], out = 9, high = 8;
  for (const side of sides) for (let i = 0; i <= out; i++) for (let k = 0; k <= high; k++) {
    const y = k / high * 2 - 1, far = i / out * mix(21, 38, y * y), x = -far * cos(y * .5);
    points.push(3 + x, far * sin(y * .5), side * (2.4 + 3.6 * min(1, 1.6 * i / out)));
  }
  const row = high + 1, one = (out + 1) * row;
  for (const n of [0, 1]) for (let i = 0; i < out; i++) for (let k = 0; k < high; k++) {
    const a = n * one + i * row + k, b = a + 1, c = a + row, d = c + 1;
    if (n === 0) index.push(a, b, c, b, d, c); else index.push(a, c, b, b, c, d);
  }
  for (let k = 0; k < high; k++) { const a = out * row + k, b = a + 1, c = a + one, d = c + 1; index.push(a, b, c, b, d, c); }
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(index);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.computeVertexNormals();
  return geometry;
}

/** A tooth `long` from (x, y, z), down or up and a little back. */
const tooth = (jaw: Piece, x: number, y: number, z: number, long: number, down: boolean): void => {
  const cone = new THREE.ConeGeometry(1, long, 7, 1).rotateX(down ? PI : 0);
  jaw.shape(claw, cone.scale(1.25, 1, 1), x, y + (down ? -long / 2 : long / 2), z, .1);
};

const hunter: Build = kit => {
  const { body, joint, move, mood } = kit;
  kit.turn(-.2);
  const skinPiece = joint(body), skin = new Soft(skinPiece);
  /** From its own colour into that of its feet, down a leg. */
  const fades = (from: number) => (along: number): readonly [number, number, number] => { const k = min(1, max(0, (along - from) / (.96 - from))); return [1 - .5 * k, 1 - .55 * k, 1 - .48 * k]; };
  const back = skin.limb(hide, 46, 22), tail = skin.limb(hide, 24, 10);
  const legs = [skin.limb(hide, 22, 14, fades(.5)), skin.limb(hide, 24, 14, fades(.62)), skin.limb(hide, 22, 14, fades(.5)), skin.limb(hide, 24, 14, fades(.62))];
  const ribs = Array.from({ length: 10 }, () => skin.limb(hide, 9, 7));
  // A foot of three toes, each with its claw.
  const feet = legs.map(() => {
    const foot = joint(body);
    foot.ball(paw, -1.6, .4, 0, 6, 4.4, 5.4);
    for (const toe of [-1, 0, 1]) {
      foot.ball(paw, -6 - (toe === 0 ? 1.4 : 0), -1.2, toe * 3.7, 3.9, 3.1, 2.3);
      foot.shape(claw, new THREE.ConeGeometry(2, 7.6, 9, 1).scale(1, 1, .9), -11 - (toe === 0 ? 1.6 : 0), -2.2, toe * 4.2, 2.16);
      foot.ball(claw, -8.3 - (toe === 0 ? 1.6 : 0), -.5, toe * 4.1, 2.3, 2.1, 1.9, .5);
    }
    return foot;
  });
  // Its head: a long flat blind snout over a jaw as long, and what is red between them.
  const head = joint(body), skull = joint(head), jaw = joint(skull, 2, -3.6, 0);
  const lathe = (piece: Piece, color: number, rings: readonly (readonly [x: number, y: number, up: number, down: number, wide: number])[], round = 20): void => {
    const points: number[] = [], index: number[] = [], many = 34;
    // As one curve through its rings, never thinner than nothing.
    const at = (t: number) => { const f = t * (rings.length - 1), i = min(rings.length - 2, Math.floor(f)), u = f - i, r = (n: number) => rings[min(rings.length - 1, max(0, n))]!; return rings[i]!.map((v, k) => { const x = through(r(i - 1)[k]!, v, r(i + 1)[k]!, r(i + 2)[k]!, u); return k < 2 ? x : max(0, x); }); };
    for (let i = 0; i <= many; i++) {
      const [x, y, up, down, wide] = at(i / many) as [number, number, number, number, number];
      for (let k = 0; k < round; k++) { const a = k / round * 2 * PI, s = cos(a); points.push(x, y + s * (s > 0 ? up : down), sin(a) * wide); }
    }
    for (let i = 0; i < many; i++) for (let k = 0; k < round; k++) { const a = i * round + k, b = i * round + (k + 1) % round; index.push(a, a + round, b, b, a + round, b + round); }
    const geometry = new THREE.BufferGeometry();
    geometry.setIndex(index);
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    geometry.computeVertexNormals();
    piece.shape(color, geometry, 0, 0, 0);
  };
  lathe(skull, hide, [[8, 1, 0, 0, 0], [6, 1, 5, 5, 5.4], [0, 1, 7.4, 6.6, 7.8], [-9, .4, 7, 3.6, 8.2], [-20, -.4, 5.4, 2, 7], [-32, -1.2, 4.4, 1.7, 5.8], [-41, -1.8, 3.8, 1.7, 5], [-45, -2, 2.6, 1.4, 3.6], [-46.6, -2, 0, 0, 0]]);
  lathe(jaw, hide, [[4, -.6, 0, 0, 0], [2, -.8, 2.6, 3.4, 5], [-8, -2.4, 1.3, 3.2, 7], [-20, -2.8, 1.1, 2.8, 6.2], [-32, -2.8, 1.1, 2.6, 5.2], [-41, -2.6, 1.1, 2.4, 4.4], [-44.4, -2.4, .8, 1.6, 2.8], [-45.6, -2.2, 0, 0, 0]]);
  skull.ball(throat, -21, -2.6, 0, 20, 1.5, 5.2, .04);
  jaw.ball(throat, -21, -1.7, 0, 19.5, 1.5, 5, .01);
  // The flesh in the corners of its mouth, which the jaw draws out as it opens.
  const cheeks = joint(skull, 0, -3.4, 0);
  cheeks.shape(flesh, corners(), 0, 0, 0);
  for (const side of sides) for (let i = 0; i < 10; i++) {
    const t = i / 9, x = -42.6 + 33 * t, out = side * (3.6 + 3.1 * min(1, t * 1.7));
    tooth(skull, x, -2.6 + .7 * t, out, [5.2, 7, 4.8, 5.6, 6.6, 4.4, 5.4, 4.2, 4.8, 3.6][i]!, true);
    tooth(jaw, x + 1.7, -2 + .5 * t, out * .9, [6, 4.6, 5.6, 4.2, 5, 5.4, 3.8, 4.4, 3.4, 3][i]!, false);
  }
  for (const z of [-1.7, 1.7]) { tooth(skull, -44.4, -2.6, z, 4.6, true); tooth(jaw, -43, -2, z, 4.2, false); }
  const ears = sides.map(side => {
    const one = joint(head);
    one.rotation.order = 'XZY';
    ear(one, side);
    return one;
  }).reverse();

  const beads: Bead[] = [], rib: Bead[] = [];
  // Since when it has been in the room, in the stage's seconds: it comes in with its face to the lens, and turns to him.
  let came: number | null = null;
  move((time, attack, hit) => {
    const breath = sin(time * 1.9);
    const hears = kit.stands('hears', time), springs = kit.stands('springs', time), curls = max(kit.stands('curls', time), mood.down);
    if (time > 0) came ??= time;
    const faces = came === null ? 0 : ease((time - came) * 1000, 0, 260) * (1 - ease((time - came) * 1000, COMES.turns, COMES.there)) * (1 - min(1, max(0, attack))) * (1 - min(1, 2 * hit + mood.flees)) * (1 - curls);
    let so = between(between(LISTENS, FACES, faces), HEARS, max(hears, min(1, 4 * springs * (1 - springs))));
    so = between(so, SPRINGS, springs);
    so = between(so, LEAPS, min(1, max(0, attack)));
    so = between(so, LIES, curls);
    const fright = min(1, max(1.7 * hit, mood.flees));
    so = between(so, SHUTS_ITS_EARS, fright);
    const calm = (1 - fright) * (1 - max(0, attack)), idle = calm * (1 - mood.down);

    // Its head goes after a sound, and as it seeks him from one side of the room to the other.
    const seeks = mood.seeks, turns = idle * (1 - springs) * (1 - .6 * hears) * (.12 * sin(time * .73) + .05 * sin(time * 1.9)) + seeks * .9;
    const [hx, hy, tilt, open] = so.head, bob = idle * .5 * breath;
    beads.length = 0;
    so.back.forEach(([x, y], i) => { const [up, wide] = BACK[i]!, full = i > 1 ? 1 + (so.full - 1) * (i === 5 ? 1 : .22) : 1, swell = 1 + (i === 3 || i === 4 ? .018 * breath * idle : 0); beads.push([x, y + (i < 6 ? bob : 0), 0, up * full * swell, wide * full * swell]); });
    skin.lay(back, beads);
    // Its ribs, round the side of it at the chest: five on this side and five on the far one.
    for (let n = 0; n < 10; n++) {
      const side = n < 5 ? 1 : -1, along = .345 + (n % 5) * .042, around = .5 + .006 * (n % 5);
      const p = skin.on(beads, along - .02), x0 = p[0]!, y0 = p[1]!, q = skin.on(beads, along + .02), dx = q[0]! - x0, dy = q[1]! - y0, l = Math.hypot(dx, dy) || 1;
      const m = skin.on(beads, along), [cx, cy, , up, wide] = m as unknown as [number, number, number, number, number], ux = -dy / l, uy = dx / l;
      rib.length = 0;
      for (let k = 0; k <= 4; k++) {
        const a = mix(.42, 2.5, k / 4), out = k === 0 || k === 4 ? .86 : .97, high = cos(a) * up * out, far = side * sin(a) * wide * out, lean = (k / 4 - around) * 3.4;
        rib.push([cx + ux * high + dx / l * lean, cy + uy * high + dy / l * lean, far, k === 0 || k === 4 ? .5 : 1.7, k === 0 || k === 4 ? .5 : 1.7]);
      }
      skin.lay(ribs[n]!, rib);
    }
    beads.length = 0;
    so.tail.forEach(([x, y, z], i) => { const free = i / 4 * (1 - .8 * curls); beads.push([x + free * idle * 1.5 * sin(time * 1.3 + i), y + (i === 0 ? bob * .3 : 0) + free * calm * 2.4 * sin(time * 1.1 - i * .7), z + free * calm * 7 * sin(time * .9 - i * .8), TAIL[i]!, TAIL[i]!]); });
    skin.lay(tail, beads);
    so.legs.forEach((leg, n) => {
      const sizes = LEGS[n % 2]!, scurry = n % 2 === 1 ? mood.flees * sin(time * 26 + (n > 1 ? PI : 0)) : 0;
      beads.length = 0;
      leg.forEach(([x, y, z], i) => {
        const low = max(0, i - 1) / 3, [up, wide] = sizes[i]!;
        beads.push([x - 11 * scurry * low, y + 7 * max(0, scurry) * low + (i === 0 && n % 2 === 0 ? bob : 0), z, up, wide]);
      });
      skin.lay(legs[n]!, beads);
      const [x, y, z] = beads[4]!;
      feet[n]!.position.set(x, y, z);
      feet[n]!.rotation.z = so.feet[n]!;
    });

    body.rotation.y += (PI / 2 - body.rotation.y) * faces;
    head.scale.z = 1 + .3 * faces;
    head.position.set(hx, hy + bob, 0);
    head.rotation.y = turns;
    const bites = max(0, attack);
    skull.rotation.z = tilt + idle * .02 * sin(time * 1.3) - .06 * Math.abs(seeks);
    const opens = open + idle * .03 * (1 + breath) + .75 * bites * (1 - bites) * 2.4 + .04 * hit;
    jaw.rotation.z = opens;
    cheeks.rotation.z = opens * .5;
    cheeks.scale.y = max(.04, Math.tan(min(1.4, opens) * .5) / Math.tan(.5));

    // One ear goes round to a sound, stays on it, and then the other: never both at once.
    ears.forEach((one, k) => {
      const [lean, looks, out] = so.ears[k]!, beat = (time * .42 + k * .5) % 1, n = Math.floor(time * .42 + k * .5);
      const to = (i: number): number => sin(i * 12.9898 + k * 4.1) * .5 + .5;
      const snap = 1 - exp(-beat * 26), way = mix(to(n - 1), to(n), snap) - .5, twitch = beat < .3 ? sin(beat * 90) * exp(-beat * 24) : 0;
      const free = idle * (1 - .75 * max(hears, springs)) * (1 - .4 * curls);
      one.position.set(k === 0 ? -1 : -4, 5, k === 0 ? 5 : -4.4);
      one.scale.x = 1 - .22 * fright;
      one.rotation.set(out + free * .1 * way, looks + free * (1.05 * way + .1 * twitch) + (k === 0 ? max(0, seeks) : min(0, seeks)) * .9, lean + free * (.34 * way + .05 * twitch) - .1 * bob);
    });
  });
};

/** By kind, the key behind `enemy/` and `beast_`. */
export const SCP_939_FIGURE: Readonly<Record<string, Build>> = { scp_939: hunter };
