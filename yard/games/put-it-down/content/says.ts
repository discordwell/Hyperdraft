// What the pages between the fights say, on the board and on the keys (client/pages.tsx). What a card, a thing or a trade does is said by
// its verbs (words.ts) and never here.

/** The title of a page that no stop or event names: at most four words. */
export const BOARD = { offer: "Take one key", find: "Take it up too" } as const;

/** The plain keys. */
export const KEYS = { none: "None", take: "Take it", leave: "Leave it", on: "Go on", walk: "Walk on", out: "Take a key out", again: "New run" } as const;

/** What each of them does, for whoever points at it. */
export const TELLS = {
  none: "You go on without a new key.", take: "It stands on the piano in every fight from now on.", leave: "You go on without it.", on: "Back to the stairs. You choose the next door there.",
  walk: "You take nothing and give nothing, and choose the next door.", out: "You choose a key of your deck. It is gone for the rest of the run.",
} as const;
/** UNDO: its name, and why there is nothing it could take back. */
export const UNDO = { title: "Undo", none: "Nothing to take back yet.", kept: "Your last move can't be taken back: you drew a key, or saw something new." } as const;
/** How often a thing can still be done where nobody is home, and why. */
export const oftener = (n: number): { readonly title: string; readonly line: string } => ({ title: n === 1 ? "Once more" : `Up to ${n} times`, line: "You can do this more than once. It takes its minutes each time." });
/** Why a run was lost: which end came down, what lay on it and what of that was held; an end that was let down there itself only stood on the floor. Where the page no longer knows, that one did. */
export const cameDown = (it: { readonly end: 0 | 1; readonly weight: number; readonly held: number } | null): string => {
  if (it === null) return "One end of the piano touched the floor.";
  const whose = it.end === 0 ? "His" : "Her";
  if (it.weight <= it.held) return `${whose} end was on the floor when the turn ended.`;
  return `${whose} end came down: ${it.weight === 1 ? "1 weight" : `${it.weight} weights`} on it, and ${it.end === 0 ? "he" : "she"} could hold ${it.held === 0 ? "none" : it.held}.`;
};

/** What can be done where nobody is home, by the id of the Book's `rest`. */
export const RESTS: Readonly<Record<string, string>> = { down: "Put it down", tune: "Tune one key", cake: "Hand the cake in, tune 3 keys" };

export const minutes = (n: number): string => (n === 1 ? "1 minute" : `${n} minutes`);
export const tillNoon = (n: number): string => (n === 0 ? "It is noon" : `${minutes(n)} till noon`);
/** On the lip of a key that is on sale, and of one there is no time left for. */
export const LIP = { late: "no time" } as const;

/** The house: its floors, how many of them are an act, and the floor that a row of an act's chart is. */
export const FLOORS = 40;
export const TO_AN_ACT = 13;
export const floorOf = (act: number, row: number): number => (act - 1) * TO_AN_ACT + row + 1;
/** Where the piano stands in it when a run ends. */
export const onFloor = (n: number): string => `Floor ${n} of ${FLOORS}`;
/** A piano that an earlier run left in the house: on which floor, whose it is now, and how many runs ago that was. */
export const leftOn = (floor: number, whose: string, ago: number): string => `Lost on floor ${floor} to ${whose}, ${ago === 1 ? "1 run" : `${ago} runs`} ago.`;
