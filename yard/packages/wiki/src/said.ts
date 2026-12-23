// Everything a player of a game reads, by the thing that says it, as the engine renders it: each card's words at every
// tier (0 to the game's top, as the wiki prints them), each trophy's, each foe's moves, each status's note, each
// module rule, and the lines the content tells (its acts', fights', leads' and people's words). The ask file's pages
// (ask.ts) and the word checks (words.ts) read the same sentences. Pure; core's text.

import type { ActionDef, CardDef, EnemyDef, Game, TextCtx } from "@yard/core";
import { actionText, cardLabel, cardTextAt, hasEnergyPool, mechCardHead, modulesOf, relicText, rulesOf, statusTableOf, tierMark, topTier, withVoice, wordsOf } from "@yard/core";
import { statusNote } from "@yard/protocol";
import { climbSays, hardMove, movesOf } from "./behaviour.ts";
import { termsOf } from "./game-terms.ts";
import type { GameTerms, Ref } from "./registry.ts";
import { compileTerms, findTerms, termIdOf } from "./registry.ts";
import { rolesOf } from "./roles.ts";

/** One sentence (or a few) a player reads: where it stands, the thing that says it (null for the content's own lines), and its words. */
export type Said = { readonly where: string; readonly ref: Ref | null; readonly text: string };

/** The text context the wiki renders with: no fight, the card's voice "you". */
export const wikiVoice = (game: Game): TextCtx => withVoice({ game, combat: null }, "you");

/**
 * What a card costs and is at a tier, as a page says it beside the card's name: the head its module writes (core
 * `Mechanic.cardHead`: "1 Glow, 1/1 follower"), else its energy ("costs 1"). Null for Junk, and in a game with no energy
 * whose module writes none. Regression (2026-12-22, its lead's ask): Pelagic's cards were told without their cost or body,
 * and where an upgrade changes only the cost ("Glide" and "Glide+") a page said the same words twice.
 */
export function cardHead(game: Game, def: CardDef, tier: number): string | null {
  const own = mechCardHead(game, def, tier);
  if (own !== null) return own;
  return hasEnergyPool(game) && def.type !== "junk" ? `costs ${(tier > 0 ? def.upgraded : def.base).cost}` : null;
}

/** A card's words at each tier from 0 to the game's top, each with its name as the screens say it at that tier and its head (`cardHead`). */
export function cardTiers(game: Game, def: CardDef): { readonly tier: number; readonly name: string; readonly head: string | null; readonly text: string }[] {
  const tc = wikiVoice(game);
  if (def.type === "junk") return [{ tier: 0, name: def.name, head: cardHead(game, def, 0), text: cardTextAt(tc, def, 0) }];
  return Array.from({ length: topTier(game) + 1 }, (_, tier) => ({ tier, name: cardLabel({ name: def.name, tierMark: tierMark(game, def, tier) }), head: cardHead(game, def, tier), text: cardTextAt(tc, def, tier) }));
}

/** A tier of a card in one line: "Jab (costs 1): 5 damage." */
export const cardLine = (t: ReturnType<typeof cardTiers>[number]): string => `${t.name}${t.head === null ? "" : ` (${t.head})`}: ${t.text}`;

/** A foe's moves as its intents say them, a line each; `hard` where Hard's words are others (behaviour.ts `hardMove`). */
export function foeMoves(game: Game, def: EnemyDef): { readonly name: string; readonly text: string; readonly hard: string | null }[] {
  const tc = withVoice({ game, combat: null }, "it");
  const hardSaid = (a: ActionDef): string | null => {
    const said = hardMove(game, a);
    return said === null ? null : `${said.intent}${climbSays(def.pattern, a.id, "hard")}`;
  };
  return movesOf(def.pattern).map((a) => ({ name: a.name, text: `${actionText(tc, a, "enemy")}${climbSays(def.pattern, a.id)}`, hard: hardSaid(a) }));
}

/**
 * What a move does, as a page says it beside the move's name. A plain hit's words are its name and its figure ("Bite 8",
 * "Tear 4x2" on a foe's plate), and a move that does nothing is its name alone: on a page those are "8 damage", "4 damage
 * twice" and "does nothing".
 */
export function moveDoes(name: string, text: string): string {
  if (text === name) return "does nothing";
  const does = text.startsWith(name) ? text.slice(name.length).replace(/^: /, "") : text;
  return does.replace(/^ (\d+)(?:x(\d+))?/, (_, n: string, times?: string) => `${n} damage${times === undefined ? "" : times === "2" ? " twice" : ` ${times} times`}`);
}

/** The keys whose strings the content's lines say, wherever they stand in its acts, fights, leads and people. */
const TOLD = new Set(["text", "says", "told", "line"]);

