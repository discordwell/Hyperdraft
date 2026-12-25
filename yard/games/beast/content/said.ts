// What is said in a fight: nothing (2026-12-23, the coordinator: "NO LINE BEFORE OR AFTER A FIGHT", on the owner's "There
// are a lot of words and they just mean nothing"). The bible keeps each room's way in and way out as its reasons.
// One is said: a boss's one line as he comes in. A room one hand long said its rule too, until the button that ends its turn
// said it (client/cage.tsx `endWords`; as asked, 2026-12-24).

import type { EnemyId, Line } from "../../../packages/core/src/index.ts";

/** A room's line over its first turn, or null; `first` is the thing at its front, whose line `says` is. */
export const saidIn = (p: { readonly says?: string }, first: EnemyId): Line | null => (p.says === undefined ? null : { who: { by: "enemy", enemy: first }, says: p.says });
