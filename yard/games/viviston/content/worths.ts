// What a part and a person are worth to her. No rule reads this: the test players choose by it.

import type { Way } from "../rules/types.ts";
import { CARDS } from "./cards.ts";
import { PEOPLE } from "./people.ts";

/**
 * Blood one copy saves her in a fight, in the place of a Palm: as it is taken, grown its own way, and with metal in it.
 * Measured on 22 December 2026 (players/bench.ts: the player TWO, 200 to 240 fights in each act, foes about twice as thick as
 * in a run), the three acts together, drawn toward the average by as much as chance has in them (about 0.4). For the few
 * parts that pay after the fight or between fights a guess is added: wisdomTooth, neverLetGo, growingPains, fishSlice,
 * tinOpener, pouch, doorstop. What was changed after that is scaled by what a second measure found: palm grown with metal,
 * secondBreakfast, boa, fatLip, coldHands, paperweight, mother, bootScraper, churchOrgan.
 * On 23 December the first forms of longNose, looseOne, dogLead, doorstop, bagOfBolts, halfABridge and
 * goodSilver got new rules: theirs is what it was and what the new rule saves more than the old in the same fights, drawn in the
 * same way; for the last two that is nothing. Their two ways showed no change beyond chance. The first forms of cork and
 * takeThis have new rules as well, and were measured anew beside a Palm in 611 fights; their ways were not, and stand as they were.
 * Later on 23 December the Palm grown its own way, and every form of sling, bigLoudOne, letterbox, politeCough and
 * oneWithButtons, were measured anew by the first method in 923 fights as thick as those of a run, each act weighing the same
 * (chance has 0.3 to 0.5 in each); the Palm so grown had four or five others with it in most of them. What is written is drawn
 * toward 0.3 for a plain part and 1.7 for a way.
 * A number is what a part saves in chance company: what letterbox and bigLoudOne, both grown their own way, do for each other
 * is in neither of their numbers.
 */
export const SAVES: Readonly<Record<string, readonly [number, number, number]>> = {
  afterYou: [0, 1.2, 1.3],
  badBlood: [-0.1, 0.6, 1],
  bagOfBolts: [0.1, 1.2, 1.5],
  bigLoudOne: [0.6, 2.3, 1.7],
  bilgePump: [0.3, 2, 2],
  boa: [0.3, 1.3, 1.2],
  bootScraper: [0.8, 0.8, 1.1],
  captainsChair: [0.4, 2.1, 2.4],
  churchOrgan: [-0.2, 0.3, 0.3],
  coatHooks: [1.1, 1.9, 2.5],
  coldHands: [0.9, 1.6, 1.9],
  cork: [0.2, 1.3, 1.1],
  dinnerGong: [0.1, 1.8, 1.2],
  dogLead: [0.25, 1.5, 1.8],
  doorstop: [0.45, 2, 2],
  everybodyPull: [0.9, 2.5, 2.7],
  fatLip: [1.7, 2.7, 2.9],
  fishSlice: [0.1, 2.2, 2.2],
  frontDoor: [0.9, 2.7, 2.6],
  giveAHand: [0.5, 1.3, 1.5],
  goodBoots: [0.4, 1.2, 1.4],
  goodRiddance: [0.6, 2.2, 1.7],
  goodSilver: [0.2, 1.1, 2.7],
  greatArm: [0.6, 2.3, 1.4],
  greenThumb: [-0.1, 1.8, 1.5],
  growingPains: [0.3, 0.9, 2],
  halfABridge: [0, 0.9, 1.2],
  handMeDown: [0.1, 1.3, 1.5],
  hatStand: [0.7, 1.8, 1.7],
  heaveHo: [0, 1.5, 1.6],
  holdStill: [1, 2.6, 2.8],
  hug: [1.3, 3, 3],
  hush: [0.5, 1.4, 2.1],
  idleHands: [-0.2, 1.5, 0.6],
  itchyPalm: [0.4, 3, 2],
  jackInTheBox: [0.3, 1.3, 2.1],
  kettleLid: [0.4, 3, 1.7],
  lap: [0.2, 1.7, 1.7],
  lastGasp: [0.3, 2.4, 2.8],
  letterbox: [0.7, 1.8, 1.6],
  longNose: [0.1, 1.1, 1.2],
  looseOne: [0.45, 1.6, 2.4],
  midwife: [0.8, 1.9, 2.1],
  milkTeeth: [-0.1, 0.8, 1.1],
  mother: [0.6, 1, 1.7],
  neverLetGo: [1, 1, 1.2],
  niceGun: [0.7, 1.4, 1.6],
  nip: [-0.2, 1.6, 0.7],
  oneWithButtons: [0.4, 1.3, 1.7],
  palm: [0, 1.9, 1.2],
  paperweight: [0, 0.1, 0.7],
  phantomLimb: [0.1, 1, 1.2],
  pinkie: [0.5, 2.6, 3],
  politeCough: [0.1, 1.8, 0.7],
  pouch: [0.4, 1.7, 1.6],
  raw: [0.1, 1.5, 1.1],
  readingLamp: [0.2, 1.4, 1.5],
  seam: [0, 1.5, 1],
  secondBreakfast: [0.6, 3, 3.2],
  sling: [-0.1, 0.5, 1.3],
  somebodysAnchor: [0.4, 1.4, 1.4],
  sorryGun: [0.4, 2.8, 2.7],
  stillTicking: [0.4, 2, 2.1],
  sundayBest: [1.5, 2.4, 2.7],
  takeThis: [0.6, 1.5, 1.5],
  tantrum: [0.4, 1, 1.3],
  teaUrn: [0.4, 2, 1.9],
  thickSkin: [0.2, 0.9, 1.4],
  ticklishBit: [0.2, 1.6, 1.3],
  tinOpener: [0.9, 3.2, 2.2],
  welcomeAboard: [0.4, 1, 1.3],
  whip: [-0.2, 1.2, 2.8],
  wisdomTooth: [0, 1.4, 3.1],
  wrongWayUp: [0.1, 1.6, 1.6],
};
/**
 * What somebody aboard is worth to her in a fight, beside the same fight with nobody in that berth: the blood saved, and 2
 * for each container more that is left at the end, 1 for each wreck more. (A container buys and a wreck feeds more than
 * that, but not every one finds a rack or a hungry mouth: whole runs from act 2 on gain less by goods than by blood.)
 * Measured on 23 December 2026 with players/bench.ts: the player TWO, all three acts and every rank, 570 to 830 fights each,
 * 400 for Petty and Sunny, 313 for Ifeoma, 703 for Keep Dry, 524 for Ngaire; chance has 0.3 to 0.6 in each of them. Who does nothing in a fight is not here: Esperanza, Szabo,
 * Doctor Weight. Lunt and Maud have smaller numbers since then, and are worth less by the share they lost in 402 fights fought with
 * either rule; Norm is measured anew since any hurt shoves, in 443 fights; the Sixtieth stands
 * between what was measured for one ship and for every ship.
 */
