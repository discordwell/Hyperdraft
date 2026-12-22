// Joins the five sections' words (docs/yard/noir/words/sections/<section>.words.json) into the one table the builders
// apply (docs/yard/noir/words/words.json), writes WORDS.md (the totals, then the story's text in play order, old beside
// new), and checks both. Run from yard/:
//
//   node tools/words/join.ts           writes words.json and WORDS.md
//   node tools/words/join.ts --check   writes nothing; fails when a census row that is not rules text is in no section
//                                      or in two, the census shows neither an entry's old text nor its new, the
//                                      re-key step lists an entry for a person (rekey-plan.ts), a new string holds a word
//                                      VOICE.md bans or more words than its kind's screen holds (voice.ts), a line of
//                                      first-run.new.md is in no entry, or words.json or
//                                      WORDS.md differs from what it would write
//
// The totals count the census's own walk of the owner's run (route.ts) the way census.md counts it, before and after:
// each string the walk shows is replaced by its entry's new string, or dropped when the entry cuts it.

import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { noir, noirStory } from "../../packages/content-noir/src/index.ts";
import { walkClient } from "./client.ts";
import { walkContent, walkNames, walkWiki } from "./content.ts";
import { pictures } from "./pictures.ts";
import { walkPlan } from "./plan.ts";
import { planRekey } from "./rekey-plan.ts";
import type { Class, Screen, Shown } from "./route.ts";
import { firstRun } from "./route.ts";
import type { Kind, Row } from "./rows.ts";
import { Rows, wordCount } from "./rows.ts";
import { faults } from "./voice.ts";

type Section = "seams" | "act1" | "act2" | "act3" | "chrome";
/** The sections in the order a run first meets them; chrome's names and buttons stand on every screen. */
const SECTIONS: readonly Section[] = ["seams", "act1", "act2", "act3", "chrome"];
/** A section entry: a census row's new text, or a string a screen needs that the census does not hold (`new:` keys). */
type Entry = { readonly key: string; readonly old: string | null; readonly new: string | null; readonly why: string };
type Joined = Entry & { readonly section: Section };
type Placed = { readonly key: string; readonly stretch: string; readonly met: number | null };

const yard = resolve(fileURLToPath(new URL(".", import.meta.url)), "../..");
const out = join(yard, "../docs/yard/noir/words");
const dir = join(out, "sections");
const UNWRITTEN: ReadonlySet<Kind> = new Set(["rules", "glossary"]);

const census: readonly Row[] = (JSON.parse(readFileSync(join(out, "census.json"), "utf8")) as { rows: Row[] }).rows;
const byKey = new Map(census.map((r) => [r.key, r]));

function readSection(s: Section): readonly Entry[] {
  const parsed = JSON.parse(readFileSync(join(dir, `${s}.words.json`), "utf8")) as Entry[] | { entries: Entry[] };
  return Array.isArray(parsed) ? parsed : parsed.entries;
}
const sections = new Map(SECTIONS.map((s) => [s, readSection(s)]));
const keysOf = (s: Section): readonly Placed[] => (JSON.parse(readFileSync(join(dir, `${s}.keys.json`), "utf8")) as { keys: Placed[] }).keys;

// ------------------------------------------------------------------------------------------------ The joined table

const problems: string[] = [];
const seen = new Map<string, Section>();
for (const [s, entries] of sections)
  for (const e of entries) {
    const was = seen.get(e.key);
    if (was !== undefined) problems.push(`${e.key}: in ${was} and in ${s}`);
    seen.set(e.key, s);
    if (e.key.startsWith("new:")) {
      if (e.old !== null) problems.push(`${e.key} (${s}): a new string has an old text`);
      continue;
    }
    // Once the builders apply the table (BUILD-WORDS.md W1) and the census is made again, a row shows its new text, a
    // cut row is gone, and a string that moved (a plan line built, a new string set in code) has a key of its own: its
    // entry takes that key, or this fails.
    const row = byKey.get(e.key);
    if (row === undefined) {
      if (e.new !== null) problems.push(`${e.key} (${s}): no such census row`);
    } else if (UNWRITTEN.has(row.kind)) problems.push(`${e.key} (${s}): rules text is in no section`);
    else if (e.old !== row.text && e.new !== row.text) problems.push(`${e.key} (${s}): the census shows neither its old text nor its new`);
  }
