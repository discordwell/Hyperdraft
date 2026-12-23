// The crane of a dock: its joint gives, or it hangs there as it was left.

import type { Shows } from "../scene.ts";
import type { Happens } from "../table.ts";

export const crane = (_what: Extract<Happens, { readonly is: "crane" }>): Shows => () => [];
