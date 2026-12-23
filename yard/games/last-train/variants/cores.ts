// A run with a kind of deck handed over, for measuring: `core-ash` and the others, one for each deck of players/cores.ts.
// Act 1 is the game's own, the same run under every one of them; as Act 2 opens the kind's deck, fittings and carriages take
// the place of the run's, and as Act 3 opens it is given the six cards more. Her health, her money and her riders are hers.

import type { VariantFile } from "../../../packages/core/src/index.ts";
import type { CoreKey } from "../players/cores.ts";
import { CORES, CORE_KEYS } from "../players/cores.ts";

const fileOf = (key: CoreKey): VariantFile => {
  const { act2, adds } = CORES[key];
  return {
    title: `Core: ${key}`,
    about: `The run is handed the ${key} deck as Act 2 opens, and six more of its cards as Act 3 does.`,
    measure: true,
    sets: {
      "tuning.mech.train.handedDeck": act2.deck,
      "tuning.mech.train.handedFittings": act2.fittings,
      "tuning.mech.train.handedCars": act2.flatcars,
      "tuning.mech.train.handedMore": adds,
    },
  };
};

/** Each by its variant's name. */
export const CORE_FILES: Readonly<Record<string, VariantFile>> = Object.fromEntries(CORE_KEYS.map((k) => [`core-${k}`, fileOf(k)]));
