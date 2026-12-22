// A Wreck: somebody's train beside the line. Its loose fitting is there for the taking, and a better one is under it.

import type { Choice } from "./rows.ts";

export const WRECK: readonly Choice[] = [
  { key: "loose", name: "Take what's loose", steps: [{ do: "fitting", of: ["common"], n: 1 }] },
  { key: "under", name: "Go under for a better one", steps: [{ do: "lose", n: 8 }, { do: "fitting", of: ["uncommon", "rare"], n: 2 }] },
];
