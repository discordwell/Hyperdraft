// Whose each ship is, and the colour of its light: dirty orange fire is Melk, green behind glass is Bitaxi, a cold gold line
// is the Court (WORLD.md, "The ships").

export type People = "melk" | "bitaxi" | "court";
export const LIGHT: Readonly<Record<People, string>> = { melk: "#d9702a", bitaxi: "#5fbf8a", court: "#d8cfa2" };

const SHIPS: Readonly<Record<People, readonly string[]>> = {
  melk: ["picket", "grinder", "bailiff", "tagalong", "bumboat", "wrecker", "limpet", "fireship", "seenAndNotHeard", "ifEveryoneDidThat", "handsToYourself", "usualChannels", "capstan", "chain", "clerk", "muster", "boom", "loft", "pigeon", "bouncer", "tick", "pressBoat", "turretA", "turretB", "turretC", "turretD", "knowYourStation", "orchard", "glasshouse", "ram", "lighter", "talok"],
  bitaxi: ["greaser", "kettle", "cutter", "bosun", "leastSaid", "porter", "properDistance", "cable"],
  court: ["thankYouForWaiting", "monitor", "hospital", "oyster", "relief", "blockship", "duellist", "lightsOutAtNine", "wipeYourFeet", "weDontDoThatHere", "everythingInItsPlace", "station", "appeal", "sentence"],
};
const WHOSE = new Map((Object.keys(SHIPS) as People[]).flatMap((people) => SHIPS[people].map((id) => [id, people] as const)));
/** Whose a kind of ship is; null for one that is nobody's here. */
export const peopleOf = (id: string): People | null => WHOSE.get(id) ?? null;

/** Until a ship has a painting of its own, another stands for it: a small one, a larger one for a hard fight, and the largest. The Bitaxi and the Court have only dark shapes so far (asked for so by the lead, 2026-12-23). Nobody's ships ride with the Melk, who ride with anybody. */
const STANDS: Readonly<Record<People, readonly [string, string, string]>> = { melk: ["picket", "lighter", "usualChannels"], bitaxi: ["bitaxi1", "bitaxi2", "bitaxi3"], court: ["court1", "court2", "court3"] };
const HARD: ReadonlySet<string> = new Set(["seenAndNotHeard", "ifEveryoneDidThat", "handsToYourself", "ram", "knowYourStation", "thankYouForWaiting", "leastSaid", "loft", "lightsOutAtNine", "wipeYourFeet", "weDontDoThatHere", "blockship"]), LARGEST: ReadonlySet<string> = new Set(["orchard", "glasshouse", "usualChannels", "capstan", "properDistance", "everythingInItsPlace", "appeal", "sentence", "talok"]);
export const standIn = (id: string): string => STANDS[peopleOf(id) ?? "melk"][LARGEST.has(id) ? 2 : HARD.has(id) ? 1 : 0];
