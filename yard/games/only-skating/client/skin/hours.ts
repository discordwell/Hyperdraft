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
  // Act 1, the city. The stair, at three hours: cold rain and no light yet; the first of it, thin and pink; and the last.
  'rain-before-day': { sky: [.4, .52, .86], far: .6, rim: [.62, .6, 1], haze: { her: [.2, .32, .52], them: [.16, .24, .42] }, falls: 'rain' },
  'first-light': { sky: [1.12, 1.02, .94], far: 1, rim: [1, .7, .5], haze: { her: [.36, .4, .54], them: [.36, .33, .46] }, falls: 'nothing' },
  'late-dusk': { sky: [.86, .52, .6], far: .74, rim: [1, .36, .24], haze: { her: [.28, .3, .5], them: [.28, .2, .36] }, falls: 'ash' },
  // The saint's foot: evening through the smoke of a thousand candles; and at night they are all the light there is.
  'candle-smoke': { sky: [.8, .6, .74], far: .72, rim: [1, .56, .3], haze: { her: [.34, .32, .44], them: [.3, .27, .4] }, falls: 'ash' },
  'candles-only': { sky: [.2, .23, .42], far: .4, rim: [1, .6, .26], haze: { her: [.26, .27, .38], them: [.2, .2, .32] }, falls: 'nothing' },
  // The Wrights' hall: oil lamps, and the red sky through the one round window.
  'oil-lamps': { sky: [1.1, .8, .84], far: .5, rim: [1, .5, .24], haze: { her: [.26, .3, .42], them: [.22, .22, .31] }, falls: 'nothing' },
  'oil-lamps-low': { sky: [.46, .5, .92], far: .36, rim: [1, .56, .2], haze: { her: [.22, .27, .44], them: [.18, .2, .3] }, falls: 'nothing' },
  // Under one sulphur lamp, in the drizzle.
  'street-light-drizzle': { sky: [.5, .46, .74], far: .6, rim: [1, .78, .3], haze: { her: [.28, .31, .38], them: [.2, .22, .34] }, falls: 'rain' },
};
/** An hour nobody has named: the act's own light. */
export const PLAIN: Hour = { sky: [1, 1, 1], far: 1, haze: { her: [.27, .42, .62], them: [.32, .4, .64] }, falls: 'ash' };
