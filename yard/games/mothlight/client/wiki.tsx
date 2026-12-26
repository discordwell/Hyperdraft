// What Mothlight gives the wiki in the game (packages/shell/src/game.ts `WikiParts`): a card's face by its id
// (`cardFace`), the fight in words for a card that can't be played (`why`, `whyNot`), and the page of everything the
// screens show with a tooltip, by the words the tooltip opens with (`thingPage`), so a new tooltip needs no page of its own.
// (The owner, 2026-12-18: "if I hover over them it pulls up a popout and if I click on the keyword it opens up the wiki page
// for that mechanic".)
//
// The words a player reads are the game's terms (../wiki/terms.ts) and the engine's. A term is named here by its id: a build
// puts the words alone in the page (packages/shell/node/terms.ts), and any other value of that file would bring it whole.

import type { CardDef, CardFaceView } from "../../../packages/core/src/index.ts";
import { cardLabel, cardTextAt, pluralOf, tierMark, topTier } from "../../../packages/core/src/index.ts";
import type { CardFace, WhyState } from "../../../packages/shell/src/game.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { openWhy } from "../../../packages/shell/src/wiki/store.ts";
import { compileTerms } from "../../../packages/wiki/src/registry.ts";
import { findHits, nameMatchers } from "../../../packages/wiki/src/match.ts";
import { game } from "../content/index.ts";
import { choices, wreck } from "../content/road.ts";
import type { TermId } from "../wiki/terms.ts";
import { terms } from "../wiki/terms.ts";
import type { Model } from "./engine.tsx";
import type { HandCard } from "./table.tsx";
import { encounterOf, faceOf, presentedHand } from "./table.tsx";

const page = (id: TermId): string => `t:${id}`;

/** A term's popout as a tooltip says it: its name with a capital, and its short line. */
export function saysOf(id: TermId): { readonly title: string; readonly line: string } {
  const t = terms.terms.find((x) => x.id === id)!;
  return { title: `${t.name.charAt(0).toUpperCase()}${t.name.slice(1)}`, line: t.short };
}

/** Block on a plate: your own, and a foe's, which goes as it makes its next move (a reader's run, 2026-12-25). */
export const BLOCK = { word: "Block", line: saysOf("block").line, foe: "Taken off a hit before health. What is left is gone as this foe makes its next move." } as const;

/** What each kind of card means, on its face's kind line: the terms' own words. */
export const KINDS: Readonly<Record<string, string>> = { attack: saysOf("attack").line, skill: saysOf("skill").line, power: saysOf("power").line, junk: saysOf("junk").line };

// ---- cards ---------------------------------------------------------------------------------------------------------------

const CARDS = game.content.cards as Readonly<Record<string, CardDef | undefined>>;

/** A card of the game as no fight prints it, with what it becomes. Null for an id the game lacks. */
export function cardFace(id: string): CardFace | null {
  const def = CARDS[id];
  if (def === undefined) return null;
  // One that can never be played has no cost to show, as in the hand.
  const costAt = (tier: number): number | null => {
    if (def.type === "junk") return null;
    const side = tier > 0 ? def.upgraded : def.base;
    return side.keywords.includes("unplayable") ? null : side.cost;
  };
  const at = (tier: number) => ({ cost: costAt(tier), text: cardTextAt({ game, combat: null }, def, tier) });
  const [from, to] = [at(0), at(1)];
  const face: CardFaceView = {
    card: def.id, name: def.name, type: def.type, rarity: def.rarity, ...from, symbols: [], upgraded: false, tier: 0, tierMark: tierMark(game, def, 0),
    upgrade: def.type === "junk" || topTier(game) === 0 ? null : { from, to },
  };
  return faceOf(face, 0);
}

// ---- pages ---------------------------------------------------------------------------------------------------------------

/** A kind of stop's page, by its id on the chart (content/road.ts). What waits in the dark water has the dark water's, whatever it is. */
const STOPS: Readonly<Record<string, TermId>> = { fight: "fight", hard: "hard-fight", cove: "cove", shop: "shop", wreck: "wreck", dark: "dark-water", ambush: "dark-water", unknown: "dark-water", last: "beacon" };
export const stopPage = (kind: string): string | null => (STOPS[kind] === undefined ? null : page(STOPS[kind]));

const words = game.content.map!;

/** The page of a tooltip whose title is no term's name, by the title up to its colon or its number. */
const TITLED: Readonly<Record<string, TermId>> = {
  ...Object.fromEntries(Object.entries(words.kinds).map(([kind, k]) => [k.word, STOPS[kind]!])),
  [words.last.word]: "beacon",
  ...Object.fromEntries(game.content.acts.map((a) => [a.name, "beacon"])),
  You: "health",
  "End turn": "end-of-turn",
  Burned: "burn",
  // The tag on a Power's card, which has no capital: the term is found by its own.
  power: "power",
  "Next turn": "next-turn",
  "The map": "chart",
  "Remove a card": "shop",
  Rest: "cove",
  "Practise": "cove",
  Hidden: "intent",
  Hit: "intent",
  Acts: "intent",
  Arrives: "intent",
  Flees: "intent",
  Unknown: "intent",
};

