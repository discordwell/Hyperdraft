import type { Pt } from '../materials.ts';
import { sculpt } from '../sculpt.ts';
import { ease, flesh, once } from './kit.ts';

/** What the undercity has of people: arms, hands and feet, worn by things that are not people. */

/** An arm in two halves, and a hand that stands on the ground: its wrist up at the origin, its fingers spread along +z. */
export const upperArm = once(() => sculpt({ k: 5, of: [{ a: [0, 0, 0], b: [0, 27, 0], ra: 5.2, rb: 3.9 }, { at: [.8, 11, 1.2], r: [4.6, 8, 4.8] }] }, { cell: 1.25, shade: 5 }));
export const foreArm = once(() => sculpt({ k: 5, of: [{ a: [0, 0, 0], b: [0, 27, 0], ra: 4.3, rb: 2.9 }, { at: [.6, 7, -.8], r: [4.4, 8, 4.3] }] }, { cell: 1.2, shade: 5, carve: (x, y, z) => Math.max(0, Math.sin(Math.atan2(x, z)*5))*.3*ease(12, 24, y) }));
export const sleeve = once(() => sculpt({ k: 4, of: [{ a: [0, -1, 0], b: [0, 24, 0], ra: 6.6, rb: 6.1 }, { a: [0, 23, 0], b: [0, 26, 0], ra: 6.9, rb: 6.6 }] }, { cell: 1.3, shade: 5, carve: (x, y, z) => Math.sin(y*.75+Math.atan2(x, z)*2)*.55 }));
const FINGERS: readonly (readonly [Pt, Pt, Pt, number])[] = [
  [[-4.4, 4.4, 5], [-7.6, 6.6, 10], [-9.8, 1.5, 14.6], 1.75], [[-1.6, 4.9, 6], [-2.6, 7.6, 12.4], [-3.4, 1.5, 18.4], 1.9],
  [[1.6, 4.9, 6], [2.7, 7.4, 12.2], [3.6, 1.5, 17.6], 1.85], [[4.4, 4.3, 5], [7.2, 6.2, 9.6], [9.2, 1.4, 13.6], 1.6],
];
export const hand = once(() => sculpt({ k: 3, of: [
  { a: [0, 11, -3], b: [0, 5, 0], ra: 3.1, rb: 4 }, { at: [0, 4.4, 2], r: [6.2, 3.3, 5.6] },
  { k: .5, of: FINGERS.map(([a, b, c, r]) => ({ k: 1.2, of: [{ a, b, ra: r+.35, rb: r }, { a: b, b: c, ra: r+.1, rb: r*.72 }] })) },
  { k: 1.2, of: [{ a: [-4.4, 4, 0], b: [-9.6, 4.2, 2.6], ra: 2.3, rb: 1.9 }, { a: [-9.6, 4.2, 2.6], b: [-13, 1.5, 6], ra: 1.9, rb: 1.35 }] },
] }, { cell: .95, shade: 4.5 }));
/** Whoever they were. Their knuckles are red. */
export const SKINS = [[0xd9a184, 0x5b1a22], [0x8a5236, 0x260c12], [0xb7bd93, 0x3a3320]].map(([dye, deep]) => once(() => flesh({ dye: dye!, deep: deep!, wet: .6,
  mark: `dye*=.78+.45*texture2D(grit,Q.xy*.03+Q.z*.024).r; dye=mix(dye,vec3(.62,.2,.2),smoothstep(5.6,7.6,Q.y)*smoothstep(8.,12.,Q.z)*.5);` })));
/**
 * A hand that points, up or at somebody: a fist with its first finger up, seen from the side of the thumb. The finger stands at the
 * fist's own edge and the other three are folded beside it, in steps going down, with the thumb across them.
 */
