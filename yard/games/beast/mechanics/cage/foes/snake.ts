// SCP-8647 (2026-12-24): not built yet. It says what it asks of him, and none of it happens.

import type { Foe } from "./foe.ts";

export const snake: Foe = {
  about: "A snake made of doors. The better a door is locked, the more it wants it.",
  says: () => "While it's loose, its next move opens the last cell you shut, once a fight.",
};
