// Which sound a ship, a weapon or a machine of hers has.

import type { People } from "../peoples.ts";
import type { Weapon } from "../weapons.ts";
import { SOUNDS } from "./numbers.ts";

export type Bite = Exclude<keyof typeof SOUNDS.BITES, "grip.look" | "squeeze.look" | "letGo.look">;

/** With which sound each strikes there, or takes something: by their ids in the rules. Whoever has no picture of its own stands as a Raider, and bites as one. */
const BY: Readonly<Record<string, Bite>> = {
  picket: "raider.look", greaser: "slick.look", bailiff: "snatcher.look", wrecker: "scavenger.look", limpet: "boarder.look", tagalong: "lurker.look", fireship: "fuse.look", bumboat: "catcher.look",
  bosun: "stone.look", knowYourStation: "stone.look", turretA: "stone.look", turretB: "stone.look", turretC: "stone.look", turretD: "stone.look",
  seenAndNotHeard: "ambush.look", usualChannels: "harrow.look", handsToYourself: "flayer.look", ifEveryoneDidThat: "precedent.look", capstan: "capstan.look", clerk: "runner.look", muster: "muster.look",
};
export const biteOf = (kind: string): Bite => BY[kind] ?? "raider.look";

export type Blow = keyof typeof SOUNDS.STRIKES;
/** With each weapon, whose blow it is heard as where a people has none of its own. */
const FIRST: Readonly<Record<Weapon, Blow>> = { ram: "ram.melk", hammer: "hammer.melk", saw: "saw.melk", press: "press.melk", guillotine: "guillotine.melk", weight: "weight.melk", lance: "lance.bitaxi", drill: "drill.melk", blade: "blade.bitaxi", shears: "shears.bitaxi", missile: "missile.melk" };
export const blowOf = (weapon: Weapon, people: People): Blow => (`${weapon}.${people}` in SOUNDS.STRIKES ? (`${weapon}.${people}` as Blow) : FIRST[weapon]);

/** Whose the machine is (`machineOf` in look/pieces.ts): one of theirs, or her own. */
export type Make = People | "own";
export const bayOf = (whose: Make): keyof typeof SOUNDS.HOLD => `bay.${whose}`;
