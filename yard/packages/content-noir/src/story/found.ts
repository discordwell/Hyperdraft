// What he finds in a case, step by step: a step that asks something, and its answer once it is filled. By the case's id,
// then the step's own id (the first word given to `step(...)`). A step that is a deed ("Get them over the wall") has
// none. The client shows it as the step fills, on the case's receipt and in the casebook. Outside `content`, so no hash,
// seed or trace moves.
//
// Seven words at the most, 56 letters, and only what the case itself shows or its people say.

import type { CaseId } from "@yard/core";

/** The step of a case, by its own id, and what it told him. */
type Found = Readonly<Record<string, Readonly<Record<string, string>>>>;

const act1: Found = {
  somebodys_been_in_her_room: { who_sent_you: "The Ragman. She took his book.", the_loose_floorboard: "A train timetable, one line ticked." },
  night_court: { junes_story: "A man in gray gloves frightened Dot." },
  fulton_street_at_dawn: { what_dot_took: "The Ragman's book, off his own wrist." },
  the_jungle_under_the_viaduct: { dots_bedroll: "Her picks, and a clipping about you." },
  sorkins_vault: { the_tickets: "Some names are marked for the Hill." },
  the_roofs: { the_ledgers_last_page: "Dot's page, marked for the Hill." },
  the_ledger_cage: { dots_page: "Dot's page, marked for the Hill." },
  wine_cellar: { find_the_bottle: "Bottled 1849, for C. Ashworth." },
  closing_time_at_the_anchor: { who_wants_the_letter: "Ashworth lends the Ragman whatever he asks." },
  // Burned or not: with the letter in the fire he reads the same in the other papers.
  ashworth_study: { search_the_study: "A drawer full of gray gloves.", the_locked_cabinet: "Ashworth lends the Ragman whatever he asks." },
  chalk_on_the_water_tower: { the_mark_by_matchlight: "A mark no tramp in Harrow draws." },
  the_gray_homburg: { the_crates: "Silver hand mirrors, two hundred of them.", the_bill_of_lading: "Consigned to a charity on Crown Hill." },
  a_clean_pair_of_hands: { the_coat_lining: "A harmonica, sewn into the lining.", who_he_was: "Whistling Joe Mercer. He played for nickels." },
  ninth_street_shakedown: { what_they_took: "Interest on his dead brother's loan." },
  sorkin_writes_everything_down: { twenty_eight_years_of_tickets: "The Ragman's vault is under his loft.", the_silver_buyer: "A charity, up on Crown Hill." },
  big_sals_back_office: { the_ledger: "Ida Pruitt's debt. You were the witness." },
  twelve_dollars_and_a_watch: { who_paid_him: "A swell in a gray homburg." },
  shell_game_act1: { watch_the_shells: "There's no pea under any of them." },
  a_truck_off_pier_nine_act1: { the_glovebox: "Friday's envelope, for Captain Royce." },
  the_ragmans_cart_act1: { which_cart: "The last. Forty coats, all dead men's." },
  coffee_in_the_jungle_act1: { ask_tuesday_about_him: "The Ragman buys names from him." },
  dips_on_the_trolley_act1: { spot_the_dips: "Graduates of the Cable Street school." },
  the_eleventh_day_of_the_dance: { number_thirty_ones_locker: "Her good shoes, and a railroad map." },
  two_undertakers: { who_he_was: "Emil Benes, docker. He owed the Ragman." },
  three_minutes_with_victor: { under_his_straw: "Dot's blanket. Nobody looks behind a bear." },
  the_ice_house: { which_block_hes_in: "Nineteen. No boots, and chalk on him." },
  cuffed_to_the_witness: { where_he_threw_the_key: "He never did. It's in his shoe." },
  nobody_touches_him: { his_coat_pocket: "A gray Packard's number. City plates." },
  ma_mulcahys_table: { the_girl_upstairs: "Out the back way, shoes in hand." },
  fingers_farrow: { which_car: "Car nine, the one with curtains.", his_pockets: "Thirty watches. One of them is yours." },
  visiting_hours: { what_frankie_saw: "He was alive. His palms were chalked." },
  day_twenty: { the_man_holding_the_bet: "Big Sal. A saw was cheaper." },
  mrs_abernathy_goes_in: { the_ledger_behind_the_bar: "Half of Tar Street owes him.", the_count_room: "Friday's money, boxed for Crown Hill." },
  five_on_the_stairs: { over_the_tracks: "In the locker: Dot's suitcase, two tickets." },
  four_pieces_of_a_letter: { put_it_together: "\"Ma, don't let the gray gloves in.\"" },
  mrs_toths_furniture: { read_him_his_own_order: "The Ragman swore it, not the landlord." },
  captain_royce: { the_captains_drawer: "Envelopes from Crown Hill, every Friday." },
  box_forty_one: { what_the_list_says: "Dot, buried a day before she ran.", get_the_lid_up: "Boots. Nobody in them." },
};

export const found = { ...act1 } as Readonly<Record<CaseId, Readonly<Record<string, string>>>>;

/** What a step of a case told him once it was filled, or null for one that asks nothing. */
export const foundIn = (id: CaseId | null, step: string): string | null => (id === null ? null : (found[id]?.[step] ?? null));
