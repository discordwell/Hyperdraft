// Act 2's room rules (../rule.ts), one file each.

import type { RoomRule } from "../rule.ts";
import { beamRule } from "./beam.ts";
import { learnsRule } from "./learns.ts";
import { oneBlowRule } from "./one-blow.ts";

export const act2Rooms: readonly RoomRule[] = [learnsRule as RoomRule, oneBlowRule as RoomRule, beamRule as RoomRule];
