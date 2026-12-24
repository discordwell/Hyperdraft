// The signals that have a page of their own in this look; the others stand on the page they had.
import type { Call } from './call.ts';
import { armBack } from './arm-back.ts';
import { asleep } from './asleep.ts';
import { bait, baitAll, baitBlast, baitOne, baitTwo } from './bait.ts';
import { before } from './before.ts';
import { bet } from './bet.ts';
import { blanketBack } from './blanket-back.ts';
import { dinner } from './dinner.ts';
import { directions } from './directions.ts';
import { gangs } from './gangs.ts';
import { knocking } from './knocking.ts';
import { maudBack } from './maud-back.ts';
import { register } from './register.ts';
import { rentedArm } from './rented-arm.ts';
import { sister } from './sister.ts';
import { stuck } from './stuck.ts';
import { supperPaid } from './supper-paid.ts';
import { tableLaid } from './table-laid.ts';
import { ticking } from './ticking.ts';
import { usher } from './usher.ts';
import { usherAgain } from './usher-again.ts';
import { usherLast } from './usher-last.ts';
import { vote } from './vote.ts';
import { wilfBack } from './wilf-back.ts';
import { wilfWrites } from './wilf-writes.ts';

export const CALLS: Readonly<Record<string, Call>> = { asleep, ticking, vote, knocking, rentedArm, usher, sister, gangs, bet, bait, baitOne, baitTwo, baitAll, baitBlast, before, stuck, maudBack, register, blanketBack, armBack, supperPaid, wilfWrites, wilfBack, usherAgain, usherLast, dinner, directions, tableLaid };
