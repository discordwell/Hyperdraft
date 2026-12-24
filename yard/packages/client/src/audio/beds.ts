// What plays under a page (SPEC §8.8): a tune, the air of the place it stands in, and the rain where the picture rains,
// each carried from page to page and faded into the next. The tunes, the rain, the bar and the ninth floor are files from
// tools/audio/music.ts, which downloads each from audio.md's checked shortlist, checks its licence page says CC0, and
// normalizes it; the other places' air is drawn in the page (airs.ts).
//
// owner 2026-12-02, BRIEF §5: music is CC0; sound effects are synthesized.

import type { ActNo, CaseTier } from "@yard/core";
import type { Hub, ScreenKind } from "../shared/app/store.ts";
import { CASE_SETTINGS } from "../assets/settings.ts";
import type { Dress, Place } from "../assets/settings.ts";
import type { AirId } from "./airs.ts";
import type { BedId } from "./files.ts";

export type { BedId };

export const BED_IDS: readonly BedId[] = [
  "once-in-a-while",
  "stay-around",
  "drunken-saloon",
  "moil",
  "spy-loop",
  "passenger",
  "ambient-horror",
  "shadows-gather",
  "rain",
  "bar",
  "room-tone",
];

/** What plays under a page. */
export type Beds = { readonly music: BedId | null; readonly ambience: BedId | AirId | null; readonly rain: boolean };

/** Where the player is, as the beds read it. */
export type Where = {
  readonly screen: ScreenKind;
  readonly act: ActNo | null;
  readonly tier: CaseTier | null;
  /** The case he is in, or the one he has just left while its room is still on the page. */
  readonly caseId?: string | null;
  /** Between cases, where in the city. */
  readonly hub?: Hub["at"];
  /** He looks at what the pawnbroker has: bought from or not. */
  readonly shop?: boolean;
  /** The picture on the page has rain falling in it. */
  readonly raining?: boolean;
};

const BY_DRESS: Partial<Readonly<Record<Dress, BedId | AirId>>> = { bar: "bar", hearth: "air.fire", fire: "air.fire", trolley: "air.rails", bench: "air.hall" };
const BY_PLACE: Readonly<Record<Place, AirId>> = {
  district: "air.street",
  street: "air.street",
  pier: "air.dock",
  roof: "air.roof",
  room: "air.room",
  cellar: "air.cellar",
  loft: "air.room",
  box: "air.cellar",
};

/** The cases whose place is not what its table calls it: a room that is a ballroom, a street that is a rail yard's fire. */
const AT: Readonly<Record<string, BedId | AirId>> = {
  the_eleventh_day_of_the_dance: "air.dance",
  the_civic_improvement_ball: "air.dance",
  the_croupier: "air.room",
  captain_royce: "air.room",
  dutch_albrechts_funeral: "air.hall",
  the_wake_for_augie_sloane: "air.hall",
  election_night: "air.hall",
  the_roxy: "air.hall",
  the_reading_room: "air.hall",
  lot_thirty_one: "air.hall",
  yes_or_no: "air.hall",
  down_in_the_third: "air.hall",
  soldier_dace: "air.hall",
  the_old_mans_last_box: "air.cellar",
  cuffed_to_the_witness: "air.cellar",
  the_gray_homburg: "air.dock",
  crates_off_the_molly_b: "air.dock",
  the_breakwater_light: "air.dock",
  the_midnight_incline: "air.rails",
  the_mayors_special: "air.rails",
  going_up: "air.works",
  fingers_farrow: "air.works",
  stop_press: "air.works",
  the_dolan_brothers: "air.works",
  the_women_at_the_gate: "air.works",
  bread_over_the_wall: "air.works",
  pour_night: "air.works",
  he_cant_talk: "air.works",
  the_night_exchange: "air.works",
  the_wire_chief: "air.works",
  day_twenty: "air.roof",
  the_midnight_reading: "air.roof",
  chalk_on_the_water_tower: "air.roof",
  the_jungle_under_the_viaduct: "air.fire",
  coffee_in_the_jungle_act1: "air.fire",
  coffee_in_the_jungle_act3: "air.fire",
  the_man_in_the_rain: "air.fire",
};

/** The air of a case's place. A case no table knows yet is out in the street. */
export function airOf(caseId: string): BedId | AirId {
  const at = CASE_SETTINGS[caseId];
  return AT[caseId] ?? (at === undefined ? "air.street" : ((at.dress === null ? undefined : BY_DRESS[at.dress]) ?? BY_PLACE[at.place]));
}

function encounterMusic(act: ActNo | null, tier: CaseTier | null): BedId {
  // A boss has a tune of his own; nobody else borrows it.
  const boss = tier === "boss";
  if (act === 2) return "passenger";
  if (act === 3) return boss ? "shadows-gather" : "ambient-horror";
  return boss ? "spy-loop" : "moil";
}

/** Between two cases: the room he has just won stays about him until he is out of it, then the street, then his own office. */
function between(w: Where): BedId | AirId {
  if (w.screen === "reward" || (w.screen === "board" && w.hub === "close")) return w.caseId == null ? "air.street" : airOf(w.caseId);
  return w.screen === "board" && (w.hub === "walk" || w.hub === "map" || w.hub === "district") ? "air.street" : "air.office";
}

/** SPEC §8.8's table. Rest happens on the board, so it takes the board's beds. */
export function bedsFor(w: Where): Beds {
  // owner 2026-12-03: "if you can do the rain effects for scenes where it's raining I kinda dig it". Rain is heard where it
  // is seen to fall, and nowhere else.
  const rain = w.raining === true;
  if (w.shop === true || w.screen === "fence") return { music: "drunken-saloon", ambience: "bar", rain: false };
  switch (w.screen) {
    case "title":
    case "tellers":
    case "over":
      return { music: "once-in-a-while", ambience: "air.street", rain };
    case "board":
    case "reward":
    case "study":
      return { music: "stay-around", ambience: between(w), rain };
    case "encounter":
      return { music: encounterMusic(w.act, w.tier), ambience: w.caseId == null ? "air.street" : airOf(w.caseId), rain };
    case "room9":
      return { music: null, ambience: "room-tone", rain: false };
  }
}
