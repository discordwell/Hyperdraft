// The wiki page each of delve's own things opens (kit/shell-things' contract: `data-thing="<page id>"`, `PlateModel.page`;
// the YARD kit's GRAMMAR.md): a foe's (`e:<id>`), a keepsake's (`r:<id>`), a card's (`c:<id>`), a term's (`t:<id>`), each
// only where wiki/ask.json holds that page.

import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { openWhy } from "../../../packages/shell/src/wiki/store.ts";
import type { GameTerm } from "../../../packages/wiki/src/registry.ts";
import { compileTerms, findTerms } from "../../../packages/wiki/src/registry.ts";
import type { KingComes } from "../content/act3/ways.ts";
import { game } from "../content/index.ts";
import { whoIn } from "../mechanics/course/hard-rooms.ts";
import { terms } from "../wiki/terms.ts";

/**
 * A foe's wiki page by its enemy id (`e:<id>`), or null for an id the pack lacks. A foe first met in the last act has its
 * page held back until a run has come there: the shell opens no page it holds back.
 */
export const foePage = (enemy: string): string | null => (enemy in game.content.enemies ? `e:${enemy}` : null);

/** The King's page as he comes in this run: he has one for each way, all under his one name, so the name alone leads to none. */
export const kingsPage = (comes: KingComes): string | null => foePage(whoIn(game, comes.fight).foe);

/** A keepsake's wiki page by its id (`r:<id>`, as wiki/ask.json holds every keepsake of the pack), or null for one the pack lacks. */
export function keepsakePage(relic: string): string | null {
  return relic in game.content.relics ? `r:${relic}` : null;
}

/** A card's wiki page by its pack id (`c:<id>`), or null for one the pack lacks. */
export function cardPage(card: string): string | null {
  return !(card in game.content.cards) ? null : `c:${card}`;
}

/** The attribute that names a thing's wiki page on its anchor (`data-thing`, kit/shell-things' contract), or none. */
export const thingAttr = (page: string | null): Readonly<Record<string, string>> => (page === null ? {} : { "data-thing": page });

const COMPILED = compileTerms(terms);

/**
 * The wiki page of one of the game's own things by the words its tooltip opens with (LN496, the owner 2026-12-19:
 * "hovering over something should bring up a tooltip and clicking should bring up the wiki"): the first term its title
 * says ("Guard 5" is `t:guard`), or null where it says none.
 */
export function thingPage(title: string): string | null {
  const hit = findTerms(COMPILED, title)[0];
  return hit === undefined ? null : `t:${hit.term.id}`;
}

/** The term a card's name is, whole ("Cairn"), or undefined: most cards' names are no terms. */
export function termOfName(name: string): GameTerm | undefined {
  const hit = findTerms(COMPILED, name)[0];
  return hit !== undefined && hit.start === 0 && hit.end === name.length ? hit.term : undefined;
}

/**
 * A refused action's Why? on the words of the thing that refuses it (the YARD kit's design 2.5; the shell's `openWhy`):
 * the reason the page gives, in the game's words, and the action as a player would name it; nothing where it is not
 * refused. For a control the shell's ActionButton does not draw with a reason: a ware her gold does not reach, and her
 * removal.
 */
export const whyMore = (refused: boolean, reason: string, action: string): Pick<TipWords, "more"> => (refused ? { more: { label: "Why?", go: () => openWhy(reason, action) } } : {});