for (const r of census) if (!UNWRITTEN.has(r.kind) && !seen.has(r.key)) problems.push(`${r.key}: in no section`);
// What the re-key step lists for a person is a problem here too, the entries the lines above pass among them (check A2:
// on the merge with yard-story, seven cuts of set-words.ts's painted words whose keys were gone, their strings standing
// at keys no entry held, passed as done; and a settled entry a copy may hold, or a plan line built in other words).
for (const l of planRekey(census, [...sections].flatMap(([section, es]) => es.map((e) => ({ ...e, section })))).listed)
  if (!problems.some((p) => p.startsWith(`${l.key} (`))) problems.push(`${l.key} (${l.section}): ${l.why} (rekey.ts lists it)`);

/** The `## ` blocks of a read-through, each with the strings it shows (quoted lines and words painted outside a cut list). */
function blocks(section: Section): { readonly heading: string; readonly shown: ReadonlySet<string> }[] {
  const text = readFileSync(join(dir, `${section}.read.md`), "utf8");
  return text.split(/\n(?=## )/).map((b) => {
    const shown = new Set<string>();
    for (const l of b.split("\n")) if (l.startsWith("> ")) shown.add(l.slice(2));
    for (const m of b.replace(/\[(?:Cut|Not shown): [^\]]*\]/g, "").matchAll(/«([^»]+)»/g)) shown.add(m[1]!);
    return { heading: b.split("\n")[0] ?? "", shown };
  });
}

/** Where a new string stands: beside the first census row of its section that its read-through shows on the same
 *  screen, or on the nearest screen before it that shows one (a painted panel shows no row of its own). */
function anchors(section: Section): ReadonlyMap<string, string> {
  const entries = sections.get(section)!;
  const rows = entries.filter((r) => !r.key.startsWith("new:") && r.new !== null);
  const bs = blocks(section);
  const shownRow = bs.map((b) => rows.find((r) => b.shown.has(r.new!)));
  const out = new Map<string, string>();
  for (const e of entries) {
    if (!e.key.startsWith("new:") || e.new === null) continue;
    const i = bs.findIndex((x) => x.shown.has(e.new!));
    if (i < 0) continue;
    const near = shownRow.slice(0, i + 1).reverse().find((r) => r !== undefined) ?? shownRow.slice(i).find((r) => r !== undefined);
    if (near !== undefined) out.set(e.key, near.key);
  }
  return out;
}
const anchorOf = new Map(SECTIONS.flatMap((s) => [...anchors(s)]));

/** Census order, each new string after the row it stands beside (or at the end of its section's rows). */
function joined(): Joined[] {
  const after = new Map<string, Joined[]>();
  const loose: Joined[] = [];
  for (const [s, entries] of sections)
    for (const e of entries) {
      if (!e.key.startsWith("new:")) continue;
      const j = { key: e.key, old: e.old, new: e.new, why: e.why, section: s };
      const a = anchorOf.get(e.key);
      if (a === undefined) loose.push(j);
      else after.set(a, [...(after.get(a) ?? []), j]);
    }
  const entryOf = new Map([...sections].flatMap(([s, es]) => es.map((e) => [e.key, { key: e.key, old: e.old, new: e.new, why: e.why, section: s }] as const)));
  const rows = census.filter((r) => !UNWRITTEN.has(r.kind)).flatMap((r) => {
    const e = entryOf.get(r.key);
    return e === undefined ? [] : [e, ...(after.get(r.key) ?? [])];
  });
  return [...rows, ...loose];
}
const table = joined();

// ------------------------------------------------------------------------------------------------ Words VOICE.md bans

/** The act a string stands in: its census row's, or a new string's section (the seams' by the panel its key names). */
function actOf(e: Joined): 1 | 2 | 3 | 4 | null {
  const row = byKey.get(e.key);
  if (row !== undefined) return row.act;
  if (e.section === "act1" || /^new:(intro|act1)/.test(e.key)) return 1;
  if (e.section === "act2" || /^new:act2/.test(e.key)) return 2;
  if (e.section === "act3" || /^new:act3/.test(e.key)) return 3;
  return null;
}

