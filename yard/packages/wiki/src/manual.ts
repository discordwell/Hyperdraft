// The manual (BRIEF 1.7): what a first-time player, or a model newcomer, reads before playing. One document built from
// the same model as the site: every mechanic is a numbered rule quoted from the rules data, card and relic text is the
// engine's, enemy sentences are behaviour.ts's (checked by the wiki build against simulated fights). The doc is data,
// rendered as Markdown here and as HTML by the site (site/pages.ts manualPage), so the two never differ.
//
// The manual is the game's own (own.ts `WikiOwn.manual`): its opening, the chapters its rules are read in and its
// section lines. The first game's is noir/manual.ts. Any other game's is `packManual` until its wiki states its own:
// the game's rules in the sections its book gives, then its cards, relics, first act's enemies and Scenes, and its
// glossary, which are the sections every manual shares (below). It holds nothing met only after Act 1.

import type { Rarity } from "@yard/core";
import { andList, hasEnergyPool, healthWord, mechFoeBody, pluralOf, relicWord, wordsOf } from "@yard/core";
import { besides, plainSentence } from "./behaviour.ts";
import type { CardFacts, EnemyFacts, Model } from "./model.ts";
import type { CaseFacts } from "./cases.ts";
import { healthSaid, roleSaid } from "./cases.ts";
import { slugOf } from "./glossary.ts";
import { RARITY_ORDER, relicRarity } from "./model.ts";
import type { OwnPart } from "./own.ts";
import { placed } from "./own.ts";
import type { Rule } from "./rules.ts";

export type ManualBlock =
  | { readonly kind: "p"; readonly text: string }
  /** Numbered rules, quoted from the rules data. `unmarked`: no *(Order)* mark, in a list of timing rules only. */
  | { readonly kind: "rules"; readonly rules: readonly Rule[]; readonly unmarked?: true }
  | { readonly kind: "table"; readonly head: readonly string[]; readonly rows: readonly (readonly string[])[] }
  /** A definition list: [term, definition]. */
  | { readonly kind: "terms"; readonly items: readonly (readonly [string, string])[] }
  | { readonly kind: "h3"; readonly text: string };

export type ManualSection = { readonly id: string; readonly title: string; readonly blocks: readonly ManualBlock[] };

export type Manual = { readonly title: string; readonly lede: string; readonly sections: readonly ManualSection[] };

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function symbolsText(syms: readonly string[]): string {
  return syms.length === 0 ? "none" : syms.join(", ");
}

/** Whether any card of the game carries a symbol: a game whose cards carry none has no Symbols column. */
const carriesSymbols = (model: Model): boolean => model.cards.some((c) => c.symbols.length > 0);

function cardRows(model: Model, rarity: Rarity, text: boolean): string[][] {
  const symbols = carriesSymbols(model);
  return model.cards
    .filter((c) => c.def.rarity === rarity)
    .sort((a, b) => a.def.name.localeCompare(b.def.name))
    .map((c: CardFacts) => {
      const cost = c.cost === null ? "–" : c.upgradedCost !== c.cost ? `${c.cost} (${c.upgradedCost})` : String(c.cost);
      const up = c.upgraded === null ? "no upgrade" : c.upgraded === c.text ? "same text" : c.upgraded;
      // A game with no energy pool has no cost column (X4c).
      return [c.def.name, c.typeName, ...(hasEnergyPool(model.game) ? [cost] : []), ...(symbols ? [symbolsText(c.symbols)] : []), ...(text ? [c.text, up] : [])];
    });
}

/** An Act 1 case whose Scene does something, as a row: Scene, case, what it does (rule 48). */
function sceneRow(c: CaseFacts): string[] | null {
  const b = c.scene.behaviour;
  if (b === null) return null;
  const said = b.sentences.map(plainSentence).join(" ");
  return /^On every turn it does nothing\.?$|^It does nothing\.?$/.test(said) ? null : [c.scene.name, c.def.name, said];
}

function enemyRow(model: Model, e: EnemyFacts): string[] {
  const hard = e.hpHard.map((h) => h.hp).filter((hp, i, all) => all.indexOf(hp) === i);
  const hp = mechFoeBody(model.game, e.def.id) ?? (hard.length === 1 && hard[0] === e.hpRegular ? String(e.hpRegular) : `${e.hpRegular} (Hard ${hard.join(" or ")})`);
  // What its game's module data says of it (own.ts `enemyParts`: the third game's push and class; looker-rules F4).
  const { first, moves, after } = placed(model.own.enemyParts?.(e.def.id) ?? []);
  const lines = (parts: readonly OwnPart[]): string[] => parts.flatMap((p) => p.lines);
  const kit = moves.length > 0 ? [...lines(moves), ...besides(model.game, e.def).map(plainSentence)] : e.behaviour.sentences.map(plainSentence);
  return [e.def.name, roleSaid(model.game, e.def.role), hp, [...lines(first), ...kit, ...lines(after)].join(" ")];
}

