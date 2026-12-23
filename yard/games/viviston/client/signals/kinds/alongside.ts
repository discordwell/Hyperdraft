// Somebody comes out of the dark and lies beside her.

import type { Shows } from "../scene.ts";
import type { Happens } from "../table.ts";

export const alongside = (_what: Extract<Happens, { readonly is: "alongside" }>): Shows => () => [];
