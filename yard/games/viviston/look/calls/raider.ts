// The Raider that comes by in a signal (`bet.ts`, `stuck.ts`): how it is painted in each dress, and where on it things are, in its own dots.
import { inked } from '../dress.ts';
import type { P } from '../ships.ts';

export type Raider = { readonly parts: readonly string[]; readonly w: number; readonly mid: P; /** Where a hand has its bow, and half as thick as it is there. */ readonly bow: P; readonly thick: number; /** Where a hand has its stern. */ readonly stern: P; readonly deck: P; readonly fires: readonly P[]; readonly fire: readonly [long: number, high: number]; /** So much larger or smaller than the old one it is drawn. */ readonly size: number };
export const RAIDER: Raider = inked
  ? { parts: ['raider-ink'], w: 1200, mid: [600, 247], bow: [250, 278], thick: 140, stern: [860, 230], deck: [560, 112], fires: [[1048, 74], [1132, 166], [1122, 352]], fire: [190, 116], size: 0.76 }
  : { parts: ['ship-1', 'beak-1', 'jaw-1'], w: 1185, mid: [594, 112], bow: [236, 120], thick: 46, stern: [900, 112], deck: [640, 52], fires: [[1168, 80], [1168, 125]], fire: [250, 60], size: 1 };
