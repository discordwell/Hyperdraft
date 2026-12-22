// Act 1's room rules (../rule.ts), one file each.

import type { RoomRule } from "../rule.ts";
import { blockStays } from "./block-stays.ts";
import { brothers } from "./brothers.ts";
import { burnsRule } from "./burns.ts";
import { cuffedRule } from "./cuffed.ts";
import { glassRule } from "./glass.ts";
import { hisNumber } from "./his-number.ts";
import { horses } from "./horses.ts";
import { lightFingers } from "./light-fingers.ts";
import { moversRule } from "./movers.ts";
import { onceGone } from "./once-gone.ts";
import { potRule } from "./pot.ts";
import { signed } from "./signed.ts";
import { stairsRule } from "./stairs.ts";
import { swayRule } from "./sway.ts";
import { theTune } from "./tune.ts";
import { ward } from "./ward.ts";
import { wheelRule } from "./wheel.ts";

export const act1Rooms: readonly RoomRule[] = [blockStays, brothers, burnsRule, cuffedRule, glassRule as RoomRule, hisNumber as RoomRule, horses as RoomRule, lightFingers, moversRule as RoomRule, onceGone, potRule as RoomRule, signed, stairsRule as RoomRule, swayRule as RoomRule, theTune, ward, wheelRule as RoomRule];
