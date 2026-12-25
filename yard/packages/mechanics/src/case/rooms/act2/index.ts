// Act 2's room rules (../rule.ts), one file each.

import type { RoomRule } from "../rule.ts";
import { bagsRule } from "./bags.ts";
import { beamRule } from "./beam.ts";
import { blameRule } from "./blame.ts";
import { boughtRule } from "./bought.ts";
import { breadRule } from "./bread.ts";
import { burningRule } from "./burning.ts";
import { byTheDrunkRule } from "./by-the-drunk.ts";
import { cageRule } from "./cage.ts";
import { clappedRule } from "./clapped.ts";
import { coatRule } from "./coat.ts";
import { craneRule } from "./crane.ts";
import { farOffRule } from "./far-off.ts";
import { handsFullRule } from "./hands-full.ts";
import { heardRule } from "./heard.ts";
import { inFrontRule } from "./in-front.ts";
import { knocksRule } from "./knocks.ts";
import { learnsRule } from "./learns.ts";
import { lastWordRule } from "./last-word.ts";
import { linesRule } from "./lines.ts";
import { nickelsRule } from "./nickels.ts";
import { oneBlowRule } from "./one-blow.ts";
import { pinsRule } from "./pins.ts";
import { potRule } from "./pot.ts";
import { reelRule } from "./reel.ts";
import { roundsRule } from "./rounds.ts";
import { tankRule } from "./tank.ts";
import { theFloorRule } from "./the-floor.ts";
import { twoSidesRule } from "./two-sides.ts";
import { votesRule } from "./votes.ts";
import { weightRule } from "./weight.ts";
import { yesOrNoRule } from "./yes-or-no.ts";

export const act2Rooms: readonly RoomRule[] = [learnsRule as RoomRule, oneBlowRule as RoomRule, beamRule as RoomRule, heardRule as RoomRule, knocksRule, yesOrNoRule as RoomRule, pinsRule as RoomRule, reelRule as RoomRule, tankRule as RoomRule, lastWordRule as RoomRule, linesRule as RoomRule, twoSidesRule, byTheDrunkRule, breadRule, weightRule, blameRule as RoomRule, farOffRule, burningRule as RoomRule, nickelsRule as RoomRule, bagsRule as RoomRule, potRule as RoomRule, coatRule, cageRule, roundsRule, votesRule, craneRule, boughtRule as RoomRule, clappedRule, inFrontRule, handsFullRule, theFloorRule];
