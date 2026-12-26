// The one more foe of a fight on Hard, in Acts 2 and 3 (2026-12-23, as asked: "one more in each hard room of Acts 2 and 3 on
// Hard", and then of their ordinary rooms). In a hard room it is whoever that room's noise sends: its one foe was felled on turn one
// or two by the strongest decks before he had struck. In an ordinary room it is one more of the foe at its front: the
// strongest decks lost nothing in half of those rooms, since what stood there struck twice at most, into walls. An ordinary
// room whose own second wave is there by a set turn keeps only that (as asked), but for Stone Hounds, where one more comes last
// (`LAST`; 2026-12-24). The bosses have none. The
// middle fights name who comes (`hard` in each act's fights.ts); the three that open Act 2 name nobody, where one more
// of the kind was too many. The Lamp-thief has a Lamp-eater beside his Hound: it comes for the lights in his sack and creeps
// in before it strikes (as asked, 2026-12-23). The page names each from the first turn on (course/joins.ts). He comes in after
// the Work and stands all of his first turn with his move in sight. He is the fight's own: it ends once he has fallen too.

import type { EnemySlot, WaveDef } from "../../../packages/core/src/index.ts";

/**
 * What Hard does to a fight, in one sentence, said where the difficulty is chosen and once in the wiki, and nowhere else.
 * The words are as asked, 2026-12-23, the first sentence later that day (`HARD_HEALS` in index.ts has its number). The wall that opens is the hole behind her (mechanics/course/behind.ts).
 */
export const HARD_SAYS = "Wounds heal slower. In Acts 2 and 3 more come in, and the wall behind you opens.";

export const second = (enemies: readonly EnemySlot[], turn = 2): WaveDef => ({ enemies: enemies as [EnemySlot, ...EnemySlot[]], turn, afterTurnEnd: true });

/**
 * On Hard a wave with a turn of its own comes a turn sooner and does nothing that turn, so it is seen first and its blows keep
 * their turns (2026-12-24, as asked: "one who joins later never strikes in the turn he comes"). For a wave of turn three or
 * later: who comes on turn two would come on turn one.
 */
export const sooner = (turn: number): Pick<WaveDef, "hardTurn" | "hardLate"> => ({ hardTurn: turn - 1, hardLate: true });

/**
 * On Hard the last who come into a room of Act 3, and who comes into The Flooded Stair, are there on turn three, or as it is cleared
 * before, and strike from turn four (2026-12-24, as asked: a question "from turn three on", and none strikes in the turn he comes).
 */
export const LAST = 3;
export const last = (enemies: readonly EnemySlot[]): WaveDef => ({ ...second(enemies, LAST), hardLate: true });
