// What the pages between the fights say, on the board and on the keys (client/pages.tsx). What a card, a thing or a trade does is said by
// its verbs (words.ts) and never here.

/** The title of a page that no stop or event names: at most four words. */
export const BOARD = { offer: "Take one key", find: "Take it up too", finds: "Take one up too" } as const;

/** The plain keys. */
export const KEYS = { none: "None", take: "Take it", leave: "Leave it", on: "Go on", walk: "Walk on", out: "Take a key out", again: "New run" } as const;

/** What each of them does, for whoever points at it. */
export const TELLS = {
  none: "You go on without a new key.", take: "It stands on the piano in every fight from now on.", leave: "You go on without it.", on: "Back to the stairs. You choose the next door there.",
  walk: "You take nothing and give nothing, and choose the next door.", out: "You choose a key of your deck. It is gone for the rest of the run.",
} as const;
/** UNDO: its name, and why there is nothing it could take back. Where a fight or a stop began, the shell says it. */
export const UNDO = { title: "Undo", none: "Nothing to take back yet.", kept: "Your last move can't be taken back: you drew a key, or saw something new." } as const;
/** How often a thing can still be done where nobody is home, and why. */
export const oftener = (n: number): { readonly title: string; readonly line: string } => ({ title: n === 1 ? "Once more" : `Up to ${n} times`, line: "You can do this more than once. It takes its minutes each time." });
/** Why a run was lost: what stood on the end that was carried worst when the last rung broke. Where the page no longer knows, that it broke. */
export const cameDown = (it: { readonly end: 0 | 1; readonly weight: number; readonly held: number } | null): string =>
  it === null || it.weight <= it.held ? "The last rung is broken." : `The last rung is broken: ${it.weight === 1 ? "1 weight" : `${it.weight} weights`} on ${it.end === 0 ? "his" : "her"} end, and ${it.end === 0 ? "he" : "she"} carried ${it.held}.`;

/** The first sheet of the rules: a turn, each step by its sign. */
export const TURN = [
  { glyph: "crate", says: "Your keys put people and crates where you want them." },
  { glyph: "slope", says: "Pull one end down. Whoever can't hold on slides, and wants it less." },
  { glyph: "health", says: "End the turn. What the two can't carry breaks rungs, and with the last one the piano stays on this floor." },
] as const;

/** What stands on the notes of the man underneath, for whoever points at one (../under.md). */
export const NOTE = "Yours, if they put it down here. 39th floor";

/** What can be done where nobody is home, by the id of the Book's `rest`. */
export const RESTS: Readonly<Record<string, string>> = { down: "Put it down", breath: "Stand still for a breath", tune: "Tune one key", cake: "Hand the cake in, tune 3 keys" };

export const minutes = (n: number): string => (n === 1 ? "1 minute" : `${n} minutes`);
export const tillNoon = (n: number): string => (n === 0 ? "It is noon" : `${minutes(n)} till noon`);
/** What noon does, said where the minutes are spent (12-27): a stranger paid in them and found nowhere what happens when they are gone. */
export const thenNoon = (n: number): string => `${tillNoon(n)}. ${n === 0 ? "One" : "Then one"} more is home on every floor.`;
/** On the lip of a key that is on sale, and of one there is no time left for. */
export const LIP = { late: "no time" } as const;

/** The house: its floors, how many of them are an act, and the floor that a row of an act's chart is. */
export const FLOORS = 40;
export const TO_AN_ACT = 13;
export const floorOf = (act: number, row: number): number => (act - 1) * TO_AN_ACT + row + 1;
/** Where the piano stands in it when a run ends. */
export const onFloor = (n: number): string => `Floor ${n} of ${FLOORS}`;
/** And when the act is won: "Floor 13 of 40" under the ending had two strangers ask whether they were through (12-24). */
export const cleared = (n: number): string => `The first ${n} floors are behind them. The other ${FLOORS - n} are not built yet.`;
/** The small picture of the whole house beside the map, for whoever points at it. `floor`: where the piano is now, 0 while it stands in the street. */
export const HOUSE = (floor: number): { readonly title: string; readonly line: string } => ({ title: floor === 0 ? "In the street" : onFloor(floor), line: `The piano is for the girl at the top, ${FLOORS - floor} floors up.` });
/** The same under that picture, for whoever does not point at it (12-27). */
export const FOR_HER = "The piano is for the girl at the top.";
/** A piano that an earlier run left in the house: on which floor, whose it is now, and how many runs ago that was. */
export const leftOn = (floor: number, whose: string, ago: number): string => `Lost on floor ${floor} to ${whose}, ${ago === 1 ? "1 run" : `${ago} runs`} ago.`;
