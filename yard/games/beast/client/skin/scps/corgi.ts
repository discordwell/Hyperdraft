import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from '../kit.ts';
import { coat, sides } from '../kit.ts';
import { heave } from '../foe-pose.ts';
import { block, flat, shown, strap } from '../man.ts';
import { Clock } from '../fodder/nap.ts';
import type { BoneOf, Lump, Place, Rgb, Stand, V3 } from './flesh.ts';
import { Bones, Spring, between, bump, chance, cloud, fur, hairy, knee, lensOf, lin, locks, lump, mix, mixed, moved, plain, repainted, sculpt, shifted, skinAt, smooth, wet, worn } from './flesh.ts';

// SCP-3097 (2026-12-24): a Welsh corgi, true in every proportion and as big as a delivery van. It has noticed. Three are told apart by
// their coats: red and white with a whole alder in its mouth, sable, black and tan. The Foundation has them haul bricks, in a
// harness that has torn. Nothing about it is wicked: it jumps up, it wags, it sits down, and that is enough.
const { sin, cos, PI, max, min, abs, hypot, floor, exp } = Math;

type P = 'hip' | 'loin' | 'withers' | 'nape' | 'nose' | 'hinge' | 'chin' | 'crown' | 'dock' | 'tail' | 'plume' | 'earN' | 'tipN' | 'earF' | 'tipF'
  | 'shN' | 'elN' | 'wrN' | 'toN' | 'shF' | 'elF' | 'wrF' | 'toF' | 'thN' | 'knN' | 'hoN' | 'fiN' | 'thF' | 'knF' | 'hoF' | 'fiF';
const NAPE: V3 = [-27, 47, 0];
const REST: Stand<P> = {
  hip: [33, 35, 0], loin: [12, 35, 0], withers: [-14, 37, 0], nape: NAPE, nose: [-58, 49, 0], hinge: [-37, 45, 0], chin: [-53, 41, 0], crown: [-29, 66, 0], dock: [44, 41, 0], tail: [53, 50, 0], plume: [55, 63, 0],
  earN: [-29, 60, 7.6], tipN: [-27, 78, 13], earF: [-29, 60, -7.6], tipF: [-27, 78, -13],
  shN: [-22, 30, 10], elN: [-15, 19, 11.4], wrN: [-18.6, 8, 11.6], toN: [-26, 3, 12], shF: [-22, 30, -10], elF: [-15, 19, -11.4], wrF: [-18.6, 8, -11.6], toF: [-26, 3, -12],
  thN: [32, 30, 10], knN: [25, 19, 12], hoN: [37, 10, 12], fiN: [29, 3, 12.4], thF: [32, 30, -10], knF: [25, 19, -12], hoF: [37, 10, -12], fiF: [29, 3, -12.4],
};
const EARS_UP: V3 = [1, 0, 0];
const BONES: readonly BoneOf<P>[] = [
  { from: 'hip', to: 'loin' }, { from: 'loin', to: 'withers' }, { from: 'withers', to: 'nape' }, { from: 'nape', to: 'nose', up: 'crown' }, { from: 'hinge', to: 'chin', up: 'crown' }, { from: 'dock', to: 'tail' }, { from: 'tail', to: 'plume' },
  { from: 'earN', to: 'tipN', up: EARS_UP }, { from: 'earF', to: 'tipF', up: EARS_UP },
  { from: 'shN', to: 'elN' }, { from: 'elN', to: 'wrN' }, { from: 'wrN', to: 'toN' }, { from: 'shF', to: 'elF' }, { from: 'elF', to: 'wrF' }, { from: 'wrF', to: 'toF' },
  { from: 'thN', to: 'knN' }, { from: 'knN', to: 'hoN' }, { from: 'hoN', to: 'fiN' }, { from: 'thF', to: 'knF' }, { from: 'knF', to: 'hoF' }, { from: 'hoF', to: 'fiF' },
];
const CHEST = 1, SKULL = 3, JAW = 4;
const EYE: V3 = [-42.6, 55.2, 6.1];

// ---- its flesh ---------------------------------------------------------------------------------------------------------
const FURRED = 0, EAR = 1, PAW = 2, MUZZLE = 3;
const FLESH: Lump[] = ((): Lump[] => {
  const l: Lump[] = [
    lump(1, [-19, 32.6, 0], [-2, 31.6, 0], 17, 16.4, { wide: .92 }), lump(1, [-29, 30, 0], [-24, 30, 0], 11, 13, { soft: 8 }), lump(0, [-2, 31.6, 0], [18, 33, 0], 16.4, 15.4, { soft: 8, wide: .95 }), lump(0, [18, 33.4, 0], [34, 34, 0], 15.4, 14.4, { soft: 8 }),
    lump(2, [-17, 39, 0], [-28, 49, 0], 14, 11.4, { soft: 9 }), lump(2, [-24, 38, 0], [-31, 45, 0], 11, 8.6, { soft: 6 }),
    lump(SKULL, [-30, 53, 0], [-36.4, 53.6, 0], 11.2, 9.4, { soft: 5, wide: 1.04 }), lump(SKULL, [-38, 50, 0], [-53, 48.8, 0], 7.4, 5, { soft: 4.4, tint: MUZZLE }), lump(SKULL, [-51, 47.4, 2.4], [-51, 47.4, -2.4], 3, 3, { soft: 2, tint: MUZZLE }),
    lump(JAW, [-36, 45, 0], [-50.4, 42, 0], 5.2, 3.3, { soft: 1.6, tint: MUZZLE }), lump(SKULL, [-36.4, 45.2, 0], [-58, 44.8, 0], .3, 1.1, { cut: true, soft: .6, wide: 6 }),
    lump(5, [40, 40, 0], [52, 50, 0], 5, 5.4, { soft: 3 }), lump(6, [52, 50, 0], [55, 62, 0], 5.4, 2.4, { soft: 2 }),
  ];
  for (const s of sides) {
    const n = s > 0, front = n ? 9 : 12, hind = n ? 15 : 18, ear = n ? 7 : 8;
    l.push(lump(SKULL, [-33, 48.4, s * 5.6], [-37, 47.6, s * 4.8], 6.2, 4.4, { soft: 3 }), lump(SKULL, [-40, 58, s * 4.6], [-36, 60, s * 6], 2.4, 2.8, { soft: 3 }), lump(SKULL, [EYE[0] - .4, EYE[1], s * 7.6], [EYE[0] - .4, EYE[1], s * 8.6], 1.8, 2.1, { cut: true, soft: 1.2 }));
    // Ears like sails, their hollow side to the front.
    l.push(lump(ear, [-29, 59, s * 8], [-28.4, 67, s * 10], 7.4, 6.6, { slim: .4, soft: 2.4, tint: EAR }), lump(ear, [-28.4, 66.6, s * 10], [-27.4, 75, s * 12.2], 6.7, 3.3, { slim: .4, soft: 2, tint: EAR }), lump(ear, [-34, 62, s * 9], [-32, 74, s * 12], 5.4, 2.2, { cut: true, slim: .8, soft: 1.6 }));
    l.push(lump(front, [-21, 29, s * 9.6], [-15.4, 19.4, s * 11.2], 10.4, 7.4, { soft: 6 }), lump(front + 1, [-15.4, 19, s * 11.4], [-18.4, 9, s * 11.6], 7, 6, { soft: 4 }));
    l.push(lump(hind, [31, 30, s * 8.6], [26, 20, s * 11.4], 13, 9, { soft: 7 }), lump(hind + 1, [26, 19, s * 11.8], [36, 11, s * 12], 7.4, 5.4, { soft: 4 }), lump(0, [40, 30, s * 6], [42, 25, s * 7], 9, 7, { soft: 6 }));
    for (const [bone, x, z] of [[front + 2, -19, 11.7], [hind + 2, 35.6, 12]] as const) {
      l.push(lump(bone, [x, 7.6, s * z], [x - 5, 5.6, s * z], 6.2, 6, { soft: 3, low: .92, tint: PAW }));
      for (const k of [-1.5, -.5, .5, 1.5]) l.push(lump(bone, [x - 6, 5, s * z + k * 3], [x - 9.6 + abs(k) * 1.1, 3.4, s * z + k * 3.6], 3.1, 2.9, { soft: 1, tint: PAW }));
    }
  }
  l.push(lump(9, [0, -2000, 0], [0, -2000, 0], 2000, 2000, { cut: true, soft: .8 }));
  return l;
})();

