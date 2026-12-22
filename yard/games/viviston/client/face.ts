// What a part shows of itself: its picture, its name, its grip, the places it takes, at most sixteen words, and whether
// she grew it or took it. There is no cost. The one place where a card of the rules becomes a face on the page.

import { tongue } from "../content/game.ts";
import type { CardInDeck, CardOffer, Use, Way } from "../rules/types.ts";
import type { CardView } from "../rules/verbs.ts";

export type PartFace = {
  readonly id: string;
  readonly name: string;
  /** The name of the way it has gone, or null. */
  readonly way: string | null;
  /** How strong it holds, and for how many turns. */
  readonly grip: number;
  readonly gripChanged: boolean;
  readonly places: number;
  /** Set out with, grown or taken. */
  readonly family: CardView["family"];
  readonly rarity: CardView["rarity"];
  readonly text: string;
  readonly spans: CardView["spans"];
};
const WAY: Readonly<Record<Way, string>> = { own: "our way", metal: "the metal's way" };

/** `both`: it has grown its other way as well. */
export function faceOf({ id, way, both }: Pick<CardOffer, "id" | "way"> & { readonly both?: true }): PartFace {
  const v = tongue.card(id, both === true ? "both" : way);
  return { id, name: v.name, way: way === null ? null : v.called || WAY[way], grip: v.grip, gripChanged: v.gripChanged, places: v.places, family: v.family, rarity: v.rarity, text: v.text, spans: v.spans };
}
/** Both ways a part can go further, or none. */
export const waysOf = (id: string): readonly CardOffer[] => (tongue.more(id) ? [{ id, level: 1, way: "own" }, { id, level: 1, way: "metal" }] : []);

/** What somebody aboard gives, and what they ask for it; null from somebody who asks for nothing. */
export const linesOf = (id: string): { readonly gives: string; readonly asks: string | null } => ({ gives: tongue.personGives(id), asks: tongue.personAsks(id) });
/** The same as one line, for a tooltip. */
export const lineOf = (id: string): string => tongue.personWords(id);

/** Parts that are the same in all that matters on this page, as one: the first of them, how many, and which. */
export type Pile = { readonly card: CardInDeck; readonly n: number; readonly uids: readonly string[] };
export function piles(cards: readonly CardInDeck[], apart: (c: CardInDeck) => string = () => ""): Pile[] {
  const all = new Map<string, Pile>();
  for (const card of cards) {
    const key = [card.id, card.way, card.both, apart(card)].join("/");
    const had = all.get(key);
    all.set(key, had === undefined ? { card, n: 1, uids: [card.uid] } : { ...had, n: had.n + 1, uids: [...had.uids, card.uid] });
  }
  return [...all.values()];
}

/** The part or the person that is given by name; neither when it only says what kind it will be. */
export function named(gives: readonly Use[]): { readonly card?: CardOffer; readonly who?: string } {
  for (const u of gives) {
    const { v, id, way = null } = u as { readonly v: string; readonly id?: string; readonly way?: Way };
    if (id === undefined) continue;
    if (v === "card") return { card: { id, level: way === null ? 0 : 1, way } };
    if (v === "gain") return { who: id };
  }
  return {};
}
