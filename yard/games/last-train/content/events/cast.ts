// Who stands in a fight the road names (events/, riders.ts). Where a fight or a foe is not written yet, the nearest one of
// the game stands in for it: writing it is a change to its line here and nowhere else, and a line that stands in says so.

import type { FightKey, FoeKey } from "../keys.ts";

/** A fight, or a foe that joins one. `instead`: who the plan names here, while another stands in. */
type Fights = { readonly fight: FightKey; readonly instead?: string };
type Foe = { readonly foe: FoeKey; readonly instead?: string };

export const CAST_FIGHTS = {
  // Lost and Herd sends you at it.
  right_of_whey: { fight: "a1_inspector", instead: "Right of Whey" },
  // The Steakhouse's music.
  company_band: { fight: "a2_committee", instead: "The Company Band" },
  // Who the Company Store sends for what is still owed.
  repossession: { fight: "a2_repo" },
  // Whose horses stand at the Riders' Camp.
  outriders: { fight: "a3_outriders" },
  // What the Lookout has seen; and what the ones who are late for the Big Moon meet: any hard fight of Act 3.
  trestle_gang: { fight: "a3_drovers", instead: "The Trestle Gang" },
} as const satisfies Readonly<Record<string, Fights>>;

export const CAST_FOES = {
  // Who the Ramrod sends after a Sorry Steer's hat.
  fence_rider: { foe: "rustler", instead: "Fence Rider" },
  // Who the Company Store sends after its till.
  bailiff: { foe: "repo_man", instead: "Bailiff" },
} as const satisfies Readonly<Record<string, Foe>>;

export type CastFight = keyof typeof CAST_FIGHTS;
export type CastKey = keyof typeof CAST_FOES;

/** Whether the one the plan names is written, or another stands in. */
export const isItself = (key: CastFight): boolean => !("instead" in CAST_FIGHTS[key]);
