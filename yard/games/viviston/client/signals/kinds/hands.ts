// Her own hands do it: they do not agree, one takes what drifts by, or one goes to what hurts and does not dare to touch it.

import type { Shows } from "../scene.ts";
import type { Happens } from "../table.ts";

export const hands = (_what: Extract<Happens, { readonly is: "hands" }>): Shows => () => [];
