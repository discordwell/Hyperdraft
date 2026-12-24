// Whose a part was: ours, or off a wreck of one of the three peoples (`WORLD.md`), whose name lets one hear it.

import type { People } from "./peoples.ts";

const OFF: Readonly<Record<People, readonly string[]>> = {
  melk: ["bagOfBolts", "bootScraper", "cargoVise", "coatHooks", "coldHands", "fishSlice", "frontDoor", "goodBoots", "goodSilver", "jackInTheBox", "keelhaul", "paperweight", "pileUp", "sorryGun", "stillTicking", "wrongWayUp"],
  bitaxi: ["bigLoudOne", "bilgePump", "burningGlass", "convoyLine", "dogLead", "halfABridge", "hatStand", "inTow", "politeCough", "readingLamp", "somebodysAnchor", "teaUrn", "tinOpener"],
  court: ["captainsChair", "churchOrgan", "dinnerGong", "doorstop", "kettleLid", "letterbox", "longNose", "looseOne", "niceGun", "oneWithButtons", "sundayBest"],
};
const NAMES: Readonly<Record<People, string>> = { melk: "Melk", bitaxi: "Bitaxi", court: "Court" };
const BY: ReadonlyMap<string, People> = new Map((Object.keys(OFF) as People[]).flatMap((people) => OFF[people].map((id) => [id, people] as const)));
/** The people whose ship this part was cut from; null: it is ours. */
export const madeBy = (id: string): People | null => BY.get(id) ?? null;
/**
 * The same as a part's picture says it. `wreck`: it still lies in one, and that ship may have had it off somebody else, so
 * nobody is named there (asked for so by the lead, 2026-12-23).
 */
export const whose = (id: string, wreck = false): string => { const people = madeBy(id); return people === null ? "ours" : wreck ? "taken" : `off the ${NAMES[people]}`; };
