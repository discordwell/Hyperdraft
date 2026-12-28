// The things a prize stop or a case holds beside each other (content `PrizeThing`), in words.

import type { Content, PrizeThing } from "../content.ts";
import type { PieceUse } from "../run/kit.ts";
import { article } from "./grammar.ts";
import { relicWord, sumSaid } from "./words.ts";
import type { Words } from "./words.ts";

const symbolsSaid = (n: number): string => `${n} ${n === 1 ? "symbol" : "symbols"}`;

/** What an exhibit offered is good for (whoever hands you one says it with these words), and who owes you one with it. */
export const exhibitSaid = (t: { readonly owes?: string }): string => `It's proof: you start Act 3's first case with ${symbolsSaid(1)} filled${t.owes === undefined ? "" : `, and ${t.owes} owes you one`}.`;

/** What papers kept in the deck to the end cost you there (content `JunkCardDef.lastBossAsks`). */
export const papersSaid = (n: number): string => `the last case asks for ${n} more ${n === 1 ? "symbol" : "symbols"}`;

/** A thing a prize stop holds or a case pays, in a few words: "a rare card", "a card taken out", an exhibit by its name. */
export const thingSaid = (t: PrizeThing, w: Pick<Words, "money" | "relic">, flags?: Content["flags"]): string => {
  if (t.gives === "relic") return article(relicWord(w));
  if (t.gives === "exhibit") return flags?.[t.flag]?.name ?? "an exhibit";
  if (t.gives === "card") return `a ${t.rarity} card`;
  if (t.gives === "gold") return sumSaid(w, t.n);
  const n = t.n === 1 ? "a card" : `${t.n} cards`;
  return t.does === "remove" ? `${n} taken out` : t.does === "copy" ? (t.n === 1 ? "a second of a card" : `a second of ${n}`) : `${n} made better`;
};

/**
 * What a piece of the kit does in the last case (rule 193), as he would tell it: what he starts with, and what the boss can't do. It names no step
 * and no move, for he has met neither when he is offered it. One saying, for the offer, the kit and the choice between two.
 */
export const pieceUseSaid = (u: PieceUse): string => {
  const does = [...(u.starts === 0 ? [] : [`You start the last case with ${symbolsSaid(u.starts)} filled.`]), ...u.swaps.map((s) => `In the last case, ${s}.`)];
  return does.join(" ") || (u.own ? "It has a step of its own in the last case." : "The last case has no use for it.");
};
