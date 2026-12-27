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
 * On 24 December every form of the 39 parts whose rule had changed by then (of the Palm, grown its own way) was measured anew, and
 * twenty forms that had not changed beside them: one copy in the first hand of the same 175 hard fights and bosses of runs with
 * parts by chance, the player TWO, each act weighing the same (chance has 0.4 to 1.1 in each). The twenty and the Palm give the
 * scale: a point of this table is 1.6 blood there. What is written is drawn toward 1.4 for a plain part and 2.4 for a way, for the
 * new rules save more than the old. A way that saved less than its plain part has the number of that; to fishSlice and tinOpener
 * is added what they bring home. TWO does not see what goodRiddance, sorryGun, looseOne and goodBoots wait for: theirs is from a
 * player who plays for the part, brought to this scale by 17 forms that both have measured, and their ways are as far above it as
 * TWO found them (asked for so, 2026-12-24).
 * goodBoots had 3.2 by that; in the whole decks of runs its first to fourth copy saved -0.4, 0.8, 0.6 and 0.0, so it has what a
 * plain part has, and its ways stand as far above it as before (asked for so, 2026-12-24). The same for longNose (it had 2.9; its
 * copies saved 0.7, 0.1 and 0.6) and hatStand (2.4; 0.2 and 0.5). coldHands earned its number, each copy of it: 3.4, 1.4, 1.1, 1.8.
 * bootScraper and captainsChair have new rules since: every form of both was measured anew in 624 hard fights and bosses (bootScraper as it is
 * taken in 972), the player TWO, on the same scale and drawn in the same way (asked for so, 2026-12-24).
 * Every form of burningGlass, convoyLine, deadAhead, falseRib and pileUp was measured in the same way, in 372 hard fights and bosses, the player
 * TWO, with eight forms beside them that have a number here (they gave 1.7 blood for a point), and drawn in the same way. TWO takes what these
 * parts give when it is there and does not play for it: in seven to nine fights of ten a plain one of them ended as with a Palm, and the eight in
 * four or five. What they are worth to somebody who builds on them is not measured (asked for so, 2026-12-24).
 * Since then deadAhead rams a ship that is not caught, too, and the ship pileUp hits is caught: over the same 633 fights under both rules
 * the blood either saved as a plain part changed by 0.2 or less, so the number of pileUp stays (asked for so, 2026-12-24).
 * Every form of breastbone, cargoVise, inTow, deadAhead, softSpot and gullet was measured after that in 340 hard fights and bosses,
 * breastbone in 524: one copy in the first hand in the place of a Palm, each act weighing the same, a point 1.65 blood, drawn in the same
 * way (chance has 0.4 to 0.8 in each). TWO was by then a player who takes a ship, catches it and sets it down before a bay as one
 * move, which these parts ask for; the forms above were measured before it could (asked for so, 2026-12-24).
 * Every form of keelhaul was measured in the same way in 387 hard fights and bosses (chance has 0.7 in each): it shortens hard fights and does
 * little to a boss. The plain one saved 0.8 there and 1 in 114 fights of whole runs, where it stands in place of a Palm (asked for so, 2026-12-24).
 * inTow has a new rule since: every form of it was measured anew in the same way in 393 hard fights and bosses (chance has 0.6 in each; asked for so, 2026-12-24).
 * On 26 December the weapons off ships had the words of their peoples, and four of them new rules (bootScraper, coldHands, goodBoots, inTow): every form of all 40 was measured twice in the first hand, in
 * 165 fights with the first sentences of the words and in 107 with those they have now (counted double), the player TWO, each act weighing the same, with eight grown parts beside them for the scale
 * (a point is 1.5 blood there). Chance has about 1.3 in each, so what is written is half of that and half of what the forms of its people save on average; to what brings more wrecks home, half a point
 * for each (asked for so by the lead).
 * On 27 December the six parts for hands that hold hands (content/parts/chain.ts): every form in the first hand, 160 hard fights, the player QUICK, beside a Palm, on the same scale and drawn in the same way
 * (chance has 0.6 to 1.3 in each), with coldHands, readingLamp, mother and hatStand beside them for the scale (a point is 0.8 blood there). In chance company: what they do for each other is in none of the numbers.
 * A number is what a part saves in chance company: what letterbox and bigLoudOne, both grown their own way, do for each other
 * is in neither of their numbers.
 */
