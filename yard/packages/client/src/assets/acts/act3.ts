// Act 3's rooms, names and borrowed looks (look.ts).

import { noir } from "@yard/content-noir";
import type { ActLook } from "./look.ts";
import { s } from "./look.ts";

/** The last act's boss cases (rules 107, 193): one for each kit, as content's boss variants name them. */
function houseCases(): readonly string[] {
  const boss = noir.content.acts.at(-1)!.boss;
  return [...new Set([...boss.variants.map((v) => v.case as string), boss.fallback as string])];
}

export const act3Look: ActLook = {
  settings: {
    the_civic_improvement_ball: s("crown_hill", "room", "hearth", "the Civic Improvement Ball in the Athenaeum's ballroom"),
    the_reading_room: s("crown_hill", "room", "shelves", "the Athenaeum's reading room at night"),
    // The Ashworth House (Her Mark 4c, C10): the last boss's ten forms, one for each kit, all in the chamber under Crown
    // Hill where the Long Stair and the Spur were played.
    ...Object.fromEntries(houseCases().map((id) => [id, s("crown_hill", "cellar", null, "the chamber under Crown Hill, before the glass")])),
    the_man_in_the_rain: s("flats", "street", null, "under the Kessler Viaduct in the rain"),
    the_lamplighters_round: s("flats", "street", null, "the rail yards on the lamplighter's round"),
    stop_press: s("narrows", "room", "racks", "the Ledger's press room at the stop press"),
    ashworths_mirrors: s("crown_hill", "room", "hearth", "Ashworth's house on the Hill, its mirrors"),
    the_athenaeum_choir: s("crown_hill", "room", "bench", "the Athenaeum's choir loft"),
    every_death_in_harrow: s("crown_hill", "room", "shelves", "the Recorder's office of every death in Harrow"),
    the_shell_game_act3: s("flats", "street", "stand", "the corner of Cable and Ninth, after dark"),
    rats_in_the_coal_cellar_act3: s("flats", "cellar", "chute", "a tenement coal cellar under the chute"),
    a_truck_off_pier_nine_act3: s("narrows", "pier", "truck", "the end of Pier Nine over cold water"),
    two_drunks_swinging_act3: s("narrows", "street", null, "the street outside the Anchor on Pier Nine"),
    the_paddy_wagon_act3: s("flats", "street", "wagon", "a Flats street beside a police paddy wagon"),
    the_dead_cart_act3: s("narrows", "pier", "cart", "Pier Nine, beside the dead cart"),
    coffee_in_the_jungle_act3: s("flats", "street", null, "the hobo jungle under the Kessler Viaduct"),
    the_last_car_up_the_hill_act3: s("flats", "street", "trolley", "the last trolley up the Hill"),
    // The new fights (content-noir act3/fights/), one line each.
    the_wrong_husband: s("flats", "room", null, "supper at the Sabos' table on Tar Street"),
    strand_at_my_door: s("flats", "room", "bed", "Sloane's landing on Cable Street"),
    the_undertaker: s("narrows", "room", "slab", "the back room of Crale and Sons, undertakers"),
    pruitt_against_the_ashworth_trust: s("flats", "room", "bench", "Courtroom One at night, five windows lit behind the bench"),
    the_midnight_incline: s("crown_hill", "room", null, "inside the cable car on Crown Hill, five people asleep along the windows"),
    the_quiet_house: s("crown_hill", "room", "bed", "a ward of the League's rest home after lights out"),
    the_croupier: s("crown_hill", "room", "bar", "the members' room of the Athenaeum Club after midnight"),
    the_other_mr_sloane: s("flats", "room", "desk", "your own office turned about as in a mirror, somebody else in your coat"),
    the_bailiff_calls: s("flats", "room", null, "Sloane's landing on Cable Street, a tall mirror by the coat rack"),
    forty_men_at_the_pay_window: s("cut", "room", null, "the pay window of the old colliery office"),
    dead_letter_office: s("narrows", "room", "shelves", "the sorting room under the Main Post Office"),
    the_funhouse: s("crown_hill", "cellar", null, "the House of Mirrors at Lakeside Park, shut for the winter"),
    the_leagues_free_clinic: s("narrows", "cellar", null, "a whitewashed cellar in the Narrows, the League's free clinic"),
    around_the_block: s("flats", "street", "wagon", "Cable Street at ten past three"),
    ten_cards: s("narrows", "box", null, "a box with the lid nailed down"),
    after_hours_at_lindauers: s("lantern_row", "street", null, "Lantern Row outside Lindauer's windows, after hours"),
  },
  names: {
    "the shell man": null,
    "the muscle": null,
    "the big one": null,
    "the little one": null,
    "the new man": null,
    "a footman": null,
    "the night porter": null,
    "the man in the rain": null,
    "the hearse man": null,
    "a masked gentleman": null,
    "the Forty-First": null,
    "the back row": null,
    "the night clerk": null,
    "the undertaker's man": null,
    "the chalker": null,
    "the cart driver": null,
    "the undertaker": null,
    "the hymn-singer": null,
  },
  paintedAs: {
    // Graves is Act 1's butler, the same man; Ashworth's Reflection is Ashworth's own poses, silvered by the stage
    // (stage/figure-shade.ts; Her Mark 4c, rulings 11 and 12).
    graves: "butler",
    ashworths_reflection: "ashworth",
    // The new fights' people, each on a man's painting until his own is made (their bodies: stage/noir-cast-act3.ts).
    janos_sabo: "sandhog",
    the_wrong_one: "sandhog",
    lt_strand: "precinct_dick",
    guest_on_the_stairs: "masked_guest",
    amos_crale: "butler",
    pallbearer: "usher",
    drowned_miner: "deep_shift",
    ashworth_in_court: "ashworth",
    gallery_guest: "masked_guest",
    ashworth_at_the_top: "ashworth",
    the_conductor: "flatfoot",
    nell_asleep: "nightbird",
    doc_asleep: "professor",
    rosa_asleep: "nightbird",
    tuesday_asleep: "ragpicker",
    ida_asleep: "nightbird",
    matron_pruce: "nightbird",
    ward_sleeper: "hollow_man",
    valentine_orr: "bookkeeper",
    the_other_sloane: "precinct_dick",
    ezra_lott: "precinct_dick",
    the_bailiffs_mover: "goon",
    dedrick_loom: "professor",
    night_sorter: "bookkeeper",
    window_dummy: "masked_guest",
    man_in_the_glass: "precinct_dick",
    orderly: "bouncer",
    man_in_gray: "torpedo",
    man_on_the_lid: "usher",
  },
  painted: { ward_sleeper: "quiet_sleeper", the_other_sloane: "other_mr_sloane", night_sorter: "mail_sorter", orderly: "clinic_orderly", window_dummy: "window_dummy_1" },
  rooms: { the_bailiff_calls: "the_bailiff_comes_up" },
  standsAs: {},
  wears: { mrs_sabo: "landlady", mrs_sabo_supper: "mrs_sabo", nurse_marrow: "housekeeper" },
  facesAs: { mrs_sabo: "neighbor", nurse_marrow: "housekeeper" },
  voices: [],
};
