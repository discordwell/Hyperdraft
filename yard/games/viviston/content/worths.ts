// What a part and a person are worth to her over a whole run, in points of blood. No rule reads this: the test players choose
// by it. Estimates, until they are measured.

import type { Way } from "../rules/types.ts";
import { CARDS } from "./cards.ts";
import { PEOPLE } from "./people.ts";

const RARE = { starter: 0, common: 8, uncommon: 13, rare: 18, burden: -10 } as const;

export function cardWorth(id: string, way: Way | null): number {
  const c = CARDS[id];
  if (!c) return 0;
  const f = way === null ? c : (c.ways?.[way] ?? c);
  return RARE[c.rarity] + (3 * f.grip) / Math.max(1, f.places) + (way === null ? 0 : 7);
}
export const personWorth = (id: string): number => (PEOPLE as Readonly<Record<string, { readonly great?: true }>>)[id]?.great ? 45 : 25;
