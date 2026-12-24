import type { Item, P3 } from './gl.js';
import type { Vox } from './vox.js';
export interface Turn { r?: number[]; t?: number[]; hide?: boolean }
export type Pose = Record<string, Turn>;
export class Fig {
  name: string; kind?: string; vox?: Vox;
  parts: { name: string; vox: Vox | null; pivot: number[]; off: number[]; parent: Fig['parts'][number] | null }[];
  items(at: P3, yaw?: number, pose?: Pose, o?: { size?: number; squash?: number[]; tint?: number[]; flash?: number[]; fade?: number; lifted?: boolean; rim?: boolean; edge?: Item['edge'] }): Item[];
}
/** What burns in a model's face: where, in cells, of how many cells, and its colour. */
export function lightsOf(vox: Vox): { at: P3; n: number; hex: number }[];
export const FIGS: Record<string, Fig>;
export function poseOf(f: Fig, how: string, t?: number): Pose;
