// What the beast gives the shell's in-game wiki (packages/shell/src/game.ts `WikiParts`; the YARD kit's design 2.2): its
// cards' faces as its own pages draw them (`cardFace`, and each card's upgraded faces, `upgradesOf`), and the fight as a
// refused action's Why sends it (`why`).

import type { CardDef, CardFaceView, CardId, Game, Observation } from "../../../packages/core/src/index.ts";
import { cardLabel, cardTextAt, tierMark, topTier } from "../../../packages/core/src/index.ts";
import type { CardFace, WhyState } from "../../../packages/shell/src/game.ts";
import { compileTerms, findTerms, termsUsed } from "../../../packages/wiki/src/registry.ts";
import { game } from "../content/index.ts";
import { CORNERED, COUNTED } from "../content/keys.ts";
import { T, terms } from "../wiki/terms.ts";
import type { Model } from "./shape.tsx";
import { DRESS_TIPS } from "./dress.tsx";
import { encounterOf, faceOf, presentedHand } from "./table.tsx";

/** A card of the pack at a tier as no fight prints it: what an offer, the deck and the wiki show. */
function faceAt(def: CardDef, tier: number, g: Game = game): CardFaceView {
  const face = def.type === "junk" ? null : tier > 0 ? def.upgraded : def.base;
  const text = cardTextAt({ game: g, combat: null }, def, tier);
  return { card: def.id, name: def.name, type: def.type, rarity: def.rarity, cost: face?.cost ?? null, symbols: [], upgraded: tier > 0, tier, tierMark: tierMark(g, def, tier), text, upgrade: null };
}

const defOf = (id: string, g: Game = game): CardDef | undefined => (g.content.cards as Readonly<Record<string, CardDef | undefined>>)[id as CardId];

/**
 * A card's face by its id, as an offer draws it (its Loud, its picture): the wiki's page `c:<id>`. It
 * asks for no picture to be drawn: the shell reads every card's face here for what it fetches ahead (art/ahead.ts).
 */
export function cardFace(id: string): CardFace | null {
  const def = defOf(id);
  if (def === undefined) return null;
  return faceOf(faceAt(def, 0), 0, null as Pick<Observation, "run"> | null);
}

/**
 * The card each upgrade makes of a card, from the pack (the owner, LN528, 2026-12-19: "right clicking on a card
 * selection should show upgrades"): the faces of every tier above the one given, up to the game's top. `upgraded` is
 * the tier the card stands at (true: 1). None for a card already at the top, or Junk.
 */
export function upgradesOf(cardId: string, upgraded: boolean | number, g: Game = game): CardFace[] {
  const def = defOf(cardId, g);
  if (def === undefined || def.type === "junk") return [];
  const from = typeof upgraded === "number" ? upgraded : upgraded ? 1 : 0;
  const out: CardFace[] = [];
  for (let tier = from + 1; tier <= topTier(g); tier++) out.push(faceOf(faceAt(def, tier, g), 0, null));
  return out;
}

/**
 * A card's upgrades by the shell's hook as kit/shell-things names it (`GameClient.upgradesOf(face, model)`; its
 * "Added" contract), for the merge of that unit into this branch: `upgradesOf: (face) => upgradesFor(face)` in
 * index.tsx. The card is the face's pack id (`id`, on every face the beast draws: table.tsx `faceOf`), else its name
 * with a trailing "+" dropped; its tier the face's `tier`, else 1 for a face marked upgraded. Null for a face the pack
 * does not hold: the shell then shows nothing. `g` is the game the run plays, whose deal may change every face.
 */
export function upgradesFor(face: CardFace, g: Game = game): readonly CardFace[] | null {
  const f = face as CardFace & { readonly id?: string; readonly tier?: number };
  const name = face.title.replace(/\+$/, "");
  const def = f.id !== undefined ? defOf(f.id, g) : Object.values(g.content.cards as Readonly<Record<string, CardDef>>).find((d) => d.name === name);
  return def === undefined ? null : upgradesOf(def.id, f.tier ?? face.upgraded, g);
}

