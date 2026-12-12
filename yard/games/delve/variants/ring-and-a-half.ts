// Ring and a half: fork spike-bill (bible/forks.json), kept open by T5 r1 as a named variant. A spike's ring is one and
// a half noise, so each spike's bill is steeper and its upside stays as it is (P1).
//
// Why it is open: on the Fell, where the fork's measure looks, Raise the Fold's walls and Light the Room's light answer
// their own arrivals, so no arm bills all four spikes; the players found the bill in the Salt and the Hall, carried by
// the act's count, and paid in Works as much as in health.
//
// What settles it (forks.json `settled.settles`): the run in order over all three acts, with the forge between fights
// and health and the act's count carried, for the reference player, each spike against a Pick in its place: health lost
// to arrivals and Works added by arrivals a run, and acts cleared. This variant wins if every spike's bill is above zero
// there with acts cleared not below the Pick's, and its bill is the larger.
//
// Its title and its sentence are what a player would say of it, never the fork's arm name (ask T7-variant-titles:
// "Ring and a half" was the workshop's word, met on the run line and the run bar's mark).

import type { VariantFile } from "../../../packages/core/src/index.ts";

export const RING_AND_A_HALF_FILE: VariantFile = {
  title: "Louder Spikes",
  about: "A spike makes one and a half noise wherever it would make one.",
  sets: { "tuning.mech.noise.ring": 15 },
};
