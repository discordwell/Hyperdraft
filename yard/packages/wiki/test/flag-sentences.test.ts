// Every sentence the wiki builds from a flag reads as a person would say it (Her Mark 4d, item 2). A flag's meaning is
// a sentence said to you ("You have Mr. Ashworth's letter."); inside a condition it is the clause after "if" or
// "unless". A flag whose meaning was a noun phrase put that phrase where a clause belongs: "If Mr. Ashworth's letter
// when the fight starts, ...", "It starts with 1 if a brass lamp pin". A flag that is a thing the run holds says so by
// its name (FlagDef.name), and the name stands where a thing is held, never after "if".
//
// The test builds the wiki's pages and tooltips (no simulation) and the worked examples, and reads them with the
// content's flags: it holds whatever words the content gives, and names no word of its own.

import { describe, expect, it } from "vitest";
import type { FlagDef } from "@yard/core";
import { asClause, conditionText, withVoice } from "@yard/core";
import { noir } from "@yard/content-noir";
import { buildManual } from "../src/manual.ts";
import { buildModel } from "../src/model.ts";
import { loadNoExample, loadRules } from "../src/rules.ts";
import { buildPages, tipsJs } from "../src/site/pages.ts";
import { wikiGame } from "../src/game.ts";
import { viewExample } from "../src/examples.ts";

const flags: readonly FlagDef[] = Object.values(noir.content.flags);
const noStop = (s: string): string => s.replace(/[.!?]$/, "");

/** A flag's meaning is a sentence: a capital, a stop, and not just its name (the thing it records). */
function aSentence(f: FlagDef): boolean {
  return /^[A-Z].*[.!?]$/.test(f.meaning) && (f.name === undefined || noStop(f.meaning) !== noStop(f.name));
}

/** A clause that runs on into a second sentence: a stop and a capital after a word that is not a title or an initial. */
function twoSentences(clause: string): boolean {
  return [...clause.matchAll(/(\S+)\. [A-Z]/g)].some((m) => !["Mr", "Mrs", "Dr", "St"].includes(m[1]!) && !/^[A-Z]$/.test(m[1]!));
}

/** The page's words, without its markup: a block's end is a space, an inline tag nothing ("Big Sal's", not "Big Sal 's"). */
function textOf(html: string): string {
  return html
    .replace(/<\/(?:p|dd|dt|li|h\d|div|td|th|tr|ul|ol|dl|section)>|<br\s*\/?>/g, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&rsquo;/g, "'")
    .replace(/&quot;|&ldquo;|&rdquo;/g, '"')
    .replace(/\s+/g, " ");
}

/** What `text` says from `at` on, for a report: the condition and the words after it. */
function sentenceAt(text: string, at: number): string {
  return text.slice(at, at + 140).trim();
}

const source = wikiGame.source();
const model = buildModel(source, loadRules(wikiGame.rules as string), source.examples, loadNoExample(wikiGame.noExample!));
const { files } = buildPages(model, buildManual(model));
/** Every page's words and the tooltips', by path. */
const pages: ReadonlyMap<string, string> = new Map([...[...files].filter(([p]) => p.endsWith(".html")).map(([p, html]) => [p, textOf(html)] as const), ["assets/tips.js", textOf(tipsJs(model))]]);

