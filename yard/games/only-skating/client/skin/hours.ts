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

  // ---- Act 3, the lord's dome: what each hall is lit by.
  // Through the glass of the dome before anybody is let in.
  'white-morning': { sky: [1.55, 1.6, 1.3], far: 1.15, rim: [.7, .86, 1], haze: { her: [.42, .5, .58], them: [.3, .4, .52] }, falls: 'nothing' },
  // The lights are off, and somebody has left one on at the far end.
  'one-spot': { sky: [.3, .34, .5], far: .4, rim: [1, .72, .4], haze: { her: [.13, .2, .33], them: [.1, .16, .29] }, falls: 'nothing' },
  // Straight down through the glass, with nothing between it and the stone.
  'hard-noon': { sky: [1.35, 2.25, 1.95], far: 1.1, rim: [.86, .95, 1], haze: { her: [.34, .5, .6], them: [.24, .38, .5] }, falls: 'nothing' },
  // They are putting the chains across the doors.
  'closing-time': { sky: [1.15, .8, 1.1], far: .6, rim: [1, .56, .4], haze: { her: [.36, .3, .46], them: [.27, .22, .4] }, falls: 'nothing' },
  // The last of the sun, along the ground.
  'long-shadow': { sky: [2.1, 1, .62], far: .62, rim: [1, .56, .24], haze: { her: [.42, .32, .34], them: [.36, .24, .3] }, falls: 'nothing' },
  // One lamp over one thing, and the rest of the hall in the dark round it.
  'gallery-lamp': { sky: [.42, .62, .62], far: .5, rim: [1, .82, .5], haze: { her: [.2, .3, .42], them: [.16, .25, .36] }, falls: 'nothing' },
  // The house lights are down, and the whole of the light is what the red cloth gives back.
  'house-lights-down': { sky: [.4, .3, .36], far: .4, rim: [1, .5, .3], haze: { her: [.34, .2, .24], them: [.3, .13, .17] }, falls: 'nothing' },
  // A row of small brass lamps, each on a picture; and on the evening of the sale.
  'picture-lights': { sky: [.5, .6, .5], far: .4, rim: [1, .78, .42], haze: { her: [.42, .36, .24], them: [.13, .27, .27] }, falls: 'nothing' },
  'sale-lights': { sky: [.5, .4, .4], far: .4, rim: [1, .66, .4], haze: { her: [.42, .28, .22], them: [.3, .17, .22] }, falls: 'nothing' },
  // A roof window nobody has washed, on a day with no weather.
  'grey-skylight': { sky: [.7, .8, .7], far: .4, rim: [.72, .82, .86], haze: { her: [.34, .39, .42], them: [.2, .24, .27] }, falls: 'nothing' },
  // Tubes that hum, and make everybody look as they will.
  'strip-light': { sky: [.55, .95, .62], far: .5, rim: [.76, 1, .8], haze: { her: [.3, .42, .36], them: [.2, .31, .28] }, falls: 'nothing' },
  // A cold lamp behind the thing, and nothing on this side of it.
  'cold-behind': { sky: [.42, 1.02, 1.02], far: .55, rim: [.55, .86, 1], haze: { her: [.22, .42, .52], them: [.15, .3, .4] }, falls: 'nothing' },
  // One bulb on a wire.
  'bare-bulb': { sky: [.4, .4, .4], far: .4, rim: [1, .78, .4], haze: { her: [.44, .36, .2], them: [.3, .25, .17] }, falls: 'nothing' },
};
/** An hour nobody has named: the act's own light. */
export const PLAIN: Hour = { sky: [1, 1, 1], far: 1, haze: { her: [.27, .42, .62], them: [.32, .4, .64] }, falls: 'ash' };
