import * as THREE from 'three';
import type { Build, Kit, Piece } from '../kit.ts';
import { coat, sides } from '../kit.ts';
import { heave } from '../foe-pose.ts';
import type { BoneOf, Lump, Place, Rgb, Stand, V3 } from './flesh.ts';
import { Bones, Drops, Spring, WATERY, between, bump, chance, cloud, lensOf, lin, lump, mix, mixed, moved, sculpt, skinAt, smooth, water, wet } from './flesh.ts';

// SCP-9192 (2026-12-24): a small pig in a skin two sizes too big for it, all folds and warts, webbed on its left feet and hoofed on
// its right ones, and it has never stopped crying. It sits in what it has wept and howls; it fills up with tears until its skin is
// tight; and if one startles it, it goes down from the feet up until there is only water, in the shape of a pig that lies there.
const { sin, cos, PI, max, min, abs, floor, exp, sqrt, hypot } = Math;

type P = 'hip' | 'waist' | 'withers' | 'nape' | 'snout' | 'hinge' | 'chin' | 'crown' | 'rump' | 'tail'
  | 'earN' | 'lobeN' | 'tipN' | 'earF' | 'lobeF' | 'tipF'
  | 'shN' | 'elN' | 'anN' | 'toN' | 'shF' | 'elF' | 'anF' | 'toF' | 'thN' | 'knN' | 'haN' | 'hoN' | 'thF' | 'knF' | 'haF' | 'hoF';
/** It is shaped as it sits, for that is how it is seen; its head as it looks straight ahead, its ears held out to the sides so that they touch nothing. */
const NAPE: V3 = [-11.4, 29.6, 0];
const REST: Stand<P> = {
  hip: [13, 11.6, 0], waist: [3.6, 15.4, 0], withers: [-6.4, 23.4, 0], nape: NAPE, snout: [-28.4, 28, 0], hinge: [-12.9, 24, 0], chin: [-25.9, 20.6, 0], crown: [-11.4, 39.6, 0], rump: [22, 10.4, 0], tail: [28, 13, 1.5],
  earN: [-9.8, 35.6, 6.4], lobeN: [-9, 36, 15], tipN: [-8.4, 35.4, 25], earF: [-9.8, 35.6, -6.4], lobeF: [-9, 36, -15], tipF: [-8.4, 35.4, -25],
  shN: [-7.4, 18, 7.6], elN: [-6.6, 10, 9.6], anN: [-9.4, 3, 10.4], toN: [-18, 1, 11.6], shF: [-7.4, 18, -7.6], elF: [-7.6, 10, -9.4], anF: [-10.4, 3, -9.8], toF: [-16, 1, -10.4],
  thN: [14, 10.6, 8], knN: [5.6, 8.4, 12], haN: [11.4, 3, 13], hoN: [3.4, 1, 15], thF: [14, 10.6, -8], knF: [6, 8.4, -12], haF: [11.4, 3, -12.8], hoF: [6, 1, -13.8],
};
const ALONG: V3 = [1, 0, 0];
const BONES: readonly BoneOf<P>[] = [
  { from: 'hip', to: 'waist' }, { from: 'waist', to: 'withers' }, { from: 'withers', to: 'nape' }, { from: 'nape', to: 'snout', up: 'crown' }, { from: 'hinge', to: 'chin', up: 'crown' }, { from: 'rump', to: 'tail' },
  { from: 'earN', to: 'lobeN', up: ALONG }, { from: 'lobeN', to: 'tipN', up: ALONG }, { from: 'earF', to: 'lobeF', up: ALONG }, { from: 'lobeF', to: 'tipF', up: ALONG },
  { from: 'shN', to: 'elN' }, { from: 'elN', to: 'anN' }, { from: 'anN', to: 'toN' }, { from: 'shF', to: 'elF' }, { from: 'elF', to: 'anF' }, { from: 'anF', to: 'toF' },
  { from: 'thN', to: 'knN' }, { from: 'knN', to: 'haN' }, { from: 'haN', to: 'hoN' }, { from: 'thF', to: 'knF' }, { from: 'knF', to: 'haF' }, { from: 'haF', to: 'hoF' },
];
const SKULL = 3, JAW = 4;
/** Where its eyes are, at rest. */
const EYE: V3 = [-18.8, 31.6, 5.3];

// ---- its flesh ---------------------------------------------------------------------------------------------------------
const FLESH = lin(0xa1877a), PALE = lin(0xbaa393), DARK = lin(0x67504a), PINK = lin(0xb67a70), RAW = lin(0x8a4640), MOUTH = lin(0x4e1418), HOOF = lin(0x6d5238), CLAW = lin(0xb58a4e), WART = lin(0xa5776a), MOLE = lin(0x5b3a34);
/** What a lump is painted as. */
const SKIN = 0, WARTS = 1, MOLES = 2, HOOFS = 3, WEBS = 4, EARS = 5, SNOUT = 6;

