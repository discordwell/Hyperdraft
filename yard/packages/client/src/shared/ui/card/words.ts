// What a card's explanation says of the card itself (ui/TipLayer.tsx `CardPart` draws the rest): its name, its kind and
// rarity, and the two ways to use it.
//
// The owner, 2026-12-02, BRIEF §5: a card is played for its effect or spent for its symbols.

import type { CardFaceView, CardView, HandCardView } from "@yard/core";
import { SYMBOLS } from "../../theme/symbols.ts";

const and = (xs: readonly string[]): string => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

/** "An uncommon Attack. 1 energy to play it, or spend it for Boot and Lens." */
export function cardLine(f: CardFaceView): string {
  if (f.type === "junk") return "Junk. You can't play it or spend it.";
  const kind = f.type[0]!.toUpperCase() + f.type.slice(1);
  const what = f.rarity === "uncommon" ? `An uncommon ${kind}.` : f.rarity === "rare" ? `A rare ${kind}.` : `${/^[AEIOU]/.test(kind) ? "An" : "A"} ${kind}.`;
  const play = f.cost === null ? "" : f.cost === 0 ? "Free to play" : `${f.paysGold === true ? `$${f.cost}` : `${f.cost} energy`} to play it`;
  const spend = f.symbols.length === 0 ? "" : `spend it for ${and(f.symbols.map((s) => SYMBOLS[s].name))}`;
  const ways = [play, spend].filter((x) => x !== "").join(", or ");
  return ways === "" ? what : `${what} ${ways[0]!.toUpperCase()}${ways.slice(1)}.`;
}

/** Its cost as its corner has it, money with its sign, in letters of `px`; null for a card with none. */
export function costOn(f: Pick<CardFaceView, "cost" | "paysGold">, px: number): { readonly text: string; readonly px: number } | null {
  if (f.cost === null) return null;
  return f.paysGold === true && f.cost !== 0 ? { text: `$${f.cost}`, px: Math.round(px * (f.cost < 10 ? 0.85 : 0.7)) } : { text: `${f.cost}`, px };
}

/** A card's upgrades as they stand behind its name: "+", and one more for each further one; nothing on a card as it came. */
export const plusOf = (f: Pick<CardFaceView, "tierMark">): string => "+".repeat(f.tierMark.plus);

/**
 * A card's name in a sentence, a title or a label, its + on it. The owner, 2026-12-24, for every game: "cards should show
 * if they have an upgrade or not. Little + next to the card title!" An exact wish, which stays through later changes: no
 * page reads a card's bare `name` (test/shared/card-names.test.ts); where it is drawn as a title, card/Name.tsx draws it.
 */
export const cardName = (f: Pick<CardFaceView, "name" | "tierMark">): string => `${f.name}${plusOf(f)}`;

/** The order of a list of cards by name, the plain one before the upgraded. */
export const byName = (a: CardFaceView, b: CardFaceView): number => a.name.localeCompare(b.name) || a.tier - b.tier;

/** What is on a card in hand now beside its own words, each drawn as a mark: this turn's draw of a drunk hand, and Paired. */
export type CardNow = { readonly miss: boolean; readonly dead: boolean; readonly refused: boolean; readonly paired: boolean };

/** How a hand card's counted number is worked out (core `HandCardView.rule`): its face has the number alone, and this is said to whoever points at it. */
export const ruleOf = (f: CardFaceView | HandCardView): string => ("rule" in f && f.rule !== undefined ? f.rule : "");

/** A card's explanation (the words of a tooltip, ui/Tip.tsx `TipWords`): held, its upgrade stands in it. `now`: the marks on it are explained first, and before them `mark`, the one its room has put on it. */
export function cardWords(f: CardFaceView, now?: CardNow, mark?: { readonly title: string; readonly line: string }) {
  const marks = now === undefined ? [] : [...(now.miss ? ["miss"] : []), ...(now.dead ? ["dead-symbols"] : []), ...(now.refused ? ["drink"] : []), ...(now.paired ? ["paired"] : [])];
  return { title: cardName(f), line: [ruleOf(f), cardLine(f)].filter((x) => x !== "").join(" "), page: `c:${f.card}`, card: f, ...(marks.length === 0 ? {} : { marks }), ...(mark === undefined ? {} : { mark }) };
}

/**
 * The same where a card stands by its name or its picture alone: what it says is under the pointer too. Regression (a
 * newcomer, 2026-12-28): on the last page he could read of none of his cards what it did.
 */
export const pictureWords = (f: CardFaceView) => {
  const words = cardWords(f);
  return { ...words, line: [words.line, f.text].filter((x) => x !== "").join(" ") };
};

/** Whether its mark is a miss to be explained: one that hits the whole room instead says so itself (Drunk and Disorderly). */
export const doesMiss = (miss: HandCardView["miss"]): boolean => miss !== null && miss !== "sweeps";

/** The marks on a hand card's face. */
export const cardNow = (f: CardView | HandCardView, paired: boolean): CardNow => ("playable" in f ? { miss: doesMiss(f.miss), dead: f.deadSymbols.length > 0, refused: f.refused, paired } : { miss: false, dead: false, refused: false, paired });

/** The face of a hand card while it is aimed at somebody: its numbers as they land on him (core `HandCardView.against`). */
export function aimedFace(f: CardView | HandCardView | null, target: number | null): CardView | HandCardView | null {
  if (f === null) return null;
  const said = "against" in f && target !== null ? f.against?.find((a) => a.target === target)?.text : undefined;
  return said === undefined ? f : { ...f, text: said };
}

/** The faces a card's explanation draws: the card as printed now and upgraded; `up` null where it has no upgrade to come. */
export function upgradeOf(f: CardFaceView): { readonly now: CardFaceView; readonly up: CardFaceView | null } {
  const u = f.upgrade;
  if (u === null) return { now: f, up: null };
  return { now: { ...f, upgraded: false, cost: u.from.cost, text: u.from.text }, up: { ...f, upgraded: true, tier: f.tier + 1, tierMark: { ...f.tierMark, plus: f.tierMark.plus + 1 }, cost: u.to.cost, text: u.to.text, symbols: u.to.symbols ?? f.symbols, upgrade: null } };
}
