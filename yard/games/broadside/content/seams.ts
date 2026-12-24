// The words between the roads and at the end: three pictures at most and a line each (the bible's section 6). `scene` is
// a picture in client/stops/scenes/. Who is in the last jam, and what the licence forbids, is picked by story/ending.ts.

import type { Voice } from "./voices.ts";

/** One picture and what somebody in it says. `name`: one of this road's people, not one of the crew. */
export type Panel = { readonly scene: string; readonly who: Voice | "other"; readonly name?: string; readonly says: string };

/** After the boss of a road, by that road. */
export const SEAMS: Readonly<Record<number, readonly Panel[]>> = {
  1: [
    { scene: "busOnGrass", who: "other", name: "A boy", says: "Do it again!" },
    { scene: "ramp", who: "pell", says: "I've never had a student get this far. I don't know which lane." },
    { scene: "map", who: "jo", says: "My sister lives down there. We're not allowed, so don't dawdle." },
  ],
  2: [
    { scene: "houseParked", who: "other", name: "The mother", says: "Well, you'd better have some. It's getting cold." },
    { scene: "gate", who: "pell", says: "I think there was a handle." },
    { scene: "bend", who: "jo", says: "There she is. That's my sister." },
  ],
};

export const WON: readonly Panel[] = [
  { scene: "crooked", who: "jo", says: "Hello, Gloria. You're parked crooked." },
  { scene: "paper", who: "jo", says: "Sign the man's paper, Gloria." },
  { scene: "mine", who: "pell", says: "Would you sign mine?" },
];

/** The last jam: what is said before the horn, and by the two sisters after it. */
export const JAM_LINES = {
  horn: { who: "pell", says: "Go on, then. Touch the horn." },
  asks: { who: "gloria", says: "Nobody's moving. What do I do?" },
  half: { who: "jo", says: "You wait. Do you want half of this?" },
} as const satisfies Record<string, { readonly who: Voice; readonly says: string }>;

/** Who came along because of what was chosen: at `event`, any of `choices`; `not`: never did it. The first that fits of a `spot` is the one that stands there. */
export type Guest = { readonly id: string; readonly spot: string; readonly event: string; readonly choices?: readonly string[]; readonly not?: true; readonly who?: Voice | "other"; readonly name?: string; readonly says?: string };
export const GUESTS: readonly Guest[] = [
  { id: "kids", spot: "kids", event: "lemonade", choices: ["half"], who: "other", name: "The girl", says: "It's twenty a cup now." },
  { id: "tugs", spot: "tugs", event: "tugboats", choices: ["wait"] },
  { id: "hitch", spot: "roof", event: "bagTwo", choices: ["give"], who: "hitch", says: "This is all right. I might stay." },
  { id: "salTold", spot: "sal", event: "letter", choices: ["sal"], who: "sal", says: "He says it could be the exhaust." },
  { id: "salBank", spot: "sal", event: "letter", choices: ["bank"], who: "pell", says: "I think this is from Sal." },
  { id: "salNear", spot: "sal", event: "letter", not: true },
  { id: "dunnDoor", spot: "dunn", event: "beach", choices: ["windshield"], who: "dunn", says: "Thirty years, ma'am. No, stay there, you're not going anywhere." },
  { id: "dunnWalks", spot: "dunn", event: "oldTicket", choices: ["take"], who: "dunn", says: "Take your time, ma'am. I've got all night." },
  { id: "dunnSleeps", spot: "dunn", event: "oldTicket", not: true },
  { id: "newlyweds", spot: "newlyweds", event: "newlyweds", choices: ["let"] },
  { id: "wes", spot: "sea", event: "break", choices: ["far"], who: "wes", says: "My break ended on Monday." },
  { id: "cups", spot: "cups", event: "house", choices: ["tea", "cups"] },
  { id: "drivers", spot: "drivers", event: "witness" },
  { id: "dog", spot: "dog", event: "dog", choices: ["take"] },
];

/** What the licence forbids, by what the run did most. The first is on every one. */
export const RESTRICTIONS = {
  always: "Must be accompanied by a grandmother.",
  bus: "Not to be used near schools.",
  honks: "Horn is for emergencies only.",
  crashes: "Not to be parked next to anything nice.",
  side: "Has two sides. Must use both.",
  behind: "Must find out what the mirrors are for.",
  turns: "Must be told when the light is green.",
  fast: "Must let Mr. Pell out first.",
  low: "Must carry a fire extinguisher.",
  shoves: "Must ask first.",
  sundays: "Not valid on Sundays.",
} as const;

/** What the last pages say round the run's own facts. Hers is the only license there was, so this one is the second. */
export const LICENSE_WORDS = {
  title: "Driver's license",
  number: "No. 2",
  name: "Name",
  student: "Student",
  signed: "Signed",
  restrictions: "Restrictions",
  turn: "Turn it over",
  played: "Played most",
  souvenirs: "Hung up",
  wrecked: "Wrecked",
  tickets: "Tickets",
  failed: "Failed on the way here",
  times: (n: number): string => `${n} ${n === 1 ? "time" : "times"}`,
  again: "Again",
  home: "Title",
} as const;
export const JAM_WORDS = { horn: "Honk", license: "Your license" } as const;

/** The test paper of a run that was towed. */
export const PAPER_WORDS = {
  title: "Driving test",
  examiner: "Examiner",
  gloria: "Gloria Miles",
  wrecked: (name: string): string => `Wrecked by ${name.replace(/^The /, "the ")}`,
  reason: "Reason",
  stops: "stops",
  fights: "fights won",
  turns: "turns",
  coins: "coins",
  again: "Take the test again",
} as const;
