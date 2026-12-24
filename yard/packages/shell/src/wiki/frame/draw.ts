// What a game's client hands the wiki's frame to draw with. The frame knows no game and none of the shell's pages: it
// stands in every game's client, the ones that are not on the shell too, and each gives it its cards, its pictures and its
// signs (frame/Frame.tsx has the shell's). What it hangs on, its types included, is React, the wiki's own files and a
// few small ones beside it (test/frame-alone.test.ts).
//
// Root.tsx is what such a client draws. The root has no ground: on the shell the page itself stands under it, stepped back.
// A client that has nothing under it says `ground`. One whose game has no runs hands it entries.ts `ALL_SEEN`.

import type { ComponentType, ReactNode } from "react";
import type { Pic } from "../../../../wiki/src/entries.ts";

export type CardLook = { readonly id: string; /** 0: as found. */ readonly tier: number; /** How wide, in the frame's px. */ readonly w: number };
/** `nth`: how many of its kind come before a foe in the fight shown, for a game that draws the next of a kind as somebody else. */
export type PicLook = { readonly pic: Pic; readonly w: number; readonly h: number; readonly fit?: "cover" | "contain"; readonly alt?: string; readonly nth?: number };
export type SignLook = { readonly name: string; readonly size: number };

export type Draw = {
  /** A card with its words whole, 15 px or larger. What a word on it leads to is said by the page of the word: `data-term` or `data-wk-to` on it. */
  readonly Card: ComponentType<CardLook>;
  /** How wide a card is to its height. */
  readonly shape: number;
  /** How many faces a card has: 1 where nothing betters it. */
  readonly tiers: (id: string) => number;
  /** A picture by an entry's address or by a key of the game's own, filling its box. */
  readonly Pic: ComponentType<PicLook>;
  /** A sign out of the game's table, in the colour of the words beside it. */
  readonly Sign: ComponentType<SignLook>;
  /** Words with the game's own signs drawn in them, where its texts have any (`{coin}`). */
  readonly words?: (text: string) => ReactNode;
  /** What a foe has its eye on, drawn. */
  readonly Eyes?: ComponentType<{ readonly aims: readonly string[] }>;
  /** A card as it lies once it is played. */
  readonly Placed?: ComponentType<{ readonly card: string }>;
  /** Pages of what stands large on every page and says by itself what it is. */
  readonly bare?: readonly string[];
  /** Pages of what has a name of its own on the page, somebody who only looks on: that name is written on it, and not the page's. */
  readonly own?: readonly string[];
  /** What its pages leave free at their right, px, for signs of the game's that stand there over the frame. */
  readonly right?: Readonly<Record<"desk" | "phone", number>>;
};
