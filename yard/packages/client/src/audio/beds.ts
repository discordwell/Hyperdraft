// Music and ambience beds (SPEC §8.8): one music bed and at most one ambience
// bed per kind of screen, crossfaded when the kind changes. The files come
// from tools/audio/music.ts, which downloads each from audio.md's checked
// shortlist, checks its licence page says CC0, and normalizes it.
//
// owner 2026-12-02, BRIEF §5: music is CC0; sound effects are synthesized.

import type { ActNo, CaseTier } from "@yard/core";
import type { ScreenKind } from "../shared/app/store.ts";

export type BedId =
  | "once-in-a-while"
  | "stay-around"
  | "drunken-saloon"
  | "moil"
  | "spy-loop"
  | "passenger"
  | "ambient-horror"
  | "shadows-gather"
  | "rain"
  | "bar"
  | "room-tone";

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

/** What plays under a screen. */
export type Beds = { readonly music: BedId | null; readonly ambience: BedId | null };

/** Where the player is, as the beds read it: the presented screen, the act, and the encounter's tier. */
export type Where = { readonly screen: ScreenKind; readonly act: ActNo | null; readonly tier: CaseTier | null };

const TITLE: Beds = { music: "once-in-a-while", ambience: "rain" };
const OFFICE: Beds = { music: "stay-around", ambience: "rain" };

function encounterMusic(act: ActNo | null, tier: CaseTier | null): BedId {
  const big = tier === "elite" || tier === "boss";
  if (act === 2) return "passenger";
  if (act === 3) return big ? "shadows-gather" : "ambient-horror";
  return big ? "spy-loop" : "moil";
}

/** SPEC §8.8's table. Rest happens on the board, so it takes the board's beds. */
export function bedsFor(w: Where): Beds {
  switch (w.screen) {
    case "title":
    case "newRun":
    case "over":
      return TITLE;
    case "board":
    case "reward":
    case "study":
      return OFFICE;
    case "fence":
      return { music: "drunken-saloon", ambience: "bar" };
    case "intro":
    case "encounter":
      return { music: encounterMusic(w.act, w.tier), ambience: null };
    case "room9":
      return { music: null, ambience: "room-tone" };
  }
}