const RED = lin(0xb4652c), RUST = lin(0x8c4519), WHITE = lin(0xeadfcb), CREAM = lin(0xd6b48c), SABLE = lin(0x7d4a24), SMOKE = lin(0x2b1b12), BLACK = lin(0x18140f), TAN = lin(0xa45f28), INNER = [lin(0x9a5a48), lin(0x7d4a3c), lin(0x5f4038)], LIPS = lin(0x120d0b), MOUTH = lin(0x5a2023), MUD = lin(0x54463a);
/** How white it is at a place: its muzzle and the blaze over its brow, its collar and breast, its feet and its belly. */
function white(p: Place): number {
  const { x, y, ny } = p, z = abs(p.z), rag = 3.4 * (cloud(x * .22, y * .22, p.z * .22) - .5), n = 1.6 * (cloud(x * .7, y * .7, p.z * .7) - .5);
  if (p.of.tint === EAR) return 0;
  const head = smooth(-x + .5 * (y - 47), 26, 30), blaze = 1 - smooth(z + n * .4, 1.6 + .5 * smooth(-x, 40, 50), 3.4 + 1.2 * smooth(-x, 40, 50)), nose = smooth(-x + .5 * n - .25 * (y - 48), 43, 46.5), throat = 1 - smooth(y + .9 * n - .28 * (x + 40), 42.5, 45.5);
  const onHead = max(nose, blaze * smooth(y, 46, 50), throat);
  const collar = 1 - smooth(abs(x + .62 * (y - 40) + 15 + rag) , 4.4, 7), shoulder = smooth(z + n, 9, 12.4) * smooth(y + rag, 17, 21) * (1 - smooth(y, 40, 46)), breast = smooth(-x - .55 * (y - 30) + rag, 17, 21) * (1 - shoulder), belly = smooth(-ny, .35, .7) * (1 - smooth(y, 22, 27)), feet = (1 - smooth(y + rag, x < 6 ? 14 : 10, x < 6 ? 18 : 14));
  return mix(max(collar * smooth(y, 20, 30), breast, belly, feet), onHead, head);
}
const COATS: readonly ((p: Place, w: number, fine: number) => Rgb)[] = [
  ({ y, ny }, w, fine) => mixed(mixed(mixed(RED, RUST, .55 * smooth(ny, .1, .9) * (.5 + fine) + .3 * fine), CREAM, .5 * smooth(-ny, .2, .8) * (1 - smooth(y, 24, 34))), WHITE, w),
  ({ x, y, z, ny }, w, fine) => { const saddle = smooth(ny + .3 * (cloud(x * .3, y * .3, z * .3) - .5), .15, .6) * smooth(x, -40, -26), mask = smooth(hypot((x + 39) / 5, (y - 56) / 4), 2, 1) * .5; return mixed(mixed(mixed(TAN, SABLE, .7 + .3 * fine), SMOKE, max(.85 * saddle, mask) * (.6 + .8 * fine)), WHITE, w); },
  ({ x, y, z, ny }, w, fine) => { const far = abs(z), brow = 1 - smooth(hypot(x + 41.6, y - 59.6, far - 4.6), 1.6, 2.8), cheek = smooth(-x, 32, 36) * (1 - smooth(y, 50, 53)) * smooth(far, 3, 6), low = (1 - smooth(y, 18, 27)) * smooth(far, 8, 12), under = smooth(-ny, .3, .8); return mixed(mixed(mixed(BLACK, SMOKE, .6 * fine), TAN, max(brow, cheek, low, .7 * under)), WHITE, w); },
];
const painted = (who: number) => (p: Place): Rgb => {
  const { x, y, z, nx, of } = p, fine = cloud(x * .9, y * .9, z * .9);
  if (of.tint === EAR && nx < 0) return mixed(COATS[who]!(p, 0, .5), INNER[who]!, .8 * smooth(-nx, .15, .6) * smooth(y, 59, 63) * (1 - smooth(y, 71, 77)) * (1 - .5 * smooth(p.open, .5, 1)) * (.9 + .2 * fine));
  const lip = 45.2, near = smooth(-x, 37, 40);
  if (of.tint === MUZZLE && near > 0 && abs(y - lip) < 1.1) return abs(z) > 3.6 || x < -52 ? LIPS : mixed(MOUTH, LIPS, .4 * fine);
  const eye = hypot(x - EYE[0], (y - EYE[1]) * 1.2, abs(z) - 6.6);
  const mud = .75 * (1 - smooth(y + 6 * (cloud(x * .3, y * .3, z * .3 + who * 7) - .5), 2, 15)) * (.35 + .65 * fine);
  return mixed(mixed(COATS[who]!(p, white(p), fine), MUD, mud), who === 2 ? BLACK : RUST, .9 * (1 - smooth(eye, 2, 3)));
};
const bare = ({ x, y, z, nx, of }: Place): number => (of.tint === EAR && nx < -.2 && y > 60 ? .16 : max(0, of.tint === MUZZLE ? mix(.42, .12, smooth(-x, 42, 54)) : of.tint === PAW ? .3 : of.tint === EAR ? .35 : mix(.32, 1, smooth(min(abs(x + 7), abs(x - 17), x < -8 ? abs(y - 32.4) : 9), 1.8, 3.6))) * smooth(hypot(x - EYE[0], y - EYE[1], abs(z) - 6.4), 1.9, 5));
const BARE = (): THREE.BufferGeometry => sculpt('corgi', () => ({
  lumps: FLESH, cell: 1.7, stiff: .34, coat: [-.7, .03, -.2], paint: painted(0),
  hair: { wide: .74, long: bare, lies: ({ x, y, z, nx, of }) => (of.tint === EAR ? [.2, 1, 0] : of.tint === PAW ? [-.7, -.6, 0] : x < -33 ? [1, .25 * smooth(y, 50, 58), (z > 0 ? 1 : -1) * .3] : y < 24 && abs(z) > 5 ? [.2, -1, 0] : [1, -.55 - .5 * smooth(-nx, .2, .8), 0]) },
}));
const skin = (who: number): THREE.BufferGeometry => (who === 0 ? BARE() : repainted(`corgi ${who}`, BARE(), painted(who)));
/** Where it is long: its ruff, its breast, its breeches, along its belly and on its tail. */
/** A lock's colour: its coat's where it grows, and lighter. */
const longer = (who: number) => (p: Place): Rgb => { const at = { ...p, of: FLESH[0]! }, c = COATS[who]!(at, white(at), p.open); return [c[0] * 1.3, c[1] * 1.3, c[2] * 1.3]; };
const RUFF = (): THREE.BufferGeometry => locks('corgi long', BARE(), () => ({
  many: 1500, wide: 2.5, steps: 4, lifts: .3, falls: [.5, -1.1, 0],
  long: ({ x, y, z, n }) => {
    const ruff = smooth(-x - .62 * (y - 40), 6, 14) * (1 - smooth(-x - .5 * (y - 47), 27, 32)) * smooth(y, 24, 30), breech = smooth(x, 34, 40) * smooth(y, 19, 27) * (1 - smooth(y, 42, 46)), belly = smooth(-n[1], .3, .7) * smooth(y, 12, 15) * (1 - smooth(y, 26, 30)) * smooth(x, -26, -10), tail = smooth(x - .4 * (y - 44), 44, 48);
    return y < 12 || y > 57 && x < -20 ? 0 : 9.4 * smooth(min(abs(x + 7), abs(x - 17), x < -8 ? abs(y - 32.6) * 1.2 : 9), 1.6, 5.4) * max(ruff * .95, breech, belly * .8, tail * .8) * (x < -33 && abs(z) > 4 && y > 48 ? .4 : 1);
  },
  lies: ({ x, y, z }) => (x > 46 ? [.5, 1, 0] : x < -14 && y > 34 ? [.75, -.9, z * .02] : x > 32 ? [.7, -1, 0] : [.35, -1, 0]),
  paint: ({ x, y, z, n, own }) => longer(0)({ x, y, z, nx: n[0], ny: n[1], nz: n[2], open: own, of: FLESH[0]!, along: 0 }),
}));
const long = (who: number): THREE.BufferGeometry => (who === 0 ? RUFF() : repainted(`corgi long ${who}`, RUFF(), longer(who)));

