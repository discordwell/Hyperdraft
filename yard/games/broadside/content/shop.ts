// The odd things only shops have, as data.

import type { Oddity } from "../../../packages/run/src/types.ts";
import type { RunUse } from "./verbs.ts";

export const ODD = {
  toolkit: { price: 95, does: [{ v: "upgrade", n: 2 }] },
  plating: { price: 70, does: [{ v: "hullMax", n: 8 }] },
  crate: { price: 120, does: [{ v: "artifact" }] },
  mould: { price: 85, does: [{ v: "copy", n: 1 }] },
  patching: { price: 45, does: [{ v: "heal", n: 18 }] },
} as const satisfies Record<string, Oddity<RunUse>>;
