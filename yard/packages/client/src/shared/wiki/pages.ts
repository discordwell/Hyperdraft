// What of the game the wiki has a page of, as an explanation asks it (ui/Tip.tsx): every one of its words, cards, relics and
// people has one (test/shared/wiki.test.ts holds this against the wiki that is built). A page's id is `t:<word>`,
// `c:<card>`, `r:<relic>`, `e:<foe>`, `v:<whoever calls>` or `v:<case>`, and a step of a case `v:<case>?way=<step>`. And a card as its pack prints it, for a page that shows one nobody holds.

import type { CardFaceView } from "@yard/core";
import { cardTextAt, faceSymbols, opsIn, tierMark } from "@yard/core";
import { noir } from "@yard/content-noir";
import { wayAt, wayIn } from "../../../../wiki/src/entries.ts";
import { wikiVoice } from "../../../../wiki/src/said.ts";
import { setTipPages } from "../ui/Tip.tsx";
import { GAME_TERMS, newTerms, termNamed, termPage } from "./terms.ts";

type Def<K extends "cards" | "relics" | "enemies"> = (typeof noir.content)[K][keyof (typeof noir.content)[K]];
const defOf = <K extends "cards" | "relics" | "enemies">(kind: K, id: string): Def<K> | undefined => (noir.content[kind] as Readonly<Record<string, Def<K>>>)[id];

const THINGS = { c: "cards", r: "relics", e: "enemies" } as const;

const { callers, door, informant } = noir.content;
/** The pages of whoever calls at the office, stands at its door or is asked on its telephone, by the name he goes by there (games/four-dollars/wiki/events.ts lists them). */
const CALLS: ReadonlyMap<string, string> = new Map([...(callers?.list ?? []).filter((c) => c.on?.answered === undefined).map((c) => [c.name, `v:${c.id}`] as const), ...(door?.list ?? []).map((d) => [d.name, `v:door_${d.id}`] as const), ...(informant === undefined ? [] : [[informant.name, "v:telephone"] as const])]);
const CALL_PAGES: ReadonlySet<string> = new Set(CALLS.values());
/** The page of a case: its odd rule, who is there, and each step, what it asks and what comes of it (games/four-dollars/wiki/entries.ts `caseEntry`). */
export const pageOfCase = (caseId: string): string => `v:${caseId}`;
/** The same page with one of its steps told first. */
export const pageOfStep = (caseId: string, step: string): string => wayAt(pageOfCase(caseId), step);
/** The page of whoever calls or stands at the door, or null for one the wiki does not tell of. */
export const pageOfCall = (name: string): string | null => CALLS.get(name) ?? null;

/** Whether the wiki has a page of this id: a thing without one has no way to it, never a dead one. */
export function hasPage(id: string | null | undefined): id is string {
  if (id == null) return false;
  const kind = id.slice(0, 2), of = id.slice(2);
  if (kind === "t:") return GAME_TERMS.terms.some((t) => t.id === of);
  if (kind === "v:") return CALL_PAGES.has(id) || Object.hasOwn(noir.content.cases, wayIn(of).to);
  return (kind === "c:" || kind === "r:" || kind === "e:") && defOf(THINGS[kind[0] as keyof typeof THINGS], of) !== undefined;
}

/** The page of the word a title names, or null. */
export const pageNamed = (title: string): string | null => {
  const term = termNamed(title);
  return term === null ? null : termPage(term.id);
};

setTipPages({ named: pageNamed, has: hasPage });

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
export function newOn(offered: CardFaceView, deck: readonly CardFaceView[], taught: readonly string[]): readonly string[] | null {
  const terms = newTerms(offered, deck, taught);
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
