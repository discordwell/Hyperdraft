// Every room rule in the game, each act's from its own folder (rule.ts).

import { act1Rooms } from "./act1/index.ts";
import { act2Rooms } from "./act2/index.ts";
import { act3Rooms } from "./act3/index.ts";
import type { RoomRule } from "./rule.ts";

export const roomRules: readonly RoomRule[] = [...act1Rooms, ...act2Rooms, ...act3Rooms];
