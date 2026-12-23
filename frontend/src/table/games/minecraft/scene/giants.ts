/** How the largest come (`comingOf`), by the part `k` of their time that is gone. No WebGL here. */
import type { Coming } from '../board';
import type { Fig } from './folk.js';
import type { Item, P3 } from './gl.js';
import { hash } from './vox.js';

/** The ground has broken open. */
export const OPENS = 0.24;
/** It stands. */
export const STANDS: Record<Coming, number> = { ground: 0.5, sky: 0.46, falls: 0.4 };
/** It roars from here on. */
export const ROARS = 0.56;

const ease = (t: number) => 1 - (1 - t) ** 3;
const part = (k: number, from: number, to: number) => Math.max(0, Math.min(1, (k - from) / (to - from)));

export interface Comes { /** Blocks above where it will stand, and to the side it comes from. */ up: number; aside: number; /** Pressed by the ground. */ press: number; /** 0 to 1 and back: arms out, head up, eyes wide. */ roar: number; /** How far the ground stands open. */ open: number }
export function comes(way: Coming, k: number): Comes {
  const stands = STANDS[way];
  const lands = part(k, stands, stands + 0.13);
  const all = { up: 0, aside: 0, press: Math.sin(lands * Math.PI) * (way === 'sky' ? 0.08 : 0.24), roar: way === 'falls' ? 0 : Math.sin(Math.sqrt(part(k, ROARS, 1)) * Math.PI), open: 0 };
  if (way === 'ground') {
    const out = part(k, OPENS, stands);
    return { ...all, up: k < OPENS ? -2.6 : -1.9 * (1 - ease(Math.min(1, out * 1.3))) + Math.sin(out ** 1.4 * Math.PI) * 0.42, open: Math.min(ease(part(k, 0, OPENS)), 1 - part(k, 0.82, 1)) };
  }
  const down = 1 - part(k, 0, stands);
  return way === 'sky' ? { ...all, up: 4.4 * down ** 1.6 - Math.sin(lands * Math.PI) * 0.16, aside: 1.5 * down ** 1.3 } : { ...all, up: 3.4 * (1 - (1 - down) ** 2) };
}

/** What the ground is made of under each lane, from the top. */
const GROUND = [[0x6ba84e, 0x8b5e42, 0x74492f, 0x9a6c47], [0xa99f92, 0x8b8577, 0x6f6a72, 0x67994a], [0x67648a, 0x4a4358, 0x5d5a80, 0x7a7899]] as const;
export const groundOf = (lane: number, n: number) => Array.from({ length: n }, (_, i) => GROUND[lane][i % 4]);

/** The blocks that stand up askew round the hole while it is open, for somebody of this `size`. */
export function rubble(at: P3, lane: number, open: number, size: number, block: (hex: number) => Fig): Item[] {
  return Array.from({ length: 11 }, (_, i) => {
    const a = (i / 11) * 6.28 + hash(i, 51) * 0.4;
    const r = (0.58 + 0.22 * open + hash(i, 52) * 0.14) * size;
    const lean = (18 + hash(i, 53) * 26) * open;
    return block(GROUND[lane][1 + (i % 3)]).items([at[0] + Math.cos(a) * r, at[1] + (-0.33 + (0.22 + hash(i, 54) * 0.2) * open) * size, at[2] + Math.sin(a) * r * 0.72], i * 67, { root: { r: [lean, 0, lean * (i & 1 ? 0.6 : -0.6)] } }, { size: (2.6 + hash(i, 55) * 1.6) * size });
  }).flat();
}
