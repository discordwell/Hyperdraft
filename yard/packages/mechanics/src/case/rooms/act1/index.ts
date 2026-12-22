// Act 1's room rules (../rule.ts), one file each.

import type { RoomRule } from "../rule.ts";
import { blockStays } from "./block-stays.ts";
import { cuffedRule } from "./cuffed.ts";
import { signed } from "./signed.ts";

export const act1Rooms: readonly RoomRule[] = [blockStays, cuffedRule, signed];
