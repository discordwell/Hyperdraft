// What an offered card counts that a deck has to bring (Chills, Hype, Loud, bars, cards used up), and which cards of the
// deck give it (as asked, 2026-12-24): a card that counts reads alike in a deck that feeds it and in one that does not.
// The number is a count of cards, never a hand reckoned: that would be a number that is not what then lands.
//
// What a card counts and gives is the wiki's reading of its words (wiki/terms.ts `CARD_WORDS`), so a new word is read here too.

import { cardLabel } from "../../../packages/core/src/index.ts";
import type { CardFaceView, CardView, Observation } from "../../../packages/core/src/index.ts";
import { cageOps } from "../mechanics/cage/data.ts";
import { CARD_WORDS, T } from "../wiki/terms.ts";
import type { GlyphName } from "./shape.tsx";
import type { BeastFace } from "./table.tsx";
import { faceDef, faceOf, loudNumber } from "./table.tsx";

/** The sign an offered card wears: what it counts, by its glyph, how many cards of the deck give it, and its words. */
export type InDeck = { readonly glyph: GlyphName; readonly n: number; readonly line: string };

type Run = Pick<Observation, "run">;
type OfCard = Pick<CardFaceView, "card" | "tier"> & { readonly uid?: number };

/** What a card can count, and how one card and more are said to give it. */
const COUNTED = [
  { term: T.creeped, glyph: "creeped", it: "Chills", one: "gives them", more: "give them" },
  { term: T.hype, glyph: "hype", it: "Hype", one: "gives it", more: "give it" },
  // As asked, 2026-12-24: the cards that are Loud 2 or more, never their Loud added up; what counts it sees one turn's cards.
  { term: T.loud, glyph: "loud", it: "Loud", counts: "the Loud of this turn's cards", one: "is Loud 2 or more", more: "are Loud 2 or more" },
  { term: T.bars, glyph: "bars", it: "bars", one: "puts them up", more: "put them up" },
  { term: T.used, glyph: "exhausted", it: "cards used up", one: "is used up or uses one up", more: "are used up or use one up" },
] as const satisfies readonly { readonly term: string; readonly glyph: GlyphName; readonly it: string; readonly counts?: string; readonly one: string; readonly more: string }[];
type Counted = (typeof COUNTED)[number];

/** Words that read bars for a rule of the door's and count none. */
const NO_COUNT: ReadonlySet<string> = new Set(["scaffold", "holdNow"]);

const wordsOf = (o: Run | null, c: OfCard) => cageOps(faceDef(o, c)?.effect ?? []).map((op) => op.ev);
const SAYS: Readonly<Record<string, (typeof CARD_WORDS)[keyof typeof CARD_WORDS] | undefined>> = CARD_WORDS;
const reads = (ev: string, term: string): boolean => (SAYS[ev]?.reads ?? []).some((t) => t === term);
const makes = (ev: string, term: string): boolean => [...(SAYS[ev]?.makes ?? []), ...(SAYS[ev]?.later ?? [])].some((t) => t === term);

/** What a card counts, or null. One that counts the kinds of mark on a thing counts no Chills. */
export function countedBy(o: Run | null, c: OfCard): Counted | null {
  const words = wordsOf(o, c).filter((ev) => !NO_COUNT.has(ev) && !reads(ev, T.mark));
  return COUNTED.find((x) => words.some((ev) => reads(ev, x.term))) ?? null;
}

/** Whether a card gives it, now or later in the fight. A word that only makes more of what is there (Double your Hype) gives none. */
export function gives(o: Run | null, c: OfCard, what: Counted): boolean {
  if (what.term === T.loud) return (loudNumber(o, c) ?? 0) >= 2;
  const face = faceDef(o, c);
  if (what.term === T.used && face !== null && (face.keywords.includes("exhaust") || face.effect.some((op) => op.op === "exhaustFromHand"))) return true;
  return wordsOf(o, c).some((ev) => makes(ev, what.term) && !reads(ev, what.term));
}

/** Names as a list, each once, with how many of it; `own`: the number of its own a card is said with. */
function named(cards: readonly CardView[], own: (c: CardView) => string): string {
  const n = new Map<string, number>();
  for (const c of cards) n.set(cardLabel(c) + own(c), (n.get(cardLabel(c) + own(c)) ?? 0) + 1);
  return [...n].map(([name, k]) => (k === 1 ? name : `${name} ×${k}`)).join(", ");
}

/** The sign of a card offered to the deck of `o`, or undefined for one that counts nothing a deck has to bring. */
export function inDeck(o: Run | null, c: OfCard): InDeck | undefined {
  const what = countedBy(o, c);
  if (o === null || what === null) return undefined;
  const by = o.run.deck.filter((d) => gives(o, d, what)), n = by.length;
  // Exact wording asked for, 2026-12-24: "It counts Chills. 3 of your cards give them:" and their names.
  return { glyph: what.glyph, n, line: `It counts ${"counts" in what ? what.counts : what.it}. ${n === 0 ? `None of your cards ${what.one}.` : `${n} of your cards ${n === 1 ? what.one : what.more}: ${named(by, (d) => (what.term === T.loud ? ` ${loudNumber(o, d)}` : ""))}`}` };
}

/** The face of a card offered (a reward, the Shop, a phone's sheet of either): as `faceOf` draws it, with its sign. */
export function offeredFace(c: CardFaceView, uid: number, o: Run | null): BeastFace {
  const sign = inDeck(o, c);
  return { ...faceOf(c, uid, o), ...(sign === undefined ? {} : { inDeck: sign }) };
}
