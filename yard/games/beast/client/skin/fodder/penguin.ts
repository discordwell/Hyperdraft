import * as THREE from 'three';
import type { Build, Piece } from '../kit.ts';
import { coat, sides } from '../kit.ts';
import { ease, heave } from '../foe-pose.ts';
import { shown } from '../man.ts';
import type { Bead } from '../soft.ts';
import { loft } from '../soft.ts';
import { Clock, Outset, Penned, Pelt, bulb, chance, cloud, drawn, mixed, outBy, rgb, smooth } from './nap.ts';

// SCP-7598 (2026-12-24): a Magellanic penguin, and nothing on it says that it explodes. It is as a real one is: a black back
// with a little blue in it, a white front with one broad black band under its throat and a thin one that runs down both its
// sides, bare pink skin over the eyes, a heavy beak, and a tag round its left foot. It asks first, with its beak open and its
// flippers a little out, and waits for an answer; then there is a white flash three men wide, and it stands in the middle of
// a black ring as if nothing had been. In a fright it runs with its flippers out, slips, and is in the cage on its belly.
const { sin, cos, PI, abs, min, max, exp, sqrt } = Math;

const BLACK = rgb(0x1b2029), SHEEN = rgb(0x39465a), WHITE = rgb(0xf3f1e8), WARM = rgb(0xd9d4c4), PINK = rgb(0xdf8f8c), FLUSH = rgb(0xc9706f), DUSK = rgb(0x11141a);
const beak = coat(0x23242a, .12, .03, .8), band = coat(0x6d7078, .05, .04), tongue = coat(0xa8474a, 0, .08), web = coat(0x9a7469, -.15, .05), toe = coat(0x6d5650, -.15, .04), nail = coat(0x15151a, .25, .02, .6);
const eye = coat(0x120d0c, .55, .02, .6), glint = coat(0xffffff, 0, 1), rim = coat(0xd98a86, 0, .1), steel = coat(0xc3ccd2, .72, .1);

/** How far round from the middle of its front a place is, 0 to half a turn. */
const off = (round: number): number => abs(((round - .25 + 1.5) % 1) - .5) * 2 * PI;
const near = (x: number, at: number, wide: number): number => 1 - smooth(abs(x - at), wide * .6, wide);
/** The share of the picture that is its body, its head and its flippers. */
const BODY = { from: 0, to: .6 }, HEAD = { from: .62, to: .92 }, WING = { from: .938, to: 1 };

/** Its plumage: one picture of it, drawn once for all there will ever be. */
let plumage: THREE.DataTexture | null = null;
const W = 256, H = 416;
const feathers = (): THREE.DataTexture => (plumage ??= drawn(W, H, (round, along) => {
  const turn = off(round);
  if (along < .61) {
    const v = along / .6, edge = 1.2 + .12 * sin(v * 9) - .55 * smooth(v, .74, .96), white = smooth(edge, turn - .05, turn + .05);
    // The broad band under its throat, and the thin one, which goes down both flanks like a horseshoe.
    let front = WHITE, back = BLACK;
    if (white > 0) {
      const broad = smooth(v, .83 - .03 * cos(turn * 2), .85 - .03 * cos(turn * 2)) * (1 - smooth(v, .955, .975)), rises = .86 + .12 * (.5 - v), frays = .02 * sin(turn * 41 + 3 * sin(v * 70));
      const arch = v > .5 ? near(sqrt((turn / .86) ** 2 + ((v - .5) / .245) ** 2) + frays, 1, .15 + .03 * cos(turn * 3)) : near(turn + frays, rises, .15 - .1 * smooth(.35 - v, 0, .25)) * smooth(v, .1, .2);
      front = mixed(mixed(WHITE, WARM, .5 * smooth(turn, .3, 1.2) + .35 * smooth(.3 - v, 0, .3)), BLACK, max(broad, arch));
    }
    if (white < 1) back = mixed(mixed(BLACK, DUSK, smooth(.25 - v, 0, .2)), SHEEN, .6 * max(0, sin(v * 190 + 2.4 * (Math.floor(round * 46) % 2) * PI / 2)) ** 5);
    return [...mixed(back, front, white), .8];
  }
  if (along < .93) {
    const v = (along - .62) / .3;
    // Black, with a white line from over its eye, round its cheek and under its chin; pink and bare from the beak to over the eye.
    const cheek = sqrt(((turn - .72) / .78) ** 2 + ((v - .44) / .3) ** 2), line = smooth(cheek, .88, .98) * (1 - smooth(cheek, 1.26, 1.42)) * smooth(turn, .34, .5), under = smooth(.17 - v, -.02, .05) * (1 - smooth(turn, 1.7, 2.1));
    const bare = 1 - smooth(sqrt(((turn - .4) / .44) ** 2 + ((v - .615 - .12 * (turn - .4)) / .085) ** 2) + .12 * (cloud(round * 50, v * 12) - .5), .82, 1.02);
    return [...mixed(mixed(mixed(BLACK, SHEEN, .2 * smooth(v, .3, .9)), WHITE, min(1, line + under)), bare > 0 ? mixed(PINK, FLUSH, cloud(round * 90, v * 30)) : PINK, bare), .75 * (1 - bare)];
  }
  // Its flippers: black without, white within but for their edge and a few specks.
  const v = (along - .935) / .065, inside = smooth(cos(round * 2 * PI), -.1, .25), edge = smooth(abs(sin(round * 2 * PI)), .97, .86);
  return [...mixed(BLACK, inside > 0 ? mixed(WHITE, BLACK, .8 * smooth(cloud(round * 40, v * 14), .74, .84)) : WHITE, inside * edge * smooth(v, .04, .16)), .4];
}, pen => {
  // A few dark specks on its breast, as each of them has its own.
  for (const [a, b] of [[.31, .55], [.21, .5], [.27, .42], [.19, .6], [.33, .35], [.24, .64], [.29, .27]] as const) pen.line(BLACK, 1.8, [[a * W, b * .6 * H - 1.2], [a * W + .4, b * .6 * H + 1.2]], .8);
}));

