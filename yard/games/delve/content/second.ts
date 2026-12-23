// The one more foe of a fight on Hard, in Acts 2 and 3 (2026-12-23, as asked: "one more in each hard room of Acts 2 and
// 3 on Hard", and then of their ordinary rooms). In a hard room it is whoever that room's noise sends: its one foe was
// felled on turn one or two by the strongest decks before he had struck. In an ordinary room it is one more of the foe
// at its front, but for A Mender at the Wall, which names a Stone Hound (content/act3/fights.ts `hard`): the strongest
// decks lost nothing in half of those rooms, since what stood there struck twice at most, into walls. An ordinary room
// whose own second wave is there by a set turn keeps only that (as asked). The bosses have none, nor the middle fights
// but Act 2's two newest, which name who comes (content/act2/fights.ts `hard`), nor Watch on the Shelf, where two of his
// kind at once were too many. He is named from turn one, comes in after the Work, and stands all of turn two with his
// move in sight. He is the fight's own: it ends once he has fallen too.

import type { EnemySlot, WaveDef } from "../../../packages/core/src/index.ts";

/**
 * What Hard does to a fight, in one sentence, said where the difficulty is chosen and once in the wiki, and nowhere else.
 * The words are as asked, 2026-12-23. The wall that opens is the hole behind her (mechanics/course/behind.ts).
 */
export const HARD_SAYS = "In Acts 2 and 3 more come in on turn two, and the wall behind you opens.";

export const second = (enemies: readonly EnemySlot[]): WaveDef => ({ enemies: enemies as [EnemySlot, ...EnemySlot[]], turn: 2, afterTurnEnd: true });
