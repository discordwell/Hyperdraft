// Every room rule in the game, each act's from its own folder (rule.ts).

import { act1Rooms } from "./act1/index.ts";
import { act2Rooms } from "./act2/index.ts";
import { act3Rooms } from "./act3/index.ts";
import type { RoomRule } from "./rule.ts";
import { putIn } from "./played.ts";

export const roomRules: readonly RoomRule[] = [...act1Rooms, ...act2Rooms, ...act3Rooms];

putIn(roomRules);

/** The rule that listens for this word of a move or a step (`RoomRule.hears`): no two listen for the same one. */
export const heardBy = (ev: string): NonNullable<RoomRule["hears"]>[string] | undefined => roomRules.find((r) => r.hears?.[ev] !== undefined)?.hears![ev];
