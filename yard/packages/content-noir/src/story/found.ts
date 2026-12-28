// What he finds in a case, step by step: a step that asks something, and its answer once it is filled. By the case's id,
// then the step's own id (the first word given to `step(...)`). A step that is a deed ("Get them over the wall") has
// none. The client shows it as the step fills, on the case's receipt and in the casebook. Outside `content`, so no hash,
// seed or trace moves.
//
// Seven words at the most, 56 letters, and only what the case itself shows or its people say. It names what it is about:
// the slip, the receipt and the casebook show it without its question, so "In his hatband" tells nobody anything.

import type { CaseId } from "@yard/core";

/** The step of a case, by its own id, and what it told him. */
type Found = Readonly<Record<string, Readonly<Record<string, string>>>>;

const act1: Found = {
  somebodys_been_in_her_room: { who_sent_you: "The Ragman sent them for his book.", the_loose_floorboard: "Dot's timetable. The midnight train is ticked." },
  night_court: { junes_story: "A man in gray gloves frightened Dot." },
  fulton_street_at_dawn: { what_dot_took: "Dot took the Ragman's book of debts." },
  the_jungle_under_the_viaduct: { dots_bedroll: "Dot's lockpicks, and a clipping about you." },
  sorkins_vault: { the_tickets: "Some debtors are sent to Crown Hill." },
  the_roofs: { the_ledgers_last_page: "The Ragman promised Dot to Crown Hill." },
  the_ledger_cage: { dots_page: "The Ragman promised Dot to Crown Hill." },
  wine_cellar: { find_the_bottle: "Wine bottled in 1849, for C. Ashworth." },
  closing_time_at_the_anchor: { who_wants_the_letter: "Ashworth lends the Ragman whatever he asks." },
  // Burned or not: with the letter in the fire he reads the same in the other papers.
  ashworth_study: { search_the_study: "Ashworth's desk is full of gray gloves.", the_locked_cabinet: "Ashworth lends the Ragman whatever he asks." },
  chalk_on_the_water_tower: { the_mark_by_matchlight: "A mark no tramp in Harrow draws." },
  the_gray_homburg: { the_crates: "Silver hand mirrors, two hundred of them.", the_bill_of_lading: "Mirrors, bound for a Crown Hill charity." },
  a_clean_pair_of_hands: { the_coat_lining: "A harmonica in the dead man's lining.", who_he_was: "Whistling Joe Mercer. He played for nickels." },
  ninth_street_shakedown: { what_they_took: "The Ragman collects on dead men's loans." },
  sorkin_writes_everything_down: { twenty_eight_years_of_tickets: "The Ragman's vault is under his loft.", the_silver_buyer: "A Crown Hill charity buys his silver." },
  big_sals_back_office: { the_ledger: "Ida Pruitt's page. One girl, on account." },
  twelve_dollars_and_a_watch: { who_paid_him: "A swell in gray hired the Peacoat." },
  shell_game_act1: { watch_the_shells: "There's no pea under any shell." },
  a_truck_off_pier_nine_act1: { the_glovebox: "Friday's envelope, for Captain Royce." },
  the_ragmans_cart_act1: { which_cart: "Forty coats, off dead men's backs." },
  coffee_in_the_jungle_act1: { ask_tuesday_about_him: "The new man sells the Ragman names." },
  dips_on_the_trolley_act1: { spot_the_dips: "The dips learned at Cable Street School." },
  the_eleventh_day_of_the_dance: { number_thirty_ones_locker: "Dot's good shoes, and a railroad map." },
  two_undertakers: { who_he_was: "Emil Benes, docker. He owed the Ragman." },
  // Whichever horse comes home first: the lead asks what car it was, and he pays with that.
  the_tin_derby: Object.fromEntries(["the_favorite", "aunt_clara", "second_mortgage", "honest_mistake", "gone_sunday"].map((h) => [h, "A gray Packard came for Dot."])),
  three_minutes_with_victor: { under_his_straw: "Dot's blanket. Nobody looks behind a bear." },
  the_ice_house: { which_block_hes_in: "A man in ice, chalked. No boots." },
  cuffed_to_the_witness: { down_the_back_stairs: "Sid will swear Crown Hill buys debtors.", where_he_threw_the_key: "Sid says Dot read the Ragman's book." },
  nobody_touches_him: { his_coat_pocket: "A gray Packard's number. City plates." },
  ma_mulcahys_table: { the_girl_upstairs: "Dot slipped out back, shoes in hand." },
  fingers_farrow: { which_car: "Farrow sleeps in car nine, behind curtains.", his_pockets: "Thirty watches. One of them is yours." },
  visiting_hours: { what_frankie_saw: "The man went in alive, palms chalked." },
  day_twenty: { the_man_holding_the_bet: "Big Sal bet. A saw was cheaper." },
  mrs_abernathy_goes_in: { the_ledger_behind_the_bar: "Half of Tar Street owes the Ragman.", the_count_room: "Friday's money, boxed for Crown Hill." },
  five_on_the_stairs: { over_the_tracks: "Dot's suitcase. Two tickets, the midnight train." },
  four_pieces_of_a_letter: { put_it_together: "\"Ma, don't let the gray gloves in.\"" },
  mrs_toths_furniture: { read_him_his_own_order: "The Ragman evicted her, not the landlord." },
  captain_royce: { the_captains_drawer: "Envelopes from Crown Hill, every Friday." },
  box_forty_one: { what_the_list_says: "Dot, buried a day before she ran.", get_the_lid_up: "Dot's coffin holds boots, and nobody." },
};

