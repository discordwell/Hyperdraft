// Fixed decks to read an act's fights with (act-fights.ts and levers.ts play them): the decks of cores.ts at the point of the run the
// fights are met. Act 1 has two sets: `act1-early` for its openings and the fights of its first rows, the ten starters and
// the first two cards of each core; and `act1` for the fights from its middle on, with four of them; both on four carriages,
// with no fitting. Act 2 and Act 3 have each core as it stands there. Whoever plays them adds Hard's Ear Tag.

import type { FightKey } from "../content/keys.ts";
import { STARTER } from "../content/keys.ts";
import type { CoreKey, Hand } from "./cores.ts";
import { CORES, CORE_KEYS } from "./cores.ts";

export type ActSet = { readonly hp: number; readonly fights: readonly FightKey[]; readonly builds: Readonly<Record<string, Hand>> };

const each = (f: (k: CoreKey) => Hand): Readonly<Record<string, Hand>> => Object.fromEntries(CORE_KEYS.map((k) => [k, f(k)]));
/** The starter and the first so many cards of each core, plain. */
const first = (n: number) => (k: CoreKey): Hand => ({ deck: [...STARTER, ...CORES[k].act2.deck.slice(-6).slice(0, n).map((c) => c.replace("+", "") as Hand["deck"][number])], flatcars: 4, fittings: [] });

export const ACT_SETS: Readonly<Record<string, ActSet>> = {
  "act1-early": { hp: 80, fights: ["a1_heelers", "a1_irons", "a1_fences", "a1_rustlers", "a1_notice", "a1_gap"], builds: each(first(2)) },
  act1: { hp: 80, fights: ["a1_gate", "a1_tipping", "a1_paint", "a1_inspector", "a1_drive", "a1_crossing", "a1_hangman"], builds: each(first(4)) },
  act2: { hp: 80, fights: ["a2_model", "a2_gang", "a2_committee", "a2_wire", "a2_repo", "a2_slag", "a2_band", "a2_cold", "a2_second", "a2_sums", "a2_table", "a2_town"], builds: each((k) => CORES[k].act2) },
  act3: { hp: 80, fights: ["a3_outriders", "a3_ties", "a3_coyotes", "a3_hounds", "a3_herd", "a3_birds", "a3_mail", "a3_drovers", "a3_saws", "a3_veil", "a3_devil"], builds: each((k) => CORES[k].act3) },
};
