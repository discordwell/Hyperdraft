// The second foe of a hard room, on Hard (2026-12-23, as asked: "one more in each hard room of Acts 2 and 3 on Hard"): whoever
// that room's noise sends, once, by itself. Alone, its one foe was felled on turn one or two by the strongest decks before
// he had struck. He is named from turn one, comes in after the Work, and stands all of turn two with his move in sight. He
// is the fight's own: it ends once he has fallen too.

import type { EnemySlot, WaveDef } from "../../../packages/core/src/index.ts";

export const secondOnHard = (enemies: readonly EnemySlot[]): WaveDef => ({ enemies: enemies as [EnemySlot, ...EnemySlot[]], turn: 2, afterTurnEnd: true, hardOnly: true });