// ---- how it stands -----------------------------------------------------------------------------------------------------
/** Its head from the nape on: nodded, turned to the lens, tilted on one side, its mouth open, its ears laid back. */
type Head = { readonly nods?: number; readonly turns?: number; readonly tilts?: number; readonly jaw?: number; readonly ears?: number };
function headed(so: Stand<P>, { nods = 0, turns = 0, tilts = 0, jaw = 0, ears = 0 }: Head, flaps: readonly [number, number] = [0, 0]): Stand<P> {
  const cn = cos(-nods), sn = sin(-nods), ct = cos(turns), st = sin(turns), cr = cos(tilts), sr = sin(tilts), [nx, ny, nz] = so.nape;
  const put = (x: number, y: number, z: number): V3 => { const y1 = y * cr - z * sr, z1 = y * sr + z * cr, u = x * cn - y1 * sn, v = x * sn + y1 * cn; return [nx + u * ct + z1 * st, ny + v, nz - u * st + z1 * ct]; };
  const of = (n: P): V3 => put(REST[n][0] - NAPE[0], REST[n][1] - NAPE[1], REST[n][2]), hx = REST.hinge[0] - NAPE[0], hy = REST.hinge[1] - NAPE[1], cx = REST.chin[0] - REST.hinge[0], cy = REST.chin[1] - REST.hinge[1], jc = cos(jaw), js = sin(jaw);
  const ear = (s: number, flap: number): V3 => { const back = 1.35 * ears + flap, x = -2, y = 13, l = 16; return put(x + 2 + l * sin(back), y + l * cos(back), s * (7.6 + 5.4 * (1 + .5 * ears))); };
  return { ...so, nose: of('nose'), crown: of('crown'), hinge: of('hinge'), chin: put(hx + cx * jc - cy * js, hy + cx * js + cy * jc, 0), earN: of('earN'), earF: of('earF'), tipN: ear(1, flaps[0]), tipF: ear(-1, flaps[1]) };
}
/** Its legs from where its feet are: elbows back, knees forward. */
const LONG = { arm: 13.2, fore: 11.6, foot: 9, thigh: 13.2, shin: 15 } as const;
type Foot = readonly [x: number, y: number, z: number, tips?: number];
function legged(so: Stand<P>, feet: Partial<Record<'aN' | 'aF' | 'hN' | 'hF', Foot>>): Stand<P> {
  const out: Record<P, V3> = { ...so };
  const set = (a: P, b: P, c: P, d: P, foot: Foot | undefined, front: boolean): void => {
    if (foot === undefined) return;
    const [x, y, z, tips = 0] = foot, c0: V3 = [x + LONG.foot * .82 * cos(tips) + 1.6 * sin(tips), y + 5 + LONG.foot * .82 * sin(tips), z];
    out[d] = [x, y + 3 * cos(tips), z]; out[c] = c0;
    out[b] = knee(out[a], c0, front ? LONG.arm : LONG.thigh, front ? LONG.fore : LONG.shin, front ? [1, .1, 0] : [-1, .2, 0]);
  };
  set('shN', 'elN', 'wrN', 'toN', feet.aN, true); set('shF', 'elF', 'wrF', 'toF', feet.aF, true); set('thN', 'knN', 'hoN', 'fiN', feet.hN, false); set('thF', 'knF', 'hoF', 'fiF', feet.hF, false);
  return out;
}
const tailed = (so: Stand<P>, up: number, side: number): Stand<P> => { const [x, y, z] = so.dock; return { ...so, tail: [x + 9 * cos(up), y + 9 * sin(up), z + 5 * side], plume: [x + 9 * cos(up) + 13 * cos(up + .6), y + 9 * sin(up) + 13 * sin(up + .6), z + 15 * side] }; };
const trunk = (hip: V3, loin: V3, withers: V3, nape: V3): Stand<P> => {
  // Shoulders and hips go with the bones they are on.
  const a = Math.atan2(withers[1] - loin[1], loin[0] - withers[0]) - .0768, b = Math.atan2(loin[1] - hip[1], hip[0] - loin[0]), on = (o: V3, by: number, x: number, y: number, z: number): V3 => [o[0] + x * cos(by) + y * sin(by), o[1] - x * sin(by) + y * cos(by), o[2] + z];
  return { ...REST, hip, loin, withers, nape, shN: on(withers, a, -8, -7, 10), shF: on(withers, a, -8, -7, -10), thN: on(hip, b, -1, -5, 10), thF: on(hip, b, -1, -5, -10), dock: on(hip, b, 11, 6, 0) };
};
const STANDS = legged(trunk(REST.hip, REST.loin, REST.withers, REST.nape), { aN: [-31, 0, 13], aF: [-22, 0, -12], hN: [24, 0, 13], hF: [33, 0, -12] });
/** Down on its haunches, about to jump. */
const CROUCHES = legged(trunk([30, 22, 0], [12, 29, 0], [-10, 38, 0], [-20, 51, 0]), { aN: [-27, 0, 14], aF: [-24, 0, -13], hN: [16, 0, 17], hF: [18, 0, -17] });
/** Up, both front feet at him. */
const JUMPS = legged(trunk([24, 31, 0], [9, 43, 0], [-11, 56, 0], [-22, 67, 0]), { aN: [-57, 50, 10, -.5], aF: [-52, 60, -11, -.5], hN: [15, 0, 14], hF: [28, 0, -13] });
/** The same of the one with the tree, low behind it; and of the third, a paw at him already. */
const CROUCHES_LOW = legged(trunk([30, 27, 0], [12, 28, 0], [-11, 28, 0], [-23, 37, 0]), { aN: [-35, 0, 16], aF: [-25, 0, -15], hN: [17, 0, 16], hF: [27, 0, -16] });
const CROUCHES_PAW = legged(trunk([29, 19, 0], [12, 29, 0], [-8, 43, 0], [-17, 56, 0]), { aN: [-41, 19, 13, -.3], aF: [-22, 0, -11], hN: [13, 0, 17], hF: [17, 0, -17] });
/** Front down, rear up. */
const BOWS = legged(trunk([31, 42, 0], [13, 35, 0], [-10, 21, 0], [-22, 27, 0]), { aN: [-45, 0, 15], aF: [-43, 0, -15], hN: [27, 0, 14], hF: [35, 0, -14] });
/** One paw forward; one paw lifted. */
const STANDS_ON = legged(trunk(REST.hip, REST.loin, [-15, 37.6, 0], [-28.6, 48, 0]), { aN: [-22, 0, 13], aF: [-37, 0, -12], hN: [32, 0, 13], hF: [22, 0, -13] });
const STANDS_UP = legged(trunk([33, 33.6, 0], [12, 35.4, 0], [-13, 39, 0], [-25, 50, 0]), { aN: [-34, 8, 13, -.2], aF: [-24, 0, -11], hN: [29, 0, 14], hF: [27, 0, -13] });
/** What each of the three makes of it: how it stands and crouches, how far round it is, what its head does meanwhile, and how far over it has rolled asleep: on its back, or on its side with its legs to the lens. */
type Way = { readonly rolls: number; readonly stands: Stand<P>; readonly crouches: Stand<P>; readonly yaw: number; readonly crouched: Head; readonly bowed: Head; readonly looks: Head };
const WAYS: readonly Way[] = [
  { rolls: .94, stands: STANDS, crouches: CROUCHES_LOW, yaw: .1, crouched: { nods: .02, turns: .34 }, bowed: { nods: .22, turns: -.1 }, looks: { nods: .02, turns: -1.02 } },
  { rolls: -.6, stands: STANDS_ON, crouches: CROUCHES, yaw: -.2, crouched: { nods: .16, turns: .5, tilts: .34 }, bowed: { nods: .34, turns: .3, tilts: -.2 }, looks: { nods: .08, turns: -1.2, tilts: .2 } },
  { rolls: 1.12, stands: STANDS_UP, crouches: CROUCHES_PAW, yaw: .24, crouched: { nods: .34, turns: -.12, ears: .3 }, bowed: { nods: .42, turns: -.24, tilts: .24 }, looks: { nods: .22, turns: -1.3, tilts: -.16 } },
];
/** Sat, straight up, very proud. */
const SITS = legged(trunk([22, 17, 0], [10, 29, 0], [-6, 46, 0], [-12, 60, 0]), { aN: [-20, 0, 12], aF: [-18, 0, -12], hN: [4, 0, 19], hF: [6, 0, -19] });
/** Down, its paws before it. */
const LIES = legged(trunk([30, 17, 0], [12, 18, 0], [-12, 20, 0], [-23, 26, 0]), { aN: [-44, 0, 13], aF: [-41, 0, -13], hN: [16, 0, 20], hF: [18, 0, -20] });
/** All its weight at the bars. */
const PUSHES = legged(trunk([31, 32, 0], [12, 36, 0], [-13, 33, 0], [-26, 38, 0]), { aN: [-22, 0, 13], aF: [-10, 0, -12], hN: [40, 0, 14], hF: [31, 0, -13] });
/** On its back: told to the kit upside down, its feet in the air. */
const TURNED = (t: number): Stand<P> => { const kicks = max(0, sin(t * .7)) * sin(t * 13); return legged(trunk([32, 35, 0], [12, 35, 0], [-14, 34, 0], [-28, 34, 0]), { aN: [-21, 7, 15, -.9], aF: [-14, 5, -16, -.9], hN: [27, -4 + 4 * kicks, 18, -.8], hF: [26, 4, -19, -.9] }); };
/** Running: gathered under it and stretched right out. */
const gallops = (beat: number): Stand<P> => {
  const u = sin(beat), v = cos(beat), foot = (x: number, far: number, phase: number, z: number): Foot => { const q = beat + phase; return [x - far * cos(q), 11 * max(0, sin(q)), z, .9 * max(0, sin(q))]; };
  return legged(trunk([31 - 5 * u, 36 + 5 * v, 0], [12, 38, 0], [-14 + 4 * u, 37 - 5 * v, 0], [-27 + 4 * u, 46 - 6 * v, 0]), { aN: foot(-24, 24, 0, 12), aF: foot(-22, 24, .7, -12), hN: foot(31, 22, 3.3, 13), hF: foot(33, 22, 3.9, -13) });
};

