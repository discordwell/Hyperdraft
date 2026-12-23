// The paintings of people, by who they are. Written with the pictures by their bakery: a new one is a file and a line there.
import type { Shot, Shots } from './people.ts';

const one = (shot: Shot): Shots => ({ met: shot, again: shot });
export const SHOTS = {
  norm: one({ is: 'place', ends: 'light', file: 'who-norm-a', size: [933, 1400], over: 'below left right', round: [0.55, 0.56, 0.5], clear: [0.36, 0.3, 0.6, 0.5], body: [0.2, 0.33, 0.76, 1.13] }),
  ulla: one({ is: 'place', ends: 'light', file: 'who-ulla-a', size: [1536, 1024], over: 'below left right', round: [0.79, 0.165, 0.25], clear: [0.26, 0.02, 0.72, 0.26], body: [0.09, 0.05, 0.86, 0.56] }),
  warden: one({ is: 'place', ends: 'dark', file: 'who-warden-a', size: [1050, 1400], over: 'above below left right', round: [0.48, 0.47, 0.38], clear: [0.1, 0.28, 0.82, 0.86] }),
  bernadette: one({ is: 'place', ends: 'dark', file: 'who-bernadette-a', size: [1774, 887], over: 'left right', round: [0.485, 0.155, 0.23], clear: [0.35, 0.04, 0.62, 0.22] }),
  tam: one({ is: 'place', ends: 'light', file: 'who-tam', size: [1350, 900], over: 'left', round: [0.2, 0.25, 0.4], clear: [0, 0.1, 0.72, 0.5] }),
  lunt: one({ is: 'place', ends: 'dark', file: 'who-lunt', size: [900, 900], over: 'below', round: [0.49, 0.3, 0.6], clear: [0.13, 0.03, 0.74, 0.65] }),
  pim: one({ is: 'place', ends: 'light', file: 'who-pim', size: [1350, 900], over: 'none', round: [0.27, 0.2, 0.32], clear: [0.02, 0.1, 0.72, 0.56] }),
} as const satisfies Readonly<Record<string, Shots>>;
