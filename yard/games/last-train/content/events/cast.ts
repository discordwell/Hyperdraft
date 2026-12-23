// Who stands in a fight the road names (events/, riders.ts).

import type { FightKey, FoeKey } from "../keys.ts";

export const CAST_FIGHTS = {
  // Lost and Herd sends you at it.
  right_of_whey: "a1_crossing",
  // The Steakhouse's music.
  company_band: "a2_band",
  // Who the Company Store sends for what is still owed.
  repossession: "a2_repo",
  // Whose horses stand at the Riders' Camp.
  outriders: "a3_outriders",
  // What the Lookout has seen.
  trestle_gang: "a3_saws",
} as const satisfies Readonly<Record<string, FightKey>>;

export const CAST_FOES = {
  // Who the Ramrod sends after a Sorry Steer's hat.
  fence_rider: "fence_rider",
  // Who the Company Store sends after its till.
  bailiff: "bailiff",
} as const satisfies Readonly<Record<string, FoeKey>>;

export type CastFight = keyof typeof CAST_FIGHTS;
export type CastKey = keyof typeof CAST_FOES;