/** The manual, from the model: the game's own (`WikiOwn.manual`). */
export function buildManual(model: Model): Manual {
  return model.own.manual(model);
}

/**
 * Every card by rarity, its opening the count, the cost's note where the game has energy, and `tail` (the game's line).
 * With `text` false the table names each card, its type, cost and symbols, and leaves its text and upgrade to the card
 * and its page (a game whose pool would take the manual past its words).
 */
export function cardsSection(model: Model, tail: string, text = true): ManualSection {
  const pool = hasEnergyPool(model.game);
  const blocks: ManualBlock[] = [{ kind: "p", text: `${model.cards.length} cards.${pool ? " Cost is in energy, with the upgraded cost in brackets where it changes." : ""}${tail}` }];
  for (const rarity of RARITY_ORDER) {
    const rows = cardRows(model, rarity as Rarity, text);
    if (rows.length === 0) continue;
    blocks.push({ kind: "h3", text: `${cap(rarity)} cards` }, { kind: "table", head: ["Card", "Type", ...(pool ? ["Cost"] : []), ...(carriesSymbols(model) ? ["Symbols"] : []), ...(text ? ["Text", "Upgraded"] : [])], rows });
  }
  return { id: "cards", title: "Cards", blocks };
}

/**
 * Every relic by rarity, its opening the count and `tail` (the game's line on where relics come from). One that an answer
 * at the office leaves with you for a case or two (RelicPlace "caller") is told on the screen that gives it, and is left
 * out: the manual is the game up to the end of Act 1, and those callers come later.
 */
export function relicsSection(model: Model, tail: string): ManualSection {
  const relics = model.relics.filter((r) => r.def.place?.at !== "caller").sort((a, b) => RARITY_ORDER.indexOf(a.def.rarity) - RARITY_ORDER.indexOf(b.def.rarity) || a.def.name.localeCompare(b.def.name));
  // The game's word for a relic (W1 r1, looker-screen 9: beast's trophies were "Relics" in the manual).
  const one = relicWord(wordsOf(model.game));
  return {
    id: "relics",
    title: cap(pluralOf(one)),
    blocks: [
      { kind: "p", text: `${relics.length} ${pluralOf(one)}.${tail}` },
      { kind: "table", head: [cap(one), "Rarity", "Text"], rows: relics.map((r) => [r.def.name, cap(relicRarity(r.def.rarity)), r.text]) },
    ],
  };
}

/**
 * The first act's enemies, each with what it does, under `lede`. With `ordinary` false only the hard fights' people and
 * the bosses say it, and anybody else leaves it to the screen, which shows his next move, and to his page (a game whose
 * people would take the manual past its words).
 */
export function enemiesSection(model: Model, lede: string, ordinary = true): ManualSection {
  const act1 = model.enemies.filter((e) => e.def.acts.includes(1)).sort((a, b) => a.def.name.localeCompare(b.def.name));
  return {
    id: "enemies-act-1",
    title: "Act 1 enemies",
    blocks: [
      { kind: "p", text: lede },
      { kind: "table", head: ["Enemy", "Role", healthHead(model), "What it does"], rows: act1.map((e) => (ordinary || e.def.role === "elite" || e.def.role === "boss" ? enemyRow(model, e) : [...enemyRow(model, e).slice(0, 3), ""])) },
    ],
  };
}

/** The enemy table's health column: the game's word for a foe's health (cases.ts `healthSaid`), "HP" where it says none. */
const healthHead = (model: Model): string => {
  const w = healthSaid(model.game);
  return w === w.toUpperCase() ? w : cap(w);
};

/** The first act's Scenes that act, each with its fight and what it does, under `lede`; `fight` heads the fight's column. */
export function scenesSection(model: Model, lede: string, fight: string): ManualSection {
  const rows = model.cases
    .filter((c) => c.def.act === 1)
    .map(sceneRow)
    .filter((r): r is string[] => r !== null)
    .sort((a, b) => a[0]!.localeCompare(b[0]!) || a[1]!.localeCompare(b[1]!));
  // One Scene that does the same in several cases is one row naming them all (teeth, 2026-12-07: the Ragman's Loft in
  // his three cases), so the manual stays under 12,000 words.
  const scenes: string[][] = [];
  for (const r of rows) {
    const same = scenes.find((x) => x[0] === r[0] && x[2] === r[2]);
    if (same === undefined) scenes.push([...r]);
    else same[1] = `${same[1]}, ${r[1]}`;
  }
  return { id: "scenes-act-1", title: "Act 1 Scenes", blocks: [{ kind: "p", text: lede }, { kind: "table", head: ["Scene", fight, "What it does"], rows: scenes }] };
}

