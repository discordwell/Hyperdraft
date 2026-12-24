// Act 3's room rules (../rule.ts), one file each.

import type { RoomRule } from "../rule.ts";
import { boxedRule } from "./boxed.ts";
import { cartRule } from "./cart.ts";
import { chairsRule } from "./chairs.ts";
import { coversRule } from "./covers.ts";
import { fireRule } from "./fire.ts";
import { firstTagRule } from "./first-tag.ts";
import { gatesRule } from "./gates.ts";
import { hatRule } from "./hat.ts";
import { headlineRule } from "./headline.ts";
import { seanceRule } from "./seance.ts";
import { grudgeRule } from "./grudge.ts";
import { inTheGlassRule } from "./in-the-glass.ts";
import { lapsRule } from "./laps.ts";
import { lotRule } from "./lot.ts";
import { mirrorRule } from "./mirror.ts";
import { onTheAirRule } from "./on-the-air.ts";
import { returnedRule } from "./returned.ts";
import { sleepersRule } from "./sleepers.ts";
import { spinsOnRule } from "./spins-on.ts";
import { stiffRule } from "./stiff.ts";
import { tenCardsRule } from "./ten-cards.ts";
import { tradeRule } from "./trade.ts";
import { wakeRule } from "./wake.ts";
import { wetRule } from "./wet.ts";

export const act3Rooms: readonly RoomRule[] = [inTheGlassRule, sleepersRule, returnedRule, stiffRule, tradeRule, lapsRule, tenCardsRule, wakeRule, lotRule, chairsRule, onTheAirRule, gatesRule, coversRule as RoomRule, grudgeRule, seanceRule, cartRule, fireRule, hatRule, mirrorRule, headlineRule as RoomRule, wetRule as RoomRule, firstTagRule, boxedRule as RoomRule, spinsOnRule as RoomRule];