const act2: Found = {
  down_number_nine: { what_the_deep_shift_digs: "Black glass, crated for Mr. Ashworth's League." },
  the_women_at_the_gate: { break_a_crate: "Black glass, stenciled for Crown Hill." },
  union_hall_the_last_rally: { the_mens_debts: "Every note is signed over to Ashworth.", the_lamp_on_the_floor: "A League pin, dropped in the hall." },
  both_sides_of_the_street: { read_walts_report: "Number Nine runs under the lake." },
  sluice_gate_nine: { the_payroll_book: "The mine's paybook is stamped Ashworth Trust." },
  the_mayors_special: { into_his_own_microphone: "The mine's paybook is stamped Ashworth Trust." },
  election_night: { recount_the_first_ward: "Six hundred votes. Four hundred voters.", recount_the_third: "Every Third Ward ballot in one handwriting.", recount_the_cut: "Nobody in the Cut voted for him." },
  crates_off_the_molly_b: { a_crate_cracked: "Whisky, under two inches of haddock.", the_stencil: "The whisky goes to the company store." },
  the_steward_in_the_footing: { the_site_office: "Walt's four reports, all stamped as read.", the_men_who_wont_say_his_name: "Walt told them not to go down.", the_survey: "Number Nine runs under the lake." },
  rosa_hears_things: { read_his_tell: "The bookkeeper straightens his cuffs before lying.", the_payroll_figure: "Special police are paid double the strikebreakers." },
  the_hill_account: { the_deposit_books: "The same sum in silver, every Friday.", the_signature: "C. Ashworth signed for the silver." },
  glass_plates: { develop_the_plate: "Lake water, coming into Number Nine.", read_the_bearings: "Forty drowned. The mayor's grandfather is dry." },
  last_call_at_the_gilded_bell: { the_coat_check: "The mayor's office, paying Coyle's gunmen." },
  the_deacons_furnace: { the_pages_that_havent_burned: "Forty special police. Balance to Crown Hill." },
  pour_night: { the_night_roster: "Three men in the forms, concrete coming." },
  bennys_envelope: { the_envelope: "From the Hale-for-Mayor Committee, for you." },
  the_policy_writer_act2: { spot_the_slips: "The betting slips were in his hatband.", the_days_take: "Four hundred and seventeen dollars, in nickels." },
  the_tunnel_mouth_act2: { the_crates: "Black glass, stenciled for Crown Hill." },
  the_bag_man_act2: { which_bag: "He never set the right bag down.", the_bag: "A deposit for the Hale-for-Mayor Committee." },
  coffee_on_the_picket_line_act2: { ask_the_old_man: "Number Nine always leaked, says its digger." },
  rye_on_the_trolley_act2: { which_suitcases: "The rye's in the suitcases that clink." },
  going_up: { what_fitch_is_carrying: "Coyle's gunmen, paid a week ahead." },
  one_of_each: { strike_the_dead: "The landlady's husband voted four times." },
  the_other_detective: { the_bellhops_story: "A miner took papers into Room 512.", the_register: "Room 511: Harlan Dunne. Hale pays.", the_connecting_door: "Dunne took the miner's papers next door." },
  the_judges_private_bottle: { get_it_signed: "The judge's name, to open Number Nine." },
  on_the_book: { the_big_book: "A dead man's card, still open." },
  the_powder_shed: { the_companys_seal: "The company stole its own powder." },
  soldier_dace: { the_water_bottle: "Salt water, from the company doctor." },
  the_breakwater_light: { the_boats_name: "The Molly B., with no lights." },
  the_wire_chief: { your_own_line: "Your line's been tapped since Ida came." },
  yes_or_no: { what_did_you_see: "Lake water, where the map said rock.", who_told_you: "The miners' wives told you, every one." },
  the_old_mans_last_box: { the_box: "The bank's letters, half from Crown Hill." },
  the_roxy: { which_row: "The clerk hid under a lady's coat.", whats_under_his_coat: "Number Nine's books. Forty men, no names." },
  air: { what_the_divers_came_for: "A slab of black glass." },
  air_to_the_strongroom: { what_the_divers_came_for: "A slab of black glass." },
  everybody_sit_down: { the_glass: "Bitter almonds, under the brandy.", the_alibi: "Julian's shoes are wet. He went out." },
  the_night_exchange: { crown_hill_the_first_time: "\"Has Friday's silver gone up?\"", crown_hill_again: "\"The Hill remembers its witnesses.\"" },
  dutch_albrechts_funeral: { look_in_the_coffin: "Three numbers on a card, with Dutch." },
  the_long_drift: { find_the_seam: "Black glass, and no end to it.", copy_the_marks: "The seam has the water tower's mark." },
};

