// The paintings of people, by who they are. Written with the pictures by their bakery: a new one is a file and a line there. Whoever is painted at work and at home is in scenes.ts.
import type { Shot } from './people.ts';

export const SHOTS = {
  usher: { file: 'who-usher', size: [1050, 1400], over: 'below left', round: [0.46, 0.29, 0.32], clear: [0.1, 0.08, 0.8, 0.62] },
  bashir: { file: 'who-bashir', size: [1536, 1024], over: 'none', round: [0.515, 0.225, 0.2], clear: [0.3, 0.15, 0.37, 0.5] },
  szabo: { file: 'who-szabo', size: [1254, 1254], over: 'below left right', round: [0.49, 0.24, 0.46], clear: [0.02, 0, 0.96, 0.9] },
  sixtieth: { file: 'who-sixtieth', size: [1536, 1024], over: 'none', round: [0.84, 0.2, 0.18], clear: [0.04, 0.08, 0.92, 0.46], whole: 'object' },
  sunny: { file: 'who-sunny', size: [933, 1400], over: 'below left right', round: [0.55, 0.87, 0.42], clear: [0.05, 0.55, 0.75, 0.6] },
  abernathys: { file: 'who-abernathys', size: [1536, 1024], over: 'left', round: [0.79, 0.345, 0.16], clear: [0.02, 0.17, 0.97, 0.3] },
  agnieszka: { file: 'who-agnieszka', size: [933, 1400], over: 'left right', round: [0.545, 0.31, 0.56], clear: [0.05, 0.03, 0.92, 1.05], whole: 'object' },
  obuya: { file: 'who-obuya', size: [933, 1400], over: 'left', round: [0.263, 0.735, 0.24], clear: [0, 0.62, 0.72, 0.75] },
  keepDry: { file: 'who-keepDry', size: [1254, 1254], over: 'none', round: [0.41, 0.205, 0.4], clear: [0.02, 0, 0.78, 0.9] },
  luis: { file: 'who-luis', size: [1536, 1024], over: 'above right', round: [0.36, 0.265, 0.5], clear: [0, 0, 0.7, 0.53] },
  wilf: { file: 'who-wilf', size: [933, 1400], over: 'none', round: [0.32, 0.175, 0.34], clear: [0.15, 0.02, 0.66, 1.36], whole: 'object' },
  wiebke: { file: 'who-wiebke', size: [1536, 1024], over: 'below', round: [0.5, 0.165, 0.27], clear: [0.28, 0, 0.44, 0.66] },
  petty: { file: 'who-petty', size: [1536, 1024], over: 'none', round: [0.495, 0.335, 0.42], clear: [0.1, 0.02, 0.85, 0.64] },
  maud: { file: 'who-maud', size: [1254, 1254], over: 'below right', round: [0.72, 0.165, 0.28], clear: [0.08, 0, 0.88, 0.8] },
  ifeoma: { file: 'who-ifeoma', size: [933, 1400], over: 'below left right', round: [0.5, 0.245, 0.42], clear: [0.15, 0, 0.7, 1] },
  esperanza: { file: 'who-esperanza', size: [1254, 1254], over: 'below left', round: [0.43, 0.275, 0.4], clear: [0.05, 0.02, 0.9, 0.92] },
  fatoumata: { file: 'who-fatoumata', size: [933, 1400], over: 'below', round: [0.482, 0.5, 0.36], clear: [0.07, 0.17, 0.8, 1.05] },
  junho: { file: 'who-junho', size: [933, 1400], over: 'none', round: [0.66, 0.455, 0.24], clear: [0.03, 0.07, 0.95, 0.8] },
  tam: { file: 'who-tam', size: [1536, 1024], over: 'none', round: [0.503, 0.285, 0.34], clear: [0.06, 0.04, 0.88, 0.6] },
  ngaire: { file: 'who-ngaire', size: [1254, 1254], over: 'below left', round: [0.49, 0.335, 0.52], clear: [0.03, 0.02, 0.94, 0.65] },
  lucian: { file: 'who-lucian', size: [1536, 1024], over: 'below right', round: [0.9, 0.18, 0.19], clear: [0.02, 0.02, 0.97, 0.6] },
  colin: { file: 'who-colin', size: [933, 1400], over: 'none', round: [0.165, 0.155, 0.29], clear: [0.02, 0.02, 0.85, 1.3] },
  lunt: { file: 'who-lunt', size: [1254, 1254], over: 'below', round: [0.49, 0.3, 0.6], clear: [0.13, 0.03, 0.74, 0.65] },
  pim: { file: 'who-pim', size: [1536, 1024], over: 'none', round: [0.27, 0.2, 0.32], clear: [0.02, 0.1, 0.72, 0.56] },
} as const satisfies Readonly<Record<string, Shot>>;