function flesh(): Lump[] {
  const l: Lump[] = [
    lump(0, [16, 11.4, 0], [9, 12.4, 0], 11.6, 12.2, { wide: 1.05 }), lump(0, [9, 12, 0], [2, 13, 0], 11.4, 10.6, { soft: 5 }),
    lump(1, [4, 15.4, 0], [-5.6, 22.6, 0], 12, 11.4, { soft: 5 }), lump(2, [-6.4, 23, 0], [-11, 28, 0], 11, 9.4, { soft: 5 }),
    lump(SKULL, [-11.4, 30.2, 0], [-16.4, 30.6, 0], 8.8, 7.2, { soft: 3 }), lump(SKULL, [-16.4, 29.6, 0], [-25.8, 28.6, 0], 5.8, 4.5, { soft: 3, tint: SNOUT }),
    lump(SKULL, [-27, 28.6, 0], [-28.6, 28.8, 0], 5.4, 5.4, { soft: .7, tint: SNOUT }), lump(SKULL, [-51, 29.4, 0], [-51, 29.4, 0], 20, 20, { cut: true, soft: 1.1 }),
    lump(JAW, [-13, 23, 0], [-24.4, 21, 0], 5.4, 3.3, { soft: 2, tint: SNOUT }),
    lump(SKULL, [-11.4, 24.4, 0], [-30.4, 24.1, 0], .5, 1.9, { cut: true, soft: .8, wide: 5 }),
    lump(5, [22, 11, 0], [28, 13.4, 1], 2, 1.2, { soft: 1.4 }), lump(5, [28, 13.4, 1], [28.4, 17, 2], 1.2, .7, { soft: .6 }),
  ];
  for (const s of sides) {
    const near = s > 0, front = near ? 10 : 13, hind = near ? 16 : 19, ear = near ? 6 : 8;
    // Jowls, and what hangs over its eyes.
    l.push(lump(SKULL, [-17.4, 25.2, s * 4.6], [-11.4, 22, s * 6], 3.3, 4.6, { soft: 1.6 }), lump(SKULL, [-22, 34.4, s * 2.6], [-14.4, 35.2, s * 6.8], 2.1, 3, { soft: 1 }), lump(SKULL, [-22.8, 29.6, s * 4], [-15.4, 27.8, s * 6.8], 1.5, 2.1, { soft: 1.2 }));
    l.push(lump(SKULL, [EYE[0], EYE[1], s * 5.8], [EYE[0], EYE[1], s * 7], 1.35, 1.7, { cut: true, soft: 1 }), lump(SKULL, [-29, 29.4, s * 2.1], [-33, 29.8, s * 2.4], 1.35, 1.7, { cut: true, soft: .6 }));
    // Rolls round its neck and over its breast, open behind, and heavier the lower they hang.
    for (const [x, y, r, low, bone] of [[-9.6, 27, 9.8, 3.2, 2], [-6.4, 23.4, 11.2, 4, 2], [-1.4, 19, 11.8, 4.4, 1]] as const) for (let k = 0; k < 4; k++) { const a = .3 + k * .74, b = a + .74, at = (t: number): V3 => [x + r * .62 * cos(t) - r * .42 * (1 - cos(t)) * .5, y + r * .78 * cos(t), s * r * .93 * sin(t)]; l.push(lump(bone, at(a), at(b), 1.8 + k * low * .17, 1.8 + (k + 1) * low * .17, { soft: 1.1 })); }
    // Its ears.
    l.push(lump(ear, [-10.6, 35.8, s * 5.8], [-9.4, 36, s * 14], 3, 5.8, { low: .27, soft: 1.4, tint: EARS }), lump(ear + 1, [-9.4, 36, s * 14.4], [-8.4, 35.6, s * 23.4], 6, 2.2, { low: .26, soft: 1, tint: EARS }));
    // Its legs, in skin that has come down over the ankles; it sits in the folds of its haunches.
    const [fx, fz] = near ? [-9.4, 10.4] : [-10.4, 9.8];
    l.push(lump(front, [-7.6, 18.4, s * 7], [-6.8, 10.8, s * 9.4], 6.2, 4.8, { soft: 3 }), lump(front + 1, [-6.8, 10.8, s * 9.5], [fx + .3, 4.2, s * fz], 4.6, 3.5, { soft: 1.6 }), lump(front + 1, [fx + .8, 5.4, s * fz], [fx, 4.4, s * fz], 4.4, 4.2, { soft: .7 }));
    l.push(lump(hind, [14, 11, s * 6.6], [6.4, 9, s * 11.2], 8.4, 5.8, { soft: 2.2 }), lump(hind + 1, [6.4, 7.4, s * 12], [11, 4, s * 12.8], 4.4, 3.6, { soft: 1.6 }), lump(hind + 1, [10.4, 5, s * 12.8], [11.4, 4.2, s * 12.8], 4, 4, { soft: .7 }));
    for (const [bone, x, z] of [[front + 2, fx, s * fz], [hind + 2, 11.4, s * 13]] as const) {
      if (near) {
        for (const [dx, dz] of [[-9, -5.4], [-10.6, 0], [-8.4, 5.8]] as const) l.push(lump(bone, [x - .6, 3, z + dz * .2], [x + dx, 1, z + dz], 1.7, 1, { soft: .8, tint: WEBS }), lump(bone, [x + dx, 1, z + dz], [x + dx * 1.2, .7, z + dz * 1.2], .8, .3, { soft: .1, tint: HOOFS }));
        l.push(lump(bone, [x - 2, 1.4, z], [x - 6.6, .9, z], 2.4, 4.9, { low: .17, soft: .8, tint: WEBS }));
      } else for (const dz of [-1.7, 1.7]) l.push(lump(bone, [x - .4, 2.6, z + dz * .8], [x - 4.4, 1.3, z + dz], 2.3, 1.4, { soft: .3, tint: HOOFS }));
    }
  }
  // Warts and moles, wherever its skin is.
  const body = [...l], spots: V3[] = [];
  for (let k = 0; k < 90; k++) {
    // Along its back from its brow to its rump, and round it.
    const u = chance(k, 1), a = mix(-.5, 1.7, chance(k, 2)) * (k % 3 === 0 ? -1 : 1), [on, x, y] = u < .3 ? [SKULL, mix(-25, -11, u / .3), 30] as const : u < .45 ? [2, mix(-11, -6, (u - .3) / .15), 26] as const : u < .7 ? [1, mix(-5, 4, (u - .45) / .25), mix(22, 15.6, (u - .45) / .25)] as const : [0, mix(5, 20, (u - .7) / .3), 12] as const, r = .55 + .95 * chance(k, 3) ** 3, lean = on === SKULL ? 0 : .5;
    const at = skinAt(body, [x, y, 0], [cos(a) * lean, cos(a), sin(a)], .1 * r);
    if (at[1] < 6 || abs(at[2]) > 13 || hypot(at[0] - EYE[0], at[1] - EYE[1]) < 4.4 || spots.some(p => hypot(p[0] - at[0], p[1] - at[1], p[2] - at[2]) < 3)) continue;
    spots.push(at);
    l.push(lump(on, at, at, r, r, { soft: r * .18, tint: k % 5 === 4 ? MOLES : WARTS }));
  }
  for (const [x, z, r] of [[-11.6, 13, .8], [-7.4, 15.4, 1.1], [-10.6, 18, .7], [-8, 20.6, .9], [-6, 11.6, .6]] as const) l.push(lump(z < 14 ? 6 : 7, [x, 37.1, z], [x, 37.1, z], r, r, { soft: .3, tint: WARTS }));
  return l;
}
/** A fold that hangs: round where it bulges, sharp where it meets the next. */
const folded = (t: number): number => { const f = t - floor(t); return 1 - (2 * f - 1) ** 2; };
function creased(x: number, y: number, z: number): number {
  const far = abs(z), ear = smooth(far, 9.6, 11) * smooth(y, 31, 33), fine = (cloud(x * .9, y * .9, z * .9) - .5) * .26;
  if (ear > .99) return fine;
  const warp = 4.6 * cloud(x * .12, y * .12, far * .15) + 1.5 * cloud(x * .34, y * .34, z * .34), eye = hypot(x - EYE[0], (y - EYE[1]) * 1.15, (far - 5.3) * .8), hx = x + 11.4, hy = y - 29.6;
  const face = smooth(-hx - .3 * hy, 0, 5) * smooth(hy, -11, -8), front = smooth(-x, -1, 2), legs = smooth(15 - y, 0, 3) * smooth(far, 5, 7) * smooth(-x, -13, -11), feet = smooth(y, 1.6, 3.4), hangs = mix(.4, 1, smooth(26 - y, -4, 9));
  // Over its back they go down and forward, as it leans; on its legs round them; on its face round its eyes and across its snout.
  const down = folded((.8 * x + .62 * (y - 12) + warp) / 5.2), across = folded((y + .2 * x * front + .5 * warp) / 2.3), round = folded(eye / 1.55 + .1 * warp), lips = folded((x - .5 * y + .4 * warp) / 1.9);
  // And round its jaws and down its throat, one bag of skin under the next.
  const jaws = hypot((x + 21) * .92, y - 32, .4 * far), bags = smooth(jaws, 8.6, 10.6) * (1 - smooth(jaws, 24, 28)) * smooth(36 - y, 0, 5) * smooth(-x, -3, 3) * (1 - .7 * legs) * smooth(y, 6, 10) * (1 - smooth(-x, 15, 18) * smooth(y, 16.6, 18.4));
  return (1 - ear) * feet * (bags * (folded((jaws + 1.1 * warp) / 3.9) - .6) * 2.5 + (1 - .8 * bags) * ((down - .62) * 2.2 * hangs * mix(1, .3, smooth(x, -3, 7)) * (1 - legs) * (1 - face) + (across - .6) * .85 * legs) + face * ((round - .6) * .75 * (1 - smooth(eye, 5.6, 8)) * smooth(eye, 1.7, 2.4) + (lips - .6) * .55 * smooth(-hx, 7, 10) * (1 - smooth(-hx, 14.6, 15.8)))) + fine;
}
const LIP = 24.2;
const inMouth = ({ x, y, z, ny }: Place): boolean => x < -11 && x > -28.2 && abs(z) < 5.4 && (abs(y - LIP) < 1.3 || abs(y - LIP) < 2.3 && abs(z) < 4.6 && (ny < -.2 && y > LIP || ny > .2 && y < LIP));
function skinned(p: Place): Rgb {
  const { x, y, z, of } = p, patch = smooth(cloud(x * .16 + 7, y * .16, z * .16), .42, .7), fine = cloud(x * .8, y * .8, z * .8), eye = hypot(x - EYE[0], y - EYE[1], abs(z) - 5.6);
  // In its mouth.
  if (inMouth(p)) return mixed(MOUTH, RAW, smooth(-x, 21, 27) * .7 * smooth(abs(y - LIP), .6, 1.6) + .16 * fine);
  let c = mixed(mixed(FLESH, DARK, .5 * patch), PALE, .55 * smooth(-p.ny, .1, .9) + .25 * fine);
  if (of.tint === SNOUT) c = mixed(c, PINK, .35 + .5 * smooth(-x, 23, 27.6));
  if (of.tint === EARS) c = mixed(c, PINK, .5 + .2 * fine);
  if (of.tint === WARTS) c = mixed(WART, PINK, .4 * fine);
  if (of.tint === MOLES) c = MOLE;
  if (of.tint === WEBS) c = mixed(mixed(PINK, CLAW, .4), DARK, .3 * (1 - p.along));
  if (of.tint === HOOFS) c = mixed(HOOF, z > 0 ? CLAW : DARK, z > 0 ? .8 : .5 * fine);
  // Red round its eyes and at its nose, raw where it wipes.
  c = mixed(c, RAW, .85 * (1 - smooth(eye, 1.6, 3.6)) + .25 * (1 - smooth(eye, 3, 6)));
  const nose = hypot(x + 30.4, y - 29.5, abs(z) - 2.2);
  c = mixed(c, MOUTH, 1 - smooth(nose, 1.1, 1.9));
  const crease = 1 - smooth(p.open, .1, .6);
  return mixed(c, DARK, .4 * crease);
}
const shape = (): THREE.BufferGeometry => sculpt('squonk', () => ({
  lumps: flesh(), cell: .88, relief: creased, paint: skinned, coat: p => (inMouth(p) ? [-.7, 0, -1] : [-.1, .035, -.25]), stiff: .46,
  // Its face goes with its skull and its chin with its jaw, however far it throws its head back.
  holds: ({ x, y }) => (y > 24.2 || x > -13.4 ? [SKULL, smooth(-x - .25 * (y - 29.6), 11.6, 16) * smooth(y, 23.4, 25)] : [JAW, smooth(-x, 13.4, 18) * smooth(y, 15.4, 18)]),
  // Full of tears: every fold of it out, and its belly round.
  morph: ({ x, y, z, nx, ny, nz, open }) => { const body = smooth(x, -20, -5) * smooth(y, 4, 9) * (1 - smooth(abs(z), 12, 14)), k = (.62 - creased(x, y, z)) * .9 * (1 - .8 * smooth(-x, 12, 17)) * smooth(y, 3, 8) * (1 - smooth(abs(z), 13, 15)) * mix(.3, 1, smooth(open, .1, .5)) + 3 * body * mix(.3, 1, smooth(open, .15, .6)) * (1 - smooth(16 - y, 0, 4) * smooth(abs(z), 5, 9)); return [x + nx * k, y + ny * k * .9, z + nz * k]; },
}));