/** Every sentence a player of the game reads, by what says it. */
export function playerSaid(game: Game): Said[] {
  const out: Said[] = [];
  const tc = wikiVoice(game);
  for (const def of Object.values(game.content.cards)) {
    const ref: Ref = { kind: "card", id: def.id };
    for (const t of cardTiers(game, def)) out.push({ where: `cards.${def.id}@${t.tier}`, ref, text: t.text });
  }
  for (const def of Object.values(game.content.relics)) out.push({ where: `relics.${def.id}`, ref: { kind: "trophy", id: def.id }, text: relicText(tc, def) });
  for (const def of Object.values(game.content.enemies)) for (const m of foeMoves(game, def)) {
    const ref: Ref = { kind: "foe", id: def.id };
    out.push({ where: `enemies.${def.id}.${m.name}`, ref, text: m.text });
    if (m.hard !== null) out.push({ where: `enemies.${def.id}.${m.name}@hard`, ref, text: m.hard });
  }
  const w = wordsOf(game);
  for (const d of statusTableOf(game)) out.push({ where: `statuses.${d.id}`, ref: { kind: "status", id: d.id }, text: statusNote(d, w) });
  for (const m of modulesOf(game)) for (const r of rulesOf(game, m)) out.push({ where: `rules.${r.id}`, ref: { kind: "rule", id: r.id }, text: r.text });
  const walk = (v: unknown, at: string, key: string): void => {
    if (typeof v === "string") {
      if (TOLD.has(key) && v.trim() !== "") out.push({ where: at, ref: null, text: v });
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${at}[${i}]`, key));
    else if (typeof v === "object" && v !== null) for (const [k, x] of Object.entries(v)) walk(x, `${at}.${k}`, k);
  };
  const c = game.content as unknown as Record<string, unknown>;
  for (const part of ["acts", "cases", "leads", "people"]) if (c[part] !== undefined) walk(c[part], part, "");
  return out;
}

/**
 * The names a sentence may say that are no rule's: every card's, trophy's, foe's, foe's move's, fight's, person's and
 * act's, the hero's and the game's title; each also without a leading "The" ("the Old Country"), its end after a "the"
 * inside it ("the Fold" of Raise the Fold), and the owner a possessive in a name names ("Keld" of "Keld's File").
 */
export function namesOf(game: Game, title?: string): string[] {
  const c = game.content;
  const names = [
    ...Object.values(c.cards).map((d) => d.name),
    ...Object.values(c.relics).map((d) => d.name),
    ...Object.values(c.enemies).flatMap((d) => [d.name, ...d.pattern.actions.map((a) => a.name)]),
    ...Object.values(c.cases).map((d) => d.name),
    ...Object.values(c.people).map((d) => d.name),
    ...c.acts.flatMap((a) => [(a as { readonly name?: string }).name, (a as { readonly title?: string }).title].filter((x): x is string => typeof x === "string")),
    wordsOf(game).hero,
    ...(title === undefined ? [] : [title]),
  ];
  const also = names.flatMap((n) => [
    ...(n.startsWith("The ") ? [n.slice(4)] : []),
    ...[...n.matchAll(/ the ([A-Z].*)$/g)].map((m) => m[1]!),
    ...[...n.matchAll(/([A-Z][\w-]*)['’]s\b/g)].map((m) => m[1]!),
  ]);
  return [...new Set([...names, ...also].filter((n) => n.trim() !== ""))];
}

/**
 * The terms of a whole registry (`termsOf` applied) that something says: the game's player text (a status's own note is
 * no use of it, being shown only where it stands) and every other term's popout and page.
 */
export function termsSaid(game: Game, all: GameTerms, title?: string): Set<string> {
  const c = compileTerms(all, title);
  const used = new Set<string>();
  for (const s of playerSaid(game)) for (const h of findTerms(c, s.text)) if (!(s.ref?.kind === "status" && termIdOf(s.ref.id) === h.term.id)) used.add(h.term.id);
  for (const t of c.terms) for (const line of [t.short, ...t.page]) for (const h of findTerms(c, line)) if (h.term.id !== t.id) used.add(h.term.id);
  return used;
}

/**
 * The status rows a player of the game never meets: rows of its table its own terms do not write, which no core op of
 * its cards, trophies or foes makes and nothing says (a classic status a table carries for a game that has no use of it).
 */
export function unmetRows(game: Game, own: GameTerms, title?: string): string[] {
  const all = termsOf(game, own);
  const said = termsSaid(game, all, title);
  const core = rolesOf(game);
  const written = new Set(own.terms.map((t) => t.id));
  return all.terms.filter((t) => t.kind === "status" && !written.has(t.id) && !said.has(t.id) && core.makes(t.id).length === 0).map((t) => t.id);
}