const act3: Found = {
  the_reading_room: { tuesdays_marks: "Rent, since 1849. Paid in people.", names_for_the_missing: "The missing men, every one marked Paid." },
  lot_thirty_one: { lot_thirty_one: "Dot's page. Opening bid, two dollars.", the_first_page_of_the_roll: "Rent, since 1849. Paid in people." },
  the_man_in_the_rain: { his_chalked_palms: "Chalk, ground in. It won't wash off." },
  stop_press: { the_reversed_type: "Eleven obituaries, all dated tomorrow.", the_foreman: "Ashworth wrote tomorrow's death notices himself." },
  ashworths_mirrors: { what_the_glass_shows: "Somebody else's room, and somebody in it." },
  the_athenaeum_choir: { count_the_voices: "Forty mouths, and forty-one voices." },
  every_death_in_harrow: { the_october_ledgers: "One cause of death, since 1849.", the_signature: "One hand, eighty-two years: C. Ashworth." },
  the_shell_game_act3: { watch_the_shells: "Chalk under all three shells." },
  a_truck_off_pier_nine_act3: { the_glovebox: "A one-way map to Crown Hill." },
  the_paddy_wagon_act3: { the_drifters_story: "A gray man's handshake chalked his palm." },
  the_dead_cart_act3: { which_body: "The widow's husband still has his boots." },
  coffee_in_the_jungle_act3: { ask_tuesday_about_him: "The coffee runs through Tuesday's guest." },
  the_last_car_up_the_hill_act3: { spot_the_marked_man: "The marked man has a chalked palm." },
  the_wrong_husband: { what_only_he_would_know: "One husband can't say his wife's name.", the_window_behind_him: "Only one husband has a shadow." },
  the_undertaker: { the_register: "Nine burials, all paid by the League.", the_one_thats_nailed_shut: "Scratches, on the inside of a coffin." },
  the_quiet_house: { the_linen_room: "Forty beds, and every one asleep.", the_charts: "Everyone came for a week. Nobody left." },
  the_croupier: { the_wheel: "The wheel stops wherever he wants it.", the_house_book: "The losers sign. The Trust collects." },
  the_other_mr_sloane: { which_of_us_signed_it: "He signed it with his left hand." },
  the_bailiff_calls: { read_the_writ: "Everything you own, down to your name.", whose_name_is_on_it: "You witnessed the writ yourself, in 1921." },
  dead_letter_office: { the_pigeonhole: "A bill from the Trust, dated 1921." },
  the_funhouse: { which_one_is_the_door: "The door's the mirror you're not in." },
  the_leagues_free_clinic: { the_donors_list: "Forty names. Nobody over thirty.", the_cold_room: "Shelves of blood, addressed to Ashworth." },
  around_the_block: { which_window: "One window on the block is lit.", which_door: "One door on the block opens out.", whats_the_number: "The house never had a number." },
  ten_cards: { which_way_is_up: "Spit runs down. Up's the other way." },
  five_chairs: { whose_gloves_are_on_the_tray: "Ashworth's gloves. He's under a towel." },
  the_client_wants_to_go: { read_him_what_he_signed: "Twenty good years. They're up at midnight." },
  five_at_table: { name_the_dead: "Three of the five are long dead." },
};