// ---- how it stands -----------------------------------------------------------------------------------------------------

/** Its head from the nape on: nodded (up is above 0), turned to the lens, its mouth open, its ears swung forward and back. */
type Head = { readonly nods: number; readonly turns: number; readonly jaw: number; readonly swing: number };
function headed(so: Stand<P>, { nods, turns, jaw, swing }: Head): Stand<P> {
  const c = cos(-nods), s = sin(-nods), d = cos(turns), e = sin(turns), [nx, ny, nz] = so.nape;
  const put = (x: number, y: number, z: number): V3 => { const u = x * c - y * s, v = x * s + y * c; return [nx + u * d - z * -e, ny + v, nz - u * e + z * d]; };
  const of = (n: P): V3 => { const p = REST[n]; return put(p[0] - NAPE[0], p[1] - NAPE[1], p[2]); }, hx = REST.hinge[0] - NAPE[0], hy = REST.hinge[1] - NAPE[1], cx = REST.chin[0] - REST.hinge[0], cy = REST.chin[1] - REST.hinge[1], jc = cos(jaw), js = sin(jaw);
  // They hang, whichever way it holds its head.
  const ear = (side: number): Partial<Record<'root' | 'lobe' | 'tip', V3>> => { const root = put(1.6, 6, side * 6.4), out = side * d * 8.6, across = side * e * 8.6; return { root, lobe: [root[0] + across + swing * 2.4 - 1.4, root[1] - 5.4, root[2] + out], tip: [root[0] + across * 1.16 + swing * 8 - 2.6, root[1] - 19, root[2] + out * 1.16] }; };
  const n = ear(1), f = ear(-1);
  return { ...so, snout: of('snout'), crown: of('crown'), hinge: of('hinge'), chin: put(hx + cx * jc - cy * js, hy + cx * js + cy * jc, 0), earN: n.root!, lobeN: n.lobe!, tipN: n.tip!, earF: f.root!, lobeF: f.lobe!, tipF: f.tip! };
}
/** On its behind in what it has wept. */
const SITS = REST;
/** One webbed foot at its eyes. */
const WIPES: Stand<P> = { ...SITS, withers: [-7.4, 21.6, 0], nape: [-13.6, 26, 0], shN: [-9, 16.6, 8], elN: [-14.4, 10.4, 12.6], anN: [-21.4, 15.6, 12], toN: [-25, 23.4, 10.6] };
/** Up on all fours over it, that foot in the air. */
const STAMPS: Stand<P> = { ...REST, hip: [13, 14, 0], waist: [3, 19, 0], withers: [-6.4, 28, 0], nape: [-11, 34.6, 0], shN: [-7.4, 22, 8], elN: [-15, 18, 11], anN: [-22, 23, 12], toN: [-29, 29, 12.6], shF: [-7, 22, -7.6], elF: [-8, 12, -9.4], thN: [14, 13, 8], thF: [14, 13, -8] };
const SLAPS: Stand<P> = { ...REST, hip: [13, 13.4, 0], waist: [2, 14.6, 0], withers: [-10.4, 18.6, 0], nape: [-17, 22.4, 0], shN: [-12, 14, 8.4], elN: [-18.4, 8, 11], anN: [-25.4, 2.6, 12], toN: [-34, .9, 12.6], shF: [-11, 14, -7.6], elF: [-9.6, 9, -9.4] };
/** The second: a foot over one eye as it howls; low over its puddle, that foot out to the side; and full with its head hung, about to be sick with it. */
const HIDES: Stand<P> = { ...SITS, withers: [-5, 24.6, 0], nape: [-9, 31, 0], shN: [-7, 19, 8.6], elN: [-14, 15, 13.6], anN: [-19, 23, 13], toN: [-21.6, 31, 11.4] };
const CREEPS: Stand<P> = { ...REST, hip: [14, 15, 0], waist: [3, 17, 0], withers: [-9, 19.4, 0], nape: [-15.4, 23.6, 0], shN: [-10, 15, 8.4], elN: [-11, 13, 16], anN: [-17, 14, 22], toN: [-24, 15, 25], shF: [-10, 15, -7.6], elF: [-9.6, 9, -9.4], thN: [15, 13.6, 8], thF: [15, 13.6, -8] };
const HANGS: Stand<P> = { ...SITS, hip: [13, 13.6, 0], waist: [3, 19.4, 0], withers: [-7.6, 25.6, 0], nape: [-14.6, 28.4, 0], shN: [-9.4, 19, 8.4], elN: [-7.4, 10.6, 12.6], shF: [-9.4, 19, -8.4], elF: [-8.4, 10.6, -12], thN: [14, 12.4, 9], thF: [14, 12.4, -9] };
/** The third: down on its elbows with its snout straight up; its hoof in the air and not its web; and sat back on its behind, its belly out. */
const BEGS: Stand<P> = { ...REST, hip: [13, 13.4, 0], waist: [2, 14.6, 0], withers: [-9, 17, 0], nape: [-14.6, 22, 0], shN: [-10.4, 13, 8], elN: [-12, 6, 12], anN: [-20, 2.8, 12.6], toN: [-28.4, 1, 14], shF: [-10.4, 13, -8], elF: [-12.6, 6, -11.4], anF: [-20, 2.8, -11.6], toF: [-25.6, 1, -12] };
const HOOFS_UP: Stand<P> = { ...STAMPS, withers: [-6.4, 27, 0], nape: [-11.6, 33, 0], elN: [-6.6, 11, 9.6], anN: [-9.4, 3, 10.4], toN: [-18, 1, 11.6], elF: [-15, 19, -10], anF: [-22.6, 23, -9], toF: [-27.6, 27, -8.4] };
const SITS_BACK: Stand<P> = { ...SITS, hip: [12, 11.6, 0], waist: [6, 18, 0], withers: [-1, 27.4, 0], nape: [-4.6, 34.4, 0], shN: [-3, 21.6, 8.4], elN: [-8.4, 13.6, 12], anN: [-15.4, 9.6, 11], toN: [-23, 8.6, 10.4], shF: [-3, 21.6, -8.4], elF: [-8.4, 13.6, -11], anF: [-15, 9.6, -9.6], toF: [-20, 8.8, -9], haN: [4.4, 3, 15], hoN: [-4, 2, 17.6], haF: [4.4, 3, -15], hoF: [-1.4, 2, -16.6] };
/** Full, on its toes. */
const FULL: Stand<P> = { ...SITS, hip: [13, 13, 0], waist: [3, 18, 0], withers: [-6, 27, 0], nape: [-10, 33.6, 0], shN: [-7.4, 21, 8.4], elN: [-7.4, 11.4, 11], shF: [-7.4, 21, -8.4], elF: [-8.4, 11.4, -10.4], thN: [14, 12, 8.6], thF: [14, 12, -8.6] };
/** Which of them it is: as what it stands before each of its three blows, how far up its head is then and turned to the lens, its colour, and how full its skin is. */
type Way = { readonly stands: Stand<P>; readonly nods: number; readonly turns: number };
type Pig = { readonly sobs: Way; readonly stamps: Way; readonly fills: Way; readonly tint: Rgb; readonly fat: number };
const PIGS: readonly Pig[] = [
  { sobs: { stands: SITS, nods: .47, turns: .36 }, stamps: { stands: STAMPS, nods: .1, turns: .2 }, fills: { stands: FULL, nods: .3, turns: .3 }, tint: [1, 1, 1], fat: 0 },
  { sobs: { stands: HIDES, nods: .2, turns: .8 }, stamps: { stands: CREEPS, nods: .3, turns: .6 }, fills: { stands: HANGS, nods: -.24, turns: .7 }, tint: [.84, .93, 1.04], fat: 1 },
  { sobs: { stands: BEGS, nods: .74, turns: .2 }, stamps: { stands: HOOFS_UP, nods: .34, turns: .5 }, fills: { stands: SITS_BACK, nods: .5, turns: .5 }, tint: [.95, .83, .78], fat: -.7 },
];
/** And all of it out. */
const POURS: Stand<P> = { ...SITS, hip: [12, 12, 0], waist: [1, 15, 0], withers: [-11, 21, 0], nape: [-18.4, 25, 0], shN: [-11, 15.4, 8], elN: [-10, 9, 11], anN: [-15.4, 3, 12], toN: [-23.6, 1, 14], elF: [-14, 9.6, -9.6], anF: [-19, 3.2, -9.6], toF: [-24.4, 1.2, -10] };
/** Its forehead at the bars, both front feet round one of them. */
const LEANS: Stand<P> = { ...SITS, waist: [2, 14.6, 0], withers: [-9.6, 21, 0], nape: [-16.4, 25.4, 0], shN: [-11, 17, 7.6], elN: [-14.4, 9.6, 11.4], anN: [-23.4, 12, 9], toN: [-31.6, 14.6, 6.6], shF: [-11, 17, -7.6], elF: [-14.4, 11, -10], anF: [-23, 15.6, -7.4], toF: [-29, 17.6, -5] };
/** Down flat, its chin on the floor. */
const LIES: Stand<P> = {
  ...REST, hip: [15, 9.6, 0], waist: [2, 10, 0], withers: [-11, 11, 0], nape: [-19.6, 11.6, 0], rump: [24, 10, 0], tail: [29, 13, 2],
  shN: [-10, 8, 8], elN: [-14, 5, 13], anN: [-21.6, 2.8, 13], toN: [-30, 1, 14], shF: [-10, 8, -8], elF: [-14, 5, -13], anF: [-20, 2.8, -13], toF: [-25.6, 1, -13.6], thN: [14, 8.4, 8], knN: [8, 6, 13], haN: [15.4, 2.8, 14], hoN: [7.4, 1, 15.4], thF: [14, 8.4, -8], knF: [8, 6, -13], haF: [15, 2.8, -13.6], hoF: [9.4, 1, -14.4],
};
/** Struck: back on its behind, all four feet off the floor. */
const REELS: Stand<P> = { ...SITS, hip: [15, 11.4, 0], waist: [7.6, 17, 0], withers: [0, 25.4, 0], nape: [-3, 32, 0], elN: [-9, 15, 12], anN: [-15.4, 18.6, 13.6], toN: [-22.4, 24, 14.6], elF: [-9, 15, -10], anF: [-15.4, 20, -11], toF: [-20, 24, -11.4], haN: [4, 7, 14], hoN: [-3, 11, 15.6] };
/** Running for it. */
const runs = (beat: number): Stand<P> => {
  const u = .5 + .5 * sin(beat), leg = (sh: V3, k: number): readonly [V3, V3, V3] => [[sh[0] + mix(4, -5, k), sh[1] - 7, sh[2] * 1.1], [sh[0] + mix(8, -13, k), mix(4.4, 8, abs(2 * k - 1)), sh[2] * 1.2], [sh[0] + mix(3, -21, k), mix(2, 7, k), sh[2] * 1.3]];
  const a = leg([-9, 17, 8], u), b = leg([-9, 17, -8], 1 - u), c = leg([14, 13.6, 9], 1 - u), d = leg([14, 13.6, -9], u), lift = 2 * cos(beat);
  return { ...REST, hip: [13, 16 + lift, 0], waist: [3, 18.6, 0], withers: [-8, 23 - lift, 0], nape: [-14.6, 27.6 - 1.4 * lift, 0], shN: [-9, 17, 7.6], shF: [-9, 17, -7.6], thN: [14, 13.6, 8], thF: [14, 13.6, -8], elN: a[0], anN: a[1], toN: a[2], elF: b[0], anF: b[1], toF: b[2], knN: c[0], haN: c[1], hoN: c[2], knF: d[0], haF: d[1], hoF: d[2] };
};

