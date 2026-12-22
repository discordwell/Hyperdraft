// The words a card face can mark (keywords.ts), each with what its tooltip says, worked out from the wiki's own data: the
// terms the bible's numbered rules set in bold (`packages/wiki/data/rules.json`), each defined by the glossary's sentence
// or its rule's text (content-noir's wiki data, which the wiki prints), so a tooltip says what the wiki says.
//
// A build works this out once and carries the rows alone (vite.config.ts `keywordRows`): the rules and the glossary they
// come from are 33 KB, and every first fight waited for them.

import { buildTerms, slugOf } from "../../../../../wiki/src/terms.ts";
import type { RuleBook } from "../../../../../wiki/src/rules.ts";
import book from "../../../../../wiki/data/rules.json" with { type: "json" };
import { wiki } from "@yard/content-noir";
import { compileTerms, findTerms as findGlossary, termPath } from "../../../../../wiki/src/glossary.ts";

export type KeywordRow = {
  readonly name: string;
  /** The rules that define it. */
  readonly rules: readonly number[];
  readonly short: string;
  readonly page: string;
  /** The words that count as it in text, as patterns: source and flags. */
  readonly forms: readonly (readonly [string, string])[];
  /** It is marked only where no other word is: it is not bold in the rules. */
  readonly extra: boolean;
};

const RULES = book as RuleBook;

/** A rule's text without the bible's Markdown emphasis. */
function plain(text: string): string {
  return text.replace(/\*\*/g, "").replace(/(^|[^\w])\*([^*]+)\*/g, "$1$2");
}

/** A rule as the player reads it. */
const ruleText = (n: number): string => plain(wiki.rules[n] ?? RULES.rules.find((x) => x.n === n)?.text ?? "");

/** A numbered rule's place in the wiki, relative to the wiki's index: its section's page, at the rule. */
function rulePage(n: number): string {
  const r = RULES.rules.find((x) => x.n === n);
  const s = RULES.sections.find((x) => x.id === r?.section);
  return `rules/${slugOf((s === undefined ? undefined : wiki.sectionTitles[s.id]) ?? s?.title ?? "")}.html#rule-${n}`;
}

const glossary = compileTerms(wiki.terms);

/** A word's entry in the wiki's glossary, or null when it has none. */
function entryOf(name: string) {
  return (findGlossary(glossary, name)[0] ?? findGlossary(glossary, name.toLowerCase())[0])?.term ?? null;
}

/** A word's entry in the wiki's glossary, or its defining rule's place when the glossary has none. */
function pageOf(name: string, rule: number): string {
  const term = entryOf(name);
  return term === null ? rulePage(rule) : termPath(term);
}

/** The glossary's sentence for a word, else its rules' text. */
const shortOf = (name: string, rules: readonly number[]): string => entryOf(name)?.short ?? rules.map(ruleText).join(" ");

/** Words with one defining rule that the bible does not set in bold. */
const EXTRA: readonly { readonly name: string; readonly rule: number; readonly re: RegExp }[] = [
  { name: "Habit", rule: 5, re: /(?<![\w-])Habits?(?![\w-])/g },
  { name: "Spent", rule: 10, re: /(?<![\w-])Spent:/g },
  { name: "Attack", rule: 4, re: /(?<![\w-])Attacks?(?![\w-])/g },
  { name: "Skill", rule: 4, re: /(?<![\w-])Skills?(?![\w-])/g },
];

const forms = (list: readonly RegExp[]) => list.map((re) => [re.source, re.flags] as const);

export const KEYWORDS: readonly KeywordRow[] = [
  ...buildTerms(RULES).map((t): KeywordRow => ({ name: t.name, rules: t.definedBy, short: shortOf(t.name, t.definedBy), page: pageOf(t.name, t.definedBy[0] ?? 1), forms: forms(t.forms), extra: false })),
  ...EXTRA.map((x): KeywordRow => ({ name: x.name, rules: [x.rule], short: shortOf(x.name === "Spent" ? "Spent:" : x.name, [x.rule]), page: pageOf(x.name, x.rule), forms: forms([x.re]), extra: true })),
];
