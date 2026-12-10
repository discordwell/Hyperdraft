// Counts the words in a first run written in first-run.md's plain format (docs/yard/noir/words/first-run.md and each
// voice's own), the same way for every file, so a rewrite's totals compare with the original's. Run from yard/:
//
//   node tools/words/tally.ts ../docs/yard/noir/words/first-run.md ../docs/yard/noir/words/voices/<voice>/first-run.md
//
// The format: each screen is a `## N. title` heading, then one italic line saying what is on screen, then its words as
// `> ` lines, one string a line. Words painted into a picture (a sign, a page, a door's glass) are written in the
// description between « and »; they are words a player reads, so they are counted too, apart from the rest.
//
// A word is a run of characters between spaces holding a letter or a digit, as the census counts it (rows.ts). Each
// string is classed by its shape alone, so no file needs marking up:
//   rules     the line under a card's `Name · TYPE` line, or a sentence on a screen of relics;
//   sentences any other string that ends a sentence (. ? ! or :, before any closing quote) or holds one;
//   labels    the rest: names, titles, buttons, headings.
// "Each once" counts a string the first time it shows; "as shown" counts every showing.

import { readFileSync } from "node:fs";

type Class = "sentences" | "labels" | "rules" | "painted";
type Screen = { readonly n: number; readonly title: string; readonly what: string; readonly strings: readonly string[]; readonly painted: readonly string[] };

const CLASSES: readonly Class[] = ["sentences", "labels", "rules", "painted"];

export const wordCount = (s: string): number => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

const CARD = /\s·\s(ATTACK|SKILL|HABIT|JUNK|POWER|CURSE)$/;
/** A full stop after a title or an initial ("Mrs. Kowalczyk", "A. SLOANE") ends no sentence. */
const NOT_AN_END = String.raw`(?<!\b(?:Mr|Mrs|Ms|Dr|St|Jr|Sr|[A-Z]))`;
const ENDS = new RegExp(`${NOT_AN_END}[.?!:]["'”’*)]*$`);
const HOLDS = new RegExp(`${NOT_AN_END}[.?!]["'”’]*\\s+\\S`);

export function parse(md: string): Screen[] {
  const out: { n: number; title: string; what: string; strings: string[]; painted: string[] }[] = [];
  for (const line of md.split("\n")) {
    const h = /^## (\d+)\. (.*)$/.exec(line);
    if (h !== null) {
      out.push({ n: Number(h[1]), title: h[2] ?? "", what: "", strings: [], painted: [] });
      continue;
    }
    const s = out.at(-1);
    if (s === undefined) continue;
    if (line.startsWith("*") && s.what === "") {
      s.what = line;
      s.painted.push(...[...line.matchAll(/«([^»]+)»/g)].map((m) => (m[1] ?? "").trim()));
      continue;
    }
    if (line.startsWith(">")) {
      const text = line.replace(/^>\s?/, "").trim();
      if (text !== "") s.strings.push(text);
    }
  }
  return out;
}

function classOf(s: Screen, i: number): Class {
  const text = s.strings[i] ?? "";
  const before = i > 0 ? (s.strings[i - 1] ?? "") : "";
  const relics = s.what.startsWith("*Relics to choose from");
  if (CARD.test(before) || (relics && ENDS.test(text))) return "rules";
  return ENDS.test(text) || HOLDS.test(text) ? "sentences" : "labels";
}

export type Tally = {
  readonly screens: number;
  readonly silent: number;
  readonly noSentence: number;
  readonly once: Readonly<Record<Class, number>>;
  readonly distinct: number;
  readonly shown: number;
  readonly sentencesShown: number;
};

export function tally(screens: readonly Screen[]): Tally {
  const seen = new Set<string>();
  const once: Record<Class, number> = { sentences: 0, labels: 0, rules: 0, painted: 0 };
  let shown = 0;
  let sentencesShown = 0;
  let silent = 0;
  let noSentence = 0;
  for (const s of screens) {
    const items: { cls: Class; text: string }[] = [
      ...s.strings.map((text, i) => ({ cls: classOf(s, i), text })),
      ...s.painted.map((text) => ({ cls: "painted" as const, text })),
    ];
    if (items.length === 0) silent += 1;
    if (!items.some((x) => x.cls === "sentences")) noSentence += 1;
    for (const x of items) {
      const w = wordCount(x.text);
      shown += w;
      if (x.cls === "sentences") sentencesShown += w;
      const k = `${x.cls}\u0000${x.text}`;
      if (seen.has(k)) continue;
      seen.add(k);
      once[x.cls] += w;
    }
  }
  return { screens: screens.length, silent, noSentence, once, distinct: seen.size, shown, sentencesShown };
}

function table(files: readonly { readonly name: string; readonly t: Tally }[]): string {
  const row = (label: string, f: (t: Tally) => number | string) => `| ${label} | ${files.map((x) => f(x.t)).join(" | ")} |`;
  return [
    `| | ${files.map((x) => x.name).join(" | ")} |`,
    `|---|${files.map(() => "---:").join("|")}|`,
    ...CLASSES.map((c) => row(`${c}, each string once`, (t) => t.once[c])),
    row("**words, each string once**", (t) => `**${CLASSES.reduce((n, c) => n + t.once[c], 0)}**`),
    row("distinct strings", (t) => t.distinct),
    row("words as shown, repeats included", (t) => t.shown),
    row("sentence words as shown", (t) => t.sentencesShown),
    row("screens", (t) => t.screens),
    row("screens with no words at all", (t) => t.silent),
    row("screens with no sentence", (t) => t.noSentence),
  ].join("\n");
}

const isMain = process.argv[1] !== undefined && import.meta.url.endsWith(process.argv[1].split("/").at(-1) ?? "");
if (isMain) {
  const paths = process.argv.slice(2);
  if (paths.length === 0) {
    console.error("tally: name one or more first-run.md files");
    process.exit(1);
  }
  const files = paths.map((p) => ({ name: p.split("/").slice(-2).join("/"), t: tally(parse(readFileSync(p, "utf8"))) }));
  console.log(table(files));
}
