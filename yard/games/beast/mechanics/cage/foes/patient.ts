// A Cured Patient (2026-12-22): it pushes nothing of its own (its `push` is 0, content/act2/things.ts), so it is a free
// head for whoever brings it in exactly and keeps quiet after. No hook: the cage's own rules do it all.

import type { Foe } from "./foe.ts";

export const patient: Foe = {
  says: () => "It lies down in the cage and pushes only with its panic.",
  more: [
    "Fright past its nerve is panic, and so is every noise it hears in the cage: calm it, or keep quiet.",
    "It is one more in the cage for prize money and for every card that counts them.",
  ],
};
