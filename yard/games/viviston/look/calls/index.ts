// The signals that have a page of their own in this look; the others stand on the page they had.
import type { Call } from './call.ts';
import { asleep } from './asleep.ts';
import { bait, baitAll, baitBlast, baitOne, baitTwo } from './bait.ts';
import { before } from './before.ts';
import { bet } from './bet.ts';
import { gangs } from './gangs.ts';
import { hisPiece } from './his-piece.ts';
import { knocking } from './knocking.ts';
import { rentedArm } from './rented-arm.ts';
import { sister } from './sister.ts';
import { sprout } from './sprout.ts';
import { shadow } from './shadow.ts';
import { stuck } from './stuck.ts';
import { ticking } from './ticking.ts';
import { trial, trialLost, trialWon } from './trial.ts';
import { usher } from './usher.ts';
import { vote } from './vote.ts';

export const CALLS: Readonly<Record<string, Call>> = { asleep, ticking, vote, knocking, rentedArm, usher, sister, gangs, bet, sprout, hisPiece, bait, baitOne, baitTwo, baitAll, baitBlast, before, stuck, shadow, trial, trialWon, trialLost };
