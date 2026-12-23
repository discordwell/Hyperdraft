// The paintings of people, by who they are. Written with the pictures by their bakery: a new one is a file and a line there.
import type { Shot, Shots } from './people.ts';

const one = (shot: Shot): Shots => ({ met: shot, again: shot });
export const SHOTS = {
  usher: one({ is: 'place', file: 'who-usher', size: [1050, 1400], over: 'below left', round: [0.46, 0.29, 0.32], clear: [0.1, 0.08, 0.8, 0.62] }),
  bashir: one({ is: 'place', file: 'who-bashir', size: [1536, 1024], over: 'none', round: [0.515, 0.225, 0.2], clear: [0.3, 0.15, 0.37, 0.5] }),
  szabo: one({ is: 'place', file: 'who-szabo', size: [1254, 1254], over: 'below left right', round: [0.49, 0.24, 0.46], clear: [0.02, 0, 0.96, 0.9] }),
  sixtieth: one({ is: 'place', file: 'who-sixtieth', size: [1536, 1024], over: 'none', round: [0.84, 0.2, 0.18], clear: [0.04, 0.08, 0.92, 0.46], whole: true }),
  sunny: one({ is: 'place', file: 'who-sunny', size: [933, 1400], over: 'below left right', round: [0.55, 0.87, 0.42], clear: [0.05, 0.55, 0.75, 0.6] }),
  abernathys: one({ is: 'place', file: 'who-abernathys', size: [1536, 1024], over: 'left', round: [0.79, 0.345, 0.16], clear: [0.02, 0.17, 0.97, 0.3] }),
  agnieszka: one({ is: 'place', file: 'who-agnieszka', size: [933, 1400], over: 'left right', round: [0.545, 0.31, 0.56], clear: [0.05, 0.03, 0.92, 1.05], whole: true }),
  obuya: one({ is: 'place', file: 'who-obuya', size: [933, 1400], over: 'left', round: [0.263, 0.735, 0.24], clear: [0, 0.62, 0.72, 0.75] }),
  keepDry: one({ is: 'place', file: 'who-keepDry', size: [1254, 1254], over: 'none', round: [0.41, 0.205, 0.4], clear: [0.02, 0, 0.78, 0.9] }),
  luis: one({ is: 'place', file: 'who-luis', size: [1536, 1024], over: 'above right', round: [0.36, 0.265, 0.5], clear: [0, 0, 0.7, 0.53] }),
  wilf: one({ is: 'place', file: 'who-wilf', size: [933, 1400], over: 'none', round: [0.32, 0.175, 0.34], clear: [0.15, 0.02, 0.66, 1.36], whole: true }),
  wiebke: one({ is: 'place', file: 'who-wiebke', size: [1536, 1024], over: 'below', round: [0.5, 0.165, 0.27], clear: [0.28, 0, 0.44, 0.66] }),
  petty: one({ is: 'place', file: 'who-petty', size: [1536, 1024], over: 'none', round: [0.495, 0.335, 0.42], clear: [0.1, 0.02, 0.85, 0.64] }),
  maud: one({ is: 'place', file: 'who-maud', size: [1254, 1254], over: 'below right', round: [0.72, 0.165, 0.28], clear: [0.08, 0, 0.88, 0.8] }),
  ifeoma: one({ is: 'place', file: 'who-ifeoma', size: [933, 1400], over: 'below left right', round: [0.5, 0.245, 0.42], clear: [0.15, 0, 0.7, 1] }),
  esperanza: one({ is: 'place', file: 'who-esperanza', size: [1254, 1254], over: 'below left', round: [0.43, 0.275, 0.4], clear: [0.05, 0.02, 0.9, 0.92] }),
  fatoumata: one({ is: 'place', file: 'who-fatoumata', size: [933, 1400], over: 'below', round: [0.482, 0.5, 0.36], clear: [0.07, 0.17, 0.8, 1.05] }),
  junho: one({ is: 'place', file: 'who-junho', size: [933, 1400], over: 'none', round: [0.66, 0.455, 0.24], clear: [0.03, 0.07, 0.95, 0.8] }),
  tam: one({ is: 'place', file: 'who-tam', size: [1536, 1024], over: 'none', round: [0.503, 0.285, 0.34], clear: [0.06, 0.04, 0.88, 0.6] }),
  ngaire: one({ is: 'place', file: 'who-ngaire', size: [1254, 1254], over: 'below left', round: [0.49, 0.335, 0.52], clear: [0.03, 0.02, 0.94, 0.65] }),
  lucian: one({ is: 'place', file: 'who-lucian', size: [1536, 1024], over: 'below right', round: [0.9, 0.18, 0.19], clear: [0.02, 0.02, 0.97, 0.6] }),
  colin: one({ is: 'place', file: 'who-colin', size: [933, 1400], over: 'none', round: [0.165, 0.155, 0.29], clear: [0.02, 0.02, 0.85, 1.3] }),
  lunt: one({ is: 'place', file: 'who-lunt', size: [1254, 1254], over: 'below', round: [0.49, 0.3, 0.6], clear: [0.13, 0.03, 0.74, 0.65] }),
  pim: one({ is: 'place', file: 'who-pim', size: [1536, 1024], over: 'none', round: [0.27, 0.2, 0.32], clear: [0.02, 0.1, 0.72, 0.56] }),
  norm: one({ is: 'place', file: 'who-norm-a', size: [933, 1400], over: 'below left right', round: [0.55, 0.56, 0.5], clear: [0.36, 0.3, 0.6, 0.5], body: [0.2, 0.33, 0.76, 1.13] }),
  ulla: one({ is: 'place', file: 'who-ulla-a', size: [1536, 1024], over: 'below left right', round: [0.79, 0.165, 0.25], clear: [0.26, 0.02, 0.72, 0.26], body: [0.09, 0.05, 0.86, 0.56] }),
  warden: one({ is: 'place', file: 'who-warden-a', size: [1050, 1400], over: 'above below left right', round: [0.48, 0.47, 0.38], clear: [0.1, 0.28, 0.82, 0.86] }),
  bernadette: one({ is: 'place', file: 'who-bernadette-a', size: [1774, 887], over: 'left right', round: [0.485, 0.155, 0.23], clear: [0.35, 0.04, 0.62, 0.22] }),
} as const satisfies Readonly<Record<string, Shots>>;
