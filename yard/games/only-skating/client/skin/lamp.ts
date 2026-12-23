import { keyed } from '../../../../packages/shell/src/cinema/keyed.ts';

/**
 * The light of a fight: a warm lamp up on her side and in front, the rose of the burning sky as a thin edge from behind
 * right, a cold one from behind left, and little anywhere else. The places' paint takes the same lamp (materials.ts, `LAMP`).
 */
export const LAMP = keyed({
  key: { color: 0xfff0dc, power: 3.7, from: [-3.6, 4.6, 4.4] },
  edges: [
    { color: 0xff4f9e, power: 6.5, from: [1.7, 1.5, -6.2] },
    { color: 0x9cc8ff, power: 1.7, from: [-4.4, 2.2, -3.2] },
  ],
  sky: { above: 0x8fa9d6, below: 0x33262b, power: .55 },
  // A big cool window to the upper left, a small rose one behind right, a warm floor.
  room: {
    walls: 0x1b2230, power: .5,
    windows: [
      { color: 0xdfeaff, power: 7, from: [-7, 7, 6], wide: 7, high: 5 },
      { color: 0xffe2bd, power: 3.2, from: [-2, 9, 2], wide: 5, high: 3 },
      { color: 0xff5aa6, power: 6, from: [9, 3, -5], wide: 2.2, high: 8 },
      { color: 0x7fb0ff, power: 2.4, from: [-9, 2, -5], wide: 2, high: 8 },
      { color: 0x6b5140, power: 1, from: [0, -8, 0], wide: 18, high: 18 },
      { color: 0xc8d8ff, power: 1.6, from: [4, 2, 9], wide: 1.2, high: 7 },
    ],
  },
  exposure: 1.08, glow: .34, widest: 3456,
});