// ---- what it has wept --------------------------------------------------------------------------------------------------
const ROUND = 168, RINGS = 14;
/** How far its puddle goes to each side: the rough shape of a pig that lies there, once it is all of it. */
const spread = (a: number): readonly [far: number, pig: number] => {
  const c = cos(a), s = sin(a), wave = 1 + .09 * sin(3 * a + 1) + .06 * sin(5 * a + 2.2) + .03 * sin(9 * a);
  const bump_ = (at: number, wide: number, much: number): number => { let d = abs(a - at) % (2 * PI); d = min(d, 2 * PI - d); return much * exp(-((d / wide) ** 2)); };
  const round = 1 / sqrt((c / 33) ** 2 + (s / 19) ** 2) * wave;
  return [round, 1 / sqrt((c / 31) ** 2 + (s / 15) ** 2) + bump_(PI, .22, 12) + bump_(PI - .62, .13, 7) + bump_(PI + .62, .13, 6) + bump_(PI * .68, .1, 8) + bump_(PI * 1.3, .1, 7) + bump_(PI * .3, .1, 8) + bump_(PI * 1.72, .1, 7) + bump_(.04, .08, 7)];
};
function puddle(kit: Kit, on: Piece) {
  const p: number[] = [], rest: number[] = [], pig: number[] = [], index: number[] = [];
  for (let r = 0; r <= RINGS; r++) for (let k = 0; k <= ROUND; k++) { const a = k / ROUND * 2 * PI, u = sqrt(r / RINGS), [far, as] = spread(a); p.push(cos(a) * far * u, .1, sin(a) * far * u); pig.push(cos(a) * as * u, .1, sin(a) * as * u); rest.push(cos(a) * u, u, sin(a) * u, u); }
  for (let r = 0; r < RINGS; r++) for (let k = 0; k < ROUND; k++) { const a = r * (ROUND + 1) + k, b = a + 1, c = a + ROUND + 1, d = c + 1; index.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(), many = p.length / 3;
  g.setIndex(index);
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('pig', new THREE.Float32BufferAttribute(pig, 3)); g.setAttribute('rest', new THREE.Float32BufferAttribute(rest, 4));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(Array.from({ length: many * 3 }, (_, i) => i % 3 === 1 ? 1 : 0), 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(many * 3).fill(.05), 3)); g.setAttribute('coat', new THREE.Float32BufferAttribute(new Array(many * 3).fill(0), 3));
  const uniforms = { poolSize: { value: 1 }, poolPig: { value: 0 }, poolWave: { value: -1 }, poolTime: { value: 0 }, poolHigh: { value: 1 }, poolRuns: { value: 0 } };
  const { material } = water(kit, 'puddle', {
    uniforms,
    head: 'attribute vec4 rest; attribute vec3 pig; uniform float poolSize, poolPig, poolWave, poolTime, poolHigh, poolRuns; varying vec4 vPool; varying vec3 vRest;',
    // A wave goes out over it, and as it runs all of it is one that goes to the left.
    place: `vPool = rest; vec3 lies3 = mix(position, pig, poolPig) * poolSize; float at3 = rest.w, crest = poolWave < 0. ? 0. : exp(-pow((at3 - poolWave) / .1, 2.)) * smoothstep(1.35, .8, poolWave);
      float reach3 = 1. + .8 * smoothstep(.2, 1.1, poolWave) * smoothstep(.3, -.8, rest.x);
      lies3.xz *= reach3; lies3.x -= poolRuns * 10. * smoothstep(.5, -1., rest.x);
      lies3.y = .1 + poolHigh * sqrt(max(0., 1. - pow(at3, 6.))) + crest * 7. * smoothstep(.4, -.7, rest.x) + poolRuns * (5.5 * exp(-pow((rest.x + .55) / .3, 2.)) + 2.2 * sin(rest.x * 7. + poolTime * 22.)) * sqrt(max(0., 1. - at3 * at3));
      transformed = lies3; vRest = lies3;`,
    normal: `float ring3 = 0.; for (int k = 0; k < 3; k++) { vec2 c = k == 0 ? vec2(-.72, .22) : k == 1 ? vec2(-.6, .5) : vec2(-.72, -.12); float d = distance(vPool.xz, c), t = fract(poolTime * (.62 + .13 * float(k)) + float(k) * .37); ring3 += sin((d - t * .5) * 46.) * exp(-pow((d - t * .5) / .07, 2.)) * (1. - t); }
      ${bump('(fleshCloud(vec3(vRest.xz * .16, poolTime * .6)) * 2.4 + fleshCloud(vec3(vRest.xz * .42, poolTime * .9 + 4.)) * .8 + 2.6 * sqrt(max(0., 1. - pow(vPool.w, 9.))) + .55 * ring3)', '.8')}`,
    light: 'float brim = smoothstep(.93, .985, vPool.w) * (1. - smoothstep(.985, 1., vPool.w)); outgoingLight += vec3(.34,.46,.5) * brim; diffuseColor.a = max(diffuseColor.a, brim * .8);',
  }, '.16', '(.55 - .4 * poolPig) * pow(1. - abs(2. * fleshCloud(vec3(vRest.x * .16, poolTime * .35, vRest.z * .34)) - 1.), 12.) * (1. - .6 * vPool.w)');
  const mesh = new THREE.Mesh(g, material);
  mesh.frustumCulled = false; mesh.renderOrder = -1;
  on.add(mesh);
  return uniforms;
}

