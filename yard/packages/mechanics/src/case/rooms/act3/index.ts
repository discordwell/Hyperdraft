// Act 3's room rules (../rule.ts), one file each.

import type { RoomRule } from "../rule.ts";
import { sleepersRule } from "./sleepers.ts";

export const act3Rooms: readonly RoomRule[] = [sleepersRule];