// ---- what it wears and carries -----------------------------------------------------------------------------------------
const iris = coat(0x7a3f16, .3, .12), pupil = coat(0x0b0706, .45, .01), glint = coat(0xffffff, 0, .95), rim = coat(0x130d0a, .1, .01), tongue = coat(0xc25c66, .3, .06, .5), groove = coat(0x9c4450, .1, .04), ivory = coat(0xe6dabd, .2, .08), nail = coat(0x8f7e63, .35, .03, .8);
const band = coat(0x3f3c2d, -.75, .03, -.2), stitch = coat(0x9a916f, -.6, .04), iron = coat(0x8d9296, .72, .02, .3);
const barkOf = [coat(0x5c5140, -.7, .02), coat(0x6d6450, -.7, .02), coat(0x4a5130, -.7, .02)] as const, cone = coat(0x3a2517, -.4, .02);
const LEAVES = [0x7f9a35, 0x97a83c, 0x5f7d2c, 0xb0ad45].map(c => coat(c, .06, .07, .2));

/** Its harness: two straps round it, one before its breast, a cloth over its back that has torn, and an end that hangs. */
function harness(on: Piece, cloth: THREE.Material): void {
  const skinned = (from: V3, way: V3, off: number): Point => [...skinAt(FLESH, from, way, off)], out = (x: number, a: number, off: number): Point => skinned([x, 32, 0], [0, cos(a), sin(a)], off), loop = (x: number, lean: number, from = 0, to = 2 * PI, many = 26): Point[] => Array.from({ length: many + 1 }, (_, k) => { const a = from + (to - from) * k / many; return out(x + lean * cos(a), a, 2.1); });
  strap(on, band, loop(-7, -2), 4.4, .9, [-7, 32, 0]); strap(on, band, loop(17, 2), 4.4, .9, [17, 32, 0]);
  for (const s of sides) {
    strap(on, band, Array.from({ length: 9 }, (_, k): Point => out(mix(-7, 17, k / 8), s * 1.45, 2.5)), 3.4, .9, [5, 32, 0]);
    // Before its breast.
    strap(on, band, Array.from({ length: 12 }, (_, k): Point => { const a = k / 11 * PI / 2; return skinned([mix(-7, -20, smooth(k, 0, 7)), 32.4, 0], [-sin(a), 0, s * cos(a)], 1.9); }), 4, .9, [-14, 32, 0]);
    for (const [x, a] of [[-7, 1.45], [17, 1.45], [-7, .62], [17, .62]] as const) { const p = out(x, s * a, 2.8), g = new THREE.TorusGeometry(2.4, .5, 6, 4).rotateZ(PI / 4); on.shape(iron, g.rotateY(s * a * .9), p[0], p[1], p[2]); on.shape(iron, block(.7, 4, .7, .15), p[0], p[1], p[2]); }
    on.cord(iron, .55, out(5, s * 1.45, 2.4), out(6, s * 1.5, 4.6), out(8, s * 1.52, 4.8), out(9, s * 1.45, 2.4));
  }
  // The cloth: a sheet over its back, ragged along its hem and holed (its shader says where).
  const points: number[] = [], places: number[] = [], index: number[] = [], X = 26, A = 32;
  for (let i = 0; i <= X; i++) for (let j = 0; j <= A; j++) { const a = (j / A * 2 - 1) * 1.44, p = out(mix(-10, 20, i / X), a, .9 + .7 * cloud(i * .27, j * .25, 9) + 1.2 * smooth(abs(a), .9, 1.4) * cloud(i * .7, 3, 4)); points.push(...p); places.push(i / X, j / A * 2 - 1, 0, 1); }
  for (let i = 0; i < X; i++) for (let j = 0; j < A; j++) { const a = i * (A + 1) + j, b = a + 1, c = a + A + 1, d = c + 1; index.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setIndex(index); g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); g.setAttribute('rest', new THREE.Float32BufferAttribute(places, 4)); g.computeVertexNormals();
  on.add(new THREE.Mesh(plain(g, 0x6b6449, [-.85, .03, -.5]), cloth));
  for (const a of [-1.05, -.35, .35, 1.05]) for (let k = 0; k < 9; k++) { const p = out(mix(-7, 17, (k + .5) / 9), a, 2.1); on.shape(stitch, block(1.5, .3, .3, .08), p[0], p[1], p[2]); }
}

