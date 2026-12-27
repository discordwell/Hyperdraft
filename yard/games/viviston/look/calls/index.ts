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
  theHead: painted('theHead', { two: [850, 900], chip: [600, 780], decoy: [615, 330] }),
  plumberSpy: painted('plumberSpy', { report: [540, 230], back: [1160, 430] }),
  khanMother: painted('khanMother', { bring: [650, 600], open: [830, 380] }),
  strike: painted('strike', { join: [700, 420], fund: [1290, 450], cross: [1560, 620] }),
  loveLetters: painted('loveLetters', { meet: [900, 400], read: [560, 800] }),
  radioOne: painted('radioOne', { play: [760, 300], noise: [1290, 600] }),
  bribe: painted('bribe', { offer: [800, 910], forms: [640, 760] }),
  window: painted('window', { pay: [800, 920], stay: [590, 660], again: [960, 470] }),
  boaster: painted('boaster', { fame: [360, 150], truth: [1390, 650], show: [1120, 130] }),
  strawberries: painted('strawberries', { eat: [500, 640], grow: [880, 250] }),
  leftBehind: painted('leftBehind', { send: [780, 330], room: [800, 700], one: [800, 700] }),
  motherVisits: painted('motherVisits', { clean: [800, 150], cabin: [1250, 900], home: [620, 600] }),
  shipsBand: painted('shipsBand', { dance: [760, 660], city: [1070, 760], talk: [830, 520] }),
  shoulder: painted('shoulder', { buy: [500, 790], blood: [700, 520], sell: [1210, 340] }),
  oldestHuman: painted('oldestHuman', { learn: [690, 835], swap: [1270, 715], play: [240, 825] }),
  models: painted('models', { decoy: [1290, 130], along: [330, 840] }),
  khanCourt: painted('khanCourt', { pay: [330, 360], spears: [1245, 140], talk: [140, 900] }),
  bets: painted('bets', { bet: [510, 150], tip: [250, 90] }),
  theBill: painted('theBill', { pay: [440, 1715], own: [780, 760], read: [170, 1590] }),
  cleaner: painted('cleaner', { stuck: [210, 640], soap: [375, 880], ladder: [410, 1420] }),
  drawing: painted('drawing', { give: [600, 600], lend: [850, 250], send: [500, 1050] }),
  ballGame: painted('ballGame', { city: [1130, 420], melk: [690, 430], whistle: [1230, 60] }),
  twoDistricts: painted('twoDistricts', { harbor: [330, 380], hill: [1350, 300] }),
  judge: painted('judge', { radio: [120, 340], paper: [975, 760], hide: [980, 420] }),
  plumberRises: painted('plumberRises', { valve: [1010, 180], lost: [730, 800] }),
  plumberKhan: painted('plumberKhan', { lead: [560, 1000], resign: [400, 640] }),
  sonsLetPass: painted('sonsLetPass', { talk: [760, 650], pay: [1250, 390] }),
  unionHelps: painted('unionHelps', { city: [95, 600], siege: [760, 590] }),
  pilotStays: painted('pilotStays', { go: [640, 575], stay: [860, 800] }),
  radioTwo: painted('radioTwo', { brave: [660, 250], funny: [870, 420] }),
  radioThree: painted('radioThree', { land: [800, 560], now: [370, 860] }),
  bribePaid: painted('bribePaid', { share: [290, 480], papers: [770, 420] }),
  harvest: painted('harvest', { city: [1290, 680], sell: [560, 760] }),
  motherLeads: painted('motherLeads', { list: [595, 360], food: [400, 70] }),
  jennifer: painted('jennifer', { weapon: [370, 960], people: [560, 1100] }),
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
