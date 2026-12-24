// SCP-3899 (2026-12-24): not built yet. It says what it asks of him, and none of it happens.

import type { Foe } from "./foe.ts";

export const truck: Foe = {
  about: "A black truck whose driver says he's the death of all barriers. Your cage is one.",
  says: () => "It pushes your bars from outside as hard as it would from inside.",
};
