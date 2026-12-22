// A copy of a fight played ahead for what lands must not end as the player falls, or nothing after it would be read. Its
// HP is raised past any hit, by a number that comes off again: what counts her HP on such a copy reads the HP she has.

import { idiv } from "../math.ts";

/** What the HP of a player who can't fall is raised by. */
export const UNHURT = 1_000_000_000;

/** An HP number as the fight has it, off a copy where she can't fall too: there never less than 1. */
export const realHp = (hp: number): number => (hp > idiv(UNHURT, 2) ? Math.max(1, hp - UNHURT) : hp);
