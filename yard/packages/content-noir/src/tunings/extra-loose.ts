// Extra loose (2026-12-06, BRIEF 5.11): loose a step further the same way, built by tune-extra-loose.

import type { NamedTuning } from "@yard/core";

export const EXTRA_LOOSE: NamedTuning = {
  name: "extra-loose",
  title: "Extra loose",
  about: "Loose a step further: bigger and faster scaling, cheaper spikes, more generous rewards, enemies grown again.",
  sets: {
    "cards.bad_temper.base.passives.triggers.0.effect.0.n": 3,
  },
};
