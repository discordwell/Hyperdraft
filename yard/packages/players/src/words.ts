// What a page tells beside its words: every word a game's terms know opens a pop-up wherever it stands (a card on offer, a
// shop, the map), and what an answer gives is drawn whole. A session has nothing to point at, so it tells a word where it
// first stands on a screen, once a run, and every one of the screen's with `show --all`.
// Regression (test players of Mothlight, Delve! and Everybody Back In, 2026-12-25): cards that name Undermined, Firefly or
// Hype were chosen blind, since a status was explained only once somebody in the fight had it, and other words never.

import type { EncounterView, FavorId, Game, GameState } from "@yard/core";
import * as core from "@yard/core";
import { kindSaid, modulesOf, observe, offerView, relicText, rulesOf, topTier, wordsOf } from "@yard/core";
import type { Page } from "@yard/protocol";
import { offeredOf, wildIn } from "@yard/protocol";
import type { FoeBook } from "./foe-book.ts";
import { termsOf } from "../../wiki/src/game-terms.ts";
import type { AskRule, CompiledTerms, GameTerms } from "../../wiki/src/registry.ts";
import { compileTerms, termsUsed, thingNames } from "../../wiki/src/registry.ts";

/**
 * `book`: the text of each rule of the game's modules by its id, where all of them together are short enough to be told.
 * `loose`: those of them that no word rests on. `hides`: what its word for a hidden move says. `foes`: its foes' own rules, where core has them not (foe-book.ts).
 */
export type PageWords = { readonly terms: CompiledTerms; readonly rules: ReadonlyMap<string, AskRule>; readonly book: ReadonlyMap<string, string>; readonly loose: readonly string[]; readonly hides: string | null; readonly foes?: FoeBook | null };

// Laid over the build of a game that is live, whose core may be older than these two (screen.ts).
const { favorLine, favorView }: Partial<Pick<typeof core, "favorLine" | "favorView">> = core;

/** The most characters of a rule book that is told, each rule with the word that rests on it. Moult's has 1,029 and Delve!'s 13,641: a long one is read in the wiki. */
const SHORT_BOOK = 1500;

/** A game's words as its page finds them. `rules`: those its terms file gives as pages, told with the word that rests on them; a numbered rule book is read in the manual. */
export function pageWords(game: Game, title: string, file: { readonly terms: GameTerms; readonly rules?: readonly AskRule[] }): PageWords {
  const all = termsOf(game, file.terms), numbered = wordsOf(game).ruleNumbers === true;
  const own = numbered || (file.rules ?? []).length > 0 ? [] : modulesOf(game).flatMap((m) => rulesOf(game, m));
  const book = own.reduce((n, r) => n + r.text.length, 0) > SHORT_BOOK ? [] : own;
  return {
    terms: compileTerms(all, title, [...(all.names ?? []), ...thingNames(game)]),
    rules: new Map(numbered ? [] : (file.rules ?? []).map((r) => [r.id, r])),
    book: new Map(book.map((r) => [r.id, r.text])),
    loose: book.map((r) => r.id).filter((id) => !all.terms.some((t) => t.rules.includes(id))),
    // The page that the wiki's ask opens for one who asks about a hidden move.
    hides: all.terms.find((t) => all.asks?.[`t:${t.id}`]?.includes("hidden intent") === true)?.short ?? null,
  };
}

/** Somebody's speech, in which the page marks no word. */
const SPOKEN = /^.*: “[^”]*”$/gm;

type Word = NonNullable<Page["words"]>[number];
export type Said = { readonly words: readonly Word[]; readonly ids: readonly string[] };

/** A word as it reads. */
export const saidOf = (x: Word): string => (x.name === undefined ? x.says : `${x.name}: ${x.says}`);

/** A text with no sentence in it twice: a word's own line and the rule it rests on may share one. */
const once = (text: string): string => [...new Set(text.split(/(?<=[.!?]) /))].join(" ");

