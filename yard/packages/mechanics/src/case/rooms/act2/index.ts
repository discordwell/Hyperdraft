// Act 2's room rules (../rule.ts), one file each.

import type { RoomRule } from "../rule.ts";
import { beamRule } from "./beam.ts";
import { heardRule } from "./heard.ts";
import { knocksRule } from "./knocks.ts";
import { learnsRule } from "./learns.ts";
import { oneBlowRule } from "./one-blow.ts";
import { pinsRule } from "./pins.ts";
import { yesOrNoRule } from "./yes-or-no.ts";

export const act2Rooms: readonly RoomRule[] = [learnsRule as RoomRule, oneBlowRule as RoomRule, beamRule as RoomRule, heardRule as RoomRule, knocksRule, yesOrNoRule as RoomRule, pinsRule as RoomRule];