// The banned words and each kind's budget are voice.ts's, where voice.test.ts plants a fault in each (checker,
// 2026-12-09: a "Rule 7", a "ruling 18", a "W12" and a 60-word lead card had passed).
for (const e of table) {
  if (e.new === null) continue;
  for (const f of faults({ key: e.key, text: e.new, act: actOf(e), kind: byKey.get(e.key)?.kind ?? null })) problems.push(`${e.key} (${e.section}): ${f}`);
}

// ---------------------------------------------------------------------------------- first-run.new.md, one source

/** Every string first-run.new.md shows is an entry's new text (a card line is its name and type; the line under it is
 *  rules text, as is a relic's line on a screen of relics; a bare number is the calendar's). */
function firstRunLines(): void {
  const news = new Set(table.flatMap((e) => (e.new === null ? [] : [e.new])));
  // A template's line, each value the game fills in one word ("ACT {ORDINAL[c.act] ?? c.act}" shows ACT ONE), so a
  // template such as "the {name}" does not hold every line that starts with "the".
  const templates = table.flatMap((e) =>
    e.new === null || !/\{[^{}]+\}/.test(e.new) ? [] : [new RegExp(`^${e.new.split(/\{[^{}]*\}/).map((p) => p.replace(/[.*+?^$()|[\]\\]/g, "\\$&")).join("\\S+")}$`)],
  );
  const held = (l: string) => news.has(l) || templates.some((t) => t.test(l));
  const md = readFileSync(join(out, "first-run.new.md"), "utf8");
  for (const screen of md.split(/\n(?=## )/).slice(1)) {
    const heading = screen.split("\n")[0]!;
    const relics = /^\*Relics to choose from/m.test(screen);
    const lines = screen.split("\n").filter((l) => l.startsWith("> ")).map((l) => l.slice(2));
    lines.forEach((l, i) => {
      const before = lines[i - 1] ?? "";
      const card = / · (ATTACK|SKILL|HABIT|JUNK|POWER|CURSE)$/;
      if (card.test(before) || (relics && news.has(before))) return; // rules text, in no section
      const name = l.replace(card, "");
      if (held(l) || (card.test(l) && held(name)) || /^\d+$/.test(l)) return;
      problems.push(`first-run.new.md ${heading}: «${l}» is no entry's new text`);
    });
  }
}
firstRunLines();

// ---------------------------------------------------------------------------------------------- The totals

/** The census's walk of the owner's run (census.ts makes the same). */
async function walk(): Promise<{ readonly screens: readonly Screen[]; readonly ten: number; readonly act1: number }> {
  const storyMd = join(yard, "../docs/yard/noir/story-v3/STORY.md");
  const pics = pictures(storyMd, join(yard, "../docs/yard/noir/story-v3/art-list.md"));
  const ctx = { rows: new Rows(), game: noir, story: noirStory, pics };
  await walkClient(ctx.rows, yard);
  walkContent(ctx);
  const names = { ...ctx, rows: new Rows() };
  walkNames(names);
  walkPlan(ctx.rows, storyMd, pics, names.rows.all);
  walkNames(ctx);
  walkWiki(ctx);
  const run = firstRun(noir, noirStory, ctx.rows.all, pics);
  return { screens: run.screens, ten: run.tenMinutes, act1: run.act1 };
}

/** Labels the walk computes, with no census row: what each becomes (null: cut, as the sections cut their rows). */
function label(text: string): string | null {
  if (/^ACT \d( |$)/.test(text)) return null; // the run bar's act and its name (chrome: no act on the run bar)
  if (/^SEED \d+$/.test(text)) return null; // the seams' cut
  if (/'s take$|: the take$/.test(text)) return null; // the reward's heading: the elite's portrait heads the receipt
  if (/^(HARROW, 1931 · )?DAY \d+( · .*)?$/.test(text)) return null; // the case card's kicker: no case card
  const of = /^(\d+) OF 12$/.exec(text);
  if (of !== null) return of[1]!; // the calendar's number, the strip of squares carries the rest
  return text;
}

/** New strings the owner's route shows, placed on the screen that shows their neighbour (first-run.new.md). */
const ON_ROUTE: readonly { readonly key: string; readonly beside: string; readonly cls: Class | "painted" }[] = [
  { key: "new:intro-panel-4:date", beside: "noirStory.intro[3].line", cls: "painted" },
  { key: "new:intro-panel-4:her-mark", beside: "noirStory.intro[3].line", cls: "painted" },
  { key: "new:intro-panel-4:augie", beside: "noirStory.intro[3].line", cls: "story" },
  { key: "new:office-arrival-sal:card-printed", beside: "noirStory.leads[a1_9_big_sal].arrives[0]", cls: "painted" },
  { key: "new:office-arrival-sal:card-pencilled", beside: "noirStory.leads[a1_9_big_sal].arrives[0]", cls: "painted" },
  { key: "new:office-arrival-paper:masthead", beside: "noirStory.leads[a1_10_twelve_dollars_and_a_watch].arrives[0]", cls: "painted" },
  { key: "new:sal-close:ledger-head", beside: "noirStory.cases[big_sals_back_office].cracked[0]", cls: "painted" },
  { key: "new:sal-close:ledger-row", beside: "noirStory.cases[big_sals_back_office].cracked[0]", cls: "painted" },
  { key: "new:school-close:stanley", beside: "noirStory.cases[the_school_on_cable_street].cracked[0]", cls: "story" },
];

type Counted = { readonly text: string; readonly cls: Class | "painted" };
type Shot = { readonly title: string; readonly words: readonly Counted[] };

/** The walk as the new words show it: each keyed string replaced or cut, the case cards and the walks home after a day
 *  in the office gone (first-run.new.md), the case's name over the fight's first frame where a case card held it. */
function after(screens: readonly Screen[]): Shot[] {
  const entry = new Map(table.map((e) => [e.key, e]));
  const placed = new Map<string, Counted[]>();
  for (const p of ON_ROUTE) {
    const e = entry.get(p.key);
    if (e?.new != null) placed.set(p.beside, [...(placed.get(p.beside) ?? []), { text: e.new, cls: p.cls }]);
  }
  const shots: Shot[] = [];
  let carry: Counted[] = [];
  screens.forEach((s, i) => {
    const words: Counted[] = [...carry];
    carry = [];
    for (const w of s.words) {
      for (const n of w.key === undefined ? [] : (placed.get(w.key) ?? [])) words.push(n);
      const now = changed(w, entry);
      if (now !== null) words.push({ text: now, cls: w.cls });
    }
    const prev = screens[i - 1]?.title ?? "";
    // A walk home after a day in the office (its close follows Study, Rest or the shop) is not shown.
    const gone = s.title.startsWith("The case card") || (s.title === "The walk home" && prev === "The close" && /^(Study|Rest|The Fence|The shop)/.test(screens[i - 2]?.title ?? ""));
    if (gone) carry = words.filter((w) => w.cls === "name"); // the case's name lies over the fight's first frame
    else shots.push({ title: s.title, words });
  });
  return shots;
}

/** A shown string's new text: its entry's (a card's name keeps its type after it), a computed label's, or null if cut. */
function changed(w: Shown, entry: ReadonlyMap<string, Joined>): string | null {
  if (w.key === undefined) return w.cls === "rules" ? w.text : label(w.text);
  const e = entry.get(w.key);
  if (e === undefined) return w.text; // rules text keeps its words
  if (e.new === null) return null;
  if (w.text === e.old || e.new === e.old) return w.text === e.old ? e.new : w.text;
  const type = / · [A-Z]+$/.exec(w.text);
  if (type !== null && w.text === `${e.old}${type[0]}`) return `${e.new}${type[0]}`;
  return e.new; // a template the walk filled in: its new wording
}

const CLASSES: readonly (Class | "painted")[] = ["story", "screen", "name", "rules", "note", "painted"];
const CLASS_WORDS: Readonly<Record<Class | "painted", string>> = {
  story: "story (narration and speech)",
  screen: "the screen's own words (buttons, headings, labels, notices)",
  name: "names (cases, leads, steps, enemies, cards, places)",
  rules: "card and relic text",
  note: "pencil notes (once a profile)",
  painted: "painted into a picture (a sign, a page, a ledger row)",
};

function tally(shots: readonly Shot[]): { by: Record<string, number>; total: number; strings: number; shown: number; screens: number; silent: number } {
  const seenText = new Set<string>();
  const by: Record<string, number> = Object.fromEntries(CLASSES.map((c) => [c, 0]));
  let shown = 0;
  for (const s of shots)
    for (const w of s.words) {
      shown += wordCount(w.text);
      const k = `${w.cls}\u0000${w.text}`;
      if (seenText.has(k)) continue;
      seenText.add(k);
      by[w.cls]! += wordCount(w.text);
    }
  return { by, total: Object.values(by).reduce((a, b) => a + b, 0), strings: seenText.size, shown, screens: shots.length, silent: shots.filter((s) => s.words.length === 0).length };
}

async function totals(): Promise<string> {
  const w = await walk();
  const before: Shot[] = w.screens.map((s) => ({ title: s.title, words: s.words.map((x) => ({ text: x.text, cls: x.cls })) }));
  const now = after(w.screens);
  // Where each part ends, after: the screens up to the first ten minutes' and Act 1's last, less those gone.
  const cut = (shots: readonly Shot[], end: number) => shots.slice(0, end);
  const endAfter = (end: number) => after(w.screens.slice(0, end + 1)).length;
  const parts = [
    { name: "First ten minutes", b: cut(before, w.ten + 1), a: cut(now, endAfter(w.ten)) },
    { name: "Act 1", b: cut(before, w.act1 + 1), a: cut(now, endAfter(w.act1)) },
    { name: "A whole won run", b: before, a: now },
  ].map((p) => ({ name: p.name, b: tally(p.b), a: tally(p.a) }));
  const head = `| | ${parts.map((p) => `${p.name}: before | after`).join(" | ")} |`;
  const rule = `|---|${parts.map(() => "---:|---:").join("|")}|`;
  const row = (label: string, f: (t: ReturnType<typeof tally>) => number | string) => `| ${label} | ${parts.map((p) => `${f(p.b)} | ${f(p.a)}`).join(" | ")} |`;
  // The independent check's recount (check.md, step 5): the walk is the built Acts 2 and 3, so the whole run's "after"
  // misses the plan's words there. Its estimates are fixed here; the walk's own numbers are this table's.
  const whole = parts[2]!.a.by;
  const floor = `The whole run's "after" walks Acts 2 and 3 as built, so it is a floor for the game the plan builds, not its count (\`check.md\`, step 5). It leaves out the seam panels' spoken lines (51 words), the plan's fight lines in Acts 2 and 3 (about 150) and every word painted after Act 1 (about 165). The plan's story is nearer 1,200 words than ${whole["story"]!.toLocaleString("en-US")}, and its painted words nearer 200 than ${whole["painted"]}. The first ten minutes and Act 1 are honest: the owner's route, as \`first-run.new.md\` shows it.`;
  return [
    head,
    rule,
    ...CLASSES.map((c) => row(CLASS_WORDS[c], (t) => t.by[c]!)),
    row("**Words, each string once**", (t) => `**${t.total}**`),
    row("Distinct strings", (t) => t.strings),
    row("Words as shown, repeats included", (t) => t.shown),
    row("Screens", (t) => t.screens),
    row("Screens with no words", (t) => t.silent),
    "",
    floor,
  ].join("\n");
}

// ---------------------------------------------------------------------------------------------- WORDS.md

const STORY_SECTIONS: readonly Section[] = ["seams", "act1", "act2", "act3"];

/** The walk's stretches in the order a run meets them. */
function rank(stretch: string): number {
  const fixed = ["Before the run", "The run's opening"];
  if (fixed.includes(stretch)) return fixed.indexOf(stretch);
  const day = /^Act (\d), day (\d+)$/.exec(stretch);
  if (day !== null) return Number(day[1]) * 100 + Number(day[2]);
  const off = /^Act (\d), not on the walk$/.exec(stretch);
  if (off !== null) return Number(off[1]) * 100 + 50;
  const between = /^Between Acts (\d) and \d$/.exec(stretch);
  if (between !== null) return Number(between[1]) * 100 + 60;
  return { "The ending": 400, "After the run": 410, "Anywhere, not on the walk": 420 }[stretch] ?? 430;
}

/** Words by the census's rule: a template's code in braces is one word (the census counts a kept row as it did). */
function words(e: Joined): number {
  const row = byKey.get(e.key);
  if (e.new === null) return 0;
  if (row !== undefined && e.new === e.old) return row.words;
  let s = e.new;
  for (let last = ""; last !== s; ) [last, s] = [s, s.replace(/\{[^{}]*\}/g, " X ")];
  return wordCount(s);
}

function counts(es: readonly Joined[]): { kept: number; rewritten: number; cut: number; added: number; before: number; after: number } {
  const rows = es.filter((e) => !e.key.startsWith("new:"));
  return {
    kept: rows.filter((e) => e.new !== null && e.new === e.old).length,
    rewritten: rows.filter((e) => e.new !== null && e.new !== e.old).length,
    cut: rows.filter((e) => e.new === null).length,
    added: es.filter((e) => e.key.startsWith("new:") && e.new !== null).length,
    before: rows.reduce((n, e) => n + (byKey.get(e.key)?.words ?? 0), 0),
    after: es.reduce((n, e) => n + words(e), 0),
  };
}

const cell = (s: string | null): string => (s === null ? "" : s.replace(/\|/g, "\\|").replace(/\n/g, " "));

/** The case or lead a row belongs to, by its name as the game now shows it; else the census's "when". */
function groupOf(row: Row): string {
  const name = (key: string) => {
    const e = table.find((x) => x.key === key);
    return e === undefined ? undefined : (e.new ?? e.old ?? undefined);
  };
  const c = /^(?:content|noirStory)\.cases\[([^\]]+)\]/.exec(row.key);
  const l = /^(?:content\.leads|noirStory\.leads|leadHooks)\[([^\]]+)\]/.exec(row.key);
  return (c !== null ? name(`content.cases[${c[1]}].name`) : l !== null ? name(`content.leads[${l[1]}].title`) : undefined) ?? row.when.split(":")[0]!.trim();
}

function storyText(): string {
  const placed = STORY_SECTIONS.flatMap((s) => keysOf(s).map((k, i) => ({ ...k, section: s, i })));
  const ix = new Map(census.map((r, i) => [r.key, i]));
  placed.sort((a, b) => rank(a.stretch) - rank(b.stretch) || (a.met ?? 1e9) - (b.met ?? 1e9) || ix.get(a.key)! - ix.get(b.key)!);
  const entry = new Map(table.map((e) => [e.key, e]));
  const news = new Map<string, Joined[]>();
  for (const e of table) {
    const a = anchorOf.get(e.key);
    if (a !== undefined) news.set(a, [...(news.get(a) ?? []), e]);
  }
  const out: string[] = [];
  let stretch = "";
  let group = "";
  const line = (e: Joined) => {
    const row = byKey.get(e.key);
    const what = row === undefined ? "new" : row.kind;
    return `| ${what} | ${cell(e.old)} | ${e.new === null ? "*cut*" : e.new === e.old ? "*kept*" : cell(e.new)} |`;
  };
  for (const p of placed) {
    const e = entry.get(p.key);
    const row = byKey.get(p.key);
    if (e === undefined || row === undefined) continue;
    if (p.stretch !== stretch) {
      stretch = p.stretch;
      group = "";
      out.push(`\n## ${stretch}`);
    }
    const g = groupOf(row);
    if (g !== group) {
      group = g;
      out.push(`\n### ${g}\n\n| | Before | After |\n|---|---|---|`);
    }
    out.push(line(e));
    for (const n of news.get(p.key) ?? []) out.push(line(n));
  }
  // A new string a section added and then cut shows nowhere, so it is not listed.
  const loose = table.filter((e) => e.key.startsWith("new:") && e.new !== null && STORY_SECTIONS.includes(e.section) && !anchorOf.has(e.key));
  if (loose.length > 0) out.push(`\n## New strings with no row beside them\n\n| | Before | After |\n|---|---|---|`, ...loose.map((e) => `| ${e.section} | | ${e.new === null ? "*cut*" : cell(e.new)} |`));
  return out.join("\n");
}

async function wordsMd(): Promise<string> {
  const all = counts(table);
  const bySection = SECTIONS.map((s) => ({ s, c: counts(table.filter((e) => e.section === s)) }));
  return `# Her Mark's words, before and after

Every string a player of Her Mark reads, rewritten under \`VOICE.md\` (\`docs/yard/harness/WORDS.md\` is the standard), joined from the five sections into \`words.json\`, the one table the builders apply (\`BUILD-WORDS.md\`). Made by \`yard/tools/words/join.ts\`; run \`node tools/words/join.ts\` from \`yard/\` after a section changes (\`--check\` says whether this page and \`words.json\` are current). Where each fact the story needs now reaches a player is \`facts.md\`.

## Totals

### What one run reads

The run is the census's: the owner's run r-a7cea61f on Hard, its first ten minutes and Act 1 as he played them, then the census's walk to a win (\`census.md\`, "What one run reads"). Counted the way \`census.md\` counts: every string shown at rest on each screen, each distinct string once; tooltips and screen-reader labels are left out. "After" is the same walk with each string replaced by its new text, or gone when it is cut, the case cards and the walks home after a day in the office gone (\`first-run.new.md\`), and the new strings the owner's route shows (Augie's line and the note's foot on intro panel 4, Sal's card and ledger page, the paper's masthead, Stanley's line) on their screens. Acts 2 and 3 on this walk are the built cases with their new words; the plan's new cases (Down Number Nine, the Last Rally's and Sluice Gate Nine's new lines) are in the acts' own read-throughs and in the word counts below, not on this walk. Words painted into a picture are a line of their own.

${await totals()}

### Strings and words, by section

Every row of the census that is not rules text is in exactly one section; "new" are strings a screen needs that the census did not hold (painted words, lines moved to a new speaker). Words by the census's rule, each row once.

| Section | Kept | Rewritten | Cut | New | Words before | Words after |
|---|---:|---:|---:|---:|---:|---:|
${bySection.map(({ s, c }) => `| ${s} | ${c.kept} | ${c.rewritten} | ${c.cut} | ${c.added} | ${c.before} | ${c.after} |`).join("\n")}
| **All** | **${all.kept}** | **${all.rewritten}** | **${all.cut}** | **${all.added}** | **${all.before}** | **${all.after}** |

## The story, in play order

The rows of the four story sections (seams, act1, act2, act3), in the order the census's walk meets them, stretch by stretch, grouped by the case or screen they show on; chrome's buttons, notices, tooltips and names are in \`words.json\`. Each row says what kind of string it is, its words before, and its words after: *kept* when they stand, *cut* when they go (\`words.json\` says what carries each one now). A new string stands under the row its screen shows beside it. Acts 2 and 3 are in the census's order of the built cases; the plan's days are in \`sections/act2.read.md\` and \`sections/act3.read.md\`.
${storyText()}
`;
}

// ---------------------------------------------------------------------------------------------- Write or check

const wordsJson = `${JSON.stringify(
  {
    about:
      "Her Mark's words: every census row that is not rules text (key, old, new, why, section), in the census's order, and the new strings the screens need (keys new:...), each beside the row it stands with. new is null when the string is cut; why says what carries it. Joined from sections/<section>.words.json by yard/tools/words/join.ts; do not edit here: edit the section and run the tool.",
    counts: counts(table),
    entries: table,
  },
  null,
  1,
)}\n`;

const files: Readonly<Record<string, string>> = { "words.json": wordsJson, "WORDS.md": await wordsMd() };
if (process.argv.includes("--check")) {
  for (const [name, text] of Object.entries(files)) {
    let disk = "";
    try {
      disk = readFileSync(join(out, name), "utf8");
    } catch {}
    if (disk !== text) problems.push(`${name} differs from what the tool writes; run node tools/words/join.ts`);
  }
  if (problems.length > 0) {
    console.error(`words: ${problems.length} problems\n${problems.map((p) => `  ${p}`).join("\n")}`);
    process.exit(1);
  }
  console.log(`words: ${table.length} entries, every census row that is not rules text once, no banned word, first-run.new.md held; the files are current`);
} else {
  if (problems.length > 0) console.error(`words: ${problems.length} problems (written anyway)\n${problems.map((p) => `  ${p}`).join("\n")}`);
  for (const [name, text] of Object.entries(files)) writeFileSync(join(out, name), text);
  console.log(`words: ${table.length} entries written to ${join(out, "words.json")} and WORDS.md`);
}