/** The words in `text` that `told` has not; with `on`, those that their pop-ups say in turn too. */
export function wordsIn(w: PageWords, text: string, told: readonly string[] = [], on = false): Said {
  const known = new Set(told), ids: string[] = [], words: Word[] = [];
  const say = (id: string, name: string, says: string): readonly string[] => {
    if (known.has(id)) return [];
    known.add(id);
    ids.push(id);
    words.push({ name, says });
    return [says];
  };
  let texts: readonly string[] = [text.replace(SPOKEN, "")];
  do {
    texts = termsUsed(w.terms, ...texts).flatMap((t) => [
      ...say(t.id, t.name, once([t.short, ...(known.has(t.id) ? [] : t.rules.filter((id) => !known.has(`rule:${id}`)).flatMap((id) => {
        const text = w.book.get(id);
        if (text === undefined) return [];
        known.add(`rule:${id}`);
        ids.push(`rule:${id}`);
        return [text];
      }))].join(" "))),
      ...t.rules.flatMap((id) => w.rules.get(id) ?? []).flatMap((r) => say(`rule:${r.id}`, r.title, r.text)),
    ]);
  } while (on && texts.length > 0);
  return { words, ids };
}

type Rule = { readonly name: string; readonly says: string };
const areRules = (x: unknown): x is readonly Rule[] => Array.isArray(x) && x.every((t: Partial<Rule> | null) => typeof t?.name === "string" && typeof t.says === "string");

/** Each key in a module's view that holds something now, and each foe's id there: with its rules as they will stand on it, where the view has them beside its `next` (Moult's `loy`), else null. */
function heldIn(game: Game, v: EncounterView): { readonly parts: ReadonlySet<string>; readonly foes: ReadonlyMap<string, readonly Rule[] | null> } {
  const parts = new Set<string>(), foes = new Map<string, readonly Rule[] | null>();
  const isFoe = (x: unknown): x is string => typeof x === "string" && Object.hasOwn(game.content.enemies, x);
  const read = (x: unknown): boolean => {
    if (isFoe(x) && !foes.has(x)) foes.set(x, null);
    if (typeof x === "object" && x !== null && "next" in x && isFoe(x.next) && "rules" in x && areRules(x.rules)) foes.set(x.next, x.rules);
    if (typeof x !== "object" || x === null) return x !== null && x !== undefined && x !== false && x !== 0 && x !== "";
    if (Array.isArray(x)) return x.map(read).length > 0;
    for (const [key, y] of Object.entries(x)) if (read(y)) parts.add(key);
    return Object.keys(x).length > 0;
  };
  Object.values(v.mech ?? {}).forEach(read);
  return { parts, foes };
}

/** A foe's name without the words that another's begins with too: "your old shell" of "Loy in your old shell", where there is a "Loy in the King's shell". */
function ownName(game: Game, name: string): string {
  const a = name.split(" "), alike = (other: string): number => ((b) => a.findIndex((word, j) => word !== b[j]))(other.split(" "));
  return a.slice(Math.max(0, ...Object.values(game.content.enemies).filter((d) => d.name !== name).map((d) => alike(d.name)))).join(" ");
}

/** The part of a foes' book that holds for the whole of a fight, told as it begins: each kind's rules, and the module's rules that the page tells by a sign, once an act. */
function ownBook({ foes }: PageWords, game: Game, state: GameState): { readonly id: string; readonly word: Word }[] {
  const obs = observe(game, state), { screen, run } = obs;
  if (foes === undefined || foes === null || screen.view !== "encounter" || state.screen.screen !== "encounter") return [];
  const book = modulesOf(game).flatMap((m) => rulesOf(game, m)), own = foes.of(game, state, obs), fight = `${run.act}/${run.day}/${state.screen.enc.key}`;
  const kinds = new Map(screen.enemies.flatMap((e) => ((own.get(e.uid)?.ever ?? []).length === 0 ? [] : [[e.name, own.get(e.uid)!.ever] as const])));
  // Its later moves are on the screen too: what to couple is chosen by them. Regression (three readers of Last Train, 2026-12-26).
  const aimed = screen.enemies.some((e) => JSON.stringify(game.content.enemies[e.enemy]?.pattern ?? null).includes('"car:'));
  const typed = foes.typed(obs);
  return [
    ...[...kinds].map(([name, says]) => ({ id: `own:${fight}:${name}`, word: { name, says: says.join(" ") } })),
    ...[...(typed === null ? [] : foes.rules.always), ...(aimed ? foes.rules.atCarriage : [])].flatMap((id) => book.filter((r) => r.id === id)).map((r) => ({
      id: `rule:${r.id}@${run.act}`,
      word: { says: `${r.text}${foes.rules.always.includes(r.id) ? ` Type it so at any time in your turn, and go on: ${typed!.map((x) => `"${x}"`).join(", ")}.` : ""}` },
    })),
  ];
}

