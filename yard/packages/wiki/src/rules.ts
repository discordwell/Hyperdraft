// The numbered rules of bible part 1 section 2 as data. The bible is Markdown;
// `extractRules` parses its numbered rules into `data/rules.json`
// (`bin/extract-rules.ts`), and the wiki builds from that file, so the wiki
// prints each rule as the bible writes it and cannot drift from it: a test and
// `wiki:check` fail when the JSON no longer matches the bible. The paths here are
// the first game's; a game's wiki module names its own (build.ts `WikiGame`).

import { readFileSync } from "node:fs";
import { relative } from "node:path";
import { fileURLToPath } from "node:url";

/** The repository's root, which a rule book's source is named from. */
const REPO = fileURLToPath(new URL("../../../../", import.meta.url));

export type Rule = {
  readonly n: number;
  /** A module's rule's own id (core `MechRule.id`, "course.width"), which a term cites and no new rule moves; absent for the bible's. */
  readonly id?: string;
  /** "2.6" */
  readonly section: string;
  /** The rule as the bible writes it, Markdown bold included, without its number. */
  readonly text: string;
  /** Marked **(order)**: a timing rule. */
  readonly order: boolean;
  /** Bold terms the rule defines, such as "Exhaust" or "Fill N" ("(order)" excluded). */
  readonly terms: readonly string[];
  /** Other rules it cites ("rule 84", "rules 131 to 136"). */
  readonly cites: readonly number[];
};

export type RuleSection = { readonly id: string; readonly title: string; readonly rules: readonly number[] };

export type RuleBook = {
  readonly source: string;
  readonly sections: readonly RuleSection[];
  readonly rules: readonly Rule[];
};

export const BIBLE_PATH = fileURLToPath(new URL("../../../../docs/yard/noir/bible/01-mechanics.md", import.meta.url));
export const RULES_JSON_PATH = fileURLToPath(new URL("../data/rules.json", import.meta.url));
export const NO_EXAMPLE_PATH = fileURLToPath(new URL("../data/no-example.json", import.meta.url));

/**
 * Why a rule has no worked example: it only defines a word or says what
 * exists ("definition"), it governs how content is written ("authoring"), it
 * needs content that does not exist yet ("content"), it holds over every
 * play together, which one play cannot show ("property"), or it is retired,
 * its number kept so later numbers do not move ("retired").
 */
export type NoExample = { readonly kind: "definition" | "authoring" | "content" | "property" | "retired"; readonly why: string };

/** Rule numbers a sentence cites: "rule 84", "(rule 153)", "rules 131 to 136", "rules 13 and 72". */
function citations(text: string, self: number): number[] {
  const out = new Set<number>();
  for (const m of text.matchAll(/\brules? (\d+)(?: (to|and) (\d+))?/g)) {
    const a = Number(m[1]);
    const b = m[3] === undefined ? a : Number(m[3]);
    if (m[2] === "to") for (let i = a; i <= b; i++) out.add(i);
    else {
      out.add(a);
      out.add(b);
    }
  }
  out.delete(self);
  return [...out].sort((x, y) => x - y);
}

/** Parses section 2 ("## 2. The rules") of bible part 1 into rules and sections. */
export function extractRules(markdown: string, source = "bible part 1 section 2"): RuleBook {
  const lines = markdown.split("\n");
  const start = lines.findIndex((l) => /^## 2\. /.test(l));
  if (start < 0) throw new Error("bible part 1 has no section 2");
  const end = lines.findIndex((l, i) => i > start && /^## \d+\. /.test(l));
  const sections: { id: string; title: string; rules: number[] }[] = [];
  const rules: Rule[] = [];
  for (const line of lines.slice(start + 1, end < 0 ? undefined : end)) {
    const head = /^### (2\.\d+) (.+)$/.exec(line);
    if (head !== null) {
      sections.push({ id: head[1]!, title: head[2]!.trim(), rules: [] });
      continue;
    }
    const rule = /^(\d+)\. (.+)$/.exec(line);
    if (rule === null) continue;
    const section = sections[sections.length - 1];
    if (section === undefined) throw new Error(`rule ${rule[1]} sits before any subsection`);
    const n = Number(rule[1]);
    const raw = rule[2]!.trim();
    const order = raw.includes("**(order)**");
    const text = raw.replace("**(order)** ", "").replace("**(order)**", "").trim();
    const terms = [...text.matchAll(/\*\*([^*]+?)\*\*/g)].map((m) => m[1]!.replace(/:$/, "").trim());
    section.rules.push(n);
    rules.push({ n, section: section.id, text, order, terms, cites: citations(text, n) });
  }
  return { source, sections, rules: rules.sort((a, b) => a.n - b.n) };
}

/** The rules of a bible, as `extractRules` reads them, the book's source named by the bible's path from the repository's root. */
export function extractFromBible(path = BIBLE_PATH): RuleBook {
  return extractRules(readFileSync(path, "utf8"), `${relative(REPO, path)} section 2`);
}

/** The rules the wiki builds from: `data/rules.json`, or the file a game's wiki names. */
export function loadRules(path = RULES_JSON_PATH): RuleBook {
  return JSON.parse(readFileSync(path, "utf8")) as RuleBook;
}

/** Problems with a rule book's numbering: gaps, repeats, rules in no section. Empty when complete. */
export function numberingProblems(book: RuleBook): string[] {
  const problems: string[] = [];
  const seen = new Map<number, number>();
  for (const r of book.rules) seen.set(r.n, (seen.get(r.n) ?? 0) + 1);
  const max = Math.max(...book.rules.map((r) => r.n));
  for (let n = 1; n <= max; n++) {
    const c = seen.get(n) ?? 0;
    if (c === 0) problems.push(`rule ${n} is missing`);
    if (c > 1) problems.push(`rule ${n} appears ${c} times`);
  }
  const inSections = book.sections.flatMap((s) => s.rules);
  if (inSections.length !== book.rules.length) problems.push("a rule sits outside the sections");
  for (const r of book.rules) {
    for (const c of r.cites) if (!seen.has(c)) problems.push(`rule ${r.n} cites rule ${c}, which does not exist`);
  }
  return problems;
}

/** The rules marked as having no example (data/no-example.json, or the file a game's wiki names), by number. */
export function loadNoExample(path = NO_EXAMPLE_PATH): Map<number, NoExample> {
  const data = JSON.parse(readFileSync(path, "utf8")) as { readonly rules: Readonly<Record<string, NoExample>> };
  return new Map(Object.entries(data.rules).map(([n, v]) => [Number(n), v] as const));
}