export const pointing = once(() => sculpt({ k: 2.6, of: [
  { at: [2.4, -1.6, -.6], r: [5.2, 5.4, 3.2] },
  { a: [2, -8, -1], b: [2.2, -3, -.8], ra: 3.1, rb: 3.6 },
  { k: .7, of: [
    { k: 1.4, of: [{ a: [-2.2, 1, 0], b: [-2.3, 10, .7], ra: 2.05, rb: 1.8 }, { a: [-2.3, 10, .7], b: [-2, 19.5, .2], ra: 1.8, rb: 1.45 }] },
    { a: [1.5, 2.6, .4], b: [1.7, -.6, 3.4], ra: 2, rb: 1.75 },
    { a: [4.7, 1.5, .1], b: [4.8, -1.6, 3], ra: 1.95, rb: 1.65 },
    { a: [7.4, -.2, -.4], b: [7.3, -3, 2.3], ra: 1.7, rb: 1.45 },
  ] },
  { k: 1.2, of: [{ a: [-2.6, -5, 1.2], b: [-1.6, -2.6, 4.2], ra: 1.95, rb: 1.75 }, { a: [-1.6, -2.6, 4.2], b: [3.4, -2.2, 5.2], ra: 1.75, rb: 1.4 }] },
] }, { cell: .95, shade: 4.5, carve: (x, y, z) => Math.sin(Math.atan2(x,z)*7+y*.3)*.14 }));

/** A fist round something upright: a candlestick, a pole. The thing goes through the origin, along y; the wrist is at -z. */
export const holding = once(() => sculpt({ k: 2.6, of: [
  { at: [0, 0, -3.4], r: [3.6, 5.4, 3.2] }, { a: [0, -2, -8], b: [0, -.5, -3], ra: 2.9, rb: 3.4 },
  { k: .6, of: [3.6, 1.2, -1.2, -3.5].map((y, i) => ({ k: 1.3, of: [
    { a: [2.6, y, -2.6] as Pt, b: [3.4, y, 1.4] as Pt, ra: 1.7-.1*i, rb: 1.6-.1*i }, { a: [3.4, y, 1.4] as Pt, b: [-1, y-.2, 3.2] as Pt, ra: 1.6-.1*i, rb: 1.25-.1*i },
  ] })) },
  { k: 1.2, of: [{ a: [-2.8, 1.4, -2.6], b: [-3.2, 3.6, 1.2], ra: 1.8, rb: 1.6 }, { a: [-3.2, 3.6, 1.2], b: [-.4, 4.6, 3.4], ra: 1.6, rb: 1.2 }] },
] }, { cell: .9, shade: 4 }));
/** A bare foot, its ankle over the origin, its toes along +z. */
export const foot = once(() => sculpt({ k: 3, of: [
  { a: [0, 9, -1], b: [0, 4, -1], ra: 2.7, rb: 3.2 }, { at: [0, 2.9, -2.6], r: [3.1, 3, 3.4] }, { a: [.3, 3.6, 0], b: [0, 2.2, 7.4], ra: 3, rb: 2.7 }, { at: [-.2, 1.9, 7.6], r: [4.4, 2, 2.6] },
  { k: .4, of: [[-3.4, 11.6, 1.75], [-1, 12, 1.25], [1, 11.5, 1.15], [2.8, 10.7, 1.05], [4.4, 9.6, .95]].map(([x, z, r]) => ({ a: [x!*.9, 1.7, 8.4] as Pt, b: [x!, r!, z!] as Pt, ra: r!*.9, rb: r! })) },
] }, { cell: .9, shade: 4, cut: (_x, y) => .15-y }));
/** A shin and a knee, up along y. */
export const shin = once(() => sculpt({ k: 3, of: [{ a: [0, 0, 0], b: [0, 20, 0], ra: 2.6, rb: 3 }, { at: [0, 13, -1.4], r: [3, 6, 3] }, { at: [0, 20, .8], r: [3.6, 3.2, 3.6] }] }, { cell: 1.05, shade: 4 }));