/** Every glossary term in a line. */
export function glossarySection(model: Model): ManualSection {
  return {
    id: "glossary",
    title: "Glossary",
    blocks: [
      {
        kind: "terms",
        items: [...model.terms]
          .sort((a, b) => a.name.localeCompare(b.name))
          // A term familiar under its own name (Block, Draw) says nothing more (the join, 2026-12-07: under 12,000 words).
          .map((t) => [t.name, `${glossaryLine(model, t)}${t.familiar === null || t.familiar.name === t.name ? "" : ` Familiar as ${t.familiar.name}.`}`] as const),
      },
    ],
  };
}

/**
 * A game's manual from what it declares, until its wiki states its own: the hero and the start from its words and its
 * economy, each section of its rule book as a chapter, then the sections every manual shares. Nothing here is a
 * sentence of one game's.
 */
export function packManual(model: Model): Manual {
  const words = wordsOf(model.game);
  const eco = model.game.content.economy;
  const starter = model.game.content.starterDeck.map((id) => model.game.content.cards[id]?.name ?? id);
  const counts = new Map<string, number>();
  for (const n of starter) counts.set(n, (counts.get(n) ?? 0) + 1);
  // Every card with its count and the last after "and", so a name with a comma in it stays one card (W1 r2, looker-rules
  // F10: "2 Duck, Hello, Everybody!." read as two cards).
  const deckText = andList([...counts].map(([n, k]) => (k === 1 ? n : `${n} ×${k}`)));
  const hardJunk = model.game.content.cards[model.game.content.hardJunk]?.name;
  const health = healthWord(words);
  const chapters: ManualSection[] = model.book.sections.map((s) => {
    const live = rulesInForce(model).filter((r) => s.rules.includes(r.n));
    return { id: slugOf(s.title), title: s.title, blocks: [{ kind: "rules", rules: live }] };
  });
  const acting = scenesSection(model, "What each Act 1 Scene does. A Scene not listed does nothing.", cap(words.fight));
  const scenes = acting.blocks.some((b) => b.kind === "table" && b.rows.length > 0) ? [acting] : [];
  return {
    title: `${model.wiki.title}: the manual`,
    lede: `How to play: every rule, every card, ${relicWord(words)} and Act 1 enemy. No strategy and no spoilers past Act 1.`,
    sections: [
      {
        id: "start",
        title: "Before you start",
        blocks: [
          // The hero as a line's speaker is named ("The hero"), here mid-sentence.
          { kind: "p", text: `You play ${words.hero.replace(/^The /, "the ")}.` },
          {
            kind: "terms",
            // The hero's health and the money by the game's words for them (a thing's health word is not the hero's).
            items: [["You start with", `${eco.maxHp} ${words.heroHealth ?? health} (also your maximum), ${eco.startGold} ${words.money ?? "gold"} and ${starter.length} cards: ${deckText}.${hardJunk === undefined ? "" : ` On Hard the deck also holds ${hardJunk}.`}`]],
          },
        ],
      },
      // The run between fights, where the game tells it (own.ts `runParts`; looker-rules F9): a section a part.
      ...(model.own.runParts ?? []).filter((p) => (p.act ?? 1) <= 1).map((p): ManualSection => ({ id: slugOf(p.title), title: p.title, blocks: p.lines.map((text) => ({ kind: "p", text })) })),
      ...chapters,
      cardsSection(model, ""),
      relicsSection(model, ""),
      enemiesSection(model, `What each enemy does, with rough odds where it is random.`),
      ...scenes,
      glossarySection(model),
    ],
  };
}

/**
 * A glossary term in the manual: its short line, or its defining rule's number, since the manual quotes the rule in
 * full, when its own rule names it in bold and the line runs past 20 words (Her Mark 4a, 2026-12-09: to stay under 12,000
 * words with rules 41 and 187 and the seam's 101, 107, 133 and 186; Both, Bystander, Exposed, Floor, Just in, On-fill,
 * Paired, Passing by fighting, Scry and Wave point to their rules), or when the line runs past 24 words (Her Mark 4b,
 * 2026-12-10: to stay under 12,000 words with rule 188 and the late case's rules 107, 108, 120, 132 and 158; Drunk,
 * Elite, Hard, Hot tip, Midpoint lead, Miss, Off duty and Spend point to their rules), and now whenever the line runs
 * past 18 words (Her Mark 4c, 2026-12-10: to stay under 12,000 words with the kit's rules 189 to 193 and the piece
 * clauses of 105, 107, 139 and 141; Bleeding, Dead symbols, Defeat step, Discard, Draw, Energy, Follow-up lead, Habit,
 * Held symbols, Incoming, Intent, Junk, Late case, Lead, Relic, Spent: and Step point to their rules), and now past 17
 * (Her Mark 5, 2026-12-12: to stay under 12,000 words with rule 182's growth; Piece, Profile, Scene, Street case, Trait,
 * Wild and Window point to their rules). The site's glossary keeps every line.
 */
