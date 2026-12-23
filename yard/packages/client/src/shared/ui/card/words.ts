// What a card's explanation says of the card itself (ui/TipLayer.tsx `CardPart` draws the rest): its name, its kind and
// rarity, and the two ways to use it.
//
// The owner, 2026-12-02, BRIEF §5: a card is played for its effect or spent for its symbols.

import type { CardFaceView, CardView, HandCardView } from "@yard/core";
import { SYMBOLS } from "../../theme/symbols.ts";
import type { TipWords } from "../Tip.tsx";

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

export const cardName = (f: CardFaceView): string => `${f.name}${f.upgraded ? "+" : ""}`;

/** What is on a card in hand now beside its own words, each drawn as a mark: this turn's draw of a drunk hand, and Paired. */
export type CardNow = { readonly miss: boolean; readonly dead: boolean; readonly refused: boolean; readonly paired: boolean };

/** A card's explanation: held, its upgrade stands in it. `now`: the marks on it are explained first. */
export function cardWords(f: CardFaceView, now?: CardNow): TipWords {
  const marks = now === undefined ? [] : [...(now.miss ? ["miss"] : []), ...(now.dead ? ["dead-symbols"] : []), ...(now.refused ? ["drink"] : []), ...(now.paired ? ["paired"] : [])];
  return { title: cardName(f), line: cardLine(f), page: `c:${f.card}`, card: f, ...(marks.length === 0 ? {} : { marks }) };
}

/** The marks on a hand card's face. */
export const cardNow = (f: CardView | HandCardView, paired: boolean): CardNow => ("playable" in f ? { miss: f.miss !== null, dead: f.deadSymbols.length > 0, refused: f.refused, paired } : { miss: false, dead: false, refused: false, paired });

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
  return { now: { ...f, upgraded: false, cost: u.from.cost, text: u.from.text }, up: { ...f, upgraded: true, cost: u.to.cost, text: u.to.text, upgrade: null } };
}
