// Old Tuesday was drunk for all of it, and so was Augie: a blow misses oftener, and one that lands, lands twice.

import { WITNESS_NAMES } from "./names.ts";
import type { Witness } from "./witness.ts";

const DRUNK = 7;

export const OLD_TUESDAY: Witness = {
  name: WITNESS_NAMES["old-tuesday"],
  called: "Mr. Tuesday",
  face: "bust/tuesday",
  first: `You're at ${DRUNK} Drunk or worse: an attack marked to miss does nothing, and any other lands twice.`,
  exactly: `Your Drunk never drops under ${DRUNK}. An Attack card that isn't marked to miss does everything on it twice, for one price. A Steady one never misses.`,
  deal: {
    name: WITNESS_NAMES["old-tuesday"],
    face: `You're at ${DRUNK} Drunk or worse in every case. An attack marked to miss does nothing. Any other lands twice.`,
    sets: {},
    leaves: ["breath_mints", "smelling_salts"],
    rules: { drunkAtLeast: DRUNK, landsTwice: true },
  },
};