/**
 * What the page tells of a fight beside its words, once, as it comes to matter: a rule of a short book that no word rests
 * on, when the module's view first holds the part by its name (Moult's `moult.drags`, `drags`), once an act and again
 * against its boss, since they differ; and the rules of the foe in the view that a sign on one who stands names as still to come. Regression (test players of
 * Moult, 2026-12-25): nothing said that foes gain Might in a long fight, nor what Loy does in the next shell, until it was so.
 */
export function comesUp(w: PageWords, game: Game, state: GameState, told: readonly string[] = []): Said {
  const { screen, run } = observe(game, state);
  if (screen.view !== "encounter") return { words: [], ids: [] };
  const { parts, foes } = heldIn(game, screen), hard = run.difficulty === "hard";
  const boss = state.screen.screen === "encounter" && game.content.cases[state.screen.enc.caseId]?.tier === "boss";
  const rules = w.loose.filter((id) => parts.has(id.slice(id.indexOf(".") + 1))).map((id) => ({ id: `rule:${id}@${run.act}${boss ? " boss" : ""}`, word: { says: w.book.get(id)! } }));
  const next = Object.values(game.content.enemies).filter((d) => foes.has(d.id)).flatMap((d) => {
    if (screen.enemies.some((e) => e.enemy === d.id)) return [];
    const own = ownName(game, d.name), signs = screen.enemies.flatMap((e) => e.traits ?? []);
    if (!signs.some((t) => t.name.includes(own) || t.says.includes(own))) return [];
    const line = (head: string, traits: readonly Rule[]) => (traits.length === 0 ? [] : [{ id: `foe:${d.id}`, word: { name: `${d.name}, ${head}`, says: traits.map((t) => `${t.name} (${t.says.replace(/\.$/, "")})`).join(", ") } }]);
    const stands = foes.get(d.id) ?? null;
    if (stands !== null) return line("still to come, as it would stand there next turn", stands.filter((t) => !signs.some((x) => x.says === t.says)));
    // Not one that stands on the screen, nor one that the game words anew as the fight stands: the kind's own words have
    // Loy's blow as 7, 5 times where his sign has 10, 9 times, and only the first of his hits sure where on Hard three are.
    const says = (t: { readonly says: string; readonly hardSays?: string }): string => (hard ? t.hardSays : undefined) ?? t.says;
    const known = (t: { readonly id: string; readonly says: string; readonly hardSays?: string }): boolean => screen.enemies.some((e) => {
      const now = (e.traits ?? []).find((x) => x.id === t.id), kind = (game.content.enemies[e.enemy]?.traits ?? []).find((x) => x.id === t.id);
      return now !== undefined && (now.says === says(t) || kind === undefined || now.says !== says(kind));
    });
    return line("still to come", (d.traits ?? []).filter((t) => !known(t)).map((t) => ({ name: t.name, says: says(t) })));
  });
  const wild = wildIn(screen), forKinds = wild === undefined ? [] : [{ id: `wild:${wild.line}`, word: { says: wild.line } }];
  const news = [...forKinds, ...rules, ...next, ...ownBook(w, game, state)].filter((x) => !told.includes(x.id));
  return { words: news.map((x) => x.word), ids: news.map((x) => x.id) };
}

