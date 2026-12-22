// Act 1's room rules (../rule.ts), one file each.

import type { RoomRule } from "../rule.ts";
import { blockStays } from "./block-stays.ts";
import { brothers } from "./brothers.ts";
import { cuffedRule } from "./cuffed.ts";
import { lightFingers } from "./light-fingers.ts";
import { signed } from "./signed.ts";
import { theTune } from "./tune.ts";

export const act1Rooms: readonly RoomRule[] = [blockStays, brothers, cuffedRule, lightFingers, signed, theTune];
