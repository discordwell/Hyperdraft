// The signals that have a page of their own in this look; the others stand on the page they had.
import type { Call } from './call.ts';
import { afloat } from './afloat.ts';
import { armBack } from './arm-back.ts';
import { asleep } from './asleep.ts';
import { bait, baitAll, baitBlast, baitOne, baitTwo } from './bait.ts';
import { before } from './before.ts';
import { bet } from './bet.ts';
import { blanketBack } from './blanket-back.ts';
import { calf } from './calf.ts';
import { claireAsked } from './claire-asked.ts';
import { dinner } from './dinner.ts';
import { directions } from './directions.ts';
import { dummy } from './dummy.ts';
import { eastSide } from './east-side.ts';
import { fairExchange } from './fair-exchange.ts';
import { gangs } from './gangs.ts';
import { hisPiece } from './his-piece.ts';
import { knocking } from './knocking.ts';
import { beforeCargo, beforeCrew } from './last-box.ts';
import { maudBack } from './maud-back.ts';
import { nest } from './nest.ts';
import { onYourBack } from './on-your-back.ts';
import { pilot } from './pilot.ts';
import { register } from './register.ts';
import { rentedArm } from './rented-arm.ts';
import { school } from './school.ts';
import { shadow } from './shadow.ts';
import { sister } from './sister.ts';
import { sprout } from './sprout.ts';
import { stuck } from './stuck.ts';
import { sunk } from './sunk.ts';
import { supperPaid } from './supper-paid.ts';
import { tableLaid } from './table-laid.ts';
import { thief } from './thief.ts';
import { ticking } from './ticking.ts';
import { trial, trialLost, trialWon } from './trial.ts';
import { twoIntoOne } from './two-into-one.ts';
import { usherAgain } from './usher-again.ts';
import { usherLast } from './usher-last.ts';
import { usher } from './usher.ts';
import { vote } from './vote.ts';
import { wages } from './wages.ts';
import { wantsOff } from './wants-off.ts';
import { wilfBack } from './wilf-back.ts';
import { wilfWrites } from './wilf-writes.ts';
import { painted } from './painted.ts';

/** The events that are one painting each, and the place of it that each answer is about. */
const PAINTED = {
  nadiaWrites: painted('nadiaWrites', { arms: [560, 470], own: [830, 230] }),
  nadiaBack: painted('nadiaBack', { stores: [800, 600], city: [1470, 330] }),
  ferdieOwes: painted('ferdieOwes', { pay: [1000, 830], work: [1250, 500] }),
  ferdieSold: painted('ferdieSold', { half: [525, 720], weapon: [1180, 600] }),
  inesWeds: painted('inesWeds', { dance: [620, 620], gift: [1310, 600] }),
  inesKin: painted('inesKin', { side: [800, 400], hunt: [1400, 450] }),
  brunoCooks: painted('brunoCooks', { eat: [600, 700], move: [768, 420] }),
  brunoMoves: painted('brunoMoves', { stock: [512, 400], stay: [512, 900] }),
  mirelaHeld: painted('mirelaHeld', { fine: [245, 1600], wall: [410, 200] }),
  mirelaOut: painted('mirelaOut', { ask: [560, 500], city: [980, 330] }),
} as const satisfies Readonly<Record<string, Call>>;

export const CALLS: Readonly<Record<string, Call>> = { asleep, onYourBack, claireAsked, ticking, vote, knocking, rentedArm, usher, sister, gangs, bet, sprout, hisPiece, bait, baitOne, baitTwo, baitAll, baitBlast, before, calf, beforeCrew, beforeCargo, dummy, nest, thief, twoIntoOne, wantsOff, stuck, shadow, sunk, trial, trialWon, trialLost, maudBack, register, blanketBack, armBack, supperPaid, wilfWrites, wilfBack, usherAgain, usherLast, dinner, directions, tableLaid, afloat, fairExchange, school, pilot, wages, eastSide, ...PAINTED };
