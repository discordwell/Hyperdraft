// The people who are painted for this look, each cut free of the ground, and where their head is. Whoever is not here yet keeps the picture they have (asked for so, 2026-12-23).
import { painted } from '../client/art.ts';
import { HEADS } from '../client/heads.ts';
import { url } from './art.ts';

/** The middle of the face from the left and from the top, and how wide a round window over the head is; all in widths of the picture, as in `client/heads.ts`. */
type Head = readonly [x: number, y: number, wide: number];
const HEAD: Readonly<Record<string, Head>> = {
  esperanza: [0.488, 0.265, 0.54], pim: [0.496, 0.225, 0.48], ulla: [0.506, 0.245, 0.34],
  tam: [0.484, 0.34, 0.62], abernathys: [0.468, 0.15, 0.3], lunt: [0.503, 0.293, 0.6], ngaire: [0.412, 0.195, 0.44],
  agnieszka: [0.515, 0.307, 0.61], petty: [0.517, 0.27, 0.52], lucian: [0.546, 0.262, 0.54], usher: [0.488, 0.185, 0.4],
  fatoumata: [0.494, 0.4, 0.46], sunny: [0.542, 0.7, 0.54], warden: [0.51, 0.175, 0.22], wiebke: [0.491, 0.27, 0.54],
  junho: [0.49, 0.2, 0.38], szabo: [0.5, 0.19, 0.42],
};
export function paintedFace(id: string): { readonly src: string; readonly head: Head } | null { const head = HEAD[id]; return head === undefined ? null : { src: url(`face-${id}`), head }; }
/** Whoever looks out between her ribs: their picture of this look, or the whole one they had. */
export function faceIn(id: string): { readonly src: string; readonly head: Head } | null { const own = paintedFace(id), old = painted(`whole/${id}`), [x, y, wide] = HEADS[id] ?? [0.5, 0.2, 0.5]; return own ?? (old === null ? null : { src: old, head: [x, y, wide] }); }
