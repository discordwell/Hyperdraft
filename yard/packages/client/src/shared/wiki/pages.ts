// The wiki's pages as the game holds them: the file beside the page (wiki/ask.json, read once by the shell's ask.ts),
// and until it is in, or where a page is served without one, the pages of the game's own terms. A page id is `t:<term>`,
// `c:<card>`, `r:<relic>`, `e:<foe>` or `u:<rule>`. The file holds back the foes first met in the last act: a page of
// theirs comes in once a run has come there (reached.ts), or on a press by a player who asks for it by name; one he
// meets before that opens all the same.

import type { CardFaceView } from "@yard/core";
import { cardTextAt, faceSymbols, opsIn, tierMark } from "@yard/core";
import { noir } from "@yard/content-noir";
import { askFile } from "../../../../shell/src/wiki/ask.ts";
import { openPages, subscribePages as subscribeReached, termPages } from "../../../../shell/src/wiki/pages.ts";
import type { AskFile, AskPage } from "../../../../wiki/src/registry.ts";
import { foeMoves, wikiVoice } from "../../../../wiki/src/said.ts";
import { setTipPages } from "../ui/Tip.tsx";
import { GAME_TERMS, newTerms, onTerms, termNamed, termPage, termsIn } from "./terms.ts";

type Def<K extends "cards" | "relics" | "enemies"> = (typeof noir.content)[K][keyof (typeof noir.content)[K]];
const defOf = <K extends "cards" | "relics" | "enemies">(kind: K, id: string): Def<K> | undefined => (noir.content[kind] as Readonly<Record<string, Def<K>>>)[id];

/** The pages open now: every page by its id, and the file they came from as this player may read it (null while there is none). */
export type WikiPages = { readonly file: AskFile | null; readonly byId: ReadonlyMap<string, AskPage> };

const open = (whole: AskFile | null): WikiPages => {
  const file = whole === null ? null : openPages(whole);
  return { file, byId: new Map((file?.pages ?? termPages(GAME_TERMS)).map((p) => [p.id, p])) };
};

let whole: AskFile | null = null;
let now: WikiPages = open(null);
let asking = false;
const listeners = new Set<() => void>();

export const pagesNow = (): WikiPages => now;
export const subscribePages = (l: () => void): (() => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const emit = (): void => {
  now = open(whole);
  for (const l of [...listeners]) l();
};

/** Sets the file read. */
export function setPagesFile(file: AskFile | null): void {
  whole = file;
  emit();
}

// A later act reached, or a page opened before its act; and the game's words come.
subscribeReached(emit);
onTerms(emit);

/** Reads the wiki's file if it is not read yet; a read lost on the way is asked again the next time. */
export function wantPages(): void {
  if (now.file !== null || asking || typeof fetch !== "function") return;
  asking = true;
  void askFile().then((f) => {
    asking = false;
    if (f !== null) setPagesFile(f);
  });
}

/** A foe's page made from the pack, while the file is not in: its name and its moves. */
function foePage(id: string): AskPage | null {
  const def = defOf("enemies", id);
  if (def === undefined) return null;
  const text = foeMoves(noir, def).map((m) => (m.text.toLowerCase().startsWith(m.name.toLowerCase()) ? m.text : `${m.name}: ${m.text}`)).join("\n");
  return { id: `e:${id}`, kind: "foe", title: def.name, text, links: [...new Set(termsIn(text).map((h) => termPage(h.term.id)))] };
}

/** The page of an id, or null where the game holds none: one held back too, for a player who has it by its thing. */
export const pageAt = (id: string, pages: WikiPages = now): AskPage | null => pages.byId.get(id) ?? pages.file?.later?.find((p) => p.id === id) ?? (id.startsWith("e:") ? foePage(id.slice(2)) : null);

/** Whether the game holds a page of this id: a thing without one has no way to the wiki, never a dead one. */
export const hasPage = (id: string | null | undefined): id is string => id != null && (now.byId.has(id) || (id.startsWith("e:") && defOf("enemies", id.slice(2)) !== undefined));

setTipPages({
  named: (title) => {
    const term = termNamed(title);
    return term === null ? null : termPage(term.id);
  },
  has: hasPage,
  want: wantPages,
});

/** The cards a play of this one leaves in your deck, by id: Sign It leaves the Signed Statement. */
export function cardsLeft(id: string): readonly string[] {
  const def = defOf("cards", id);
  if (def === undefined || def.type === "junk") return [];
  return [...new Set([def.base, def.upgraded].flatMap((side) => opsIn(side.effect)).flatMap((op) => (op.op === "addJunk" || (op.op === "addCard" && !op.temporary) ? [op.card] : [])))];
}

/**
 * Of an offered card's words those that are new to him, a term's id each; null where nothing on it is, nor any card it
 * leaves in his deck.
 */
export function newOn(offered: CardFaceView, deck: readonly CardFaceView[]): readonly string[] | null {
  const terms = newTerms(offered, deck);
  return terms.length === 0 && cardsLeft(offered.card).every((c) => deck.some((d) => d.card === c)) ? null : terms;
}

/** A card's face as its pack prints it, out of any case, or null for an id no card has. */
export function printedCard(id: string): CardFaceView | null {
  const def = defOf("cards", id);
  if (def === undefined) return null;
  const tc = wikiVoice(noir);
  const base = { card: def.id, name: def.name, type: def.type, rarity: def.rarity, symbols: faceSymbols(def, 0), upgraded: false, tier: 0, tierMark: tierMark(noir, def, 0), text: cardTextAt(tc, def, 0) };
  if (def.type === "junk") return { ...base, cost: null, upgrade: null };
  return { ...base, cost: def.base.cost, upgrade: { from: { cost: def.base.cost, text: base.text }, to: { cost: def.upgraded.cost, text: cardTextAt(tc, def, 1), ...(def.upgraded.symbols === undefined ? {} : { symbols: faceSymbols(def, 1) }) } } };
}
