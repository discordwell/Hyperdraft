// Mirrors of the city, far off, turn their light on something, one after another.

import type { Shows } from "../scene.ts";
import type { Happens } from "../table.ts";

export const mirrors = (_what: Extract<Happens, { readonly is: "mirrors" }>): Shows => () => [];
