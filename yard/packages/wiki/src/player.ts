// Checks on what the player reads. Owner, 2026-12-06: "when you're writing something you don't include the process of
// achieving it. You only write about the end result ... You want to be both precise and concise."
//
// - every rule in force has the player's text, no other number has one, and every figure the bible's rule states is in
//   the player's text (a cheap guard on meaning: a dropped "50%" or "turn 2" fails);
// - no player text says how it came to be: no owner quotes, dates, rulings, lints, design tags or rule history;
// - every glossary term in card and relic text is a link to its entry.

import type { CheckResult } from "./checks.ts";
import type { Term } from "./glossary.ts";
import { findTerms } from "./glossary.ts";
import type { Model } from "./model.ts";
import { rulesInForce } from "./manual.ts";
import type { RuleBook } from "./rules.ts";
import { visibleText } from "./site/html.ts";

/** Figures a rule states: numbers and percentages, its cited rule numbers left out. */
export function figures(text: string): string[] {
  const bare = text.replace(/\brules? \d+(?:(?:, | to | and )\d+)*/g, " ").replace(/\(rule \d+\)/g, " ");
  return [...new Set([...bare.matchAll(/(?<![\w.])\d+(?:\.\d+)?(?:\/\d+)*%?/g)].map((m) => m[0]))];
}

/** What a page says word for word, as a rule quotes it for an example: its figures are no figures of the rule's. */
const QUOTED = /"[^"]*"|“[^”]*”/g;

export function checkPlayerRules(model: Model, bible: RuleBook): CheckResult {
  const details: string[] = [];
  const live = new Set(rulesInForce(model).map((r) => r.n));
  const text = model.wiki.rules;
  for (const n of live) if (text[n] === undefined) details.push(`rule ${n} is in force and has no player's text`);
  for (const k of Object.keys(text)) if (!live.has(Number(k))) details.push(`rule ${k} has player's text but is not a rule in force`);
  for (const r of bible.rules) {
    const said = text[r.n];
    if (said === undefined) continue;
    const missing = figures(r.text.replace(QUOTED, " ")).filter((f) => !figures(said).includes(f));
    if (missing.length > 0) details.push(`rule ${r.n}: the bible states ${missing.join(", ")}, the player's text does not`);
  }
  return { id: "playerRules", title: "Every rule in force has the player's text, with every figure the bible states", ok: details.length === 0, summary: `${live.size} rules in force, ${Object.keys(text).length} with the player's text`, details };
}

/**
 * Words that tell how the game was made rather than what it does. Plain words a rule may use for what it does ("now"
 * in "if you end your turn now", "since" as "because", "owner" as a status's owner) are matched only in the forms that
 * mark history or a quote.
 */
export const PROCESS_WORDS: readonly { readonly re: RegExp; readonly why: string }[] = [
  { re: /\b20\d\d-\d\d-\d\d\b/, why: "a date" },
  { re: /\bowner\s*,\s*20\d\d|\(owner\b|\[owner\]|\bthe owner (?:said|says|asked|wants|chose)\b/i, why: "the owner's word" },
  { re: /\[(?:R:|J\]|D\])/, why: "a design tag" },
  { re: /\bruling\b|\bruled\b/i, why: "a ruling" },
  { re: /\blint \d+|\blints?\b/i, why: "a lint" },
  { re: /\bretired\b/i, why: "rule history" },
  { re: /\bno longer\b|\bused to\b|\bwas changed\b|\bchanged from\b|\bpreviously\b|\bformerly\b|\bas of (?:v|version|the)\b/i, why: "rule history" },
  // "Now" at a clause's end is a rule's own ("for each 10 health it has now"); history goes on from it ("is now 4").
  { re: /\b(?:is|are|does|has) now\b(?!\s*(?:[.,;:)]|$))|\bnow (?:is|are|does|has|have)\b/i, why: "rule history ('now')" },
  { re: /\bsince (?:v\d|version|the (?:rewrite|change|build|redesign)|20\d\d)/i, why: "rule history ('since')" },
  // "Rewritten" with a capital is the game's word (a Rewrite); in lower case it is the text's own history.
  { re: /\b(?:was |were )?rewritten (?:to|in|for|from)\b/, why: "rule history" },
  { re: /\bredesign(?:ed)?\b|\bthird design\b|\bencounter v2\b|\bv2\b/i, why: "rule history" },
  { re: /\bplaytest|\bpilots?\b|\bnewcomers?\b|\bsimulat|\bbaseline\b|\bharness\b|\bthe bible\b|\bwiki:check\b/i, why: "how it was checked or made" },
  { re: /\bran through the engine\b|\bplayed through the engine\b|\bstatements? (?:above )?held\b|\bover \d+ seeds\b/i, why: "how it was checked" },
];

