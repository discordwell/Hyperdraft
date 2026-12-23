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
  /** No Man's Land only: whether its flares and its searchlight are up. */
  readonly flares?: false;
};

export const HOURS: Readonly<Record<string, Hour>> = {
  // ---- No Man's Land. Its flares are the act's; where the hour says so they are out.
  // Raining since before it got light.
  'rain-first-light': { sky: [.84, .98, .98], far: .82, rim: [.95, .62, .36], haze: { her: [.2, .26, .3], them: [.26, .38, .46] }, falls: 'rain', flares: false },
  // The light goes green before it goes.
  'sick-dusk': { sky: [.86, 1.0, .64], far: .74, rim: [.72, 1, .24], haze: { her: [.3, .42, .24], them: [.24, .36, .2] }, falls: 'ash', flares: false },
  'sick-dusk-late': { sky: [.54, .7, .52], far: .6, rim: [.72, 1, .24], haze: { her: [.24, .36, .26], them: [.2, .32, .22] }, falls: 'ash', flares: false },
  // Everything they have, all at once.
  'flares': { sky: [1.06, 1.06, 1.12], far: .9, rim: [.86, .95, 1], haze: { her: [.27, .42, .62], them: [.24, .3, .42] }, falls: 'ash' },
  // They have run out of them, and the toll-keepers' lamps are what there is.
  'flares-out': { sky: [.42, .46, .66], far: .5, rim: [1, .6, .22], haze: { her: [.24, .3, .44], them: [.22, .24, .36] }, falls: 'ash', flares: false },
  // High over the front with the wind up: what warmth there is comes from under.
  'high-wind': { sky: [.8, .78, .86], far: .72, rim: [1, .46, .17], haze: { her: [.25, .36, .5], them: [.15, .22, .32] }, falls: 'embers' },
  // A noon nobody has seen the sun at: white, flat, and paper coming down in it.
  'sunless-noon': { sky: [1.7, 1.6, 1.36], far: .8, rim: [.95, .9, .74], haze: { her: [.36, .4, .4], them: [.34, .38, .38] }, falls: 'ash', flares: false },
  'sunless-evening': { sky: [.62, .5, .62], far: .5, rim: [1, .56, .3], haze: { her: [.3, .3, .38], them: [.24, .22, .3] }, falls: 'ash', flares: false },
  // Night, and what light there is comes up out of a hole.
  'searchlight-under': { sky: [.4, .46, .56], far: .42, rim: [.8, .95, .7], haze: { her: [.2, .3, .34], them: [.2, .28, .26] }, falls: 'nothing', flares: false },
  // The one blue day there has been.
  'still-blue': { sky: [.8, 1.24, 1.8], far: .7, rim: [.8, .9, 1], haze: { her: [.24, .38, .58], them: [.2, .3, .46] }, falls: 'nothing', flares: false },
  // The same day, after.
  'embers': { sky: [.86, .42, .3], far: .5, rim: [1, .4, .1], haze: { her: [.26, .24, .34], them: [.22, .14, .14] }, falls: 'embers', flares: false },
  // Nothing alight for miles but what is under the pot.
  'firelight': { sky: [.62, .4, .3], far: .42, rim: [1, .5, .16], haze: { her: [.2, .26, .36], them: [.24, .15, .11] }, falls: 'embers', flares: false },
  // Always the same hour in there.
  'cold-store': { sky: [.3, .4, .6], far: 0, rim: [.5, .8, 1], haze: { her: [.22, .34, .5], them: [.16, .25, .38] }, falls: 'nothing', flares: false },
  // Four in the morning, breakfast.
  'steam-lamps': { sky: [.7, .74, .66], far: .55, rim: [1, .7, .34], haze: { her: [.26, .32, .36], them: [.25, .26, .24] }, falls: 'ash', flares: false },
  // As black as it gets, and what is awake in it.
  'black-eyes': { sky: [.2, .22, .3], far: .14, rim: [.9, 1, .4], haze: { her: [.18, .26, .34], them: [.13, .17, .16] }, falls: 'nothing', flares: false },
  // It came down all night and it is not snow.
  'ash-snow': { sky: [1.9, 1.86, 1.84], far: .5, rim: [1, .72, .42], haze: { her: [.42, .46, .5], them: [.4, .42, .44] }, falls: 'ash', flares: false },
  // Forty fires, and one of them is his.
  'cook-fires': { sky: [.96, .4, .3], far: .6, rim: [1, .42, .14], haze: { her: [.26, .28, .4], them: [.26, .14, .1] }, falls: 'embers', flares: false },

  // ---- Holy Ground.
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
