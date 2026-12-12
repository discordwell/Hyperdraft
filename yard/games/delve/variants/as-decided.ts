// As decided: the pack as written, the game's default variant, with the forks T5 r1 closed written into it
// (bible/forks.json `settled`). It sets nothing. Its title and its sentence are what a player would say of it, never
// the fork's arm name (ask T7-variant-titles: "As decided" was the workshop's word, met in a save's line).

import type { VariantFile } from "../../../packages/core/src/index.ts";

export const AS_DECIDED_FILE: VariantFile = {
  title: "Standard",
  about: "The game with nothing changed.",
  sets: {},
};
