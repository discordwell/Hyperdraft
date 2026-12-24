// SCP-1370 (2026-12-24): not built yet. It says what it asks of him, and none of it happens.

import type { Foe } from "./foe.ts";

export const robot: Foe = {
  about: "It has declared war on everybody here, a houseplant too. The houseplant won.",
  says: () => "If it's still loose as your turn ends, it's somebody new, and has forgotten all its Fright.",
};