export const HELPS: Readonly<Record<string, number>> = {
  lunt: 1.3, bernadette: 3.1, fatoumata: 3.0, maud: 1.8, agnieszka: 2.6, sixtieth: 1.7, ifeoma: 2.3, norm: 2.5, bashir: 2.2, colin: 2.2, lucian: 2.2, tam: 1.8, ngaire: 1.4, sunny: 1.2, warden: 1.2, abernathys: 0.9, wilf: 0.9, luis: 0.8, petty: 0.8, junho: 0.7, wiebke: 0.6, keepDry: 0.5, ulla: 0.4, pim: 0.3, usher: 0.3,
};
const AVERAGE = 0.3;

/** Blood a part saves her in each fight, against a Palm in its place. */
export function saves(id: string, way: Way | null): number {
  const known = SAVES[id] ?? [AVERAGE, AVERAGE + 1.4, AVERAGE + 1.4];
  return known[way === null ? 0 : way === "own" ? 1 : 2];
}
/** What a part is worth over a whole run, in points of blood. */
export function cardWorth(id: string, way: Way | null): number {
  const c = CARDS[id];
  if (!c) return 0;
  if (c.rarity === "burden") return -10;
  return (c.rarity === "starter" ? 0 : 9) + 5 * saves(id, way);
}
export const personWorth = (id: string): number => ((PEOPLE as Readonly<Record<string, { readonly great?: true }>>)[id]?.great ? 40 : 22) + 5 * (HELPS[id] ?? 0);
/** What somebody new would think a part saves her, who goes by its grip and how rare it is. */
export function looks(id: string, way: Way | null): number {
  const c = CARDS[id];
  if (!c) return 0;
  const f = way === null ? c : (c.ways?.[way] ?? c);
  return ({ starter: 0, common: 8, uncommon: 13, rare: 18, burden: -10 }[c.rarity] + (3 * f.grip) / Math.max(1, f.places) + (way === null ? 0 : 7)) / 7;
}
