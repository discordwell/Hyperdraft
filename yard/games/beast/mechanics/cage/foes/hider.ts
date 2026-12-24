// SCP-9404 (2026-12-24): not built yet. It says what it asks of him, and none of it happens.

import type { Foe } from "./foe.ts";

export const hider: Foe = {
  about: "Bigger than a bear, and nobody has ever seen all of it. Today it's behind a doctor.",
  says: () => "While it's loose, you can't aim two cards in a row: you lose sight of it.",
};
