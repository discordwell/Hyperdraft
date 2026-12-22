// Act 3's room rules (../rule.ts), one file each.

import type { RoomRule } from "../rule.ts";
import { lapsRule } from "./laps.ts";
import { returnedRule } from "./returned.ts";
import { sleepersRule } from "./sleepers.ts";
import { stiffRule } from "./stiff.ts";
import { tenCardsRule } from "./ten-cards.ts";
import { tradeRule } from "./trade.ts";

export const act3Rooms: readonly RoomRule[] = [sleepersRule, returnedRule, stiffRule, tradeRule, lapsRule, tenCardsRule];
