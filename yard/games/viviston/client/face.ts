// What a part shows of itself: its picture, its name, its grip, the places it takes, at most sixteen words, and whether
// she grew it or took it. There is no cost. The one place where a card of the rules becomes a face on the page.

import { tongue } from "../content/game.ts";
import type { CardOffer, Way } from "../rules/types.ts";
import type { CardView } from "../rules/verbs.ts";

/** What the fight's records add to the tongue's view of a card (`fight/types.ts` `PartOf`). */
type Fight = { readonly grip?: number; readonly gripChanged?: boolean; readonly places?: number; readonly wayName?: string };
export type PartFace = {
  readonly id: string;
  readonly name: string;
  /** The name of the way it has gone, or null. */
  readonly way: string | null;
  /** How strong it holds, and for how many turns. Null: the stand-in cards have none. */
  readonly grip: number | null;
  readonly gripChanged: boolean;
  readonly places: number;
  /** Set out with, grown or taken. */
  readonly family: CardView["family"];
  readonly rarity: CardView["rarity"];
  readonly text: string;
  readonly spans: CardView["spans"];
};
const WAY: Readonly<Record<Way, string>> = { own: "our way", metal: "the metal's way" };

export function faceOf({ id, way }: Pick<CardOffer, "id" | "way">): PartFace {
  const v = tongue.card(id, way) as CardView & Fight;
  return { id, name: v.name, way: way === null ? null : (v.wayName ?? WAY[way]), grip: v.grip ?? null, gripChanged: v.gripChanged === true, places: v.places ?? 1, family: v.family, rarity: v.rarity, text: v.text, spans: v.spans };
}
/** Both ways a part can go further, or none. */
export const waysOf = (id: string): readonly CardOffer[] => (tongue.more(id) ? [{ id, level: 1, way: "own" }, { id, level: 1, way: "metal" }] : []);

/** What somebody aboard gives, and what they ask for it. */
export function linesOf(id: string): { readonly gives: string; readonly asks: string | null } {
  const [gives = "", asks] = tongue.personWords(id).split(/\s*\|\s*/);
  return { gives, asks: asks ?? null };
}
/** The same as one line, for a tooltip. */
export const lineOf = (id: string): string => tongue.personWords(id).replace(/\s*\|\s*/, " But: ");
