// The things a prize stop or a case holds beside each other (content `PrizeThing`), in words.

import type { Content, PrizeThing } from "../content.ts";
import type { PieceUse } from "../run/kit.ts";
import { article } from "./grammar.ts";
import { relicWord, sumSaid } from "./words.ts";
import type { Words } from "./words.ts";

/** What an exhibit offered is good for (jobs' Evidence says the same), and who owes you one with it. */
export const exhibitSaid = (t: { readonly owes?: string }): string => `In Act 3's first case it fills 1 circle of a step${t.owes === undefined ? "" : `, and ${t.owes} owes you one`}.`;

/** A thing a prize stop holds or a case pays, in a few words: "a rare card", "a card taken out", an exhibit by its name. */
export const thingSaid = (t: PrizeThing, w: Pick<Words, "money" | "relic">, flags?: Content["flags"]): string => {
  if (t.gives === "relic") return article(relicWord(w));
  if (t.gives === "exhibit") return flags?.[t.flag]?.name ?? "an exhibit";
  if (t.gives === "card") return `a ${t.rarity} card`;
  if (t.gives === "gold") return sumSaid(w, t.n);
  const n = t.n === 1 ? "a card" : `${t.n} cards`;
  return t.does === "remove" ? `${n} taken out` : t.does === "copy" ? (t.n === 1 ? "a second of a card" : `a second of ${n}`) : `${n} made better`;
};

/** What a piece of the kit does in the last case, a sentence for each thing (rule 193). */
export const pieceUseSaid = (u: PieceUse): string =>
  [
    ...(u.own ? ["A step of its own in the last case."] : []),
    ...u.starts.map((s) => `Fills ${s.n} ${s.n === 1 ? "circle" : "circles"} of the step "${s.step}"${u.own ? "" : " in the last case"}.`),
    ...u.swaps.map((s) => `${s.by} does "${s.to}" in place of "${s.from}".`),
  ].join(" ") || "The last case has no use for it.";