describe("every sentence the wiki builds from a flag (4d item 2)", () => {
  it("each flag's meaning is a sentence said to you, and a flag the run holds as a thing has a name", () => {
    expect(flags.filter((f) => !aSentence(f)).map((f) => `${f.id}: "${f.meaning}"${f.name === undefined ? "" : ` (named "${f.name}")`}`)).toEqual([]);
  });

  it("each flag set and unset in a condition reads 'if' or 'unless' and a clause", () => {
    const tc = withVoice({ game: noir, combat: null }, "you");
    const bad: string[] = [];
    for (const f of flags) {
      for (const set of [true, false]) {
        const said = conditionText(tc, { cond: "flag", flag: f.id, set });
        if (said !== `${set ? "if" : "unless"} ${asClause(f.meaning)}` || !aSentence(f) || twoSentences(said)) bad.push(`${f.id}: "${said}"`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("no page or tooltip puts a flag's noun phrase or its name where a clause belongs (swaps, starts, slots, what sets it)", () => {
    const bad: string[] = [];
    for (const [path, text] of pages) {
      for (const f of flags) {
        const clause = asClause(f.meaning);
        const phrases = [...(aSentence(f) ? [] : [noStop(clause)]), ...(f.name === undefined ? [] : [noStop(f.name), noStop(asClause(f.name))])];
        for (const phrase of new Set(phrases)) {
          for (const m of text.matchAll(new RegExp(`\\b(?:[Ii]f|[Uu]nless) ${phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w'])`, "g"))) bad.push(`${path} (${f.id}): ${sentenceAt(text, m.index)}`);
        }
      }
    }
    expect([...new Set(bad)]).toEqual([]);
  });

  it("no page or tooltip names a flag by its id: a flag with no name is said by what it records", () => {
    const bad: string[] = [];
    for (const [path, text] of pages) {
      // An id of one word ("cufflink") is a word of the language too; an id with an underscore is the workshop's alone.
      for (const f of flags.filter((x) => x.id.includes("_"))) for (const m of text.matchAll(new RegExp(`(?<![\\w/#-])${f.id}(?![\\w-])`, "g"))) bad.push(`${path}: ${text.slice(Math.max(0, m.index - 60), m.index + f.id.length)}`);
    }
    expect(bad).toEqual([]);
  });

  // Core's setFlag said "give" to you for a thing the run holds: "When it closes: Give Sorkin's pawn tickets", as if Augie
  // handed them over. A reward still "gives" it.
  it("a thing the run holds is gained, never given away", () => {
    const bad: string[] = [];
    for (const [path, text] of pages) {
      for (const f of flags) {
        if (f.name === undefined) continue;
        const name = f.name.replace(/^(The|A|An) /, (w) => w.toLowerCase());
        for (const m of text.matchAll(new RegExp(`\\b[Gg]ive ${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "g"))) bad.push(`${path}: ${sentenceAt(text, m.index)}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("a step started by a group of things the run holds lists them by name, as things held", () => {
    const bad: string[] = [];
    for (const [path, text] of pages) {
      for (const m of text.matchAll(/for each of these ([^,]+), \d+ at most[^:]*: (.{0,400})/g)) {
        const items = m[2]!;
        const named = flags.filter((f) => f.name !== undefined && items.includes(f.name));
        if (named.length > 0 && m[1] === "that is so") bad.push(`${path}: ${sentenceAt(text, m.index)}`);
      }
    }
    expect(bad).toEqual([]);
  });

  // The 4d look: the flags page said "the Graves does “Hesitate”", an article before a man's name, and the Ball's page
  // listed "The special police's pay" with its capital in the middle of the list.
  it("says a man by his name with no article, and lists a held thing's name mid-sentence with a small 'the'", () => {
    const bad: string[] = [];
    const men = Object.values(noir.content.enemies).filter((e) => (e.role === "elite" || e.role === "boss") && !/^The /.test(e.name));
    for (const [path, text] of pages) {
      for (const e of men) for (const m of text.matchAll(new RegExp(`\\bthe ${e.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "g"))) bad.push(`${path}: ${sentenceAt(text, m.index)}`);
      for (const m of text.matchAll(/for each of these you have, \d+ at most[^:]*: (.{0,400})/g)) for (const t of m[1]!.matchAll(/, The |and The /g)) bad.push(`${path}: ${sentenceAt(text, m.index + 1 + t.index)}`);
    }
    expect(bad).toEqual([]);
    expect([...pages.values()].some((t) => t.includes("Graves does “"))).toBe(true);
    expect([...pages.values()].some((t) => t.includes("the special police's pay"))).toBe(true);
  });

  it("each worked example's flags are said by their meanings, each a sentence, never an id", () => {
    const bad: string[] = [];
    for (const ex of source.examples) {
      const v = viewExample(noir, ex);
      const lines = [...v.setup, ...v.steps.flatMap((st) => (st.kind === "act" ? st.narration : st.sentences)), ...v.caption];
      for (const l of lines) {
        if (/\*\w+\*/.test(l)) bad.push(`${ex.id}: an id: ${l}`);
        for (const m of l.matchAll(/Flags? set: ([^.]+(?:\.[^.]+)*?)\.(?: |$)/g)) {
          for (const f of flags) if (m[1]!.includes(noStop(f.meaning)) && !aSentence(f)) bad.push(`${ex.id} (${f.id}): ${m[0]}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it("the flags page heads each flag by its name or what it records, never its id, and says its meaning once, as a sentence", () => {
    const html = files.get("flags.html")!;
    const bad: string[] = [];
    for (const f of flags) {
      const at = html.indexOf(`<dt id="flag-${f.id.replace(/_/g, "-")}">`);
      const entry = at === -1 ? null : /<dt id="flag-[^"]*">(.*?)<\/dt><dd>(.*?)<\/dd>/.exec(html.slice(at));
      if (entry === null) {
        bad.push(`${f.id}: no entry`);
        continue;
      }
      const [head, body] = [textOf(entry[1]!).trim(), textOf(entry[2]!).trim()];
      if (head === f.id || head.includes("_")) bad.push(`${f.id}: headed by its id`);
      if (head !== (f.name ?? f.meaning)) bad.push(`${f.id}: headed "${head}"`);
      if ((`${head} ${body}`.split(f.meaning).length - 1) !== 1 || !aSentence(f)) bad.push(`${f.id}: says "${head}: ${body}"`);
    }
    expect(bad).toEqual([]);
  });
});