/** One way it stands: where its feet and its middle are, how it leans, where it looks, and what its flippers and its beak do. */
type Stand = {
  /** Across, off the floor and ahead; leaning ahead, to its side, and turned about its height. */
  readonly at: readonly [x: number, y: number, z: number, ahead: number, side: number, turned: number];
  /** Its head: up or down, to its left, tilted on its side, and how far it is stretched up. */
  readonly head: readonly [nods: number, looks: number, tilts: number, up: number];
  /** Each flipper: out from its side, and swung to its front. */
  readonly wings: readonly [near: readonly [number, number], far: readonly [number, number]];
  /** How far its beak is open. */
  readonly jaw: number;
  /** Each foot: ahead, off the floor, and its toes down. */
  readonly feet: readonly [readonly [number, number, number], readonly [number, number, number]];
  /** How round it has made itself. */
  readonly puffed: number;
};
const RESTS: Stand = { at: [0, 0, 0, .02, 0, 0], head: [-.12, -.25, .08, 0], wings: [[.16, .08], [.16, .08]], jaw: 0, feet: [[1, 0, 0], [0, 0, 0]], puffed: 0 };
/** It asks, one flipper up, as somebody does who would like to say something. */
const ASKS: Stand = { ...RESTS, at: [-1.5, 0, 1, .08, -.03, -.18], head: [-.52, -.3, .2, 1.6], wings: [[1.95, .5], [.3, .16]], jaw: .5 };
/** As it goes off: drawn up to all its height, its eyes shut. */
const GOES_OFF: Stand = { ...RESTS, head: [-.3, 0, 0, 2.4], wings: [[.05, .1], [.05, .1]], at: [0, 0, 0, -.04, 0, 0] };
const STRUCK: Stand = { ...RESTS, at: [2.5, 0, -1, -.2, .06, 0], head: [-.5, .2, -.2, .4], wings: [[1.05, -.2], [.9, -.2]], jaw: .75, feet: [[4, 0, -.25], [-1, 0, 0]] };
/** Off as fast as it can, its flippers straight out. */
const RUNS: Stand = { ...RESTS, at: [0, 1, 0, .3, 0, -.75], head: [-.4, 0, 0, 1.4], wings: [[1.62, -.28], [1.55, -.28]], jaw: .6 };
/** On its belly. */
const SLIDES: Stand = { at: [4, 7.6, 0, 1.4, 0, -.98], head: [-1.32, 0, 0, 1.6], wings: [[1.15, -.85], [1.15, -.85]], jaw: .3, feet: [[-3, 2.6, 1.7], [-3.6, 2.2, 1.5]], puffed: 0 };
/** At the bars, cooing at whoever goes past. */
const COOS: Stand = { ...RESTS, at: [-2, 0, 2, .06, 0, .1], head: [-.42, 0, 0, 2], wings: [[.3, .2], [.3, .2]], jaw: 0, puffed: .25 };
/** Asleep on its feet, its beak under a flipper. */
const SLEEPS: Stand = { ...RESTS, at: [0, -.6, 0, .1, .02, .25], head: [.62, -1.5, .5, -3.4], wings: [[.62, .5], [.06, 0]], jaw: 0, puffed: 1 };

