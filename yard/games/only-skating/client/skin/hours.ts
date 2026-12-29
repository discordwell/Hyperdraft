// The hours the fights are fought at, by name: what the act's sky and skyline look like then, and the light on the spot
// itself. The act keeps its own sky (skin/sky.ts); an hour only turns it up or down and leans it a little.

import type { XYZ } from './spot.ts';

export type Hour = {
  /** What the sky is multiplied by: 1 is the act's own. */
  readonly sky: XYZ;
  /** The one colour the sky has at an hour that the act's rose, turned up or down, never comes to: noon without a sun, chaff in the air, frost. */
  readonly dye?: XYZ;
  /** How much of its light the far skyline keeps. */
  readonly far: number;
  /** The light from behind that edges everything on the spot: the act's own is its rose, its white or its noon. */
  readonly rim?: XYZ;
  /** The pools of light in the smoke behind Scuff and behind the foes: they stand out against them, so never bright. */
  readonly haze: { readonly her: XYZ; readonly them: XYZ };
  /** Where the rose light behind the people stands, where the place's own ground would swallow the edge it draws on them (lamp.ts `ROSE`). */
  readonly rose?: XYZ;
  /** The colour of that light where fires stand behind the people: what is steel throws it back whole as it turns, and a cleaver was pink in it. */
  readonly burns?: number;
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
  // Night again, and one great lamp hung over the ring with everybody's smoke in it.
  'ring-lamp': { sky: [.34, .4, .56], far: .4, rim: [1, .74, .36], haze: { her: [.2, .26, .36], them: [.56, .47, .3] }, falls: 'ash', flares: false },
  // The one blue day there has been.
  'still-blue': { sky: [.8, 1.24, 1.8], far: .7, rim: [.8, .9, 1], haze: { her: [.24, .38, .58], them: [.2, .3, .46] }, falls: 'nothing', flares: false },
  // The same day, after.
  'embers': { sky: [.86, .42, .3], far: .5, rim: [1, .4, .1], haze: { her: [.26, .24, .34], them: [.22, .14, .14] }, falls: 'embers', flares: false },
  // Its smoke has stood over the end of the line all week.
  'railhead': { sky: [1.25, .92, .4], far: .5, rim: [1, .7, .26], haze: { her: [.3, .32, .32], them: [.28, .22, .13] }, falls: 'ash', flares: false },
  // Always the same hour in there.
  'cold-store': { sky: [.3, .4, .6], far: 0, rim: [.5, .8, 1], haze: { her: [.22, .34, .5], them: [.16, .25, .38] }, falls: 'nothing', flares: false },
  // Four in the morning, breakfast.
  'steam-lamps': { sky: [.7, .74, .66], far: .55, rim: [1, .7, .34], haze: { her: [.26, .32, .36], them: [.25, .26, .24] }, falls: 'ash', flares: false },
  // As black as it gets, and what is awake in it.
  'black-eyes': { sky: [.2, .22, .3], far: .14, rim: [.9, 1, .4], haze: { her: [.18, .26, .34], them: [.13, .17, .16] }, falls: 'nothing', flares: false },
  // It came down all night and it is not snow.
  'ash-snow': { sky: [1.9, 1.86, 1.84], far: .5, rim: [1, .72, .42], haze: { her: [.42, .46, .5], them: [.4, .42, .44] }, falls: 'ash', flares: false },
  // Forty fires, and one of them is his.
  'cook-fires': { sky: [.96, .4, .3], far: .6, rim: [1, .42, .14], haze: { her: [.26, .28, .4], them: [.26, .14, .1] }, burns: 0xff7e33, falls: 'embers', flares: false },

  // ---- Holy Ground.
  // High over the smoke, the last red going out of the sky and the wind getting up.
  'windy-dusk': { sky: [.74, .72, .92], far: .8, rim: [1, .3, .5], haze: { her: [.22, .34, .56], them: [.17, .23, .42] }, falls: 'ash' },
  // Before dawn, a gale, and the only light is what burns under the road.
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
  // Candles overhead, and a room the colour of the wine.
  'chandelier': { sky: [.5, .36, .3], far: .4, rim: [1, .68, .32], haze: { her: [.48, .33, .19], them: [.35, .21, .15] }, falls: 'nothing' },
  // Dark, but for the lamps of whoever came to take its picture.
  'flashbulb': { sky: [.34, .4, .56], far: .4, rim: [.86, .94, 1], haze: { her: [.34, .42, .52], them: [.17, .22, .32] }, falls: 'nothing' },
  // The Deep End: the painted noon, as blue as in every picture of it, and sand in the air under it.
  'sand-dust': { sky: [1.3, 2.2, 2.7], far: 1, rim: [1, .84, .5], haze: { her: [.4, .46, .5], them: [.22, .34, .46] }, falls: 'ash' },
  // Act 1, the city. The stair, at three hours: cold rain and no light yet; the first of it, thin and pink; and the last.
  'rain-before-day': { sky: [.4, .52, .86], dye: [.22, .4, .5], far: .6, rim: [.62, .6, 1], haze: { her: [.14, .29, .4], them: [.11, .23, .33] }, falls: 'rain' },
  'first-light': { sky: [1.04, 1.02, .94], dye: [1.28, .98, .78], far: 1, rim: [1, .7, .5], haze: { her: [.4, .4, .44], them: [.46, .39, .36] }, falls: 'nothing' },
  'late-dusk': { sky: [.86, .52, .6], far: .74, rim: [1, .36, .24], haze: { her: [.28, .3, .5], them: [.28, .2, .36] }, falls: 'ash' },
  // The saint's foot: evening through the smoke of a thousand candles; and at night they are all the light there is.
  'candle-smoke': { sky: [.8, .6, .5], dye: [.88, .55, .28], far: .66, rim: [1, .56, .3], haze: { her: [.38, .32, .28], them: [.33, .26, .2] }, falls: 'ash' },
  'candles-only': { sky: [.26, .22, .2], dye: [.32, .2, .1], far: .36, rim: [1, .6, .26], haze: { her: [.28, .23, .2], them: [.2, .16, .13] }, falls: 'nothing' },
  // The Wrights' hall: oil lamps, and the red sky through the one round window.
  'oil-lamps': { sky: [1.1, .8, .84], far: .5, rim: [1, .5, .24], haze: { her: [.26, .3, .42], them: [.22, .22, .31] }, falls: 'nothing' },
  'oil-lamps-low': { sky: [.46, .5, .92], far: .36, rim: [1, .56, .2], haze: { her: [.22, .27, .44], them: [.18, .2, .3] }, falls: 'nothing' },
  // Under one sulphur lamp, in the drizzle.
  'street-light-drizzle': { sky: [.5, .46, .4], dye: [.6, .53, .24], far: .52, rim: [1, .78, .3], haze: { her: [.31, .31, .25], them: [.25, .24, .17] }, falls: 'rain' },
  // The Provost's square: a flat noon with the colour gone out of it; and after curfew, one lamp.
  'grey-noon': { sky: [.9, 1, 1], dye: [.92, .98, 1.02], far: 1.08, rim: [.8, .84, .96], haze: { her: [.4, .45, .5], them: [.41, .44, .47] }, falls: 'nothing' },
  'after-curfew': { sky: [.16, .26, .5], dye: [.12, .21, .44], far: .36, rim: [.6, .62, 1], haze: { her: [.14, .23, .42], them: [.09, .15, .31] }, falls: 'nothing' },
  // The corn market, the air thick with chaff.
  'dusty-afternoon': { sky: [1.1, .98, .6], dye: [1.14, .86, .46], far: .94, rim: [1, .74, .42], haze: { her: [.44, .39, .32], them: [.45, .36, .23] }, falls: 'ash' },
  // The tram stop: a wet evening; and the last hour of the night, with one lamp a long way off.
  'wet-headlamp': { sky: [.52, .5, .82], far: .6, rim: [1, .7, .46], haze: { her: [.23, .31, .48], them: [.2, .24, .4] }, falls: 'rain' },
  'dark-one-lamp': { sky: [.24, .26, .5], far: .34, rim: [1, .72, .4], haze: { her: [.2, .25, .41], them: [.14, .18, .33] }, falls: 'rain' },
  // The cathedral: day through its one great window; and the same day going.
  'coloured-window': { sky: [.5, .4, .62], far: .4, rim: [1, .4, .62], haze: { her: [.26, .3, .46], them: [.2, .22, .37] }, falls: 'ash' },
  'coloured-window-low': { sky: [.3, .3, .54], far: .3, rim: [1, .5, .34], haze: { her: [.23, .27, .41], them: [.16, .18, .31] }, falls: 'ash' },
  // The dry fountain, under a hard white moon.
  'hard-moon': { sky: [.2, .5, .74], dye: [.28, .5, .78], far: .6, rim: [.74, .86, 1], haze: { her: [.19, .32, .47], them: [.14, .26, .4] }, falls: 'nothing' },
  // The bridge: fog, and a red lamp in it.
  'fog-red-lamp': { sky: [.6, .7, .72], dye: [.7, .74, .76], far: .3, rim: [1, .34, .3], haze: { her: [.36, .41, .45], them: [.36, .38, .41] }, falls: 'nothing' },
  // The organ yard, with thunder coming.
  'thunder': { sky: [.3, .46, .5], dye: [.34, .44, .47], far: .48, rim: [.72, .74, 1], haze: { her: [.19, .3, .37], them: [.14, .23, .29] }, falls: 'rain' },
  // The parade ground, before anybody is warm.
  'stiff-frost': { sky: [.8, 1.1, 1.2], dye: [.86, 1.08, 1.22], far: 1.05, rim: [1, .8, .7], haze: { her: [.33, .46, .56], them: [.33, .44, .53] }, falls: 'ash' },
  // The same gate as the light goes, so that what stands in it is black.
  'clock-dusk': { sky: [.98, .5, .52], far: .5, rim: [1, .7, .42], haze: { her: [.28, .32, .5], them: [.44, .26, .34] }, falls: 'ash' },
  // The same square, later: the torch by the gate has him, and the way out is behind him.
  'gate-dusk': { sky: [.98, .5, .52], far: .5, rim: [1, .56, .26], haze: { her: [.28, .32, .5], them: [.4, .24, .3] }, falls: 'ash' },
  // The last gate, at night, by its own torches.
  'torches': { sky: [.44, .28, .4], far: .4, rim: [1, .5, .2], haze: { her: [.26, .27, .41], them: [.29, .2, .15] }, burns: 0xff8436, falls: 'embers' },
  // Under the street: the drain's own light; a night light; one green lamp; and the red of the last drop.
  'drain': { sky: [1, 1, 1], far: 1, rim: [.5, .9, .62], haze: { her: [.2, .34, .4], them: [.17, .27, .34] }, falls: 'nothing' },
  'night-light': { sky: [.9, .8, .9], far: .7, rim: [1, .7, .36], haze: { her: [.25, .3, .38], them: [.2, .24, .33] }, falls: 'nothing' },
  'reading-lamp': { sky: [.7, .9, .8], far: .6, rim: [.42, 1, .56], haze: { her: [.18, .32, .36], them: [.14, .24, .28] }, falls: 'nothing' },
  'drain-red': { sky: [.9, .6, .66], far: .7, rim: [1, .3, .24], haze: { her: [.24, .27, .4], them: [.2, .19, .3] }, falls: 'nothing' },
};
/** An hour nobody has named: the act's own light. */
export const PLAIN: Hour = { sky: [1, 1, 1], far: 1, haze: { her: [.27, .42, .62], them: [.32, .4, .64] }, falls: 'ash' };
