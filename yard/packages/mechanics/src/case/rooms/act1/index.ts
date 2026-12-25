// Act 1's room rules (../rule.ts), one file each.

import type { RoomRule } from "../rule.ts";
import { behindHisBoys } from "./behind-his-boys.ts";
import { blockStays } from "./block-stays.ts";
import { bottlesRule } from "./bottles.ts";
import { brothers } from "./brothers.ts";
import { burnsRule } from "./burns.ts";
import { candleRule } from "./candle.ts";
import { coffeeRule } from "./coffee.ts";
import { cuffedRule } from "./cuffed.ts";
import { drawsBlood } from "./draws-blood.ts";
import { glassRule } from "./glass.ts";
import { hisNumber } from "./his-number.ts";
import { horses } from "./horses.ts";
import { hungry } from "./hungry.ts";
import { lightFingers } from "./light-fingers.ts";
import { moversRule } from "./movers.ts";
import { onceGone } from "./once-gone.ts";
import { packRule } from "./pack.ts";
import { potRule } from "./pot.ts";
import { sacksRule } from "./sacks.ts";
import { signed } from "./signed.ts";
import { smokeRule } from "./smoke.ts";
import { songRule } from "./song.ts";
import { stairsRule } from "./stairs.ts";
import { swayRule } from "./sway.ts";
import { takeRule } from "./take.ts";
import { tideRule } from "./tide.ts";
import { theTune } from "./tune.ts";
import { underHisEye } from "./under-his-eye.ts";
import { walletRule } from "./wallet.ts";
import { ward } from "./ward.ts";
import { wheelRule } from "./wheel.ts";

export const act1Rooms: readonly RoomRule[] = [blockStays, bottlesRule as RoomRule, brothers, burnsRule, coffeeRule as RoomRule, cuffedRule, glassRule as RoomRule, hisNumber as RoomRule, horses as RoomRule, hungry, lightFingers, moversRule as RoomRule, onceGone, packRule, potRule as RoomRule, signed as RoomRule, smokeRule, songRule, stairsRule as RoomRule, swayRule as RoomRule, theTune, ward as RoomRule, wheelRule as RoomRule, behindHisBoys, candleRule as RoomRule, drawsBlood as RoomRule, underHisEye, sacksRule, takeRule, tideRule as RoomRule, walletRule];
