import type { Fig } from './folk.js';
import type { Vox } from './vox.js';
export const MAKE: Record<string, (side: number) => Vox>;
export function still(name: string, v: Vox): Fig;
export function thing(name: string, side?: number, lost?: number): Fig;
export function cube(stuff: string, n: number): Fig;
export function lodeFig(lane: number, depth: number, side: number): Fig;
