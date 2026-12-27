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
import { inked } from '../dress.ts';

/** The events that are one painting each, and the place of it that each answer is about. */
const PAINTED = {
  nadiaWrites: painted('nadiaWrites', { arms: [560, 470], own: [830, 230] }),
  nadiaBack: painted('nadiaBack', { stores: [800, 600], city: [1470, 330] }),
  ferdieOwes: painted('ferdieOwes', { pay: [1000, 830], work: [1250, 500] }),
  ferdieSold: painted('ferdieSold', { half: [525, 720], weapon: [1180, 600] }),
  inesWeds: painted('inesWeds', { dance: [620, 620], gift: [1310, 600] }),
  inesKin: painted('inesKin', { side: [700, 480], hunt: [300, 480] }),
  brunoCooks: painted('brunoCooks', { eat: [530, 770], move: [795, 330] }),
  brunoMoves: painted('brunoMoves', { stock: [830, 330], stay: [450, 1150] }),
  mirelaHeld: painted('mirelaHeld', { fine: [245, 1600], wall: [410, 200] }),
  mirelaOut: painted('mirelaOut', { ask: [560, 500], city: [980, 330] }),
} as const satisfies Readonly<Record<string, Call>>;

/** Those that had a scene of small things over her, and are about somebody: in ink a painting shows them (2026-12-27). */
const ABOUT_SOMEBODY = {
  dinner: painted('dinner', { pudding: [900, 560], silver: [690, 860], maps: [1130, 790] }),
  bet: painted('bet', { hold: [280, 560], lose: [862, 610] }),
  directions: painted('directions', { tow: [770, 520], swap: [300, 660], one: [1290, 280] }),
  pilot: painted('pilot', { fold: [890, 380], shout: [1130, 860] }),
  trial: painted('trial', { serve: [990, 640], appeal: [520, 330] }),
  knocking: painted('knocking', { open: [510, 960], supper: [860, 690] }),
  wilfBack: painted('wilfBack', { place: [420, 1010], coat: [820, 230] }),
  wages: painted('wages', { all: [330, 1000], table: [215, 800] }),
  school: painted('school', { wave: [1053, 583], all: [502, 819] }),
  asleep: painted('asleep', { blanket: [760, 350], gun: [330, 180] }),
} as const satisfies Readonly<Record<string, Call>>;

export const CALLS: Readonly<Record<string, Call>> = { asleep, onYourBack, claireAsked, ticking, vote, knocking, rentedArm, usher, sister, gangs, bet, sprout, hisPiece, bait, baitOne, baitTwo, baitAll, baitBlast, before, calf, beforeCrew, beforeCargo, dummy, nest, thief, twoIntoOne, wantsOff, stuck, shadow, sunk, trial, trialWon, trialLost, maudBack, register, blanketBack, armBack, supperPaid, wilfWrites, wilfBack, usherAgain, usherLast, dinner, directions, tableLaid, afloat, fairExchange, school, pilot, wages, eastSide, ...PAINTED, ...(inked ? ABOUT_SOMEBODY : {}) };