const white = coat(0xe9ddcf, .1, .05), pupil = coat(0x1a0d0c, .35, .02), glint = coat(0xffffff, 0, .9), rim = coat(0x8c4741, -.1, .04, -.6), brow = coat(0x80625a, -.2, .03, -.6), crease = coat(0x5a3f39, -.4, .01, -.8), iris = coat(0x54362a, .1, .04), tongue = coat(0x8e3f43, -.1, .03, -.8), tooth = coat(0xdccb9c, .1, .06);

/** Light in threads, down through what is water of it. */
const THREADS = `.6 * pow(1. - abs(2. * fleshCloud(vec3(vRest.x * .34, vRest.y * .13 + clock4 * .5, vRest.z * .2)) - 1.), 14.) + .5 * pow(1. - abs(2. * fleshCloud(vec3(vRest.x * .8 + 9., vRest.y * .3 + clock4 * .8, vRest.z * .4)) - 1.), 16.)`;

export const squonk: Build = kit => {
  const { mood } = kit, TURN = .42, bones = new Bones(kit, REST, BONES), { stage } = bones, geometry = shape(), pig = PIGS[kit.who % PIGS.length]!;
  kit.turn(TURN);
  const melts = { fill: { value: 0 }, melt: { value: 0 }, squash: { value: 0 }, clock4: { value: 0 }, tint4: { value: new THREE.Color(...pig.tint) } };
  const { material } = wet(kit, 'squonk', { pores: 2.6, fine: .11, shine: 1.15 }, {
    uniforms: melts,
    head: 'attribute vec3 goes; uniform vec3 tint4; uniform float fill, melt, squash, clock4; varying float vWater; float waters = 0.;',
    place: 'transformed += goes * fill;',
    leans: 'objectNormal.y /= 1. - squash * .42;',
    // It goes to water from its feet and its behind on; what is water sinks, and its outline swims a little always, as every film of it does.
    posed: `float low4 = (1. - clamp(transformed.y / 34., 0., 1.)) * .34 * smoothstep(-15., 2., transformed.x) + clamp((transformed.x + 34.) / 60., 0., 1.) * .66; vWater = low4 + melt * 1.35 - 1.;
      float gone4 = smoothstep(-.05, .45, vWater); transformed.y *= (1. - mix(.4, .22, squash) * gone4) * (1. - squash * .42); transformed.xz *= 1. + squash * .1;
      transformed.x += (.22 + .5 * gone4) * sin(transformed.y * .5 + clock4 * 5.); transformed.y += .3 * gone4 * sin(transformed.x * .4 + clock4 * 6.);`,
    both: true,
    tone: 'if (!gl_FrontFacing && vWater > .02) discard; diffuseColor.rgb *= tint4; waters = smoothstep(-.03, .07, vWater + .1 * (fleshCloud(vRest * .22) - .5) + .06 * (skinFine - .5));',
    still: 'waters',
    rough: 'roughnessFactor = mix(roughnessFactor, .16, waters);',
    light: `vec3 totalSpecular2 = reflectedLight.directSpecular; ${WATERY('waters', '1.', `(1. - .6 * squash) * (${THREADS})`)} outgoingLight += vec3(.3,.42,.46) * (1. - abs(waters * 2. - 1.)) * .35;
      // Two ripples where its eyes were, and the line of its mouth.
      float eye5 = length(vRest.xy - vec2(${EYE[0]}, ${EYE[1]})); outgoingLight += squash * vec3(.7,.86,.92) * (.8 * exp(-pow((eye5 - 1.9 - .5 * sin(clock4 * 2.)) / .3, 2.)) + .55 * exp(-pow((eye5 - 3.8 - .5 * sin(clock4 * 2. - 1.)) / .34, 2.)) + .3 * exp(-pow((eye5 - 6. - .5 * sin(clock4 * 2. - 2.)) / .36, 2.)));`,
  });
  material.transparent = true;
  const pool = puddle(kit, stage), skin = bones.hang(geometry, material);
  skin.renderOrder = 1;

  // Its eyes: small, sore and never quite shut; the lids come down over them as it howls.
  const skull = bones.piece(SKULL), jaw = bones.piece(JAW), lids: Piece[] = [], looks = kit.joint(skull, EYE[0], EYE[1] - .25, 0), asleep = kit.joint(skull, EYE[0], EYE[1] - .25, 0);
  for (const s of sides) {
    const at: V3 = [0, 0, s * 5.4];
    asleep.ball(brow, ...at, 1.75); looks.ball(white, ...at, 1.62, 1.5, 1.5); looks.ball(iris, at[0] - .3, at[1], at[2] + s * .42, 1.24, 1.2, 1.18); looks.ball(pupil, at[0] - .4, at[1], at[2] + s * .68, .86, .84, .9); looks.ball(glint, at[0] - .82, at[1] + .56, at[2] + s * 1.24, .17);
    looks.shape(rim, new THREE.TorusGeometry(1.5, .34, 7, 16, PI).rotateZ(PI).rotateY(s > 0 ? -.42 : PI + .42), at[0] - .1, at[1] - .1, at[2] + s * .55);
    const lid = kit.joint(looks, ...at);
    lid.shape(brow, new THREE.SphereGeometry(1.75, 18, 10, 0, PI * 2, 0, PI * .5), 0, 0, 0);
    lid.shape(rim, new THREE.TorusGeometry(1.7, .16, 6, 20).rotateX(PI / 2), 0, -.02, 0); for (const y of [.5, .95]) lid.shape(crease, new THREE.TorusGeometry(sqrt(1.75 ** 2 - y * y), .07, 5, 20).rotateX(PI / 2), 0, y, 0);
    lids.push(lid);
  }
  kit.lids(looks, asleep);
  jaw.shape(tongue, new THREE.SphereGeometry(1, 18, 12).scale(5.4, .9, 2), -19.6, 22.9, 0, .1);
  for (const s of sides) { jaw.tuft(tooth, -24.8, 23.6, s * 1.9, .42, 1.3, .1); jaw.tuft(tooth, -22.2, 23.6, s * 2.6, .4, .9, 0); skull.tuft(tooth, -24.6, 24.8, s * 2.5, .42, 1.2, PI); }
  const tears = new Drops(stage, 46, water(kit, 'drop', {}, '1.5', '.3').material);

  const swingN = new Spring(), own = kit.who * 3.7;
  let was = 0, fell = -9, wept = 0;
  const eyeN = new THREE.Vector3(), eyeF = new THREE.Vector3(), lip = new THREE.Vector3();
  const flung = Array.from({ length: 18 }, () => ({ at: -9, x: 0, y: 0, z: 0, u: 0, v: 0, w: 0 }));
  let next = 0, last = 0;
  /** So many drops off it, up from a place. */
  const spray = (time: number, many: number, x: number, y: number, z: number, wide: number, high: number, left: number): void => { for (let k = 0; k < many; k++) { const a = chance(k, time * 9) * 2 * PI; flung[next] = { at: time + .02 * k * chance(k, 4), x, y, z, u: left + wide * cos(a), v: high * (.6 + .6 * chance(k, 5)), w: wide * .5 * sin(a) }; next = (next + 1) % flung.length; } };
  kit.move((time, attack, hit) => {
    const dt = max(0, min(.1, time - was)), t = time + own; was = time;
    const first = kit.stands('braced', time), second = kit.stands('braced_2', time), third = kit.stands('braced_3', time), penned = kit.stands('penned', time) * (1 - mood.down), shoves = kit.stands('shoves', time) * (1 - mood.down), sleeps = kit.stands('sleeps', time), down = mood.down;
    const w2 = kit.wears('braced_2', time), w3 = kit.wears('braced_3', time), blow = min(1, max(0, attack)) * (1 - min(1, 3 * shoves)), flees = max(0, mood.flees), out = max(0, -mood.flees), ready = max(first, second, third);
    const lies = max(kit.stands('puddle', time), sleeps), waters = max(lies, flees);
    // Left to itself it wipes its eyes, and every so often throws its head back and howls.
    const lap = (t % 6.4) / 6.4, howls = smooth(lap, .5, .56) * (1 - smooth(lap, .86, .93)), sob = max(0, sin(t * 7.4)) ** 3 * (1 - howls) * (sin(t * 1.9) > -.3 ? 1 : 0), quivers = sin(t * 31);
    const lens = lensOf(kit, TURN, time);
    const swing = swingN.to(-attack * 1.2 + hit * 1.6 + flees + .25 * howls * sin(t * 9), dt, 11, .6);
    let so = between(headed(moved(WIPES, { nape: [0, 1.1 * sob, 0], withers: [0, .9 * sob, 0], anN: [.9 * sin(t * 5), .8 * sin(t * 5 + 1), 0], toN: [1.2 * sin(t * 5), sin(t * 5 + 1), 0] }), { nods: -.36 + .08 * sob, turns: .4, jaw: -.02 + .1 * sob, swing }), headed(moved(SITS, { nape: [0, .5 * quivers * howls * .4, 0] }), { nods: .52 + .05 * sin(t * 9), turns: .42, jaw: .42 + .1 * sin(t * 13), swing }), howls);
    let mouth = howls, shutEyes = .2 + .75 * max(howls, sob);
    const as = (to: Stand<P>, head: Head, k: number): void => { if (k > 0) so = between(so, headed(to, { ...head, swing: head.swing + swing }), k); };
    // Before it sobs at him it has begun to: its head thrown back, its mouth wide.
    as(moved(pig.sobs.stands, { nape: [.3 * quivers, .3 * quivers, 0], withers: [0, .8 * max(0, sin(t * 6)), 0] }), { nods: pig.sobs.nods + .06 * sin(t * 8), turns: pig.sobs.turns, jaw: .42 + .13 * sin(t * 12), swing: .2 * sin(t * 8) }, first);
    as(moved(pig.stamps.stands, { anN: [0, .5 * quivers, 0], toN: [0, .7 * quivers, 0] }), { nods: pig.stamps.nods, turns: pig.stamps.turns, jaw: .16, swing: 0 }, second);
    as(moved(pig.fills.stands, { nape: [.24 * quivers, 0, .2 * quivers] }), { nods: pig.fills.nods, turns: pig.fills.turns, jaw: -.2, swing: .1 }, third);
    as(w2 > .3 && ready < .99 ? SLAPS : w3 > .3 ? POURS : moved(POURS, { nape: [2, 2, 0] }), { nods: w2 > .3 ? -.1 : .1, turns: .1, jaw: .56, swing: 0 }, blow);
    as(moved(LEANS, { nape: [0, .9 * sob, 0], withers: [0, .7 * sob, 0] }), { nods: -.5 + .7 * howls, turns: .3, jaw: .05 + .3 * howls, swing: 0 }, penned);
    const h = heave(time * 1000);
    as(moved(LEANS, { nape: [-4 * h, -2.4 * h, 0], withers: [-3.4 * h, -1 * h, 0], waist: [-2 * h, h, 0], hip: [-1 * h, 2.4 * h, 0] }), { nods: -.62 - .1 * h, turns: .1, jaw: -.1, swing: 0 }, shoves);
    as(moved(LIES, { waist: [0, .5 * sin(t * 1.6), 0] }), { nods: .02, turns: .34, jaw: -.16, swing: 0 }, down);
    as(LIES, { nods: 0, turns: .2, jaw: -.1, swing: 0 }, waters);
    as(runs(time * 21), { nods: .24, turns: -.2, jaw: .4, swing: -.6 }, out);
    as(REELS, { nods: .5, turns: .2, jaw: .5, swing: 0 }, hit * (1 - waters));
    if (lens > 0) as(so, { nods: .05, turns: .95, jaw: .1, swing: 0 }, lens * (1 - waters) * (1 - down));
    // It fills as it gets ready, and is empty once it has let go.
    const fill = max(.12 * first, third, .35 * second) * (1 - blow) + .5 * hit * (1 - waters);
    melts.fill.value = max(fill * (1 + .05 * quivers), .55 * waters, .24 * pig.fat);
    const melted = max(waters, .29 + .05 * sin(t * .8) - .3 * max(second, third, blow * .7) - .2 * max(shoves, out) - .1 * hit + .08 * howls);
    melts.melt.value = melted; melts.squash.value = smooth(waters, .25, 1); melts.clock4.value = time === 0 ? 0 : t;
    if (w3 > .3 && blow > .6) wept = time;
    // The second is the fattest, with the longest ears.
    bones.stand(so, n => (n < 3 ? 1 + .022 * sin(t * 2.1) + .05 * sob + .05 * pig.fat : n > 5 && n < 10 ? 1 + .16 * pig.fat : 1));
    // Round to the lens, seen a little from above; what runs goes along the floor, and out of a burst cage the other way.
    bones.steady(TURN * (1 - lens) * (1 - out) + PI * out * .92, .24);
    stage.position.set(-2 * blow, flees * .6 + (w2 > .3 ? 0 : 1.6 * second), 0);

    lids.forEach((lid, k) => { const open = min(1, max(0, (1 - max(shutEyes * (1 - lens) * (1 - third), blow, 1.4 * hit, .7 * second, .62 * first) + .8 * (mood.eyes - 1)))); lid.rotation.set(0, 0, (k === 0 ? 1 : 1) * .2); lid.rotation.x = (k === 0 ? -1 : 1) * mix(.8, -.42, open); lid.scale.setScalar(1); });
    skull.visible = jaw.visible = melted < .8;

    // Its puddle: about as wide as itself, all of it once it is water; a wave goes out over it to him.
    pool.poolTime.value = t; pool.poolPig.value = lies; pool.poolRuns.value = flees; pool.poolHigh.value = 1;
    pool.poolSize.value = mix(.92 + .04 * sin(t * .7) - .12 * third + (time - wept < 2 ? .16 * (1 - (time - wept) / 2) : 0), 1.16 + .012 * sin(t * 5.4), waters) * (1 - .3 * max(penned, shoves));
    if (blow > .35 && last <= .35) { fell = time; if (w2 > .3) spray(time, 9, toe(bones, lip).x, 2, lip.z, 13, 34, -10); }
    pool.poolWave.value = time > 0 && time - fell < .8 ? (time - fell) * 2.1 : attack > .3 && time === 0 ? .8 : -1;
    if (hit > .6 && time - fell > .2 && last >= 0) { fell = time - .1; spray(time, 9, eyeN.x || -20, 26, 4, 14, 26, 10); }
    last = blow;

    // Tears down from its eyes, in strings.
    bones.at(SKULL, [EYE[0] - .8, EYE[1] - 3.4, 7.4], eyeN); bones.at(SKULL, [EYE[0] - .8, EYE[1] - 3.4, -7.4], eyeF);
    const cries = (1 - waters) * (1 - .8 * fill), fast = 1 + .8 * howls + 2 * blow;
    const jets = w3 > .3 ? blow : .3 * blow;
    for (let k = 0; k < 28; k++) {
      const near = k % 4 !== 3, eye = near ? eyeN : eyeF, u = (t * (1.27 + .3 * chance(k, 8)) + k * .137 + chance(k, 9)) % 1, v = (t * 2.6 + k / 28) % 1, side = k % 2 === 0 ? 0 : 1.7;
      const falls = cries * (.26 + .16 * chance(k, 10)) * (u < .06 ? u / .06 : 1) * (k < 20 * fast ? 1 : 0);
      // As it lets go it is one jet from each eye, over to him.
      if (jets > .5) tears.put(k, eye.x - 44 * v, max(.5, eye.y + 40 * v * (1 - 1.5 * v)), eye.z + 3 * v * (near ? 1 : -1) + sin(k * 9) * 1.4 * v, (.7 + 1.1 * v) * (.7 + .5 * chance(k, 10)), 2.6, Math.atan2(40 - 120 * v, -44));
      else tears.put(k, eye.x - side, max(.4, eye.y * (1 - u * u)), eye.z + .8 + (near ? .7 : -.7) * side, falls, 3 + 9 * u);
    }
    flung.forEach((d, k) => { const s = time - d.at, y = d.y + d.v * s - 70 * s * s; tears.put(28 + k, d.x + d.u * s, y, d.z + d.w * s, s < 0 || s > 1.2 || y < .2 || time === 0 ? 0 : .55 + .5 * chance(k, 6), 1.5, Math.atan2(d.v - 140 * s, d.u)); });
    // Asleep, what it breathes comes up through it.
    if (sleeps > .5) for (let k = 0; k < 6; k++) { const u = (t * .32 + k * .17) % 1; tears.put(k, -22 + 3 * sin(k * 5), 2.4 + 1.6 * smooth(u, 0, .8), 3 + 3 * sin(k * 3), u > .94 ? 0 : (.6 + 1.9 * u) * (.6 + .4 * chance(k, 2)) * sleeps, 1); }
    tears.end();
  });
};
const toe = (bones: Bones<P>, to: THREE.Vector3): THREE.Vector3 => bones.at(12, REST.toN, to);
