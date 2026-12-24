// SCP-4384 (2026-12-24): not built yet. It says what it asks of him, and none of it happens.

import type { Foe } from "./foe.ts";

export const hawk: Foe = {
  about: "There's nothing inside this hawk but noise. In a storm, the thunder comes out of the bird.",
  says: () => "As your turn ends, your loudest card comes back out of it: that noise lands again.",
};