export const SAVES: Readonly<Record<string, readonly [number, number, number]>> = {
  armInArm: [1.2, 2.5, 2.2],
  afterYou: [0, 1.2, 1.3],
  badBlood: [0.7, 1.2, 0.9],
  bagOfBolts: [2.3, 2.5, 2.5],
  bigLoudOne: [2, 3, 5],
  bilgePump: [1.6, 2.2, 2],
  boa: [0.3, 1.3, 1.2],
  bootScraper: [2.2, 3.5, 3.4],
  breastbone: [2, 2.6, 3.3],
  keelhaul: [2.5, 3, 3],
  burningGlass: [1.1, 2.1, 1.9],
  captainsChair: [2.3, 2.6, 2.5],
  cargoVise: [2.1, 2.5, 2.7],
  churchOrgan: [0.9, 1.9, 2.3],
  coatHooks: [1.6, 3.2, 2],
  coldHands: [2.8, 2.9, 4.1],
  convoyLine: [1.6, 2.4, 2.8],
  cork: [0.2, 1.3, 1.1],
  deadAhead: [0.9, 1.3, 1.4],
  dinnerGong: [1.7, 2.4, 2.4],
  crackTheWhip: [1, 2.5, 2.6],
  dogLead: [2.1, 2.3, 3.3],
  doorstop: [1.6, 2.9, 2.7],
  everybodyPull: [0.3, 2, 1.5],
  falseRib: [1.1, 2.3, 2],
  fatLip: [1.8, 3.6, 2.7],
  fingerLadder: [2.4, 2.6, 2.7],
  fishSlice: [1.8, 2, 2.7],
  frontDoor: [2.5, 3.2, 3.5],
  giveAHand: [0.5, 1.3, 1.5],
  goodBoots: [2.2, 2.6, 2.8],
  goodRiddance: [4.7, 5.5, 5.3],
  goodSilver: [2.3, 2.5, 2.5],
  graspReflex: [0.3, 1, 0.9],
  greatArm: [0.6, 2.3, 1.4],
  greenThumb: [2, 3.6, 2.8],
  growingPains: [0.3, 0.9, 2],
  gullet: [1.2, 2, 2.2],
  halfABridge: [2.4, 3.5, 3.3],
  handMeDown: [0.1, 1.6, 1.8],
  hatStand: [2.2, 2.9, 3.8],
  heaveHo: [1.6, 1.6, 1.6],
  holdStill: [1.8, 2.2, 1.9],
  hug: [1.3, 3, 3],
  hush: [0.5, 1.4, 2.1],
  idleHands: [1.1, 1.1, 1.8],
  inTow: [2.7, 3.5, 3.4],
  itchyPalm: [1.2, 1.2, 1.8],
  jackInTheBox: [1.8, 2.7, 2.7],
  kettleLid: [1.7, 3, 2.5],
  lap: [0.2, 1.7, 1.7],
  lastGasp: [0.3, 2.4, 2.8],
  letterbox: [2, 3.3, 2.8],
  longNose: [2, 3.1, 3.1],
  looseOne: [1.5, 2.8, 3.5],
  midwife: [0.8, 1.9, 2.1],
  milkTeeth: [1.4, 1.5, 1.6],
  mother: [1.6, 3.4, 3.9],
  neverLetGo: [1, 1, 1.2],
  niceGun: [2, 2.9, 3],
  nip: [-0.2, 1.6, 0.7],
  oneWithButtons: [1.7, 2.7, 2.2],
  palm: [0, 2.3, 1.2],
  paperweight: [1.3, 1.9, 2],
  phantomLimb: [0.1, 1, 1.2],
  pileUp: [2.4, 2.4, 2.8],
  pinkie: [0.5, 2.6, 3],
  politeCough: [2.3, 2.7, 3.1],
  pouch: [0.4, 1.2, 0.8],
  raw: [0.6, 0.6, 2],
  readingLamp: [3.2, 4, 3.3],
  seam: [0, 1.5, 1],
  secondBreakfast: [0.6, 3, 3.2],
  sling: [-0.1, 0.5, 1.3],
  somebodysAnchor: [1.8, 2.6, 2.8],
  softSpot: [1, 1.4, 1],
  sorryGun: [2.3, 3.9, 3],
  stillTicking: [1.7, 2.6, 2.6],
  sundayBest: [2, 2.4, 2.7],
  takeThis: [0.6, 1.5, 1.5],
  tantrum: [0.4, 1, 1.3],
  teaUrn: [1.8, 1.8, 2.5],
  thickSkin: [2.6, 3.3, 4.5],
  ticklishBit: [0.2, 1.6, 1.3],
  tinOpener: [2, 3.3, 2.9],
  welcomeAboard: [0.4, 1, 1.3],
  whip: [2.1, 2.1, 3.5],
  trapeze: [1.7, 2.3, 2.3],
  tugOfWar: [2.3, 3.2, 3],
  wisdomTooth: [0, 1.4, 3.1],
  wrongWayUp: [2, 2.5, 2.3],
};
/**
 * What somebody aboard is worth to her in a fight, beside the same fight with nobody in that berth: the blood saved, and 2
 * for each container more that is left at the end, 1 for each wreck more. (A container buys and a wreck feeds more than
 * that, but not every one finds a rack or a hungry mouth: whole runs from act 2 on gain less by goods than by blood.)
 * Measured on 23 December 2026 with players/bench.ts: the player TWO, all three acts and every rank, 570 to 830 fights each,
 * 400 for Petty and Sunny, 313 for Ifeoma, 703 for Orrek, 524 for Ngaire; chance has 0.3 to 0.6 in each of them. Who does nothing in a fight is not here: Esperanza, Szabo,
 * Doctor Weight. Lunt and Maud have smaller numbers since then, and are worth less by the share they lost in 402 fights fought with
 * either rule; Norm is measured anew since any hurt shoves, in 443 fights; the Sixtieth stands
 * between what was measured for one ship and for every ship.
 */