const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const between = <T,>(a: T, b: T, k: number): T => (k <= 0 ? a : k >= 1 ? b : typeof a === 'number' ? mix(a, b as number, k) : Array.isArray(a) ? a.map((x, i) => between(x, (b as unknown as readonly unknown[])[i], k)) : Object.fromEntries(Object.entries(a as object).map(([name, x]) => [name, between(x, (b as Record<string, unknown>)[name], k)]))) as T;

/** Its body from its tail up: how high, how far ahead, how wide and how deep. */
const SPINE: readonly (readonly [up: number, ahead: number, wide: number, deep: number])[] = [[6.6, -2.2, 5.2, 5.2], [9.4, -.6, 10, 9.6], [15.4, .8, 11.9, 11.6], [22.5, 1, 11.6, 11.4], [30, .3, 10.2, 9.8], [36, -.4, 8, 7.9], [41, -.5, 6.5, 6.6]];
/** How wide its flash is at its widest, and how long it and the glow of the ring last, in seconds. */
const FLASH = { wide: 56, opens: .07, long: .46, glows: 2.4, stays: 6 } as const;

/** A round that is dark or bright in its middle and nothing at its edge, by how much of it there is at each share of the way out. */
function round(color: number, much: (out: number) => number, { added = false, ragged = 0 } = {}): THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> {
  const RINGS = 22, SLICES = 72, points: number[] = [], tints: number[] = [], index: number[] = [], c = new THREE.Color(color);
  for (let r = 0; r <= RINGS; r++) for (let k = 0; k <= SLICES; k++) {
    const a = k / SLICES * 2 * PI, t = r / RINGS, frays = 1 + (r > 15 ? ragged * (.035 * sin(a * 9 + 1) + .03 * sin(a * 23) + .025 * (chance(k % SLICES) - .5)) : 0);
    points.push(cos(a) * t * frays, sin(a) * t * frays, 0); tints.push(c.r, c.g, c.b, much(t));
    if (r < RINGS && k < SLICES) { const j = r * (SLICES + 1) + k; index.push(j, j + SLICES + 1, j + 1, j + 1, j + SLICES + 1, j + SLICES + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(tints, 4));
  const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...(added ? { blending: THREE.AdditiveBlending } : {}) }));
  mesh.frustumCulled = false;
  return mesh;
}

/** Its foot: three thick toes with a claw each, the web between them, and a small one behind. */
function foot(piece: Piece): void {
  piece.ball(toe, 0, .7, -.4, 2.7, 2.3, 3.1);
  const LONG = [8.6, 9.8, 8.2] as const;
  for (const n of [0, 1, 2]) {
    const a = (n - 1) * .52, far = LONG[n]!, on = (t: number, up: number): [number, number, number] => [sin(a) * t, up, cos(a) * t];
    piece.cord(toe, 1.45, on(.4, .5), on(far * .5, .75), on(far * .8, .2), on(far, -.35));
    for (const t of [.42, .62, .82]) piece.ball(web, ...on(far * t, .55 - t * .45), 1.62, 1.5, 1.05);
    piece.shape(nail, new THREE.ConeGeometry(.95, 3.4, 10).rotateX(PI / 2 + .32).rotateY(a), ...on(far + 1.6, -.6));
  }
  const skin = new THREE.BufferGeometry(), points: number[] = [], index: number[] = [], many = 24;
  for (const under of [0, 1]) for (let k = 0; k <= many; k++) { const a = (k / many - .5) * 1.06, far = 8.3 - 1.7 * abs(sin(k / many * 2 * PI)); for (const [t, up] of [[.1, .9], [.55, .55], [1, -.5]] as const) points.push(sin(a) * far * t, up - .5 * under, cos(a) * far * t); }
  const row = (many + 1) * 3;
  for (let k = 0; k < many; k++) for (const j of [0, 1]) { const a = k * 3 + j, b = a + 1, c = a + 3, d = c + 1; index.push(a, b, c, b, d, c, row + a, row + c, row + b, row + b, row + c, row + d); }
  for (let k = 0; k < many; k++) { const a = k * 3 + 2, b = a + 3; index.push(a, row + a, b, b, row + a, row + b); }
  skin.setIndex(index); skin.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); skin.computeVertexNormals();
  piece.shape(web, skin, 0, 0, 0);
}

