// Whose a part was: ours, or off a wreck of one of the four peoples, who each build in another stuff.

const OFF = {
  Drawn: ["bagOfBolts", "bigLoudOne", "captainsChair", "churchOrgan", "dinnerGong", "dogLead", "goodBoots", "hatStand", "longNose", "looseOne", "oneWithButtons", "somebodysAnchor", "sorryGun", "stillTicking", "sundayBest"],
  Poured: ["bootScraper", "doorstop", "frontDoor", "goodSilver", "halfABridge", "kettleLid", "niceGun", "paperweight", "politeCough", "tinOpener", "wrongWayUp"],
  Still: ["coldHands", "fishSlice", "readingLamp"],
  Hollow: ["bilgePump", "coatHooks", "jackInTheBox", "letterbox", "teaUrn"],
} as const satisfies Record<string, readonly string[]>;
export type People = keyof typeof OFF;

const BY: ReadonlyMap<string, People> = new Map((Object.keys(OFF) as People[]).flatMap((people) => OFF[people].map((id) => [id, people] as const)));
/** The people whose ship this part was cut from; null: it is ours. */
export const madeBy = (id: string): People | null => BY.get(id) ?? null;
/** The same as a part's picture says it. */
export const whose = (id: string): string => { const people = madeBy(id); return people === null ? "ours" : `off the ${people}`; };