/** A round thing that thins toward its end, along its places; `rough`: how crooked its skin is. */
function tapered(line: readonly V3[], from: number, to: number, round = 7, rough = 0): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(line.map(p => new THREE.Vector3(...p))), many = (line.length - 1) * 4, g = new THREE.TubeGeometry(curve, many, 1, round), p = g.getAttribute('position'), n = g.getAttribute('normal'), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { const u = floor(i / (round + 1)) / many, a = i % (round + 1) / round * 2 * PI, thick = mix(from, to, u) * (1 + rough * (cloud(u * 12, cos(a) * 1.6, sin(a) * 1.6 + from) - .4)); curve.getPointAt(u, c); p.setXYZ(i, c.x + n.getX(i) * thick, c.y + n.getY(i) * thick, c.z + n.getZ(i) * thick); }
  g.computeVertexNormals();
  return g;
}
/** A whole alder, roots and all: its trunk through 0, its crown to -x. */
function alder(kit: Kit, on: Piece): Piece {
  const it = kit.joint(on), bark = worn(kit, 'bark', { head: 'varying vec3 vRest;', place: 'vRest = position;', tone: 'float b1 = fleshCloud(vRest * vec3(.35, 1.2, 1.2)), b2 = fleshCloud(vec3(vRest.x * 3.4, vRest.y * .9, vRest.z * .9 + 7.)); diffuseColor.rgb *= .5 + .75 * b1; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16, .17, .07), .55 * smoothstep(.5, .75, fleshCloud(vRest * .4 + 5.)) * smoothstep(-.4, .6, vNormal.y)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.24, .21, .16), .7 * smoothstep(.68, .8, b2));', normal: bump('.5 * fleshCloud(vRest * vec3(.8, 2.6, 2.6)) + .25 * fleshCloud(vRest * vec3(3.4, .9, .9))'), rough: 'roughnessFactor = .85;' }).material;
  const timber = (g: THREE.BufferGeometry, color: number): void => void it.add(new THREE.Mesh(plain(g, color, [-.6, .02, -.3]), bark));
  timber(tapered([[43, 1.2, -1], [36, .4, -.4], [28, -.4, .4], [12, .4, 0], [0, 0, 0], [-14, .6, .4], [-28, 3.4, -.6], [-42, 8, 1]], 4.6, 1.3, 20, .3), 0x857864);
  // Its roots, torn out, and what is left of the ground on them.
  for (let k = 0; k < 17; k++) {
    const a = k * 2.4 + .4 * chance(k, 9), l = 8 + 12 * chance(k, 1), y = cos(a), z = sin(a), w = .35 + .65 * chance(k, 2), bend = 5 * (chance(k, 4) - .5), at = (u: number): V3 => [41 + l * u * (1.1 - .5 * w), 1 + y * (1.6 + l * w * u) - 4.4 * u * u + bend * u * (1 - u) * 2, -1 + z * (1.6 + l * w * u) + bend * u * u];
    timber(tapered([at(0), at(.3), at(.62), at(1)], 1.7 - .7 * chance(k, 3), .12, 7, .5), 0x6a4a31);
    for (const [q, u] of [[1, .45], [2, .7]] as const) { const s = at(u), m = 4 + 4 * chance(k, 10 + q), b = a + (q === 1 ? 1.3 : -1.5); timber(tapered([s, [s[0] + m * .5, s[1] + cos(b) * m * .5, s[2] + sin(b) * m * .5], [s[0] + m * .8, s[1] + cos(b) * m - 1.4, s[2] + sin(b) * m]], .55, .06, 5), 0x5d3f29); }
  }
  for (let k = 0; k < 9; k++) it.shape(barkOf[0], flat(new THREE.IcosahedronGeometry(1.5 + 1.2 * chance(k, 8), 0)), 42.4 + 2.4 * sin(k * 3), 1 + 3.2 * cos(k * 2.1), -1 + 3.2 * sin(k * 2.1));
  const leafy = (from: V3, way: V3, long_: number, depth: number, seed: number): void => {
    const tip: V3 = [from[0] + way[0] * long_, from[1] + way[1] * long_, from[2] + way[2] * long_], mid: V3 = [mix(from[0], tip[0], .5), mix(from[1], tip[1], .5) + 1.2, mix(from[2], tip[2], .5)];
    it.shape(barkOf[0], tapered([from, mid, tip], .2 + .5 * depth, .12 + .1 * depth, 6), 0, 0, 0);
    if (depth > 0) for (let k = 0; k < 5; k++) { const u = .22 + .18 * k, a = seed * 1.7 + k * 2.3, at: V3 = [mix(from[0], tip[0], u), mix(from[1], tip[1], u) + 1, mix(from[2], tip[2], u)]; leafy(at, [way[0] * .5 + .5 * cos(a), way[1] * .45 + .6 * sin(a), way[2] * .45 + .55 * cos(a * 1.7)], long_ * .55, depth - 1, seed + k * 3 + 1); }
    else for (let k = 0; k < 6; k++) {
      // A round leaf, pleated and toothed.
      const u = .2 + .16 * k, h = new THREE.CircleGeometry(1, 11), q = h.getAttribute('position'), big = 1.9 + 1.2 * chance(seed, k);
      for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i); q.setXYZ(i, x * big * .82 * (i % 2 === 0 ? 1.06 : .95), (y + 1) * big, (.5 * abs(x) - .15 * (y + 1) ** 2) * big * .5); }
      h.rotateX(chance(seed, k + 9) * 2.4 - 1.6).rotateY(chance(seed, k + 19) * 6).rotateZ(chance(seed, k + 29) * 3 - 1.5);
      const back = h.clone(); back.setIndex([...back.index!.array].reverse()); h.computeVertexNormals(); back.computeVertexNormals();
      const at: V3 = [mix(from[0], tip[0], u), mix(from[1], tip[1], u), mix(from[2], tip[2], u)], c = LEAVES[floor(chance(seed, k + 3) * 4)]!; it.shape(c, h, ...at); it.shape(c, back, ...at);
    }
    if (depth === 0 && seed % 4 === 1) it.shape(cone, new THREE.SphereGeometry(1, 7, 6).scale(.8, 1.3, .8), tip[0], tip[1] - 1.6, tip[2]);
  };
  for (let k = 0; k < 11; k++) { const u = k / 10, a = k * 2.5; leafy([mix(-20, -41, u), mix(1.6, 7.6, u), 0], [-.7, .74 * cos(a) + .15, .74 * sin(a)], 17 - k * .5, 1, k * 13 + 1); }
  leafy([-42, 8, 1], [-.85, .5, .1], 12, 1, 171);
  // It sticks out over whoever stands beside it: the row makes room for three dogs, and not for a tree.
  const { finish } = it;
  it.finish = material => { finish.call(it, material); it.traverse(m => { if (m instanceof THREE.Mesh) m.getVertexPosition = (_i, v) => v.set(0, 0, 0); }); };
  return it;
}

