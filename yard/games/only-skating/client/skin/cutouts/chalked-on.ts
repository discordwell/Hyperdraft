// Where the chalk is on the thing a place's trick is done to, as it is painted: on the stage, and how large. A place with nothing of its own there is not
// chalked. The stage draws the ring there (places.ts), and the page says there what it is for (../../spot-board.tsx `RingSays`).

import type { SpotId } from '../../spots.ts';

export const CHALKED_ON: Readonly<Partial<Record<SpotId, readonly [across: number, down: number, size?: number]>>> = {
  stair: [.47, .66, .5],
  'stair-dawn': [.68, .62, .36],
  'stair-dusk': [.52, .34, .4],
  foot: [.475, .72, .6],
  'foot-night': [.475, .72, .6],
  shrine: [.655, .3, .7],
  'shrine-late': [.655, .3, .7],
  wanted: [.68, .34, .8],
  bells: [.475, .4, .7],
  scales: [.47, .42, .6],
  nave: [.66, .3, .8],
  'nave-labelled': [.66, .3, .8],
  statue: [.725, .5, .45],
  drain: [.55, .5, .7],
  safety: [.5, .56, .5],
  reading: [.47, .4, .6],
  trench: [.56, .5, .5],
  bitten: [.52, .6, .6],
  engine: [.87, .38, .6],
  larder: [.336, .525, .9],
};