function glossaryLine(model: Model, t: Model["terms"][number]): string {
  const own = model.book.rules.find((r) => r.n === t.rules[0]);
  if (own === undefined) return t.short;
  return wordCount(t.short) > 17 ? `Rule ${own.n}.` : t.short;
}

/** The rules a player plays by: every numbered rule but the retired ones (no-example.json's "retired"). */
export function rulesInForce(model: Model): Rule[] {
  return model.book.rules.filter((r) => model.noExample.get(r.n)?.kind !== "retired");
}

/** Rules in force the manual places in no topic section; empty when every one is in the manual. */
export function rulesLeftOut(manual: Manual, model: Model): number[] {
  const placed = new Set<number>();
  for (const s of manual.sections) {
    if (s.id === "order-of-play") continue;
    for (const b of s.blocks) if (b.kind === "rules") for (const r of b.rules) placed.add(r.n);
  }
  return rulesInForce(model).map((r) => r.n).filter((n) => !placed.has(n));
}

/**
 * The names laterActNames gives that the manual mentions. The name of a card, a relic, or an enemy or case of Act 1 may
 * hold one (Bootlegger's Truck holds Act 2's Bootlegger, Carmine's Biggest is met long before Carmine), and so may a
 * heading, which is the manual's own words ("Special cards" and Act 2's Special): neither is a mention.
 */
export function laterActMentions(model: Model, md: string): string[] {
  const { cards, relics, cases } = model.game.content;
  const later = new Set(laterActNames(model));
  const known = [...Object.values(cards), ...Object.values(relics), ...Object.values(cases), ...model.enemies.map((e) => e.def)].filter((x) => !later.has(x.name));
  const plain = known.reduce((t, x) => t.split(x.name).join(""), md.replace(/^#+ .*$/gm, ""));
  return laterActNames(model).filter((n) => plain.includes(n));
}

/** Act 2 and Act 3 names the manual must not print: their cases and enemies met nowhere else. */
export function laterActNames(model: Model): string[] {
  const names = new Set<string>();
  // An enemy may stand in each act under one name (Pelagic's Squid, a body an act): met in Act 1, it is no spoiler.
  const known = new Set(model.enemies.filter((e) => e.def.acts.includes(1)).map((e) => e.def.name));
  for (const e of model.enemies) if (!e.def.acts.includes(1) && !known.has(e.def.name)) names.add(e.def.name);
  // A later act's street case keeps its Act 1 shape's name (Rats in the Coal Cellar is both acts'), which is no spoiler.
  const act1 = new Set(Object.values(model.game.content.cases).filter((c) => c.act === 1).map((c) => c.name));
  for (const c of Object.values(model.game.content.cases)) if (c.act !== 1 && !act1.has(c.name)) names.add(c.name);
  return [...names];
}

function mdCell(s: string): string {
  return s.replace(/\|/g, "\\|").replace(/\n/g, " ");
}

export function manualMarkdown(manual: Manual): string {
  const out: string[] = [`# ${manual.title}`, "", manual.lede, "", "## Contents", ""];
  for (const s of manual.sections) out.push(`- [${s.title}](#${s.id})`);
  out.push("");
  for (const s of manual.sections) {
    out.push(`<a id="${s.id}"></a>`, "", `## ${s.title}`, "");
    for (const b of s.blocks) {
      switch (b.kind) {
        case "p":
          out.push(b.text, "");
          break;
        case "h3":
          out.push(`### ${b.text}`, "");
          break;
        case "rules":
          // A bullet per rule, numbered in bold: a Markdown ordered list would renumber 151 after 11.
          for (const r of b.rules) out.push(`- **${r.n}.** ${r.order && b.unmarked !== true ? "*(Order)* " : ""}${r.text}`);
          out.push("");
          break;
        case "terms":
          for (const [t, d] of b.items) out.push(`- **${t}:** ${d}`);
          out.push("");
          break;
        case "table":
          out.push(`| ${b.head.join(" | ")} |`, `|${b.head.map(() => "---").join("|")}|`);
          for (const row of b.rows) out.push(`| ${row.map(mdCell).join(" | ")} |`);
          out.push("");
          break;
      }
    }
  }
  return `${out.join("\n").replace(/\n{3,}/g, "\n\n").trim()}\n`;
}

/** Words as a reader counts them: Markdown marks and table rules are not words. */
export function wordCount(markdown: string): number {
  return markdown
    .replace(/<[^>]+>/g, " ")
    .replace(/\|?-{3,}\|?/g, " ")
    .replace(/[#*|()[\]]/g, " ")
    .split(/\s+/)
    .filter((w) => /[A-Za-z0-9]/.test(w)).length;
}

