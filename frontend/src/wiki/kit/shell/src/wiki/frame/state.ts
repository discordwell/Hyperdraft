// What the reader of the wiki has chosen: which side of the cards, what the list is cut down to, the cards held to be
// compared, what was pressed open. It lasts as long as the page does, however often the wiki is opened; only the
// difficulty is the run's again each time.

import type { ComponentType } from "react";
import { createContext, useContext, useSyncExternalStore } from "react";
import type { Address, Reached, TurnSign } from "../../../../wiki/src/entries.ts";
import { wayAt } from "../../../../wiki/src/entries.ts";
import type { Size } from "../../layout/screens.ts";
import type { TextSize } from "../../theme/text.ts";
import { TEXT_ATTR, textPx, textShown } from "../../theme/text.ts";
import type { LitThing, Pile, Reason, Stands } from "../lit-thing.ts";
import type { WikiForm } from "../room.ts";
import type { Draw } from "./draw.ts";
import type { Place, Wiki } from "./made.ts";

export const SORTS = { group: "by what they're about", cost: "by cost", rarity: "by rarity", name: "by name" } as const;
export type Sort = keyof typeof SORTS;
/** What the list of cards is cut down to: "" for no such cut. */
export type Filter = { readonly group: string; readonly cost: string; readonly rarity: string; readonly does: string; readonly kind: string; /** A word of the game, by its id: the cards that have it (find.ts `cardsWith`). */ readonly word: string; readonly q: string };
export const NO_FILTER: Filter = { group: "", cost: "", rarity: "", does: "", kind: "", word: "", q: "" };
/** How many cards can be held at once. */
export const MOST_HELD = 4;

export type Reading = {
  /** Null: as the run is. */
  readonly hard: boolean | null;
  /** The cards of a list: as found, upgraded, or both beside each other. */
  readonly side: "found" | "up" | "both";
  readonly filter: Filter;
  readonly sort: Sort | null;
  readonly held: readonly string[];
  /** What was pressed open before its time: `act:2`, an entry's address, `later:<address>`. */
  readonly opened: ReadonlySet<string>;
};

const START: Reading = { hard: null, side: "found", filter: NO_FILTER, sort: null, held: [], opened: new Set() };
let now = START;
const listeners = new Set<() => void>();
export const reading = {
  get: (): Reading => now,
  set(next: Partial<Reading>): void {
    now = { ...now, ...next };
    for (const l of [...listeners]) l();
  },
  open(key: string): void {
    reading.set({ opened: new Set([...now.opened, key]) });
  },
  /** Holds a card to compare, or lets it go; with four held the first gives way. */
  hold(id: string): void {
    reading.set({ held: now.held.includes(id) ? now.held.filter((x) => x !== id) : [...now.held, id].slice(-MOST_HELD) });
  },
  subscribe(l: () => void): () => void {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  /** For tests. */
  forget(): void {
    now = START;
  },
};
export const useReading = (): Reading => useSyncExternalStore(reading.subscribe, reading.get, reading.get);

/** Told when the page says another size of the text. */
const onText = (told: () => void): (() => void) => {
  if (typeof MutationObserver === "undefined") return () => {};
  const seen = new MutationObserver(told);
  seen.observe(document.documentElement, { attributes: true, attributeFilter: [TEXT_ATTR] });
  return () => seen.disconnect();
};
/** A size in design px as the player has the words, for what is laid out by it: the page says so, whatever client draws the frame. */
export function useGrown(): (px: number) => number {
  const text = useSyncExternalStore<TextSize>(onText, textShown, () => "normal");
  return (px) => textPx(px, text);
}

/** Where a lit thing leads: to its page, or to the one of its ways that it is. */
export const pageOfLit = (t: Pick<LitThing, "to" | "way">): string => (t.way === undefined ? t.to : wayAt(t.to, t.way));

/** What the page under the wiki tells it. */
export type LitPage = {
  readonly things: readonly LitThing[];
  /** Where each stands now, in the page's own px; null for what is no longer drawn. */
  readonly stands: () => readonly (Stands | null)[];
  /** The page as it stands in the frame: its place and how large it is drawn. */
  readonly at: { readonly x: number; readonly y: number; readonly k: number };
  /** The turn the fight on it has come to, and which fight it is. `says`: what the page calls that, where it is no "Turn 3": "Round 2 of 7", "Day 4". */
  readonly fight: { readonly id: string; readonly turn: number; readonly says?: string } | null;
  /** The signs that stand over this foe now (`LitThing.who`), with the numbers as they are now; null where the game says none. */
  readonly over: (who: string) => readonly TurnSign[] | null;
  /** What lies there and is not drawn, for the page as a list. */
  readonly piles?: readonly Pile[];
  /** Why what a question asks for cannot be done there now. */
  readonly reasons?: readonly Reason[];
};

/** All a part of the frame is drawn from. */
export type Frame = {
  readonly w: Wiki;
  readonly draw: Draw;
  readonly place: Place;
  /** The place as it is named in the wiki's state. */
  readonly page: string | null;
  readonly go: (page: string | null) => void;
  readonly close: () => void;
  readonly form: WikiForm;
  readonly box: Size;
  /** How wide what a page says may stand: the page without the shelf, its two edges and what it leaves free at its right. */
  readonly leaf: number;
  readonly hard: boolean;
  readonly reached: Reached;
  /** Why what a question asks for cannot be done on the page now (`LitPage.reasons`), wherever that question stands. */
  readonly reasons: readonly Reason[];
  /** The page a link stands at when it is sent to somebody: the game's own address without what follows its `#`. */
  readonly home: string;
  /** The last fight, where it was lost and the game can say why (lookback/): which it was, null where nobody knows, and the button that asks. */
  readonly lost?: { readonly fight: string | null; readonly Button: ComponentType } | null;
  /** The game's Tutorial, in a game that has one here: what its button says, what it is, and what opens it. */
  readonly tutorial?: { readonly title: string; readonly line: string; readonly open: () => void };
};
export const FrameContext = createContext<Frame | null>(null);
export function useFrame(): Frame {
  const f = useContext(FrameContext);
  if (f === null) throw new Error("a part of the wiki's frame outside the frame");
  return f;
}
export const useEntryAt = (to: Address | string) => useFrame().w.at.get(to) ?? null;
