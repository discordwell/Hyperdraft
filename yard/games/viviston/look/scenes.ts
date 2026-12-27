// Whoever is painted twice: at `work`, as they are seen when they ask to come aboard, and at `home`, as they are seen in the drift once they are aboard (asked for so, 2026-12-23). Not all of the pictures are there yet.
// Each is whole wherever it is seen: no page cuts anything off it, and none lays a word, a hand or a tint on it (asked for so, 2026-12-23).
import type { Round, Shot } from './people.ts';
import { SHOTS } from './shots.ts';

const scene = (file: string, w: number, h: number, round: Round): Shot => ({ file, size: [w, h], over: 'above below left right', round, clear: [0, 0, 1, h / w], whole: 'scene' });
export const SCENES: Readonly<Record<string, { readonly work?: Shot; /** One, or several: the drift shows whichever was seen the longest ago (`home.ts`). */ readonly home?: Shot | readonly Shot[] }>> = {
  norm: { home: scene('who-norm-home', 933, 1400, [0.55, 0.56, 0.5]) },
  ulla: { work: scene('who-ulla-work', 887, 1774, [0.24, 0.555, 0.5]), home: [scene('who-ulla-hair', 1086, 1448, [0.68, 0.405, 0.38]), scene('who-ulla-snack', 1770, 883, [0.108, 0.158, 0.115])] },
  warden: { work: scene('who-warden-work', 1254, 1254, [0.523, 0.455, 0.24]), home: scene('who-warden-home', 1086, 1448, [0.51, 0.49, 0.36]) },
  // She is seen as she is, and alone among humans, before anything else (asked for so by the owner, 2026-12-27); the egg, which he found "kind of cool", comes last.
  sixtieth: { work: scene('who-koy-table', 1536, 1024, [0.515, 0.083, 0.165]), home: [scene('who-koy-sleep', 1086, 1448, [0.39, 0.085, 0.24]), scene('who-koy-table', 1536, 1024, [0.515, 0.083, 0.165]), SHOTS.sixtieth] },
  // Everyday life aboard, as good as the cards and the shower (asked for so by the owner, 2026-12-27: "They're good scenes but we need more").
  oksana: { home: scene('who-oksana-supper', 1536, 1024, [0.394, 0.459, 0.17]) },
  achille: { home: scene('who-achille-line', 1024, 1536, [0.31, 0.1, 0.195]) },
  tariq: { home: scene('who-tariq-salt', 1254, 1254, [0.478, 0.175, 0.2]) },
  breshka: { home: scene('who-breshka-cards', 1536, 1024, [0.548, 0.195, 0.25]) },
  kostas: { home: scene('who-kostas-presents', 1536, 1024, [0.478, 0.176, 0.19]) },
  haroldIris: { home: scene('who-harold-iris-night', 1448, 1086, [0.508, 0.155, 0.31]) },
  ambrose: { home: scene('who-ambrose-omelet', 1448, 1086, [0.115, 0.31, 0.225]) },
  gwen: { home: scene('who-gwen-vote', 1536, 1024, [0.503, 0.077, 0.15]) },
  buzz: { home: scene('who-buzz-breakfast', 1536, 1024, [0.775, 0.29, 0.23]) },
  verity: { home: scene('who-verity-asleep', 1766, 880, [0.592, 0.112, 0.085]) },
  moira: { home: scene('who-moira-bench', 1024, 1536, [0.452, 1.135, 0.19]) },
  dot: { home: scene('who-dot-glasses', 1536, 1024, [0.545, 0.232, 0.13]) },
  // Whoever is met most often: two scenes more for each.
  esperanza: { home: [scene('who-esperanza-wool', 1536, 1024, [0.155, 0.15, 0.19]), scene('who-esperanza-arms', 1536, 1024, [0.508, 0.152, 0.18])] },
  obuya: { home: [scene('who-obuya-soup', 1536, 1024, [0.478, 0.325, 0.17]), scene('who-obuya-guitar', 1086, 1448, [0.5, 0.41, 0.32])] },
  tam: { home: [scene('who-tam-socks', 1086, 1448, [0.503, 0.205, 0.26]), scene('who-tam-cables', 1448, 1086, [0.472, 0.195, 0.19])] },
  pim: { home: [scene('who-pim-tidy', 1536, 1024, [0.357, 0.172, 0.15]), scene('who-pim-battle', 1536, 1024, [0.485, 0.158, 0.18])] },
  luis: { home: [scene('who-luis-needle', 1448, 1086, [0.222, 0.09, 0.12]), scene('who-luis-skates', 1774, 887, [0.947, 0.366, 0.1])] },
  bernadette: { work: scene('who-bernadette-work', 941, 1672, [0.5, 0.8, 0.27]), home: scene('who-bernadette-home', 1672, 941, [0.4985, 0.066, 0.13]) },
};
/** All of them round one table, and who of ours is there. */
export const CARDS = { shot: scene('who-card-night', 1536, 1024, [0.75, 0.17, 0.24]), who: ['ulla', 'norm'] } as const;
