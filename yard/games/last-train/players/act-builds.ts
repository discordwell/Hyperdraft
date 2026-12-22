// Fixed decks to read an act's fights with (act-fights.ts plays them): what a player who has kept to one idea holds as
// the act opens, as the rules of the road give it. Act 1 has two: `act1-early` for its openings and the fights of its first
// rows, the ten starters, the Ear Tag and two cards of the kind; and `act1` for the fights from its middle on, with four of
// them, two upgraded; both on four carriages, with no fitting. Act 2: nine starters, Hard's Ear Tag and six cards of the kind, two of
// them upgraded, on five carriages; Act 3: eight starters and twelve, five upgraded, on six. `plain` is good cards of no
// kind. Every deck of an act has the same fittings, so a fight's cost differs by the deck alone.

import type { CardKey, FightKey, FittingKey } from "../content/keys.ts";

/** A deck as it stands at a point of the run: "steam_hammer+" is the upgraded card. */
export type ActBuild = { readonly deck: readonly string[]; readonly flatcars: number; readonly fittings: readonly FittingKey[] };
export type ActSet = { readonly hp: number; readonly fights: readonly FightKey[]; readonly builds: Readonly<Record<string, ActBuild>> };

const times = (n: number, k: CardKey): CardKey[] => Array.from({ length: n }, () => k);
const NINE = [...times(5, "headbutt"), ...times(4, "brace")];
const EIGHT = [...times(4, "headbutt"), ...times(4, "brace")];

const SIX = {
  firebox: ["coal_shovel+", "steam_hammer+", "bellows", "hot_box", "scalding_jet", "firebox_blast"],
  works: ["trip_hammer+", "double_shift+", "flywheel", "coupling_rod", "rivet_gun", "open_her_up"],
  dining: ["mail_car+", "whistle_stop+", "salvage_crew", "dining_car", "kitchen_car", "rivet_gun"],
  bullbar: ["cowcatcher+", "cow_tipping+", "armour_plate", "cowcatcher", "hot_box", "ram"],
  plain: ["rivet_gun+", "cowcatcher+", "cowhand", "buckshot", "mail_car", "semaphore"],
} as const;

/** What each deck finds in Act 2, beside its six. */
const SIX_MORE: Readonly<Record<keyof typeof SIX, readonly string[]>> = {
  firebox: ["coal_shovel", "steam_hammer", "scalding_jet+", "hot_box+", "pressure_valve", "runaway_boiler+"],
  works: ["trip_hammer", "rivet_gun+", "flywheel+", "double_shift", "kerosene", "steam_hammer+"],
  dining: ["mail_car", "whistle_stop", "kitchen_car+", "salvage_crew+", "rivet_gun+", "cowcatcher"],
  bullbar: ["armour_plate+", "cow_tipping", "cowcatcher+", "ram+", "buckshot", "ash_blanket"],
  plain: ["rivet_gun", "buckshot+", "cowhand+", "powder_car", "steam_hammer+", "cowcatcher"],
};

const each = (f: (k: keyof typeof SIX) => ActBuild): Readonly<Record<string, ActBuild>> => Object.fromEntries((Object.keys(SIX) as (keyof typeof SIX)[]).map((k) => [k, f(k)]));

export const ACT_SETS: Readonly<Record<string, ActSet>> = {
  "act1-early": { hp: 80, fights: ["a1_heelers", "a1_irons", "a1_fences", "a1_rustlers", "a1_notice", "a1_gap"], builds: each((k) => ({ deck: ["brace", ...NINE, ...SIX[k].slice(0, 2).map((c) => c.replace("+", ""))], flatcars: 4, fittings: [] })) },
  act1: { hp: 80, fights: ["a1_gate", "a1_tipping", "a1_paint", "a1_inspector", "a1_drive", "a1_crossing", "a1_hangman"], builds: each((k) => ({ deck: ["brace", ...NINE, ...SIX[k].slice(0, 4)], flatcars: 4, fittings: [] })) },
  act2: { hp: 80, fights: ["a2_model", "a2_gang", "a2_committee", "a2_wire", "a2_repo", "a2_slag", "a2_band", "a2_cold", "a2_second", "a2_sums", "a2_table", "a2_town"], builds: each((k) => ({ deck: [...NINE, ...SIX[k]], flatcars: 5, fittings: ["brass_bell"] })) },
  act3: { hp: 80, fights: ["a3_outriders", "a3_ties", "a3_coyotes", "a3_hounds", "a3_herd", "a3_birds", "a3_mail", "a3_drovers", "a3_saws", "a3_veil", "a3_devil"], builds: each((k) => ({ deck: [...EIGHT, ...SIX[k], ...SIX_MORE[k]], flatcars: 6, fittings: ["brass_bell", "bigger_whistle"] })) },
};