export const penguin: Build = kit => {
  const { body, joint, mood } = kit;
  kit.turn(.62);
  const stands = joint(body), trunk = joint(stands, 0, 3, 0), nap = { map: feathers(), long: .62, layers: 4, deep: .3, mottle: .13 };
  const plumes = new Pelt(), coatOf = plumes.limb(34, 40, { ...BODY, round: 104, along: 62 }, -1.3);
  plumes.finish(trunk, nap, -.35, .05);
  // Its tail: a stiff short wedge it leans on.
  const tail = joint(trunk, 0, 0, -9);
  for (const n of [-2, -1, 0, 1, 2]) tail.shape(toe, new THREE.SphereGeometry(1, 10, 8).scale(1.3, .5, 5.2 - abs(n) * .6).rotateX(-.5).rotateY(n * .16), n * .9, -.8, -2.4 + abs(n) * .5);

  // Its head, and the beak on it: two halves, the upper one hooked over the lower, a pale band across both.
  const head = joint(trunk, 0, 40, 0);
  const skull = new Pelt();
  skull.shape(bulb(48, 34, (a, v) => {
    const t = PI * (.04 + .96 * v), y = 3.9 - 7.6 * cos(t), s = sin(t) ** .84, f = sin(a), low = smooth(3 - y, 0, 5);
    // Its brow runs flat into its beak, its neck goes down wider than it is.
    const wide = 6.35 * s + 2 * low * sqrt(max(0, 1 - ((3 - y) / 7.8) ** 2)) * .4, front = f > 0 ? 7.2 + 1.7 * exp(-(((y - 3.2) / 3) ** 2)) * f ** 4 : 6.7;
    return [cos(a) * wide * (1 - .1 * smooth(f, .4, 1)), y, f * s * front - .2];
  }), { ...HEAD, round: 70, along: 22 }, (x, y, z) => [x * .02, -.5, z > 0 ? -.9 : -.3]);
  skull.finish(head, { ...nap, long: .5 }, -.3, .05);
  const beaks = joint(head, 0, 3.1, 7.2); beaks.scale.setScalar(.86);
  const jaw = joint(beaks, 0, -.7, -.6);
  const bill = (piece: Piece, color: number, ribs: Parameters<typeof loft>[0], many = 26) => piece.shape(color, loft(ribs, many, 16).rotateY(PI / 2), 0, 0, 0);
  bill(beaks, beak, [[2, 0, 0, 0, 0], [1, 0, 2.1, .9, 2.2], [-1.6, .1, 2, .8, 1.95], [-4.4, -.1, 1.7, .7, 1.5], [-7, -.6, 1.35, .6, 1.05], [-8.8, -1.5, .9, .7, .62], [-9.6, -2.7, 0, 0, 0]]);
  bill(beaks, band, [[-5, -.18, 0, 0, 0], [-5.05, -.2, 1.7, .5, 1.5], [-5.9, -.4, 1.62, .5, 1.36], [-5.95, -.4, 0, 0, 0]], 10);
  bill(jaw, beak, [[1.6, 0, 0, 0, 0], [.8, -.1, .5, 1.3, 1.85], [-2, -.3, .3, 1.15, 1.6], [-5, -.6, .2, .95, 1.1], [-7.4, -.9, .15, .7, .62], [-8.4, -1, 0, 0, 0]]);
  bill(jaw, band, [[-4.6, -.6, 0, 0, 0], [-4.65, -.6, .1, 1.05, 1.22], [-5.5, -.7, .1, .98, 1.1], [-5.55, -.7, 0, 0, 0]], 10);
  jaw.ball(tongue, 0, .1, 3, 1, .45, 3.3);
  for (const side of sides) beaks.ball(nail, side * 1.35, .95, 1.4, .3, .24, .9);
  const open = joint(head), shut = joint(head);
  for (const side of sides) {
    const a = PI / 2 - side * .68, x = cos(a) * 6.02, z = sin(a) * 7.3, y = 5.05;
    open.shape(rim, new THREE.TorusGeometry(1.12, .3, 8, 20).rotateY(PI / 2 - a), x, y, z + .02);
    open.ball(eye, x, y, z, 1.14, 1.14, 1.02);
    open.ball(glint, x - .5 + .2 * side, y + .45, z + .92 - .1 * side, .27);
    shut.shape(rim, new THREE.SphereGeometry(1.2, 14, 10).scale(1, 1, .82), x, y, z);
    kit.line(shut, nail, [x, y - .15, z + .95], 1.9, .17);
  }
  kit.lids(open, shut);
  kit.face(head);

  // Its flippers: flat, stiff blades, black outside, a white edge behind.
  const wings = sides.map(side => {
    const wing = joint(trunk, side * 8.6, 32.4, 0), blade = joint(wing), pelt = new Pelt();
    const shape = bulb(20, 22, (a, v) => {
      const t = 1 - v, y = 2.2 - 21.5 * t, wide = 4.8 * sqrt(max(0, 1 - max(0, (.2 - t) / .2) ** 2))  * (1 - .3 * t) * sqrt(max(0, 1 - max(0, (t - .8) / .2) ** 2)), bends = 2.2 * t * t;
      return [side * (.6 + 1.7 * sin(t * PI * .8) + .2) + cos(a) * .95 * (1 - .35 * t) * min(1, wide), y, sin(a) * wide - bends];
    }), uv = shape.getAttribute('uv');
    // Its inside is the side to its body, on both.
    if (side > 0) for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) + .5);
    pelt.shape(shape, { ...WING, round: 16, along: 26 }, () => [0, -1, -.3]);
    pelt.finish(blade, { ...nap, long: .3, layers: 2 }, -.2, .05);
    return { side, wing, blade, pelt };
  });
  const feet = sides.map(side => { const one = joint(stands, side * 5, 1.4, 2); foot(one); one.scale.setScalar(.88); return one; });
  const ankle = joint(feet[1]!, 0, 1.7, -.4);
  ankle.shape(steel, new THREE.TorusGeometry(2.5, .52, 8, 24).rotateX(PI / 2), 0, 0, 0);
  ankle.shape(steel, new THREE.BoxGeometry(2.6, 2.1, .5), .4, -.2, 2.8);
  for (const side of sides) stands.ball(toe, side * 5, 3.4, .6, 2.2, 2.6, 2.2);

  // What is there when it goes off: the light, and the ring it leaves on the floor.
  const floor = joint(body), lights = joint(floor, 0, 22, 0), scorch = joint(floor, 0, 1, -16);
  const flash = round(0xfffdf4, t => (t < .62 ? 1 : 1 - smooth(t, .62, 1))), burst = round(0xffc777, t => .9 * (1 - smooth(t, .1, 1)), { added: true }), ring = round(0x07060a, t => .94 * smooth(t, .0, .3) * (1 - smooth(t, .8, 1)) + .3 * (1 - smooth(t, 0, .4)), { ragged: 1 }), embers = round(0xff8a2e, t => smooth(t, .7, .84) * (1 - smooth(t, .92, 1)), { added: true, ragged: 1 });
  flash.position.z = 26; burst.position.z = 27; embers.position.z = .4;
  for (const [n, light] of [flash, burst, ring, embers].entries()) light.renderOrder = n < 2 ? 5 : 1;
  lights.add(flash, burst); scorch.add(ring, embers);
  const wisps = [0, 1, 2, 3, 4].map(n => { const puff = round(0x59606b, t => .5 * (1 - smooth(t, 0, 1))); puff.renderOrder = 4; scorch.add(puff); return { puff, n }; });
  const fades = (mesh: typeof flash, by: number, wide: number, high = wide): void => { mesh.visible = by > .004; mesh.material.opacity = min(1, by); mesh.scale.set(max(1e-4, wide), max(1e-4, high), 1); };

  const outset = new Outset(), pen = new Penned();
  let fled: number | null = null, slid: number | null = null;
  const beads: Bead[] = SPINE.map(() => [0, 0, 0, 0, 0]);
  const clock = new Clock();
  kit.move((stage, attack, hit) => {
    const time = clock.at(stage);
    const ready = kit.stands('braced', time), penned = pen.now(kit.stands('penned', time), mood.flees) * (1 - mood.down), sleeps = kit.stands('sleeps', time), shoves = kit.stands('shoves', time) * (1 - mood.down), blow = min(1, max(0, attack)) * (1 - min(1, 3 * shoves)), fright = min(1, abs(mood.flees));
    // It goes off as its blow sets out, so the flash is at its widest as it lands.
    const setOut = outset.since(time, blow, kit.wears('braced', time));
    // It runs its first steps on its feet, slips, and is there on its belly; and it takes a moment to get up.
    if (fright > .02) { fled ??= time; slid = time; } else if (fled !== null && time - (slid ?? time) > .5) fled = null;
    const since = fled === null ? 0 : time - fled, slips = fled === null ? 0 : ease(since, .2, .34) * (1 - (fright > .02 ? 0 : ease(time - slid!, .06, .46)));
    const free = (1 - ready) * (1 - penned) * (1 - shoves) * (1 - sleeps) * (1 - blow) * (1 - hit) * (1 - fright) * (1 - mood.down) * (1 - slips);

    // Left to itself: two steps, a look up at him, its head on one side; two steps back, and a shake of its tail.
    const lap = (time % 8.4) / 8.4, goes = ease(lap, .02, .16) - ease(lap, .56, .7), steps = (ease(lap, 0, .03) * (1 - ease(lap, .15, .18)) + ease(lap, .54, .57) * (1 - ease(lap, .69, .72))) * free;
    const beat = time * 7.4, sees = ease(lap, .2, .27) * (1 - ease(lap, .5, .55)), tilts = ease(lap, .3, .34) * (1 - ease(lap, .47, .52)), wags = ease(lap, .75, .78) * (1 - ease(lap, .86, .9));
    let so = between(RESTS, { ...RESTS, at: [-3 * goes, 0, 0, .02, 0, .3 * (goes < .5 && lap > .5 ? 1 - goes : 0)], head: [-.12 - .5 * sees, -.25 - .3 * sees, .08 + .5 * tilts, 1.4 * sees] }, free);
    // It asks, twice, and then it waits.
    const said = (time * .36) % 1, speaks = said < .42 ? max(0, sin(said / .42 * PI * 4)) ** .7 : 0;
    so = between(so, { ...ASKS, wings: [[1.95 + .22 * speaks, .5], ASKS.wings[1]], jaw: .06 + .6 * speaks, head: [ASKS.head[0] - .1 * speaks, ASKS.head[1], ASKS.head[2] + (said > .5 ? .3 * ease(said, .5, .58) * (1 - ease(said, .9, .98)) : 0), ASKS.head[3]] }, ready);
    const looks = sin(time * .55), coo = max(0, sin(time * 2.3)) ** 6;
    so = between(so, { ...COOS, head: [COOS.head[0] - .2 * coo, -.75 * looks, .16 * looks, 2 + coo], jaw: .5 * coo, wings: [[.3 + .3 * coo, .2], [.3 + .3 * coo, .2]] }, penned);
    // Against the bars, breast first, with a push of its flippers.
    const heaves = heave(time * 1000);
    so = between(so, { ...COOS, at: [-3 - 1.5 * heaves, 0, 2, .16 + .16 * heaves, 0, -.3], head: [-.3 - .3 * heaves, -.3, 0, 1], wings: [[.7 + .4 * heaves, .8], [.7 + .4 * heaves, .8]], jaw: .4 * heaves, feet: [[-3, 0, .1], [2, 0, 0]] }, shoves);
    so = between(so, { ...COOS, head: [-.34, -.2, 0, 1], puffed: 0 }, mood.down);
    so = between(so, SLEEPS, sleeps);
    so = between(so, GOES_OFF, max(outBy(setOut), blow > .4 ? blow : 0));
    so = between(so, STRUCK, hit);
    so = between(so, RUNS, fright);
    so = between(so, SLIDES, slips);

    const shakes = hit * .2 * sin(time * 44) + steps * .12 * sin(beat) + fright * (1 - slips) * .16 * sin(time * 34), breath = sin(time * (sleeps > .5 ? 1.1 : 1.9)), [x, y, z, ahead, side, turned] = so.at;
    stands.position.set(x, 0, z);
    // Out of a cage that burst it goes the other way.
    stands.rotation.set(0, turned + 2.7 * min(1, 1.6 * max(0, -mood.flees)), 0);
    trunk.position.set(0, 3 + y + .35 * abs(sin(beat)) * steps, 0);
    trunk.rotation.set(ahead, 0, side + shakes);
    SPINE.forEach(([up, front, wide, deep], i) => {
      const t = up / 41, round = 1 + .07 * so.puffed * sin(t * PI) + .012 * breath * sin(t * PI);
      beads[i] = [0, up - 3, front - .4 * so.puffed, wide * round, deep * round];
    });
    plumes.lay(coatOf, beads);
    plumes.wears(mood.pale, attack); skull.wears(mood.pale, attack);
    // A card aimed at it: it nods (foe-acts.ts `politely` runs its blow below nothing).
    const nod = attack < 0 ? .5 * max(0, sin(time * 21)) * -attack : 0, [nods, sideways, tilted, stretch] = so.head;
    head.position.set(0, 38.2 + stretch * .8 + .25 * breath, -.3 - .5 * so.puffed);
    head.rotation.set(nods + nod, sideways, tilted - .6 * shakes, 'YXZ');
    jaw.rotation.x = so.jaw * .62;
    beaks.rotation.x = -so.jaw * .16;
    tail.rotation.set(.1 + .12 * breath, .4 * wags * sin(time * 26) * free + .5 * hit * sin(time * 50), 0);
    for (const [k, { side: hand, wing, blade, pelt }] of wings.entries()) {
      const [out, swung] = so.wings[k as 0 | 1]!, flaps = hit * .35 * sin(time * 40 + k) + fright * (1 - slips) * .22 * sin(time * 30 + k * 2) + .02 * breath;
      wing.rotation.set(-swung, 0, hand * (out + flaps), 'ZXY');
      // Held up, it shows its pale inside.
      blade.rotation.y = hand * 2.1 * max(0, min(1, out - 1));
      pelt.wears(mood.pale, attack);
    }
    for (const [k, one] of feet.entries()) {
      const [front, up, down] = so.feet[k as 0 | 1]!, phase = beat + k * PI, runs = fright * (1 - slips), way = time * 34 + k * PI;
      one.position.set(sides[k]! * 5, 1.4 + up * 2 + steps * 1.8 * max(0, cos(phase)) + runs * 5 * max(0, cos(way)), 2 + front + steps * 2 * sin(phase) + runs * 6 * sin(way) - 1.5 * slips);
      one.rotation.set(down + runs * .7 * max(0, -sin(way)), sides[k]! * .22, 0);
    }

    // The flash, and what it leaves: they face the lens, however it is turned.
    floor.quaternion.copy(body.quaternion).invert();
    const t = setOut - .03 < 0 ? 99 : setOut - .03;
    if (shown(lights, t < FLASH.long)) { lights.scale.setScalar(1); lights.position.set(0, 22, 0); }
    if (shown(scorch, t < FLASH.stays)) { scorch.scale.setScalar(1); scorch.position.set(0, .6, -16); }
    const grows = 1 - exp(-t / FLASH.opens), clears = ease(t, .1, FLASH.long);
    fades(flash, 1 - clears, FLASH.wide * grows * (1 + .12 * clears));
    fades(burst, .8 * (1 - ease(t, 0, FLASH.long)), FLASH.wide * 1.5 * grows);
    const left = 1 - ease(t, FLASH.stays - 1.4, FLASH.stays);
    fades(ring, left, FLASH.wide * min(1, grows * 1.1), 9 * grows);
    fades(embers, (1 - ease(t, .2, FLASH.glows)) * (.8 + .2 * sin(t * 21)), FLASH.wide * grows, 9 * grows);
    for (const { puff, n } of wisps) {
      const u = (t - .25 - n * .13) / 2.2, on = u > 0 && u < 1;
      fades(puff, on ? .75 * sin(u * PI) * left : 0, 5 + 13 * u, 5 + 17 * u);
      puff.position.set((n - 2) * 19 + 5 * sin(n * 3 + t), 4 + 46 * u, 2 + n * .1);
    }
  });
};
