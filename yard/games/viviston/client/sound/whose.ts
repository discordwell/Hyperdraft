// Whose ship it is, by its kind: what WORLD.md's table says of it, and test/whose.test.ts holds the two together. One can
// hear who is alongside, so the sounds ask here; whoever else has to know it can ask too.

import { GROUPS } from "../../content/groups.ts";

export type People = "melk" | "bitaxi" | "court";
const SHIPS: Readonly<Record<People, readonly string[]>> = {
  melk: ["picket", "greaser", "bailiff", "tagalong", "bumboat", "wrecker", "limpet", "fireship", "seenAndNotHeard", "handsToYourself", "usualChannels", "clerk", "ram", "lighter"],
  bitaxi: ["boom", "cutter", "kettle", "loft", "pigeon", "bouncer", "tick", "pressBoat", "leastSaid", "hospital", "porter", "properDistance", "cable"],
  court: ["bosun", "ifEveryoneDidThat", "turretA", "turretB", "turretC", "turretD", "knowYourStation", "thankYouForWaiting", "monitor", "oyster", "relief", "blockship", "duellist", "lightsOutAtNine", "wipeYourFeet", "weDontDoThatHere", "everythingInItsPlace", "station"],
};
const OF: ReadonlyMap<string, People> = new Map((Object.entries(SHIPS) as [People, readonly string[]][]).flatMap(([who, all]) => all.map((id) => [id, who] as const)));

/** The people of a kind of ship; undefined for what is no ship of theirs. */
export const people = (kind: string): People | undefined => OF.get(kind);
/** Who one meets in a group: whose the first of them is. */
export const met = (group: string): People => people(GROUPS[group]?.foes[0] ?? "") ?? "melk";
