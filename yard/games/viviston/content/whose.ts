// Whose each ship is: the Melk, the Bitaxi or the Lishanist Court (WORLD.md, "The ships"). What a wreck shows beside its own part is made by these people.

export type People = "melk" | "bitaxi" | "court";
const SHIPS: Readonly<Record<People, readonly string[]>> = {
  melk: ["picket", "grinder", "bailiff", "tagalong", "bumboat", "wrecker", "limpet", "fireship", "seenAndNotHeard", "ifEveryoneDidThat", "handsToYourself", "usualChannels", "capstan", "chain", "clerk", "muster", "boom", "loft", "pigeon", "bouncer", "tick", "pressBoat", "turretA", "turretB", "turretC", "turretD", "knowYourStation", "orchard", "glasshouse", "ram", "lighter", "talok"],
  bitaxi: ["greaser", "kettle", "cutter", "bosun", "leastSaid", "porter", "properDistance", "cable"],
  court: ["thankYouForWaiting", "monitor", "hospital", "oyster", "relief", "blockship", "duellist", "lightsOutAtNine", "wipeYourFeet", "weDontDoThatHere", "everythingInItsPlace", "station", "appeal", "sentence"],
};
const WHOSE = new Map((Object.keys(SHIPS) as People[]).flatMap((people) => SHIPS[people].map((id) => [id, people] as const)));
/** Whose a kind of ship is; null for one that is nobody's here. */
export const peopleOf = (id: string): People | null => WHOSE.get(id) ?? null;
