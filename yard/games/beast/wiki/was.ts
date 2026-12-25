// What things were called before their names of today, by their ids: the wiki's search still finds each by its old name and answers
// with the new one; no page has an old name. "Turn It Up" was the name of Trending and is another card's now, so it finds that one.

import type { Was } from "../../../packages/wiki/src/own.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { PREFIX } from "../mechanics/cage/kind.ts";
import type { TrophyKey } from "../mechanics/types.ts";

const CARDS: Partial<Readonly<Record<KindKey, string>>> = {
  lights_out: "Lights Out",
  air_horn: "Air Horn",
  never_seen: "Never Seen This Before",
  musical_chairs: "Musical Chairs",
  measure: "Measure Twice",
  carry_set: "Carry the Set",
  read_rules: "Read Me the Rules",
  megaphone: "Megaphone",
  eleven: "Up to Eleven",
  cut_to_black: "Cut to Black",
  final_round: "Final Round",
  previously_on: "Previously On",
  unboxing: "The Unboxing",
  knitted: "Under Observation",
  short_circuit: "Short Circuit",
  bury_tape: "Bury the Tape",
  front_row: "The Front Row",
  across_hall: "Across the Hall",
};
const TROPHIES: Partial<Readonly<Record<TrophyKey, string>>> = {
  gaffer: "Gaffer Tape",
  bedtime: "Incident Report",
  night_vision: "Night-Vision Camera",
  laugh_track: "Laugh Track",
  folding_chairs: "Folding Chairs",
  name_tags: "Name Tags",
  late_checkout: "Late Checkout",
  // Until 2026-12-25, when they became SCPs.
  clown_car: "Clown Car",
  spare_key: "Doorstop",
  night_light: "Night Light",
  donation_box: "Donation Box",
  glow_stick: "Ice Pack",
  mixed_bag: "Mixed Bag",
  padlock: "The Old Padlock",
  toolbox: "Toolbox",
  clicker: "Tally Counter",
};
const byId = (names: Readonly<Record<string, string>>) => Object.fromEntries(Object.entries(names).map(([key, name]) => [`${PREFIX}${key}`, name]));

export const WAS: Was = { cards: byId(CARDS), relics: byId(TROPHIES), terms: { spooked: "Spooked" } };