/** The fight as a refused action's Why sends it: the hand's cards, and each thing by name, loose or in the cage. */
export function why(m: Model): WhyState | null {
  const enc = encounterOf(m.obs);
  if (enc === null) return null;
  const hand = presentedHand(m)?.hand.map((h) => (h.playable ? cardLabel(h) : `${cardLabel(h)} (not now${h.why ? `: ${h.why}` : ""})`)) ?? [];
  const things = enc.enemies.map((e) => ({ name: e.name, fright: e.maxHp - e.hp, nerve: e.maxHp }));
  return { hand, table: { things } };
}

/**
 * A thing's wiki page by its enemy id (`e:<id>`, what wiki/ask.json holds), or null for an id the pack lacks. A thing first
 * met in the last act has its page held back until a run has come there: the shell opens no page it holds back.
 */
export const foePage = (enemy: string): string | null => (enemy in game.content.enemies ? `e:${enemy}` : null);

/** A trophy's wiki page by its id (`r:<id>`, what wiki/ask.json holds for every trophy of the pack), or null for an id the pack lacks. */
export function trophyPage(relic: string): string | null {
  return relic in game.content.relics ? `r:${relic}` : null;
}

/** The attribute that names a thing's wiki page on its anchor (`data-thing`, kit/shell-things' contract), or none. */
export const thingAttr = (page: string | null): Readonly<Record<string, string>> => (page === null ? {} : { "data-thing": page });

/** The control that opens a thing's wiki page where the game draws one of its own, in the word the shell's popouts use. */
export const TO_WIKI = "WIKI";

const COMPILED = compileTerms(terms);

/** The words the first fight teaches: every fight's page explains each at its number, so they are told where a text has no other. */
const TAUGHT: ReadonlySet<string> = new Set([T.fright, T.push, T.bars, T.cage, T.door, T.loose, T.quiet, T.block, T.prize]);

/** The game's words that `text` uses, a line each: "Chills: Whoever has them takes that much Fright …". Empty where it uses none. */
export function wordsExplained(text: string): string {
  const used = termsUsed(COMPILED, text), rare = used.filter((t) => !TAUGHT.has(t.id));
  return (rare.length > 0 ? rare : used).map((t) => `${t.name.charAt(0).toUpperCase()}${t.name.slice(1)}: ${t.short}`).join("\n");
}

/**
 * The wiki page of one of the game's own things by the words its tooltip opens with (LN496, the owner 2026-12-19:
 * "hovering over something should bring up a tooltip and clicking should bring up the wiki"): the first term its title
 * says ("Bars 4" is `t:bar`), or null where it says none. Drawn as `data-thing` (shell-things' contract).
 */
export function thingPage(title: string): string | null {
  const hit = findTerms(COMPILED, title)[0];
  return hit === undefined ? null : `t:${hit.term.id}`;
}

/** The terms of the signs on a thing whose titles say what they do and not their page's name (2026-12-23); any other's page is its title's (`thingPage`). */
const SIGN_TERMS: Readonly<Record<string, string>> = { jittery: T.jittery, guest: T.guest, [CORNERED]: T.cornered, [COUNTED]: T.counted };
export const signThing = (id: string): Readonly<Record<string, string>> => (SIGN_TERMS[id] === undefined ? {} : { "data-thing": `t:${SIGN_TERMS[id]}` });

/** What pointing at a trophy offered says. */
export function keepWords(t: { readonly name: string; readonly text: string }): { readonly title: string; readonly line: string } {
  return { title: `Keep ${t.name}`, line: "It works for the rest of the run." };
}

/**
 * The page of a tooltip the shell draws from the game's words, by its title (game.ts `WikiParts.thingPage`): the bar's
 * watchers and likes open a cell's page, which answers what they are for, and a title that is a term's word whole opens
 * the term's ("Hard", a new run's setting: its form reads the word after it, so the shell's own look at the forms misses it).
 */
export function tipPage(title: string): string | null {
  if (title === DRESS_TIPS.watching.title || title === DRESS_TIPS.liked.title) return "t:cell";
  const hit = findTerms(COMPILED, title)[0];
  return hit !== undefined && hit.start === 0 && hit.end === title.length ? `t:${hit.term.id}` : null;
}
