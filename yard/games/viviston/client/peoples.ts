// Whose each ship is, and the colour of its light: dirty orange fire is Melk, green behind glass is Bitaxi, a cold gold line
// is the Court (WORLD.md, "The ships").

export type People = "melk" | "bitaxi" | "court";
export const LIGHT: Readonly<Record<People, string>> = { melk: "#d9702a", bitaxi: "#5fbf8a", court: "#d8cfa2" };
/** Who holds each act. */
export const HOLDS = ["melk", "bitaxi", "court"] as const satisfies readonly People[];

const SHIPS: Readonly<Record<People, readonly string[]>> = {
  melk: ["picket", "greaser", "bailiff", "tagalong", "bumboat", "wrecker", "limpet", "fireship", "seenAndNotHeard", "handsToYourself", "usualChannels", "clerk", "ram", "lighter"],
  bitaxi: ["boom", "cutter", "kettle", "loft", "pigeon", "bouncer", "tick", "pressBoat", "leastSaid", "hospital", "porter", "properDistance", "cable"],
  court: ["bosun", "ifEveryoneDidThat", "turretA", "turretB", "turretC", "turretD", "knowYourStation", "thankYouForWaiting", "monitor", "oyster", "relief", "blockship", "duellist", "lightsOutAtNine", "wipeYourFeet", "weDontDoThatHere", "everythingInItsPlace", "station"],
};
const WHOSE = new Map((Object.keys(SHIPS) as People[]).flatMap((people) => SHIPS[people].map((id) => [id, people] as const)));
/** Whose a kind of ship is; null for one that is nobody's here. */
export const peopleOf = (id: string): People | null => WHOSE.get(id) ?? null;
