import type { P3 } from './gl.js';
import type { Vox } from './vox.js';
export type Kind = 'desk' | 'wide' | 'phone';
export interface Layout {
  kind: Kind; phone: boolean; out: number; mx: number; edge: number; tile: number; lane: number; W: number[]; H: number[]; back: number; floor: number; sky: number; right: number;
  w: number; h: number; d: number; z: number[]; x0: number; x1: number; cx: number;
  at(x: number, y: number, z: number): P3;
  square(side: 0 | 1, q: number): P3;
  spot(lane: number, u: number, v?: number): P3;
}
export function layoutOf(kind: Kind): Layout;
export function buildLand(L: Layout): Vox;
