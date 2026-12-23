// Whose each ship is (WORLD.md, "The ships"). By the ship's id, which a player never sees.
export type People = "melk" | "bitaxi" | "court";
const THEIRS: Readonly<Record<People, readonly string[]>> = {
  melk: ["picket", "greaser", "bailiff", "tagalong", "bumboat", "wrecker", "limpet", "fireship", "seenAndNotHeard", "handsToYourself", "usualChannels", "clerk", "ram", "lighter"],
  bitaxi: ["boom", "cutter", "kettle", "loft", "pigeon", "bouncer", "tick", "pressBoat", "leastSaid", "hospital", "porter", "properDistance", "cable"],
  court: ["bosun", "ifEveryoneDidThat", "knowYourStation", "thankYouForWaiting", "monitor", "oyster", "relief", "blockship", "duellist", "lightsOutAtNine", "wipeYourFeet", "weDontDoThatHere", "everythingInItsPlace", "station", "turretA", "turretB", "turretC", "turretD"],
};
const OF: ReadonlyMap<string, People> = new Map((Object.keys(THEIRS) as People[]).flatMap((p) => THEIRS[p].map((id) => [id, p] as const)));
/** Whoever is not in the list rides with the Melk: they ride with anybody. */
export const peopleOf = (id: string): People => OF.get(id) ?? "melk";