export const HELPS: Readonly<Record<string, number>> = {
  // The people of people-2.ts, 27 December: from 120 hard fights of the player TWO (chance has 0.3 to 1.0 in each), with Bernadette, Koy Ra Tey, Norm and Claire beside them, who had 1.2 less there than here: so
  // much is added. What the fight does not show is added or taken off by a guess: the light that Gwen puts out at the start of each, those that Kostas has lit, the containers that Ambrose makes grow. TWO does not play
  // for them: with the strongest they stood so low that it took one of them in 1 of 25 meetings.
  oksana: 3.5, achille: 3.2, dot: 1.4, tariq: 0.9, gwen: 2.6, kostas: 1.8, buzz: 2.8, haroldIris: 3.5, verity: 1.8, ambrose: 0.9, breshka: 1.4, moira: 2.8,
  lunt: 1.3, bernadette: 3.1, fatoumata: 3.0, maud: 1.8, agnieszka: 2.6, sixtieth: 1.7, ifeoma: 2.3, norm: 2.5, bashir: 2.2, colin: 2.2, lucian: 2.2, tam: 1.8, ngaire: 1.4, sunny: 1.2, warden: 1.2, claire: 1.5, abernathys: 0.9, wilf: 0.9, luis: 0.8, petty: 0.8, junho: 0.7, wiebke: 0.6, keepDry: 0.5, ulla: 0.4, pim: 0.3, usher: 0.3,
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
