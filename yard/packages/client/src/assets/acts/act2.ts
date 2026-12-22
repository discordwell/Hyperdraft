// Act 2's rooms, names and borrowed looks (look.ts).

import type { ActLook } from "./look.ts";
import { s } from "./look.ts";

export const act2Look: ActLook = {
  settings: {
    // The spine, the variants, the street cases (act2-staged.md)
    last_call_at_the_gilded_bell: s("lantern_row", "room", "bar", "the Gilded Bell, a speakeasy on Lantern Row, at last call"),
    // Her Mark 4b (C4): the midpoint goes down Number Nine; the union hall is the act's late case, the last rally before
    // the vote, on its plate as before (bg/case/union_hall_thursday_night).
    down_number_nine: s("cut", "cellar", "cage", "Down Number Nine, the deep heading under the lake, by the lift's cage"),
    union_hall_the_last_rally: s("cut", "room", "bench", "the miners' union hall, the last rally before the vote"),
    sluice_gate_nine: s("cut", "cellar", null, "Sluice Gate Nine, deep in the Kessler Cut's tunnel works"),
    crates_off_the_molly_b: s("narrows", "district", null, "the Molly B unloading crates at a Narrows pier"),
    the_steward_in_the_footing: s("cut", "district", null, "a footing trench in the Kessler Cut"),
    rosa_hears_things: s("lantern_row", "room", "bar", "the back room of Rosa's place on Lantern Row"),
    the_hill_account: s("crown_hill", "room", "desk", "a counting room where the Hill's account is kept"),
    glass_plates: s("cut", "room", "shelves", "a survey office of glass-plate negatives"),
    section_four: s("cut", "cellar", null, "Section Four of the tunnel, fallen in"),
    the_deacons_furnace: s("lantern_row", "cellar", "fire", "the Deacon's furnace room under a church"),
    pour_night: s("cut", "street", null, "the forms at the Cut on pour night"),
    bennys_envelope: s("lantern_row", "room", "bar", "the Gilded Bell after hours"),
    the_policy_writer_act2: s("lantern_row", "district", null, "a Lantern Row corner where the policy writer works"),
    the_tunnel_mouth_act2: s("cut", "district", null, "the tunnel mouth at the Cut"),
    rye_under_the_bread_act2: s("narrows", "pier", "truck", "a bread truck at the end of Pier Nine"),
    the_wake_at_the_anchor_act2: s("narrows", "room", "bar", "a wake at the Anchor on Pier Nine"),
    the_raid_wagon_act2: s("flats", "street", "wagon", "a Flats street beside the raid wagon"),
    the_bag_man_act2: s("lantern_row", "district", null, "a Lantern Row alley where the bag man walks"),
    coffee_on_the_picket_line_act2: s("cut", "district", null, "the picket line at the Cut"),
    rye_on_the_trolley_act2: s("flats", "street", "trolley", "a trolley stop with a suitcase of rye"),
    // The new fights (content-noir act2/fights/), one line each.
    the_mayors_special: s("flats", "street", null, "under the lake trestle, where the campaign train runs"),
    going_up: s("lantern_row", "room", "cage", "the City Hall elevator, going up"),
    one_of_each: s("flats", "room", "desk", "the polling place in the Ninth Ward school"),
  },
  names: {
    "the collector": null,
    "the beat cop": null,
    "the wagon cop": null,
    "the dry squad dick": null,
    "the dock boss": null,
    "the harbor dick": null,
    "the walking delegate": null,
    "the company cop": null,
    "the gang boss": null,
    "the sergeant": null,
    "the night man": null,
    "the man with the kerosene": null,
    "the stoker": null,
    "his choir": null,
    "Gus's detective": null,
    "Benny's driver": null,
    "the numbers man": null,
    "his muscle": null,
    "the lookout": null,
    "the night boss": null,
    "the brother": null,
    Feeney: null,
    "the widow's brother": null,
    "the bag man": null,
    "the special policeman": null,
    "the one with the suitcase": null,
    "the dry agent": null,
  },
  paintedAs: {
    // Act 2's Mayor Hale and Pale Crawler have their own numbers and the figures painted for the men (Her Mark 4b, rulings 1 and 4).
    mayor_hale: "hale",
    pale_crawler_act2: "pale_crawler",
    // The new fights' people, each on a man's painting until his own is made (their bodies: stage/noir-cast-act2.ts).
    mayor_hale_special: "hale",
    bandsman: "bouncer",
    committee_lady: "nightbird",
    well_wisher: "picket_captain",
    tax_clerk: "bookkeeper",
    alderman_fitch: "bouncer",
    honest_abe_zucker: "precinct_dick",
    repeater: "bootlegger",
  },
  standsAs: { benny: "benny_lusk", trapped_sandhog: "sandhog" },
  wears: { cleo: "housekeeper", ninth_ward_voters: "strikers" },
  facesAs: { inspector: "ostrow", cleo: "housekeeper" },
  voices: [],
};
