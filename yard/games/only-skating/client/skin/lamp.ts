import { keyed, type Lighting } from '../../../../packages/shell/src/cinema/keyed.ts';
import { spotOf, spotOfPlate } from '../spots.ts';
import { HOURS } from './hours.ts';
import { paintsHere } from './sets.ts';
import type { XYZ } from './spot.ts';

/**
 * The light of a fight: a warm lamp up on her side and in front, the rose of the burning sky as a thin edge from behind
 * right, a cold one from behind left, and little anywhere else. The places' paint takes the same lamp (materials.ts, `LAMP`).
 */
const lamp = (rose: XYZ, color = 0xff4f9e, shine = 0xff5aa6, glow = .34): Lighting => keyed({
  key: { color: 0xfff3e4, power: 3.6, from: [-3.6, 4.6, 4.4] },
  edges: [
    { color, power: 6.5, from: rose },
    { color: 0x9cc8ff, power: 1.7, from: [-4.4, 2.2, -3.2] },
  ],
  sky: { above: 0x8fa9d6, below: 0x33262b, power: .8 },
  // A big cool window to the upper left, a small rose one behind right, a warm floor.
  room: {
    walls: 0x1b2230, power: .5,
    windows: [
      { color: 0xdfeaff, power: 7, from: [-7, 7, 6], wide: 7, high: 5 },
      { color: 0xffe2bd, power: 3.2, from: [-2, 9, 2], wide: 5, high: 3 },
      { color: shine, power: 6, from: [9, 3, -5], wide: 2.2, high: 8 },
      { color: 0x7fb0ff, power: 2.4, from: [-9, 2, -5], wide: 2, high: 8 },
      { color: 0x6b5140, power: 1, from: [0, -8, 0], wide: 18, high: 18 },
      { color: 0xc8d8ff, power: 1.6, from: [4, 2, 9], wide: 1.2, high: 7 },
    ],
  },
  exposure: 1.08, glow, widest: 3456,
});

/** Where the rose stands behind them: low and far, so that it draws a thin edge down one side of each and no more. */
const ROSE: XYZ = [1.7, 1.5, -6.2], LAMP = lamp(ROSE);
/** What a thing that is built stands in beside painted ones: a warm edge and no rose, and nothing behind it. */
const AMONG_PAINTED = lamp(ROSE, 0xffb070, 0xffb070, 0);
/** The lamp of a fight's place: an hour whose own ground swallows that edge has it from elsewhere, one with a fire of its own has it in that colour (hours.ts `rose`, `burns`). */
export function lampAt(backdrop: string): Lighting {
  const spot = spotOfPlate(backdrop);
  if (spot !== null && paintsHere(spot)?.world) return AMONG_PAINTED;
  const hour = spot === null ? undefined : HOURS[spotOf(spot).hour];
  return hour?.rose === undefined && hour?.burns === undefined ? LAMP : lamp(hour.rose ?? ROSE, hour.burns, hour.burns);
}
