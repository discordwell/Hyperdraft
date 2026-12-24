// SCP-1568 (2026-12-24): not built yet. It says what it asks of him, and none of it happens.

import type { Foe } from "./foe.ts";

export const crab: Foe = {
  about: "A hermit crab in a fishing boat. Whatever's in a net, it takes out again.",
  says: () => "If it's loose as your turn ends, it reaches in and takes back whoever ran in last.",
};
