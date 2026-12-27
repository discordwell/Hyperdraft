// Her hands with the parts of others in ink: one picture for each part, from the wrist on, its arm coming from the left (`body/hands.py`). The arm is drawn (`ink-jib.ts`) and is the same for all.
import { newBody } from './dress.ts';
import type { Held } from './grips.ts';
import { AT } from './body/ink-hands.ts';

/** Which picture each part has, by its id. One that is not painted yet keeps the hand of the look before. */
const PICTURE: Readonly<Record<string, string>> = {
  readingLamp: 'magnet', dogLead: 'hostage', coatHooks: 'hook', doorstop: 'keeper', frontDoor: 'ramplate', bootScraper: 'ramhead', letterbox: 'trap', sorryGun: 'parting', looseOne: 'twin', kettleLid: 'lid', coldHands: 'stopper', wrongWayUp: 'plug', jackInTheBox: 'hatch', pileUp: 'pileup',
  bigLoudOne: 'spar', longNose: 'lance', niceGun: 'driver', hatStand: 'perch', goodBoots: 'engine', bagOfBolts: 'net', tinOpener: 'shears', teaUrn: 'press', oneWithButtons: 'command', dinnerGong: 'reprisal', convoyLine: 'limit', burningGlass: 'mirror', cargoVise: 'vise', keelhaul: 'keelhaul',
  halfABridge: 'pair', somebodysAnchor: 'flail', stillTicking: 'fuse', inTow: 'tow', captainsChair: 'override', bilgePump: 'heart', paperweight: 'blade', politeCough: 'triple', sundayBest: 'rebuttal', goodSilver: 'flay', fishSlice: 'saw', churchOrgan: 'broadside', tugOfWar: 'winch', trapeze: 'trapeze',
};
/** What goes into a hull, in dots of the picture, and what goes round it; every other one lies flat against it. */
const DOES: Readonly<Record<string, Pick<Held, 'how' | 'into'>>> = {
  hook: { how: 'round', into: 40 }, winch: { how: 'round', into: 40 }, trapeze: { how: 'flat', into: 10 }, lance: { how: 'point', into: 90 }, twin: { how: 'point', into: 80 }, parting: { how: 'point', into: 70 }, flay: { how: 'point', into: 50 }, blade: { how: 'point', into: 40 }, triple: { how: 'point', into: 60 }, saw: { how: 'point', into: 70 }, driver: { how: 'point', into: 80 }, ramhead: { how: 'point', into: 40 },
  vise: { how: 'over', into: 70 }, stopper: { how: 'over', into: 60 }, shears: { how: 'over', into: 60 }, net: { how: 'over', into: 60 }, hostage: { how: 'over', into: 40 }, keelhaul: { how: 'over', into: 40 }, tow: { how: 'over', into: 40 }, pair: { how: 'over', into: 40 }, spar: { how: 'flat', into: 20 },
};
/** So wide a plain hand is over its knuckles in these pictures, the wrist is here, and here the number of a hand stands. */
export const INK_KNUCKLES = 236;
const KNUCKLES = INK_KNUCKLES, WRIST = [6, 269, 59] as const, HEEL = 118;
type Row = { readonly end: number; readonly at: number };
const all: Readonly<Record<string, Row>> = AT, nameOf = (part: string): string | null => { const name = PICTURE[part]; return newBody && name !== undefined && all[name] !== undefined ? name : null; };
/** The name of the hand of this part, as the fight knows it; null: it has none in ink. */
export const inkedIn = (part: string): string | null => { const name = nameOf(part); return name === null ? null : `ink-${name}`; };
/** The hand of a part she has grown herself, whose picture goes by its id, as the fight knows it; null: it is not painted yet, or it is none of hers. */
const TAKEN = new Set(Object.values(PICTURE));
export const grownInk = (part: string | undefined): string | null => (newBody && part !== undefined && !TAKEN.has(part) && all[part] !== undefined ? `ink-${part}` : null);
/** The name of the picture of the hand that keeps this part or is it: `part-ink-` where it is shown large. */
export const inkOf = (part: string): string | null => (inkedIn(part) ?? grownInk(part))?.slice('ink-'.length) ?? null;
/** Every one of them in numbers, by that name. */
export const INKED: Readonly<Record<string, Held>> = Object.fromEntries(Object.entries(all).map(([name, { end, at }]) => [`ink-${name}`, { wrist: [0, WRIST[1], WRIST[2]], whole: WRIST, heel: [HEEL, 270], tip: [end, at], lean: 0, long: end - HEEL, s: 2 / KNUCKLES, how: 'flat', into: 10, ink: true, ...DOES[name] } satisfies Held]));
