// SCP-9192 (2026-12-24): not built yet. It says what it asks of him, and none of it happens.

import type { Foe } from "./foe.ts";

export const squonk: Foe = {
  about: "It cries all day, and if you startle it, it's only water.",
  says: () => "When it breaks, it melts into a puddle, and runs in with your next turn's first card.",
};
