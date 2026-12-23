// The hours the fights are fought at, by name: what the act's sky and skyline look like then, and the light on the spot
// itself. The act keeps its own sky (skin/sky.ts); an hour only turns it up or down and leans it a little.

import type { XYZ } from './spot.ts';

export type Hour = {
  /** What the sky is multiplied by: 1 is the act's own. */
  readonly sky: XYZ;
  /** How much of its light the far skyline keeps. */
  readonly far: number;
  /** The light from behind that edges everything on the spot: the act's own is its rose, its white or its noon. */
  readonly rim?: XYZ;
  /** The pools of light in the smoke behind Scuff and behind the foes: they stand out against them, so never bright. */
  readonly haze: { readonly her: XYZ; readonly them: XYZ };
  /** What comes down. */
  readonly falls: 'ash' | 'rain' | 'embers' | 'nothing';
};

export const HOURS: Readonly<Record<string, Hour>> = {
  // High over the smoke, the last red going out of the sky and the wind getting up.
  'windy-dusk': { sky: [.74, .72, .92], far: .8, rim: [1, .3, .5], haze: { her: [.22, .34, .56], them: [.17, .23, .42] }, falls: 'ash' },
  // Before dawn, a gale, and the only light is what burns under the road.
  'high-wind': { sky: [.8, .78, .86], far: .72, rim: [1, .46, .17], haze: { her: [.25, .36, .5], them: [.15, .22, .32] }, falls: 'embers' },
  // Indoors, the great lamps off: the footlights of one cart, and the rest of the room looking at it.
  'footlights': { sky: [.62, .66, .84], far: .66, rim: [1, .7, .36], haze: { her: [.42, .31, .25], them: [.17, .24, .4] }, falls: 'nothing' },
  // The same with half the shells gone red.
  'footlights-red': { sky: [.56, .54, .74], far: .58, rim: [1, .42, .26], haze: { her: [.42, .22, .2], them: [.2, .2, .36] }, falls: 'nothing' },
};
/** An hour nobody has named: the act's own light. */
export const PLAIN: Hour = { sky: [1, 1, 1], far: 1, haze: { her: [.27, .42, .62], them: [.32, .4, .64] }, falls: 'ash' };
