// Act 1's room rules (../rule.ts), one file each.

import type { RoomRule } from "../rule.ts";
import { blockStays } from "./block-stays.ts";
import { brothers } from "./brothers.ts";
import { cuffedRule } from "./cuffed.ts";
import { hisNumber } from "./his-number.ts";
import { horses } from "./horses.ts";
import { lightFingers } from "./light-fingers.ts";
import { onceGone } from "./once-gone.ts";
import { signed } from "./signed.ts";
import { theTune } from "./tune.ts";
import { ward } from "./ward.ts";

export const act1Rooms: readonly RoomRule[] = [blockStays, brothers, cuffedRule, hisNumber as RoomRule, horses as RoomRule, lightFingers, onceGone, signed, theTune, ward];