/** What a title can name: the game's terms, then its cards, relics and foes, each with its page. */
type Named = { readonly matchers: readonly RegExp[]; readonly page: string };
const thing = (kind: string) => ([id, d]: readonly [string, { readonly name: string } | undefined]): Named => ({ matchers: nameMatchers(d!.name), page: `${kind}:${id}` });
const NAMED: readonly Named[] = [
  ...compileTerms(terms).terms.map((t): Named => ({ matchers: t.matchers, page: `t:${t.id}` })),
  ...Object.entries(CARDS).map(thing("c")),
  ...Object.entries(game.content.relics).map(thing("r")),
  ...Object.entries(game.content.enemies).map(thing("e")),
  // Several of one are named as several: "Ambush: 2 Dewbells" led to dark water (yardkit, 2026-12-24).
  ...Object.entries(game.content.enemies).map(([id, d]) => thing("e")([id, { name: pluralOf(d!.name) }])),
];

/** What waits in the dark water and the wreck, and a beacon several keep, each by its whole name: such a beacon is looked up at who stands first in it. */
const WHOLE: ReadonlyMap<string, string> = new Map([
  ...Object.values(game.content.cases).flatMap((c) => (c!.tier === "boss" && c!.enemies.length > 1 ? [[c!.name, `e:${c!.enemies[0]!.enemy}`] as const] : [])),
  ...[...choices, wreck].map((c) => [c.name, `v:${c.id}`] as const),
]);

/**
 * The wiki page of a thing on the game's screens by its tooltip's title: an event's, a beacon's, what `TITLED` says of it, else the first card,
 * relic, foe or term the title names ("Fight: Bottlecap" is Bottlecap's, "Take Limpet" is Limpet's). Null for one that names none.
 */
export function thingPage(title: string): string | null {
  const whole = WHOLE.get(title);
  if (whole !== undefined) return whole;
  const named = findHits(NAMED, title);
  const foe = named.find((h) => h.term.page.startsWith("e:"));
  if (foe !== undefined) return foe.term.page;
  const titled = TITLED[title.replace(/(?:: .*| -?\d+)$/, "")];
  if (titled !== undefined) return page(titled);
  if (/^Win (?:now|with)\b/.test(title)) return page("lantern");
  if (/\bhealth\b/i.test(title)) return page("health");
  return named[0]?.term.page ?? null;
}

// ---- a card that can't be played ---------------------------------------------------------------------------------------------

/** Why a hand card can't be played now, as a person would say it. `needs`: what the card itself asks for and does not find. */
function refusal(card: Pick<HandCard, "name" | "cost">, energy: number, needs: string | null = null): string {
  if (card.cost === null) return `${card.name} can't be played.`;
  if (energy < card.cost) return `It costs ${card.cost} energy, and you have ${energy === 0 ? "none" : energy}.`;
  return needs ?? "It can't be played now.";
}

/** A hand card's tooltip where it can't be played now: why, and a way on that asks the wiki about it. */
export function whyNot(m: Model, card: HandCard): TipWords {
  const enc = encounterOf(m.obs);
  const asks = enc?.hand.find((h) => (h.uid as unknown as number) === card.uid);
  const reason = refusal(card, m.view?.encounter?.energy ?? enc?.energy ?? 0, asks?.refused === true ? asks.why : null);
  return { title: cardLabel(card), line: reason, more: { label: "Why?", go: () => openWhy(`${card.name}: ${reason}`, `Play ${card.name}`) } };
}

/** The fight as a refused card's Why sends it, in the game's words and only what the page shows. */
export function why(m: Model): WhyState | null {
  const o = m.shown ?? m.obs;
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  const statuses = (s: Readonly<Record<string, number>>) => Object.fromEntries(Object.entries(s).flatMap(([id, n]) => (n > 0 ? [[terms.terms.find((t) => t.id === id)?.name ?? id, n]] : [])));
  const hand = (presentedHand(m)?.hand ?? []).map((h) => (h.playable ? h.name : `${h.name} (not now)`));
  const foes = enc.enemies.map((e) => ({ name: e.name, health: `${e.hp} of ${e.maxHp}`, ...(e.block > 0 ? { Block: e.block } : {}), ...statuses(e.statuses), next: enc.intentsHidden ? "hidden" : (e.intent?.text ?? null) }));
  return { hand, table: { energy: enc.energy, Block: enc.block, ...statuses(enc.statuses), health: `${o.run.hp} of ${o.run.maxHp}`, "fights in a row the lantern stayed lit": o.lantern.lit, foes } };
}
