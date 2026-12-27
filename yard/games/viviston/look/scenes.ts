// Whoever is painted twice: at `work`, as they are seen when they ask to come aboard, and at `home`, as they are seen in the drift once they are aboard (asked for so, 2026-12-23). Not all of the pictures are there yet.
// Each is whole wherever it is seen: no page cuts anything off it, and none lays a word, a hand or a tint on it (asked for so, 2026-12-23).
import type { Round, Shot } from './people.ts';

const scene = (file: string, w: number, h: number, round: Round): Shot => ({ file, size: [w, h], over: 'above below left right', round, clear: [0, 0, 1, h / w], whole: 'scene' });
export const SCENES: Readonly<Record<string, { readonly work?: Shot; /** One, or several: the drift shows whichever was seen the longest ago (`home.ts`). */ readonly home?: Shot | readonly Shot[] }>> = {
  norm: { home: scene('who-norm-home', 933, 1400, [0.55, 0.56, 0.5]) },
  ulla: { work: scene('who-ulla-work', 887, 1774, [0.24, 0.555, 0.5]) },
  warden: { work: scene('who-warden-work', 1254, 1254, [0.523, 0.455, 0.24]), home: scene('who-warden-home', 1086, 1448, [0.51, 0.49, 0.36]) },
  bernadette: { work: scene('who-bernadette-work', 941, 1672, [0.5, 0.8, 0.27]), home: scene('who-bernadette-home', 1672, 941, [0.4985, 0.066, 0.13]) },
};
/** All of them round one table, and who of ours is there. */
export const CARDS = { shot: scene('who-card-night', 1536, 1024, [0.75, 0.17, 0.24]), who: ['ulla', 'norm'] } as const;