export const found = { ...act1, ...act2, ...act3 } as Readonly<Record<CaseId, Readonly<Record<string, string>>>>;

/**
 * What somebody told him as a case closed, by the words they said (a case story's `cracked`, `passed` or a swap's), as he
 * writes it down: only where it names somebody or something he is after that no step of the case answers. The casebook
 * alone shows it; the close itself has the voice.
 */
export const heard: Readonly<Record<string, string>> = {
  "Dot went out by the window, mister. In a hurry.": "Dot left by the window, in a hurry.",
  "She ran for the Viaduct.": "Dot ran for the Viaduct.",
  "She left these. And a mark on my pillar that ain't one of ours.": "There's a strange mark on Tuesday's pillar.",
  "I owe Fritz Haller eleven dollars, and now he wants a letter out of Mr. Ashworth's study instead.": "Haller wants a letter from Ashworth's study.",
  "Two in the morning, a Packard pulls up. A fella all in gray gets out and chalks that thing.": "A man in gray comes in a Packard and chalks the mark.",
  "That's three this month out of the lake with no shoes on.": "Three drowned men this month, and no shoes.",
  "It wasn't the Ragman that Dot was scared of, mister. It was some gentleman.": "Dot feared some gentleman, not the Ragman.",
  "That reporter's notebook was all bums going missing out of the jungle.": "A reporter's notebook: men missing from the jungle.",
  "It was never my money, Mr. Sloane. Ida Pruitt owes Mr. Ashworth, up on Crown Hill.": "Ida Pruitt owes Mr. Ashworth, up on Crown Hill.",
  "It was never the Ragman's money, Augie. Ida Pruitt owes Mr. Ashworth, up on Crown Hill.": "Ida Pruitt owes Mr. Ashworth, up on Crown Hill.",
  "The Ragman taught her pockets. \"That's for the lucky ones,\" she told me. \"The rest go up Crown Hill.\"": "The Ragman's unlucky ones go up Crown Hill.",
  "It's a gray Packard, he says, and he never saw the man who pays him.": "The car after Dot is a gray Packard.",
  "You see a lot from a flagpole. A gray car stops on Cable Street every night at two, he says.": "A gray car stops on Cable Street at two each night.",
  "Some fella in gray gloves signed for her.": "A man in gray gloves signed for Dot's coffin.",
  "Nobody pays, then, and nobody digs. We sit down in Number Nine until election day.": "The miners sit in Number Nine until election day.",
  "We're going down to sit in Number Nine until election day. Nobody digs for Hale till then.": "The miners sit in Number Nine until election day.",
  "It all goes out again on Monday, to the mayor's campaign.": "On Mondays the silver goes to the mayor's campaign.",
  "That take belongs to the Ashworth Trust, Sloane. I collect for them now that the Ragman's dead.": "Big Sal collects for the Ashworth Trust now.",
  "Those are company divers. They work the old flooded tunnels.": "Company divers work the old flooded tunnels.",
  "They still had Dot's father's card. He died down there ten years ago, and they've billed Ida ever since.": "Ida's been billed ten years for a dead man.",
  "A mile of props down there, and no payroll for it. Somebody's digging for free.": "Somebody digs the long drift for free.",
  "That's your name next to mine, mister. You'll tell the judge about that.": "Your name is next to Dot's.",
  "Last time they lit a new lamp down here, the jungle was empty by spring.": "They light a new lamp, and the jungle empties.",
};

/** What a step of a case told him once it was filled, or null for one that asks nothing. */
export const foundIn = (id: CaseId | null, step: string): string | null => (id === null ? null : (found[id]?.[step] ?? null));