export const corgi: Build = kit => {
  const who = kit.who % 3, way = WAYS[who]!, { mood } = kit, TURN = .82, bones = new Bones(kit, REST, BONES), { stage } = bones, geometry = skin(who);
  kit.turn(TURN);
  fur(kit, bones, geometry, `corgi ${who}`, { long: 2.5, layers: 7, deep: .42, mottle: .42, gleam: .3 });
  const coat_ = hairy(kit, { strands: 5, sways: .05, gleam: .35 });
  bones.hang(long(who), coat_.material);

  // Its face.
  const skull = bones.piece(SKULL), jaw = bones.piece(JAW), wetNose = wet(kit, 'nose', { pores: 5, fine: .1, shine: 1.6 }).material, snout = new THREE.Mesh(rested(plain(nosed(), 0x1a1514, [.1, .02, .4])), wetNose);
  skull.add(snout);
  const looks = kit.joint(skull, EYE[0] + .3, EYE[1], 0), asleep = kit.joint(skull, EYE[0] + .3, EYE[1], 0);
  const lids = sides.map(s => {
    const eye = kit.joint(looks, 0, 0, s * 5.5), closed = kit.joint(asleep, 0, 0, s * 5.5), hue = coat([0x9c5426, 0x5d3a1f, 0x1d1712][who]!, -.8, .02, -1);
    eye.scale.setScalar(.9); closed.scale.setScalar(.9);
    closed.rotation.y = s > 0 ? -1.02 : 1.02 - PI; closed.ball(hue, 0, 0, 0, 2.5, 2.2, 2.3); kit.line(closed, rim, [0, -.5, 2.3], 3.6, .22);
    eye.rotation.y = s > 0 ? -1.02 : 1.02 - PI;
    eye.ball(rim, 0, 0, 0, 2.5, 2.1, 2.1); eye.ball(iris, 0, 0, .5, 2.05, 1.9, 1.9); eye.ball(pupil, 0, 0, 1.72, .92, .96, .84); eye.ball(glint, -.55, .7, 2.3, .38, .36, .2); eye.ball(glint, .5, -.5, 2.34, .16, .16, .1);
    const lid = kit.joint(eye); lid.shape(hue, new THREE.SphereGeometry(2.55, 16, 9, 0, 2 * PI, 0, PI / 2), 0, 0, 0); lid.shape(rim, new THREE.TorusGeometry(2.5, .2, 6, 18).rotateX(PI / 2), 0, 0, 0);
    return lid;
  });
  kit.lids(looks, asleep);
  const lick = kit.joint(jaw, -42, 44.6, 0);
  lick.shape(tongue, new THREE.SphereGeometry(1, 18, 12).scale(9, .8, 2.7), -4, .5, 0); const drip = kit.joint(lick, -11.6, .4, 0); drip.shape(tongue, tongued(), -.4, 0, 0); lick.shape(groove, new THREE.SphereGeometry(1, 8, 8).scale(8, .3, .24), -4, 1.24, 0);
  for (const s of sides) { jaw.tuft(ivory, -50.6, 45.8, s * 1.9, .55, 3, 0); skull.tuft(ivory, -49.6, 45, s * 2.6, .62, 3.6, PI); for (let k = 0; k < 4; k++) { jaw.tuft(ivory, -47.4 + k * 2.2, 45.5 + k * .1, s * (2.5 + k * .24), .5, 1.7, 0); skull.tuft(ivory, -46.4 + k * 2.2, 45.3, s * (3 + k * .3), .5, 1.6, PI); } for (let k = 0; k < 5; k++) skull.cord(coat(0xd9cfbd, 0, .04), .045, [-51, 48.8 - k * .6, s * 4.6], [-51 + k * 1.2, 48.8 - k * .8, s * 8], [-49.6 + k * 2, 48 - k * 1.1, s * 11]); }
  // Its claws.
  for (const [n, x, z] of [[11, -19, 11.7], [14, -19, -11.7], [17, 35.6, 12], [20, 35.6, -12]] as const) { const foot = bones.piece(n); for (const k of [-1.5, -.5, .5, 1.5]) foot.shape(nail, new THREE.ConeGeometry(.95, 4.4, 9).rotateZ(PI / 2 + .5), x - 13.4 + abs(k) * 1.1, 2.1, z + k * 3.7); }
  const cloth = worn(kit, 'canvas', { both: true, head: 'attribute vec4 rest; varying vec3 vRest; varying vec2 vCloth;', place: 'vRest = position; vCloth = rest.xy;', tone: 'float rag = fleshCloud(vec3(vCloth * vec2(5., 6.), 2.)) * .62 + fleshCloud(vec3(vCloth * vec2(22., 26.), 5.)) * .26 + fleshCloud(vec3(vCloth.x * 120., vCloth.y * 14., 8.)) * .12, holed = length((vCloth - vec2(.64, .47)) / vec2(.15, .24)) - .55 - .9 * rag; if (abs(vCloth.y) > 1.02 - .62 * smoothstep(.45, .75, rag) || holed < 0. || abs(vCloth.x - .5) > .475) discard; diffuseColor.rgb *= mix(.55, 1., smoothstep(0., .25, holed)); diffuseColor.rgb *= (.8 + .3 * fleshCloud(vRest * .5) + .24 * (fleshCloud(vRest * 2.6) - .5)) * (1. + .16 * sin(vRest.x * 11.) * sin(vRest.z * 11. + vRest.y * 11.) * (1. - smoothstep(.1, .5, fwidth(vRest.x * 11.))));', rough: 'roughnessFactor = .97;' }).material;
  harness(bones.piece(CHEST), cloth);
  const end = kit.joint(bones.piece(CHEST), 14, 26, 17); strap(end, band, [[0, 0, 0], [.3, -4, .9], [-.5, -8, 1.1], [.6, -12, .3], [2.2, -14.6, 1]], 3.2, .6, [0, -6, -20]);
  const tree = who === 0 ? alder(kit, bones.piece(SKULL)) : null;
  kit.face(kit.joint(stage));
  kit.reaches(-52);

  const clock = new Clock(), hangs = new Spring(), flap = new Spring(), own = who * 2.3 + 1;
  let was = 0, wasAcross = 0, going = 0, into: number | null = null, blowN = 1, phase = 0;
  kit.move((raw, attack, hit) => {
    const time = clock.at(raw), dt = max(0, min(.1, time - was)), t = time + own; was = time;
    const first = kit.stands('braced', raw), second = kit.stands('braced_2', raw), third = kit.stands('braced_3', raw), penned = kit.stands('penned', raw) * (1 - mood.down), shoves = kit.stands('shoves', raw) * (1 - mood.down), sleeps = kit.stands('sleeps', raw), down = mood.down;
    const [w1, w2, w3] = [kit.wears('braced', raw), kit.wears('braced_2', raw), kit.wears('braced_3', raw)]; if (max(w1, w2, w3) > .2) blowN = w3 > max(w1, w2) ? 3 : w2 > w1 ? 2 : 1;
    const blow = min(1, max(0, attack)) * (1 - min(1, 3 * shoves)), flees = max(0, mood.flees), out = max(0, -mood.flees), lens = lensOf(kit, TURN, raw), ready = max(first, second, third);
    // After what was thrown, there and back: its legs go as fast as it does.
    const speed = dt > 0 ? (mood.across - wasAcross) / dt : 0; wasAcross = mood.across; going += ((abs(speed) > .25 ? 1 : 0) - going) * min(1, dt * 16);
    const fetches = going, backs = speed > 0 ? 1 : 0, runs = max(flees, out, fetches);
    phase += dt * (runs > 0 ? 17 : 0);

    // Left to itself it pants, wags, and now and then holds its head to one side, for something about this is not right.
    const lap = ((t + who * 1.7) % 8.6) / 8.6, wonders = smooth(lap, .3, .35) * (1 - smooth(lap, .56, .62)), other = smooth(lap, .72, .76) * (1 - smooth(lap, .9, .95)), pants = sin(t * 13), breath = sin(t * 6.5), quiet = 1 - max(wonders, other);
    const wag = sin(t * (ready > .2 ? 17 : 11)) * (ready > .2 ? 1 : .75) * (1 - down) * (1 - sleeps), flaps: readonly [number, number] = [flap.to((runs > 0 ? .5 + .3 * sin(phase + 1) : 0) + .5 * blow, dt, 16, .6), flap.now + (runs > 0 ? .16 * sin(phase) : 0)];
    const holds = tree !== null ? .3 : 0, gape = (o: number): number => max(holds, o);
    const jawsAt = gape(.2 * quiet + .05 * pants * quiet);
    let so = tailed(headed(moved(way.stands, { withers: [0, .35 * breath, 0], loin: [0, .3 * breath, 0], nape: [0, .5 * breath, 0] }), { nods: .02 + .02 * breath - .05 * wonders, turns: .16 + .3 * wonders - .25 * other, tilts: .4 * wonders - .38 * other, jaw: jawsAt, ears: .06 * pants * quiet * .4 }, flaps), 1.05, wag);
    const to = (goal: Stand<P>, head: Head, tail: number, k: number): void => { if (k > 0) so = between(so, tailed(headed(goal, head, flaps), tail, wag), k); };
    const q = sin(t * 17) * .5;
    // The third of them barks at him as it waits.
    const barks = who === 2 ? max(0, sin(t * 2.2)) ** 12 : 0;
    to(moved(way.crouches, { hip: [0, q, 1.6 * q], nape: [2 * barks, q + 1.4 * barks, 0] }), { ...way.crouched, nods: (way.crouched.nods ?? 0) + .2 * barks, jaw: gape(.3 + .06 * pants + .24 * barks) }, 1.1 + .2 * (who - 1), first);
    to(way.stands, { ...way.looks, jaw: gape(.32 + .06 * pants), ears: .16 }, 1.25, second);
    to(moved(BOWS, { hip: [0, .8 * q, 2.6 * wag], loin: [0, .4 * q, 1.4 * wag] }), { ...way.bowed, jaw: gape(.34 + .06 * pants) }, 1.35, third);
    if (blow > 0) {
      if (blowN === 1) to(JUMPS, { nods: .1, turns: .1, jaw: gape(.42), ears: .3 }, .4, blow);
      else if (blowN === 2) to(moved(STANDS, { hip: [0, 0, 13 * sin(blow * PI * 2.4)], loin: [0, 0, 5 * sin(blow * PI * 2.4)], dock: [0, 0, 18 * sin(blow * PI * 2.4)], thN: [0, 0, 10 * sin(blow * PI * 2.4)], thF: [0, 0, 10 * sin(blow * PI * 2.4)] }), { nods: .1, turns: -1.3, jaw: gape(.4), ears: .2 }, 1.2, blow);
      else to(SITS, { nods: .16, turns: .35, tilts: .16, jaw: gape(.36), ears: 0 }, .3, blow);
    }
    to(moved(LIES, { loin: [0, .5 * breath, 0], withers: [0, .4 * breath, 0] }), { nods: -.12, turns: .45, tilts: .12 + .25 * wonders, jaw: .16 * quiet + .04 * pants * quiet, ears: .15 }, .2, penned);
    const h = heave(raw * 1000);
    to(shifted<P>(PUSHES, [-6 * h, 1.4 * h, 0], ['hip', 'loin', 'withers', 'nape', 'shN', 'shF', 'thN', 'thF', 'dock']), { nods: -.42 - .06 * h, turns: .06, jaw: 0, ears: .75 }, .7, shoves);
    to(moved(SITS, { nape: [0, .4 * breath, 0] }), { nods: -.02, turns: .8, tilts: .42, jaw: 0, ears: 0 }, -.2, down);
    const run = gallops(phase);
    to(run, { nods: .08 - .06 * cos(phase), turns: 0, jaw: gape(.34), ears: .55 }, .5, runs);
    to(TURNED(t * (1 + .2 * who)), way.rolls < 0 ? { nods: -.3, turns: -.1, tilts: 0, jaw: .1, ears: .5 } : { nods: -.12 + .2 * (who - 1) * .5, turns: who === 2 ? -.3 : .3, tilts: 0, jaw: .24, ears: 1.15 }, .1 + .5 * who, sleeps);
    // Struck, it sneezes.
    to(moved(CROUCHES, { withers: [2, -9, 0], nape: [-3, -15, 0], shN: [0, -6, 0], shF: [0, -6, 0] }), { nods: -.5, turns: .1, tilts: .2 * sin(time * 30), jaw: gape(.26), ears: .9 }, .2, hit * (1 - sleeps));
    if (lens > 0) to(STANDS, { nods: .02, turns: .75, tilts: .34 * sin(t * .9), jaw: jawsAt, ears: 0 }, 1, lens * (1 - ready) * (1 - blow) * (1 - penned) * (1 - shoves));
    // In the cage it goes round three times first, and then it is down.
    if (penned < .02) into = null; else into ??= time;
    const rounds = into === null || time === 0 ? 0 : 1 - smooth(time - into, 0, 2.3), pads = sin(t * 12), lifts = cos(t * 12);
    if (rounds > .001) so = between(so, tailed(headed(legged(STANDS, { aN: [-30 + 5 * pads, 4 * max(0, lifts), 13], aF: [-26 - 5 * pads, 4 * max(0, -lifts), -13], hN: [24 - 5 * pads, 4 * max(0, -lifts), 13], hF: [30 + 5 * pads, 4 * max(0, lifts), -13] }), { nods: -.3, turns: .5, jaw: .1 }, flaps), .8, wag), smooth(rounds, 0, .2) * penned);
    bones.stand(so, n => (n < 2 ? 1 + .012 * breath : 1));
    const leapt = blowN === 3 ? 26 * sin(min(1, blow) * PI) * (blow < 1 ? 1 : 0) : 0;
    const yaw = (TURN + way.yaw * (1 - blow) * (1 - max(runs, rounds, shoves)) + 2.1 * second * (1 - blow) + (blowN === 2 ? (2.1 + .5 * sin(blow * PI * 2.4)) * blow : 0) - .2 * (blowN === 3 ? blow : 0)) * (1 - lens * .4) + rounds * 6 * PI * penned + max(out, fetches * backs) * (PI - 1.1);
    bones.steady(yaw * (1 - sleeps) + .3 * sleeps, .1);
    // On its back.
    if (sleeps > 0) stage.quaternion.multiply(ROLL.setFromAxisAngle(ALONG, PI * way.rolls * sleeps));
    stage.position.set(0, (way.rolls < 0 ? 30 : 54) * sleeps + leapt + runs * 3 * abs(sin(phase)), 0);
    const panting = quiet * (1 - sleeps) * (1 - shoves) * (1 - down);
    lick.scale.set(1 + .14 * pants * panting, 1, 1); lick.visible = tree === null || !tree.visible; drip.visible = sleeps < .5; drip.rotation.z = -.3 - .16 * pants * panting + .5 * runs; drip.scale.y = mix(.18, 1, max(panting * smooth(quiet, .5, 1), runs, ready, blow, sleeps)) * (penned > .5 ? .5 : 1);
    const blink = max(0, sin(t * 1.24 + who)) ** 90, shuts = min(1, max(blink, 1.3 * hit, sleeps, .55 * penned * (1 - wonders), shoves * .7) - .5 * max(0, mood.eyes - 1));
    for (const lid of lids) lid.rotation.x = mix(-.72, .5, max(0, shuts));
    end.rotation.z = .1 * hangs.to(-speed * 2 + 3 * hit + .5 * sin(t * 1.4) + 6 * flees - 6 * out, dt, 8, .75); end.rotation.x = -.16;
    if (tree !== null) { const there = shown(tree, max(penned, shoves, sleeps, down) < .4); if (there) { tree.scale.setScalar(.8); tree.position.set(-47.6, 44.4, 0); tree.rotation.set(0, -.86, .05 + .03 * sin(t * 2), 'YXZ'); } }
    coat_.uniforms['hairTime']!.value = t; coat_.uniforms['hairWind']!.value = .05 * sin(t * 1.3) + .3 * runs * 1; coat_.uniforms['hairRises']!.value = .12 * hit + .05 * ready;
  });
};
const ALONG = new THREE.Vector3(1, 0, 0), ROLL = new THREE.Quaternion();
/** What hangs of its tongue: narrow where it comes over its teeth, broad and curled at its end, a furrow down its middle. */
function tongued(): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 28, 20), p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], down = .5 - .5 * y, wide = 2.1 + 1 * smooth(down, 0, .7); p.setXYZ(i, x * .62 + .34 * exp(-((z / .16) ** 2)) * (x < 0 ? 1 : 0) + .5 * z * z - 1.5 * down * down, -7.6 * down + .9, z * wide); }
  g.computeVertexNormals();
  return g;
}
/** Its nose, broad and square with two holes in it. */
function nosed(): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 26, 20), p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) { let [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]; const hole = exp(-(((abs(z) - .52) / .24) ** 2) - ((y + .05) / .3) ** 2) * max(0, -x), slit = exp(-((z / .1) ** 2)) * max(0, -x) * max(0, -y + .3); x += .42 * hole + .2 * slit; y *= 1 - .12 * abs(z); p.setXYZ(i, -57 + x * 2.9, 50.8 + y * 2.7, z * 3.7); }
  g.computeVertexNormals();
  return g;
}
/** Gives a shape the places the wet skin's shader asks for. */
const rested = (g: THREE.BufferGeometry): THREE.BufferGeometry => { const p = g.getAttribute('position'), r = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) r.set([p.getX(i), p.getY(i), p.getZ(i), 1], i * 4); return g.setAttribute('rest', new THREE.BufferAttribute(r, 4)); };
