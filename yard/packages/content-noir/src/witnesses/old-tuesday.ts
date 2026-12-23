// Old Tuesday was drunk for all of it, and so was Augie: a blow misses oftener, and one that lands, lands twice.

import type { Witness } from "./witness.ts";

const DRUNK = 7;

export const OLD_TUESDAY: Witness = {
  name: "Old Tuesday",
  called: "Mr. Tuesday",
  face: "bust/tuesday",
  says: "He was drunk for all of it. So was I.",
  last: "What were we talking about?",
  exactly: `Your Drunk never drops under ${DRUNK}. An Attack card that isn't marked to miss does everything on it twice, for one price. A Steady one never misses.`,
  deal: {
    name: "Old Tuesday",
    face: `You're at ${DRUNK} Drunk or worse in every case. An attack that misses, misses. One that lands, lands twice.`,
    sets: {},
    leaves: ["breath_mints", "smelling_salts"],
    rules: { drunkAtLeast: DRUNK, landsTwice: true },
  },
};
