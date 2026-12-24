// SCP-1175 (2026-12-24): not built yet. It says what it asks of him, and none of it happens.

import type { Foe } from "./foe.ts";

export const goat: Foe = {
  about: "Metal statues that wake up at night. They can't bear anything newly built, and you've just built a cage.",
  says: () => "Once anything is in the cage, it smashes every bar you add.",
};
