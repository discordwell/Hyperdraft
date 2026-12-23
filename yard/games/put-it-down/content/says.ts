// What the pages between the fights say, on the board and on the keys (client/pages.tsx). What a card, a thing or a trade does is said by
// its verbs (words.ts) and never here.

/** The title of a page that no stop or event names: at most four words. */
export const BOARD = { offer: "Take one key", find: "Take it up too" } as const;

/** The plain keys. */
export const KEYS = { none: "None", leave: "Leave it", on: "Go on", walk: "Walk on", out: "Take a key out", again: "New run" } as const;

/** What can be done where nobody is home, by the id of the Book's `rest`. */
export const RESTS: Readonly<Record<string, string>> = { down: "Put it down", tune: "Tune one key" };

export const minutes = (n: number): string => (n === 1 ? "1 minute" : `${n} minutes`);
export const tillNoon = (n: number): string => (n === 0 ? "It is noon" : `${minutes(n)} till noon`);
/** On the lip of a key that is on sale, and of one there is no time left for. */
export const LIP = { half: "half", late: "no time" } as const;

/** The house, and where the piano stands in it when a run ends. */
export const FLOORS = 40;
export const onFloor = (n: number): string => `Floor ${n} of ${FLOORS}`;
