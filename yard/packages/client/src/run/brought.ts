// What a run on Hard brings to the last day of each act: its health and money, its cards ("+" for a bettered one), what
// it carries, what it has done and whom it knows. Three an act, from whole runs of the test player that plays with care
// (tools/level/bench.ts `careful`), as each stood before the act's boss on 2026-12-23. The doors to the bosses open on
// them (boss-doors.ts).

import type { ActNo, FindDef } from "@yard/core";

export type Brought = {
  readonly hp: number;
  readonly maxHp: number;
  readonly gold: number;
  readonly cards: string;
  readonly relics: string;
  readonly flags: string;
  /** The cases it closed, first to last: its cold open is the first. */
  readonly closed: string;
  /** Who owes it one. */
  readonly favors?: string;
  /** The man who stands in this boss's fight for an errand the run did. */
  readonly sent?: string;
  /** How many fights a relic that wears out has been through. */
  readonly worn?: Readonly<Record<string, number>>;
  readonly byFists?: number;
  /** The pieces for the Ashworth House. */
  readonly kit?: readonly (FindDef & { readonly from: string; readonly elite: boolean })[];
};

export const BROUGHT: Readonly<Partial<Record<ActNo, readonly [Brought, ...Brought[]]>>> = {
  1: [
    {
      hp: 48, maxHp: 64, gold: 44,
      cards: "jab+ jab+ duck+ duck+ rough_up+ snoop shot_of_rye+ case_file+ gumshoe+ hangover the_hard_way bathtub_gin+ knock_down_drag_out under_the_table red_eye everybody_freeze airtight_case dutch_courage",
      relics: "bellboys_tip press_card ink_blotter rabbits_foot",
      flags: "burial_slip word_out ragman_paying sal_page",
      closed: "box_forty_one mrs_abernathy_goes_in the_eleventh_day_of_the_dance he_cant_talk fingers_farrow the_dolan_brothers big_sals_back_office",
      byFists: 2,
    },
    {
      hp: 46, maxHp: 84, gold: 95,
      cards: "jab+ jab+ duck+ duck rough_up+ snoop sweet_talk shot_of_rye case_file+ gumshoe+ hangover knock_heads inside_man rotgut big_score+ knock_down_drag_out word_gets_around+ crime_scene bad_temper pass_the_hat one_for_the_road",
      relics: "bellboys_tip swizzle_stick",
      flags: "burial_slip letter_burned word_out sorkin_tickets ragman_warned ragman_paying tuesday_taught",
      closed: "box_forty_one wine_cellar the_back_room_at_dunphys sorkin_writes_everything_down ma_mulcahys_table the_school_on_cable_street the_jungle_under_the_viaduct",
      sent: "mugger", byFists: 2,
    },
    {
      hp: 66, maxHp: 74, gold: 57,
      cards: "jab+ jab duck duck rough_up+ snoop sweet_talk shot_of_rye case_file+ gumshoe+ hangover blackjack+ the_hard_way inside_man mutual_friend+ hush_money throw_the_book pass_the_hat snap_judgment connections two_fingers crime_scene",
      relics: "swizzle_stick ward_bosss_card",
      flags: "word_out tuesday_taught ragman_paying sal_page",
      closed: "fulton_street_at_dawn he_cant_talk mrs_toths_furniture the_jungle_under_the_viaduct nobody_touches_him the_school_on_cable_street big_sals_back_office",
      byFists: 1,
    },
  ],
  2: [
    {
      hp: 54, maxHp: 92, gold: 151,
      cards: "jab+ jab+ duck+ duck+ rough_up+ snoop shot_of_rye case_file+ gumshoe+ hangover knock_heads inside_man+ rotgut big_score+ knock_down_drag_out word_gets_around+ crime_scene bad_temper+ pass_the_hat one_for_the_road+ moonshine kick_him_when_down+ dig_in sucker_punch+ police_whistle+ knock_down_drag_out+ the_whole_story by_the_book+ roundhouse+",
      relics: "bellboys_tip swizzle_stick late_hours getaway_car switchblade",
      flags: "burial_slip letter_burned word_out sorkin_tickets ragman_warned ragman_paying tuesday_taught special_police strike_broken coyle_pages walt_home",
      closed: "box_forty_one wine_cellar the_back_room_at_dunphys sorkin_writes_everything_down ma_mulcahys_table the_school_on_cable_street the_jungle_under_the_viaduct captain_royce section_four soldier_dace last_call_at_the_gilded_bell the_deacons_furnace down_number_nine both_sides_of_the_street",
      byFists: 3,
    },
    {
      hp: 70, maxHp: 70, gold: 119,
      cards: "jab+ jab+ duck+ duck+ rough_up+ snoop shot_of_rye+ case_file+ gumshoe+ hangover bleed_him_dry inside_man+ sleeve_card+ mark+ process_of_elimination under_the_table blackjack+ roundhouse bad_temper+ caught_red_handed+ bluff lead_with_your_chin+ payday+ process_of_elimination a_little_pressure ace_in_the_hole stakeout+",
      relics: "brass_knuckles lamp_pin little_black_book the_local_goes_in_first",
      flags: "word_out ragman_paying special_police walt_home strike_broken lapel_lamp",
      closed: "night_court the_ice_house mrs_abernathy_goes_in the_eleventh_day_of_the_dance two_undertakers three_minutes_with_victor the_pot the_ledger_cage section_four too_heavy down_number_nine soldier_dace bread_over_the_wall crates_off_the_molly_b union_hall_the_last_rally",
      sent: "torpedo", byFists: 3,
    },
    {
      hp: 90, maxHp: 96, gold: 72,
      cards: "jab+ jab+ duck+ duck+ rough_up+ sweet_talk+ shot_of_rye+ case_file+ gumshoe+ hangover the_hard_way shorthand lead_with_your_chin+ index_cards+ red_eye public_record lateral_thinking crime_scene closing_argument+ bathtub_gin red_eye smoking_gun bar_brawl+ index_cards+ airtight_case signed_statement bad_temper+ haymaker+ deduce+",
      relics: "steel_toes calling_card little_black_book blank_check the_local_goes_in_first forged_warrant field_glasses",
      flags: "letter_burned word_out tuesday_taught ragman_paying special_police strike_broken walt_home lapel_lamp",
      closed: "night_court wine_cellar mrs_abernathy_goes_in the_jungle_under_the_viaduct ma_mulcahys_table the_school_on_cable_street visiting_hours captain_royce section_four the_roxy soldier_dace too_heavy yes_or_no down_number_nine union_hall_the_last_rally",
      byFists: 3,
    },
  ],
  3: [
    {
      hp: 41, maxHp: 70, gold: 141,
      cards: "duck+ duck+ rough_up+ snoop shot_of_rye+ case_file+ hangover bleed_him_dry inside_man+ sleeve_card+ mark+ process_of_elimination under_the_table blackjack+ roundhouse bad_temper+ caught_red_handed+ bluff lead_with_your_chin+ payday+ process_of_elimination a_little_pressure ace_in_the_hole+ stakeout+ friends_in_low_places+ lateral_thinking pick_the_lock+ master_plan stiff_arm+ inside_man+ pass_the_hat+ back_alley_rules roundhouse+ palm_a_card+ eyes_open+",
      relics: "brass_knuckles lamp_pin little_black_book the_local_goes_in_first float black_cloth fight_card monocle violin_case field_glasses",
      flags: "word_out ragman_paying special_police walt_home strike_broken lapel_lamp lund_went league_knows tenants_out pay_book_1889 joe_named",
      closed: "night_court the_ice_house mrs_abernathy_goes_in the_eleventh_day_of_the_dance two_undertakers three_minutes_with_victor the_pot the_ledger_cage section_four too_heavy down_number_nine soldier_dace bread_over_the_wall crates_off_the_molly_b union_hall_the_last_rally sluice_gate_nine the_midnight_reading the_other_mr_sloane the_client_wants_to_go walk_tuesday_home the_undertaker the_bailiff_calls forty_men_at_the_pay_window the_reading_room",
      worn: {"the_local_goes_in_first":1}, byFists: 5, kit: [{ kind: "chant", name: "The last hymn on the air", from: "the_midnight_reading", elite: false }, { kind: "candle", name: "A drowned man's lamp", picture: "piece/taper", from: "forty_men_at_the_pay_window", elite: false }, { kind: "book", name: "The Trust's books", picture: "piece/page_one", from: "the_reading_room", elite: false }],
    },
    {
      hp: 86, maxHp: 86, gold: 77,
      cards: "jab+ jab+ duck+ duck+ rough_up+ sweet_talk+ shot_of_rye+ case_file+ gumshoe+ hangover the_hard_way+ shorthand+ lead_with_your_chin+ index_cards+ red_eye public_record+ lateral_thinking crime_scene+ closing_argument+ bathtub_gin red_eye smoking_gun+ bar_brawl+ index_cards+ airtight_case signed_statement bad_temper+ haymaker+ deduce+ last_man_standing+ chalked_palm grease_palm+ everybody_freeze a_little_pressure bathtub_gin mark+ the_long_con+ chalked_palm called_shot run_for_it+ absinthe+",
      relics: "steel_toes calling_card little_black_book blank_check the_local_goes_in_first forged_warrant field_glasses float index_box a_hard_man rosas_tab thermos",
      flags: "letter_burned word_out tuesday_taught ragman_paying special_police strike_broken walt_home lapel_lamp league_knows tenants_out",
      closed: "night_court wine_cellar mrs_abernathy_goes_in the_jungle_under_the_viaduct ma_mulcahys_table the_school_on_cable_street visiting_hours captain_royce section_four the_roxy soldier_dace too_heavy yes_or_no down_number_nine union_hall_the_last_rally the_mayors_special five_chairs the_lamplighters_round grudge_night the_quiet_house every_death_in_harrow the_athenaeum_choir the_reading_room",
      worn: {"the_local_goes_in_first":1}, byFists: 2, kit: [{ kind: "chalk", name: "Tuesday's mark", from: "carried", elite: false }, { kind: "candle", name: "A black candle", from: "every_death_in_harrow", elite: true }, { kind: "chant", name: "The choir's hymn", from: "the_athenaeum_choir", elite: true }, { kind: "book", name: "The Trust's books", picture: "piece/page_one", from: "the_reading_room", elite: false }],
    },
    {
      hp: 80, maxHp: 86, gold: 128,
      cards: "jab+ jab+ duck+ duck+ rough_up+ snoop+ shot_of_rye+ case_file+ gumshoe+ hangover blackjack+ the_hard_way+ inside_man+ mutual_friend+ hush_money throw_the_book pass_the_hat+ snap_judgment connections+ two_fingers crime_scene burned_bridges+ moonshine hot_toddy+ applejack+ called_shot index_cards+ everybody_freeze pass_the_hat+ public_record+ roundhouse+ spill_it+ weed_out+ marked_bill+ chalked_palm telegraphed+ bad_temper+",
      relics: "swizzle_stick ward_bosss_card blank_check umbrella two_headed_coin union_card late_hours black_cloth brass_knuckles getaway_car a_careful_man field_glasses bar_mirror",
      flags: "word_out tuesday_taught ragman_paying sal_page special_police payroll_figure coyle_pages strike_broken walt_home lapel_lamp league_knows tenants_out",
      closed: "fulton_street_at_dawn he_cant_talk mrs_toths_furniture the_jungle_under_the_viaduct nobody_touches_him the_school_on_cable_street big_sals_back_office captain_royce the_night_exchange rosa_hears_things the_deacons_furnace yes_or_no the_women_at_the_gate union_hall_the_last_rally election_night five_chairs the_funhouse lot_thirty_one the_undertaker every_death_in_harrow the_quiet_house the_dead_cart_act3 the_last_car_up_the_hill_act3",
      favors: "local_12", sent: "usher", byFists: 2, kit: [{ kind: "chalk", name: "Tuesday's mark", from: "carried", elite: false }, { kind: "book", name: "The Trust's books", picture: "piece/page_one", from: "lot_thirty_one", elite: false }, { kind: "candle", name: "A black candle", from: "every_death_in_harrow", elite: true }, { kind: "bell", name: "A trolley bell", picture: "piece/trolley_bell", from: "the_last_car_up_the_hill_act3", elite: false }],
    },
  ],
};
