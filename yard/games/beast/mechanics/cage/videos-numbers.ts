// Every number of the videos (videos.ts), in one place, so that each can be changed by itself.

/** What a video counts to: its three plaques, each paying one gift as the act's boss falls. */
export type Plaques = { readonly silver: number; readonly gold: number; readonly diamond: number };

export const PLAQUES = ["silver", "gold", "diamond"] as const satisfies readonly (keyof Plaques)[];
export type Plaque = (typeof PLAQUES)[number];

/** What each plaque pays: prize money; one trophy of so many; one rare card of so many (the game's own offer of rares). */
export const GIFTS = { silver: { money: 40 }, gold: { trophies: 2 }, diamond: { cards: 3 } } as const;

/** LAST TO LEAVE THE CAGE: `harder`, how much more he pushes in each room after the one he was shut in in; `heads`, what he counts as in a cell; `worth`, what the players that search give up health for to keep him. */
export const LAST_TO_LEAVE = { harder: 1, heads: 1, worth: 6 } as const;

/** What each video's plaques stand at, by its id. */
export const COUNTS_TO: Readonly<Record<string, Plaques>> = {
  "last-to-leave": { silver: 2, gold: 4, diamond: 6 },
};
