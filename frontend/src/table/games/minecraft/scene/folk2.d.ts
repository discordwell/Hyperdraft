import type { Fig } from './folk.js';
export interface Worn { weapon?: string; armor?: string; tool?: string }
export function hero(deck: string | undefined, worn?: Worn, foe?: boolean): Fig;
