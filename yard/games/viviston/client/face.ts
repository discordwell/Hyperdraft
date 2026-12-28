// What a part shows of itself: its picture, its name, its grip, the places it takes, at most sixteen words, and whether
// she grew it or took it. There is no cost. The one place where a card of the rules becomes a face on the page.

import { PARTS } from "../content/cards.ts";
import { tongue } from "../content/game.ts";
import { traitOf } from "../content/parts/peoples.ts";
import { shortOf } from "../content/shorts.ts";
import type { CardInDeck, CardOffer, Use, Way } from "../rules/types.ts";
import { grewBy, plusOf } from "../rules/plus.ts";
import type { CardView } from "../rules/verbs.ts";
import { GROWN_TO } from "./words.ts";
import type { Laid } from "./fit.ts";
import { LEAST, NAME, letters } from "./fit.ts";
import { isMet } from "./words-met.ts";

export type PartFace = {
  readonly id: string;
  /** The word of its people, explained among its own (`remindOf`). */ readonly reminds?: string;
  /** With the sign of a part that was made better (`Signed`). */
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
const WAY: Readonly<Record<Way, string>> = { own: "your way", metal: "the metal's way" };

/** The parts of the ship this page is about; null: no run is on. */
let hers: readonly { readonly id: string }[] | null = null;
/** Said by the page before it is drawn. */
export const speaksOf = (parts: readonly { readonly id: string }[] | null): void => { hers = parts; };
/** What a part that is about some of her hands only (`about` in fight/types.ts) says after its rule: which of hers they are, or that there are none. */
export function yours(id: string, way: Way | "both" | null, all: readonly { readonly id: string }[] | null = hers): string {
  const about = PARTS[id]?.about; if (about === undefined || all === null || way === "metal") return "";
  const found = about.flatMap((one) => { const n = all.filter((q) => q.id === one).length; return n === 0 ? [] : [`${tongue.name(one)}${n > 1 ? ` \u00d7${n}` : ""}`]; });
  return found.length > 0 ? ` Yours: ${found.join(", ")}.` : way === null ? " You have no such hand." : "";
}

/** `both`: it has grown its other way as well. */
/** What is said after the word of its people, while that is new to the player: it stands in the part's own words, so whoever reckons their room counts it (seen 2026-12-26: in every list, dock and wreck the last lines lay on the hands). */
export function remindOf(id: string, text: string): { readonly reminds?: string } { const word = traitOf(id); return word === undefined || !text.startsWith(`${word.name}. `) || isMet(word) ? {} : { reminds: word.text }; }
export function faceOf({ id, way, both, fed }: Pick<CardOffer, "id" | "way"> & { readonly both?: true; readonly fed?: number }): PartFace {
  const on = both === true ? "both" : way, card = tongue.card(id, on), last = yours(id, on), v = last === "" ? card : { ...card, text: card.text + last, spans: [...card.spans, { text: last, changed: false }] };
  return { id, name: `${v.name}${plusOf({ way, both })}`, way: way === null ? null : v.called || WAY[way], grip: v.grip + grewBy({ fed }), gripChanged: v.gripChanged || grewBy({ fed }) > 0, places: v.places, family: v.family, rarity: v.rarity, text: v.text, spans: v.spans, ...remindOf(id, v.text) };
}
/** How a part that has gone on growing comes to its number: "6, +3 for 32 days" (asked for so by the lead, 2026-12-26). Null: it has not. */
export function grownTo(card: { readonly id: string; readonly way: Way | "both" | null; readonly both?: true; readonly fed?: number }): string | null {
  const more = grewBy(card); return more === 0 ? null : GROWN_TO(tongue.card(card.id, card.both === true ? "both" : card.way).grip, more, card.fed ?? 0);
}
type Shown = Parameters<typeof faceOf>[0];
/** The same with the short form of its rule, as it stands under a hand in a fight. */
export function briefOf(card: Shown): PartFace {
  const text = shortOf(card.id, card.both === true ? "both" : card.way);
  const { reminds: _, ...face } = faceOf(card); return { ...face, text, spans: [{ text, changed: false }] };
}
/** What a card says, and in what letters. `brief`: its whole rule is read by pointing at it. */
export type Says = { readonly face: PartFace; readonly size: number; readonly brief: boolean };
/**
 * What a card of `w` by `h` says: its whole rule, or the short one where the whole would be too small to read; null when
 * not even that has room. `foot`: a line of the page under it. (Asked for so by the lead, 2026-12-23.)
 */
export function saysAt(card: Shown, w: number, h: number, most: number, foot = ""): Says | null {
  for (const brief of [false, true]) {
    const face = brief ? briefOf(card) : faceOf(card), size = letters(foot === "" ? face : { ...face, foot }, w, h, LEAST, Math.max(LEAST, most), brief ? NAME.brief : NAME.whole);
    if (size > 0) return { face, size, brief };
  }
  return null;
}
/** The same on a table of many (`below` in fit.ts). */
export const saysOn = (table: Laid, card: Shown, foot?: string): Says | null => (table.size === 0 ? null : saysAt(card, table.w, table.h, table.size, foot));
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
    const key = [card.id, card.way, card.both, grewBy(card), apart(card)].join("/");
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

/** Of the words of a part that was made better only the sentences in which something is new, whole; all of them where nothing is marked. On a phone both ways a part can go are read beside the part itself: with every word of it three times over the second way ran out under the page (2026-12-26). */
export function newIn({ reminds: _reminds, ...face }: PartFace): PartFace {
  const pieces = face.spans.flatMap(({ text, changed }) => text.split(/(?<=[.!?]\s)/).map((piece) => ({ text: piece, changed }))), sentences: (typeof pieces)[] = [[]];
  for (const piece of pieces) { sentences.at(-1)!.push(piece); if (/[.!?]\s*$/.test(piece.text)) sentences.push([]); }
  const spans = sentences.filter((s) => s.some((q) => q.changed && /\S/.test(q.text))).flat(); return spans.length === 0 ? face : { ...face, spans, text: spans.map((q) => q.text).join("") };
}

/** This part once it has gone this way as well, which takes so many days: what it was fed it keeps, and one that has gone a way is fed on meanwhile (2026-12-26: one of 9 was shown as the 5 that it would become, and became a 9 with both). */
export function becomes(card: CardInDeck, way: Way, days: number): CardOffer & { readonly both?: true; readonly fed?: number } {
  const fed = (card.fed ?? 0) + (card.way === null ? 0 : days); return { id: card.id, level: 1, way, ...(card.way !== null && card.way !== way ? { both: true as const } : {}), ...(fed > 0 ? { fed } : {}) };
}
