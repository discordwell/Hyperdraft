// built.ts: a pair is weighed where somebody has built for it. Eight sorts of deck, each with the cards that feed it (put
// into the deck a run met the fight with) and the relics, Habits and cards that are paid by them (`halves`).
//
// A half is there or not by lot, so every two of a sort are met together in a quarter of its fights.

export type Built = { readonly name: string; readonly feeds: readonly string[]; readonly halves: readonly string[] };

export const BUILT: readonly Built[] = [
  { name: "drinks", feeds: ["bourbon", "coffee_royale", "applejack", "gin_rickey"], halves: ["corner_booth", "field_glasses", "bar_mirror", "bar_tab", "swizzle_stick", "gin_mill", "range_finder", "long_way_round", "mean_drunk", "con_artist", "word_gets_around", "dutch_courage"] },
  { name: "scries", feeds: ["second_look", "canvass", "peephole", "police_whistle"], halves: ["field_glasses", "old_badge", "pocket_loupe", "flashlight", "range_finder", "dossier", "monocle", "long_way_round", "dead_to_rights", "casing_the_joint", "legman"] },
  { name: "Grit", feeds: ["spit_on_your_hands", "lead_with_your_chin", "flurry", "stare_down"], halves: ["brass_knuckles", "range_finder", "lead_pipe", "steel_toes", "revolver", "switchblade", "working_stiff", "bad_temper", "short_fuse", "mean_streak", "hard_boiled", "dutch_courage"] },
  { name: "statuses", feeds: ["loose_lips", "bad_alibi", "a_little_pressure", "get_under_his_skin"], halves: ["switchblade", "dossier", "party_line", "calling_card", "ward_bosss_card", "rap_sheet", "getaway_car", "con_artist", "word_gets_around", "the_long_con", "long_memory", "mean_streak"] },
  { name: "Paired", feeds: ["inside_man", "pick_the_lock", "blackjack", "pass_the_hat"], halves: ["two_headed_coin", "matchbook", "marked_deck", "lamp_pin", "switchblade", "master_plan", "cut_me_in", "double_entry", "friends_in_low_places", "connections", "on_the_payroll", "con_artist"] },
  { name: "different symbols", feeds: ["cross_reference", "index_cards", "shorthand", "by_the_book"], halves: ["police_gazette", "ink_blotter", "reading_glasses", "index_box", "little_black_book", "switchblade", "mind_palace", "the_big_picture", "train_of_thought", "eureka", "the_dirt_on_him"] },
  { name: "Block and energy", feeds: ["inside_man", "applejack", "shorthand", "stiff_arm"], halves: ["thermos", "pawn_ticket", "sap_gloves", "umbrella", "matchbook", "rabbits_foot", "night_shift", "last_man_standing", "rainy_day_fund", "old_partner", "spare_no_expense", "late_hours"] },
  { name: "steps", feeds: ["dot_the_is", "off_the_books", "chaser", "night_owl"], halves: ["telephone_slug", "gold_tooth", "press_card", "float", "loaded_dice", "rubber_stamp", "gossip_column", "blank_check", "closing_argument", "case_board", "desk_job", "filing_system"] },
];
