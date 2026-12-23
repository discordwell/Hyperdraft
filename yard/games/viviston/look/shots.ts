// The paintings of people, by who they are. Written with the pictures by their bakery: a new one is a file and a line there.
import type { Shots } from './people.ts';

export const SHOTS = {
  norm: {
    met: { is: 'place', ends: 'dark', file: 'who-norm-a', size: [1774, 887], over: 'left', round: [0.46, 0.21, 0.3], clear: [0.3, 0.05, 0.45, 0.4] },
    again: { is: 'place', ends: 'light', file: 'who-norm-b', size: [600, 900], over: 'none', round: [0.62, 0.24, 0.44], clear: [0.5, 0.08, 0.48, 0.34] },
  },
  ulla: {
    met: { is: 'place', ends: 'dark', file: 'who-ulla-a', size: [600, 900], over: 'none', round: [0.5, 0.66, 0.5], clear: [0.27, 0.46, 0.36, 0.36] },
    again: { is: 'place', ends: 'light', file: 'who-ulla-b', size: [1599, 900], over: 'left', round: [0.57, 0.32, 0.3], clear: [0.3, 0.05, 0.62, 0.38] },
  },
  warden: {
    met: { is: 'place', ends: 'dark', file: 'who-warden-a', size: [600, 900], over: 'none', round: [0.28, 0.67, 0.42], clear: [0.12, 0.5, 0.45, 0.35] },
    again: { is: 'place', ends: 'dark', file: 'who-warden-b', size: [600, 900], over: 'below left right', round: [0.68, 1.17, 0.56], clear: [0.08, 0.03, 0.9, 0.6] },
  },
} as const satisfies Readonly<Record<string, Shots>>;