export type ProcessHit = { readonly where: string; readonly word: string; readonly why: string };

export function processWords(where: string, text: string): ProcessHit[] {
  const out: ProcessHit[] = [];
  for (const p of PROCESS_WORDS) {
    const m = p.re.exec(text);
    if (m !== null) out.push({ where, word: m[0], why: p.why });
  }
  return out;
}

/**
 * The game's own names (its cards', relics', enemies', fights' and people's) as one pattern, longest first: a name is
 * the game's, never its history (the third game's card Previously On read as rule history on every card page).
 */
export function namesPattern(model: Model): RegExp | null {
  const names = [...new Set([...model.cards.map((c) => c.def.name), ...model.relics.map((r) => r.def.name), ...model.enemies.map((e) => e.def.name), ...model.cases.map((c) => c.def.name), ...model.people.map((p) => p.name)])]
    .filter((n) => n.trim() !== "")
    .sort((a, b) => b.length - a.length);
  if (names.length === 0) return null;
  return new RegExp(`(?<![\\w-])(?:${names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![\\w-])`, "g");
}

/**
 * A text with each "no longer" said just before a glossary term taken out: a thing's state in play, as it stops holding a
 * status or doing an act ("it is no longer Ravenous", "your Picks no longer dig"). Before any other word it is history.
 */
function withoutStateInPlay(terms: readonly Term[], text: string): string {
  return text.replace(/\bno longer (?=\S)/gi, (said: string, at: number) => (findTerms(terms, text.slice(at + said.length, at + said.length + 80))[0]?.start === 0 ? " " : said));
}

/**
 * Every text the player reads: the game's wiki data, the manual and every page of the site, each read with the game's own
 * names and its states in play taken out.
 */
export function checkPlayerText(model: Model, files: ReadonlyMap<string, string>, manualMd: string): CheckResult {
  const hits: ProcessHit[] = [];
  const names = namesPattern(model);
  const read = (where: string, text: string) => hits.push(...processWords(where, withoutStateInPlay(model.terms, names === null ? text : text.replace(names, " "))));
  for (const [n, t] of Object.entries(model.wiki.rules)) read(`rule ${n}`, t);
  for (const t of model.wiki.terms) read(`glossary ${t.name}`, t.short);
  for (const d of [model.wiki.differ.lede, ...model.wiki.differ.standard, ...model.wiki.differ.different.map((x) => `${x.title} ${x.text}`)]) read("how it differs", d);
  read("manual.md", manualMd);
  for (const [path, html] of files) {
    if (!path.endsWith(".html")) continue;
    read(path, visibleText(html));
  }
  return {
    id: "playerText",
    title: "Player text states the result only",
    ok: hits.length === 0,
    summary: `${files.size} pages, the manual and the game's wiki data read for owner quotes, dates, rulings, lints, design tags and rule history`,
    details: hits.map((h) => `${h.where}: “${h.word}” (${h.why})`),
  };
}

/** Each card face's and relic's text block on every page, as HTML. */
export function textBlocks(html: string): string[] {
  return [...html.matchAll(/<p class="(?:cf-text|rm-text)">([\s\S]*?)<\/p>/g)].map((m) => m[1]!);
}

/** The glossary terms a block of card or relic text uses that it does not link. */
export function unlinkedTerms(model: Model, block: string): string[] {
  const outside = visibleText(block.replace(/<a\b[\s\S]*?<\/a>/g, " "));
  const out: string[] = [];
  for (const h of findTerms(model.terms, outside)) {
    const linked = block.includes(`data-tip="t:${h.term.id}"`);
    // A symbol is a glyph at every use; any other term is linked at its first.
    if (!linked || h.term.kind === "symbol") if (!out.includes(h.term.name)) out.push(h.term.name);
  }
  return out;
}

export function checkTermsLinked(model: Model, files: ReadonlyMap<string, string>): CheckResult {
  const details: string[] = [];
  let blocks = 0;
  for (const [path, html] of files) {
    if (!path.endsWith(".html")) continue;
    for (const b of textBlocks(html)) {
      blocks++;
      const left = unlinkedTerms(model, b);
      if (left.length > 0) details.push(`${path}: “${visibleText(b)}” leaves ${left.join(", ")} unlinked`);
    }
  }
  return { id: "termsLinked", title: "Every glossary term in card and relic text is linked", ok: details.length === 0, summary: `${blocks} card and relic text blocks, every term linked to its entry`, details: [...new Set(details)].slice(0, 40) };
}
