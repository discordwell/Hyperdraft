// What a rule's word means, wherever a page between fights says one: under the words of the thing pointed at, each word of
// the game in them with its meaning.

import type { ReactNode } from "react";
import type { TipExtra, TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { termsUsed } from "../../../../packages/wiki/src/registry.ts";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { termsNow } from "../pack.tsx";
import { nameOf } from "./entry.tsx";

/** The words nobody has to look up on every relic. */
const KNOWN = new Set(["energy"]);

/** Where Shell is a foe's: what the game says of the word is true of hers alone (it stays from turn to turn, and is full at so much). */
const A_FOES = /\b(?:past Shell|all the Shell off|foes? wears? \d+ Shell)\b/gi;

type Term = ReturnType<typeof termsUsed>[number];
const termsIn = (said: readonly string[]): readonly Term[] => termsUsed(termsNow().rules, ...said.map((x) => x.replace(A_FOES, ";"))).filter((t) => !KNOWN.has(t.id));
type Said = { readonly id: string; readonly name: string; readonly says: ReactNode };
const listed = (all: readonly Said[], key: string): TipExtra | undefined => all.length === 0 ? undefined : {
  key, node: <dl className="m-means">{all.map((t) => <div key={t.id}><dt>{t.name}</dt><dd>{t.says}</dd></div>)}</dl>,
};
type Meant = TipExtra & { /** What it says, each of them a paragraph. */ readonly said: readonly string[] };
function meant(used: readonly Term[]): Meant | undefined {
  const extra = listed(used.map((t) => ({ id: t.id, name: t.name, says: t.short })), used.map((t) => t.id).join());
  return extra && { ...extra, said: used.map((t) => `${t.name} ${t.short}`) };
}

/**
 * What is on somebody, under its tooltip's line: each by the sign and the number it has at its feet, then its title and its sentence
 * (the lead, 2026-12-23). The title is set apart: "Perkin Loy: Break the shell and it comes down on you" was read as Loy speaking (a
 * player, 2026-12-23).
 */
export const rulesOf = (own: readonly { readonly glyph: string; readonly number: string; readonly title: string; readonly tip: string }[]): TipExtra | undefined => own.length === 0 ? undefined : {
  key: own.map((t) => `${t.glyph}${t.number}:${t.tip}`).join(),
  node: <ul className="m-means m-signed">{own.map((t) => <li key={t.glyph}><span><Glyph name={t.glyph} size={24} />{t.number !== "" && <b className="display">{t.number}</b>}</span><p><strong>{/[.?!]$/.test(t.title) ? t.title : `${t.title}.`}</strong> <Words text={t.tip} /></p></li>)}</ul>,
};

/** The meanings of the game's words in these sentences, to stand under a tooltip's own line; none where they have none. */
export const useMeanings = (...said: readonly string[]): Meant | undefined => meant(termsIn(said));

/** A tooltip of those meanings alone, for what says everything else itself; null where there is nothing to explain. */
export function useTipOfWords(said: string): ReturnType<typeof useTip> | null {
  const [first, ...rest] = termsIn([said]), tip = useTip({ title: first?.name ?? "", line: first?.short ?? "", extra: meant(rest) });
  return first === undefined ? null : tip;
}

/** A tooltip with the meanings of what `said` says under it. */
export const useTipOn = (words: TipWords, said: string, opts: Parameters<typeof useTip>[1] = {}): ReturnType<typeof useTip> => useTip({ ...words, extra: useMeanings(said) }, opts);

/** What a card on a page says to a right click or a finger held on it, as one in the hand does: what its words mean, and what it is made better, which the shell reads off its face (ui/card/faces.ts). Pointed at, it opens nothing: the page shows it in its own way. */
export const useTipOfCard = (face: CardFace, opts: Parameters<typeof useTip>[1] = {}): ReturnType<typeof useTip> => useTipOn({ title: nameOf(face), line: "", held: "" }, face.text, { hovers: false, ...opts });
