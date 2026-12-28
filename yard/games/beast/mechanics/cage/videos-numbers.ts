// Every number of the videos (videos.ts), in one place, so that each can be changed by itself.

/** What a video counts to: its three plaques, each paying one gift as the act's boss falls. */
export type Plaques = { readonly silver: number; readonly gold: number; readonly diamond: number };

export const PLAQUES = ["silver", "gold", "diamond"] as const satisfies readonly (keyof Plaques)[];
export type Plaque = (typeof PLAQUES)[number];

/** What each plaque pays: prize money; one trophy of so many; one rare card of so many (the game's own offer of rares). */
export const GIFTS = { silver: { money: 40 }, gold: { trophies: 2 }, diamond: { cards: 3 } } as const;

/** LAST TO LEAVE THE CAGE: `harder`, how much more he pushes in each room after the one he was shut in in; `heads`, what he counts as in a cell; `worth`, what the players that search give up health for to keep him. */
export const LAST_TO_LEAVE = { harder: 1, heads: 1, worth: 6 } as const;

/** ONE MORE!: `heads`, what each one he calls counts as in a cell; `calls`, who may come in each act: its small ones, by key. */
export const ONE_MORE: { readonly heads: number; readonly calls: Readonly<Record<number, readonly string[]>> } = {
  heads: 2,
  calls: {
    1: ["moth", "balloons", "hut", "shoes", "scout", "bear", "lizard"],
    2: ["a2_suit", "a2_balloons", "hut", "a2_hawk", "a2_chair", "lizard", "gorilla"],
    3: ["a3_scrap", "a3_corgi", "a3_squid", "hut", "gorilla", "a2_balloons"],
  },
};

/** What each video's plaques stand at, by its id. */
export const COUNTS_TO: Readonly<Record<string, Plaques>> = {
  "last-to-leave": { silver: 2, gold: 4, diamond: 6 },
  "one-more": { silver: 3, gold: 7, diamond: 12 },
  "subscribers-pick": { silver: 6, gold: 12, diamond: 18 },
};
