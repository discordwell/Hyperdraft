// Whose a part was: ours, or off a wreck of one of the three peoples (`WORLD.md`), whose name lets one hear it.

const OFF = {
  Melk: ["bagOfBolts", "bootScraper", "coatHooks", "coldHands", "fishSlice", "frontDoor", "goodBoots", "goodSilver", "jackInTheBox", "paperweight", "sorryGun", "stillTicking", "wrongWayUp"],
  Bitaxi: ["bigLoudOne", "bilgePump", "dogLead", "halfABridge", "hatStand", "politeCough", "readingLamp", "somebodysAnchor", "teaUrn", "tinOpener"],
  Court: ["captainsChair", "churchOrgan", "dinnerGong", "doorstop", "kettleLid", "letterbox", "longNose", "looseOne", "niceGun", "oneWithButtons", "sundayBest"],
} as const satisfies Record<string, readonly string[]>;
export type People = keyof typeof OFF;

const BY: ReadonlyMap<string, People> = new Map((Object.keys(OFF) as People[]).flatMap((people) => OFF[people].map((id) => [id, people] as const)));
/** The people whose ship this part was cut from; null: it is ours. */
export const madeBy = (id: string): People | null => BY.get(id) ?? null;
/** The same as a part's picture says it. */
export const whose = (id: string): string => { const people = madeBy(id); return people === null ? "ours" : `off the ${people}`; };
