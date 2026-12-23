import type { Page } from './units.js';
type At = readonly [number, number];
export type Raider = {
  readonly at: At; readonly k: number; readonly turn?: number; readonly spin?: number; readonly hammer?: number; readonly raise?: number; readonly film?: number | false; readonly hit?: At;
  readonly press?: readonly { readonly at: At; readonly wide: number; readonly deep: number }[]; readonly buckles?: readonly { readonly at: At; readonly wide: number; readonly by: number }[];
  readonly broken?: number; readonly jets?: number; readonly seed?: number; readonly tint?: readonly [number, number, number];
};
export function raider(page: Page, o: Raider): void;