/** What a favor does was told: it is another thing in the next act. */
export const owesId = (favor: FavorId, act: number): string => `owes:${favor}@${act}`;

/**
 * What stands on a screen by its name alone and is no word of the glossary: whoever owes you one, or would for what the
 * screen offers, and a piece of the kit. What each does is told once a run, as the page has it where one points; the rack of
 * a fight says it itself. Regression (Harrow's page beside its text, 2026-12-26): "owed one by: Sparrow Quinn", and a man at
 * the door who sold such a favor for $100, with no word on what it does.
 */
export function namesIn(game: Game, state: GameState, text: string, told: readonly string[] = []): Said {
  const { screen, run } = observe(game, state), rack = screen.view === "encounter" ? (screen.rack ?? []).map((r) => r.favor) : [];
  const owing = favorLine === undefined || favorView === undefined ? [] : (Object.keys(game.content.favors ?? {}) as FavorId[]).flatMap((id) => {
    const f = favorView(game, state.run, id), is = { id: owesId(id, run.act), word: { name: f.name, says: favorLine(f.text, f.card.symbols) } };
    return run.favors?.some((x) => x.favor === id) === true || text.includes(`${f.name} owes you one`) ? [{ ...is, seen: rack.includes(id) }] : [];
  });
  const kit = [...(run.kit ?? []), ...(screen.view === "board" ? screen.leads.flatMap((l) => l.find ?? []) : [])].map((p) => ({ id: `kit:${p.name}`, word: { name: p.name, says: p.says }, seen: false }));
  const news = [...new Map([...owing, ...kit].map((x) => [x.id, x])).values()].filter((x) => !told.includes(x.id));
  return { words: news.filter((x) => !x.seen).map((x) => x.word), ids: news.map((x) => x.id) };
}

/**
 * The cards and relics that the answers on the screen give, by the names they are given by: all that a page draws beside them,
 * but for what the run has. A word of the glossary is no such thing: Delve!'s Cairn is a card and a word, and the word says
 * nothing of what the card does.
 */
export function thingsGiven(game: Game, state: GameState): NonNullable<Page["named"]> {
  const { screen, run } = observe(game, state);
  const gives = "hub" in screen ? (screen.hub ?? []).flatMap((h) => h.gives ?? []) : [];
  if (gives.length === 0) return [];
  const tiers = Array.from({ length: topTier(game) + 1 }, (_, i) => i).reverse();
  const things = [
    ...Object.values(game.content.cards).flatMap((c) => tiers.map((tier) => ({ name: kindSaid(game, c.id, tier), is: () => offeredOf(offerView(game, { card: c.id, tier }, new Set(), state.run), wordsOf(game).kinds) }))),
    ...Object.values(game.content.relics).map((r) => ({ name: r.name, is: () => ({ thing: { name: r.name, says: relicText({ game, combat: null }, r, undefined, state.run) } }) })),
  ].sort((a, b) => b.name.length - a.name.length);
  const own = new Set([...run.deck.map((c) => kindSaid(game, c.card, c.tier)), ...run.relics.map((r) => r.name)]);
  return [...new Set(gives.flatMap((said) => {
    let rest = said;
    return things.flatMap((t) => {
      if (!standsIn(t.name, rest)) return [];
      rest = rest.replaceAll(t.name, "");
      return own.has(t.name) ? [] : [t];
    });
  }))].map((t) => t.is());
}

const LETTER = /[\p{L}\p{N}+-]/u;

/** Whether a text says a name whole: "Slipstream" stands in neither "Slipstream+" nor "Slipstreams". */
function standsIn(name: string, text: string): boolean {
  for (let at = text.indexOf(name); at >= 0; at = text.indexOf(name, at + 1)) if (!LETTER.test(text[at - 1] ?? " ") && !LETTER.test(text[at + name.length] ?? " ")) return true;
  return false;
}
