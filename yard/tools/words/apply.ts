// Applies Her Mark's words (docs/yard/noir/words/words.json) to the game by key: BUILD-WORDS.md W1. Run from yard/:
//
//   node tools/words/apply.ts                  writes each entry's new text where its key's string stands (the content,
//                                              the client, the recording notice), removes a cut string where its type
//                                              lets it go, rewrites the bible's say(...) lines and the tests that quote
//                                              a changed line, and prints what it did and what it could not
//   node tools/words/apply.ts --check          writes nothing; fails when a key's text is neither its entry's new text
//                                              nor waiting (a cut that the unit which stops showing it removes, or a
//                                              string every game shares)
//   --report <file>                            also writes the lists as markdown
//
// Run twice, the second run changes nothing. A key whose text is neither its entry's old nor its new (a branch that
// landed first moved or reworded it) is reported with what it shows now and where its old text went, never applied.
//
// A content key is found by a probe: the content is copied to a temporary folder with each candidate string tagged,
// the census's own walk runs there (apply-probe.ts), and the tag on each key's text names the literal it came from,
// through constants and helpers alike. A key whose text is made from several literals, or from none, is listed.

import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { noir, noirStory } from "../../packages/content-noir/src/index.ts";
import type { Edit, Node } from "./apply-source.ts";
import { applyEdits, attributeSource, constantOf, edges, freeNames, jsxSource, namesNear, parts, pathAround, pathTo, propName, readAs, referencesTo, removeItems, sharesBlock, splitSource, stringNodes, stringSource, templateSource } from "./apply-source.ts";
import { clientStrings, parser } from "./client.ts";
import { walkContent, walkNames, walkWiki } from "./content.ts";
import { scopeOf } from "./rekey-plan.ts";
import type { Kind } from "./rows.ts";
import { Rows } from "./rows.ts";

const here = dirname(fileURLToPath(import.meta.url));
const yard = resolve(here, "../..");
const wordsDir = join(yard, "../docs/yard/noir/words");
const CONTENT = "packages/content-noir/src";
const BIBLE = "games/four-dollars/bible/story.ts";
/** The tests W1 keeps quoting the same lines: the content's, the client's, its browser runs and the text game's. */
const TESTS = ["packages/content-noir/test", "packages/client/test", "packages/client/e2e", "packages/protocol/test"];
/** Strings every game reads (the engine's labels, the protocol's log): the anchor and delve would change with them. */
const SHARED = /^yard\/packages\/(core\/|protocol\/src\/narrate\.ts)/;
/** A literal that reads like a code word is never tagged: a tag on "fence" would break the lookups that use it. */
const CODE_WORD = /^[a-z][a-z0-9_-]*$/;

type Entry = { readonly key: string; readonly old: string | null; readonly new: string | null; readonly why: string; readonly section: string };

// ------------------------------------------------------------------------------------------------ What a cut does

type Cut = { readonly waits: string; readonly what: string } | { readonly how: "element" | "line" | "deleteProp" | "nullProp"; readonly prop?: string };

/**
 * A content cut by its key: removed where its type lets it go, else waiting on the unit that stops showing it
 * (BUILD-WORDS.md W1: "a required field the screens no longer show ... is removed by the interface unit"). Order
 * matters: the first match wins.
 */
const CUTS: readonly (readonly [RegExp, Cut])[] = [
  [/^noirStory\.cases\[[^\]]+\]\.opening(By\[[^\]]+\])?\[\d+\]$/, { waits: "W3", what: "a case card's opening (no case card)" }],
  [/^noirStory\.acts\[\d\]\.call\.words\[\d+\]$/, { waits: "W3", what: "an act's call (no case card, no office on day 1)" }],
  [/^noirStory\.(black|intro\[\d+\]\.line)$/, { waits: "W3", what: "the prologue's black line and an intro panel's line (Prologue.tsx shows one under every panel)" }],
  [/^content\.acts\[\d+\]\.name$/, { waits: "W3", what: "an act's name (the act card and the run bar show it)" }],
  [/^noirStory\.(leads\[[^\]]+\]\.((what|arrives|soured)\[\d+\]|add\[\d+\]\.then)|channels\[[^\]]+\]\.joint\[\d\])$/, { waits: "W4", what: "an office passage (arrivals become pictures)" }],
  [/^noirStory\.acts\[\d\]\.caption$/, { waits: "W4", what: "the office's caption" }],
  [/^noirStory\.acts\[\d\]\.days\[\d+\]\.words\[\d+\]$/, { waits: "W4", what: "a day's office passage (R8; the office's pictures carry it)" }],
  [/^content\.leads\[[^\]]+\]\.text$/, { waits: "W5", what: "a lead card's back and its Casebook text (the card has no back)" }],
  [/^noirStory\.(cases|daysOff)\[[^\]]+\]\.hands$/, { waits: "W6", what: "the joint before a handed-on lead (tell.ts hands a lead on only when it is there)" }],
  [/\.cast\.(name|fallback|choices\[\d+\]\.name)$/, { waits: "W7", what: "a cast name (a step or a line finds its enemy by it; the plate shows the kind's name)" }],
  [/^noirCity\.districts\[[^\]]+\]\.tag$/, { waits: "W8", what: "a district page's tag" }],
  // An add's flag is read only there: taking it out would leave its flag with no reader (lint 6), and the close's
  // picture shows the found thing by that flag (W6).
  [/^noirStory\.cases\[[^\]]+\]\.add\[\d+\]\.then$/, { waits: "W6", what: "a line added to a close by a flag (its flag's only reader; the close's picture shows the thing)" }],
  [
    /^content\.(cases\[[^\]]+\]\.(name|scene\.name|scene\.pattern\.actions\[[^\]]+\]\.name|beats\[\d+\]\.steps\[[^\]]+\]\.name|optional\.name|rival\.name)|enemies\[[^\]]+\]\.(name|pattern\.actions\[[^\]]+\]\.name)|people\[[^\]]+\]\.name|flags\[[^\]]+\]\.meaning|leads\[[^\]]+\]\.(title|cold\.says))$/,
    { waits: "story", what: "the name of a thing the plan takes out of the game or the case (yard-story builds it)" },
  ],
  [/^noirStory\.cases\[[^\]]+\]\.(cracked|passed|swap\[\d+\]\.then\.(cracked|passed))\[\d+\]$/, { how: "element" }],
  [/^noirStory\.daysOff\[[^\]]+\]\.(line|lineWhen\[\d+\]\.then)\[\d+\]$/, { how: "element" }],
  [/^noirStory\.acts\[\d\]\.beat\[\d+\]$/, { how: "element" }],
  [/^wiki\..*\[\d+\]$/, { how: "element" }],
  // A cutscene's line (rule 186; yard-story builds the closings and openings): the line goes from its panel's list, or
  // its panel says nothing (EndingSays may be null).
  [/^content\.acts\[\d+\]\.(closing|opening|ending)\[\d+\]\[\d+\]\.says\[\d+\]\.says$/, { how: "line" }],
  [/^content\.cases\[[^\]]+\]\.opening\.says$/, { how: "nullProp", prop: "opening" }],
  [/^noirCity\.districts\[[^\]]+\]\.owner$/, { how: "nullProp", prop: "owner" }],
  [/^content\.cases\[[^\]]+\]\.beats\[\d+\]\.line\.says$/, { how: "deleteProp", prop: "line" }],
  [/^content\.cases\[[^\]]+\]\.told$/, { how: "deleteProp", prop: "told" }],
  [/^content\.acts\[\d+\]\.card\.line$/, { how: "deleteProp", prop: "card" }],
  [/^(leadHooks|noirStory\.acts\[\d\]\.hazed)\[[^\]]+\]$/, { how: "deleteProp" }],
];

/** The unit that owns a client file's screen, for a cut the client cannot simply drop (its files lists, BUILD-WORDS.md). */
const CLIENT_UNITS: readonly (readonly [RegExp, string])[] = [
  [/run\/(CaseCard|ActCard)\.tsx$|run\/hub\/Prologue\.tsx$|encounter\/EncounterScreen\.tsx$/, "W3"],
  [/run\/hub\/(Office|Hub|Close|dayoff)\.tsx$/, "W4"],
  [/run\/(LeadCard|Calendar)\.tsx$/, "W5"],
  [/run\/Reward\.tsx$/, "W6"],
  [/client\/src\/encounter\/|shared\/theme\/symbols\.ts$/, "W7"],
  [/run\/hub\/(CityMap|District)\.tsx$/, "W8"],
  [/run\/(NewRun|Title|Over|Room9)\.tsx$|shared\/ui\/RunBar\.tsx$|run\/hub\/Margin\.tsx$/, "W10"],
  [/run\/(set-words\.ts|SetWords\.tsx)$/, "W11"],
];

// ------------------------------------------------------------------------------------------------ Outcomes

type Outcome =
  | { readonly kind: "kept" }
  | { readonly kind: "done" }
  | { readonly kind: "plan" }
  | { readonly kind: "new" }
  | { readonly kind: "rewritten"; readonly file: string }
  | { readonly kind: "removed"; readonly file: string }
  | { readonly kind: "waiting"; readonly on: string; readonly what: string }
  | { readonly kind: "shared" }
  | { readonly kind: "moved"; readonly now: string; readonly oldAt: readonly string[]; readonly newAt: readonly string[] }
  | { readonly kind: "gone"; readonly oldAt: readonly string[]; readonly newAt: readonly string[] }
  | { readonly kind: "unplaced"; readonly why: string };

type Lit = { readonly i: number; readonly file: string; readonly start: number; readonly end: number; readonly value: string };
type Reach = { readonly lit: Lit } | { readonly pieces: readonly Lit[] };

// ------------------------------------------------------------------------------------------------ Files

const read = (rel: string): string => readFileSync(join(yard, rel), "utf8");
function filesUnder(rel: string, ext: RegExp): string[] {
  const out: string[] = [];
  const walk = (d: string) => {
    for (const n of readdirSync(join(yard, d)).sort()) {
      const p = `${d}/${n}`;
      if (n === "node_modules") continue;
      if (statSync(join(yard, p)).isDirectory()) walk(p);
      else if (ext.test(n)) out.push(p);
    }
  };
  walk(rel);
  return out;
}

const parse = await parser(yard);
const astOf = new Map<string, Node>();
const ast = (rel: string): Node => {
  let a = astOf.get(rel);
  if (a === undefined) astOf.set(rel, (a = parse(read(rel), join(yard, rel)) as Node));
  return a;
};
const lineOf = (src: string, at: number): number => src.slice(0, at).split("\n").length;

// ------------------------------------------------------------------------------------------------ The game now

const entries: readonly Entry[] = (JSON.parse(readFileSync(join(wordsDir, "words.json"), "utf8")) as { entries: Entry[] }).entries;
const client = await clientStrings(yard);
const clientAt = new Map(client.map((c) => [c.key, c]));
const live = new Map<string, string>(client.map((c) => [c.key, c.f.text]));
{
  const ctx = { rows: new Rows(), game: noir, story: noirStory, pics: { of: () => null, person: (id: string) => id } };
  walkContent(ctx);
  walkNames(ctx);
  walkWiki(ctx);
  for (const r of ctx.rows.all) live.set(r.key, r.text);
}
const keysWith = new Map<string, string[]>();
for (const [k, t] of live) keysWith.set(t, [...(keysWith.get(t) ?? []), k]);

/** Where an entry's old and new texts stand in the game now: in the same file for a file key, anywhere for a path. */
function whereNow(e: Entry): { oldAt: string[]; newAt: string[] } {
  const file = /^(yard\/[^:]+):/.exec(e.key)?.[1];
  const near = (t: string | null) => (t === null ? [] : (keysWith.get(t) ?? []).filter((k) => k !== e.key && (file === undefined || k.startsWith(`${file}:`))));
  return { oldAt: near(e.old), newAt: e.new === e.old ? [] : near(e.new) };
}

const entryOf = new Map(entries.map((e) => [e.key, e]));
const short = (s: string, n = 70) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const outcome = new Map<string, Outcome>();
const todo: Entry[] = [];
for (const e of entries) {
  if (e.key.startsWith("plan:")) outcome.set(e.key, { kind: "plan" });
  else if (e.key.startsWith("new:")) outcome.set(e.key, { kind: "new" });
  else {
    const now = live.get(e.key);
    if (now === undefined) outcome.set(e.key, e.new === null ? { kind: "done" } : { kind: "gone", ...whereNow(e) });
    else if (now === e.new) outcome.set(e.key, { kind: e.new === e.old ? "kept" : "done" });
    else if (now !== e.old) outcome.set(e.key, { kind: "moved", now, ...whereNow(e) });
    else if (SHARED.test(e.key)) outcome.set(e.key, { kind: "shared" });
    else todo.push(e);
  }
}

// ------------------------------------------------------------------------------------------------ The content's probe

/** The census's walk of the content (apply-probe.ts) on a copy of it with these files' sources in place of their own:
 *  each key with its text and kind. */
function walkCopy(sources: ReadonlyMap<string, string>): [string, string, Kind][] {
  const dir = mkdtempSync(join(tmpdir(), "words-apply-"));
  try {
    const pkg = join(dir, "packages/content-noir");
    mkdirSync(pkg, { recursive: true });
    cpSync(join(yard, CONTENT), join(pkg, "src"), { recursive: true });
    cpSync(join(yard, "packages/content-noir/package.json"), join(pkg, "package.json"));
    symlinkSync(join(yard, "packages/content-noir/node_modules"), join(pkg, "node_modules"));
    symlinkSync(join(yard, "packages/core"), join(dir, "packages/core"));
    for (const [rel, text] of sources) writeFileSync(join(dir, rel), text);
    mkdirSync(join(dir, "tools/words"), { recursive: true });
    for (const f of ["apply-probe.ts", "content.ts", "rows.ts"]) cpSync(join(here, f), join(dir, "tools/words", f));
    const run = spawnSync(process.execPath, [join(dir, "tools/words/apply-probe.ts")], { encoding: "utf8", maxBuffer: 1 << 28 });
    if (run.status !== 0) throw new Error(`apply: the content's probe failed:\n${run.stderr}`);
    return JSON.parse(run.stdout) as [string, string, Kind][];
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Tags every candidate literal in a copy of the content, runs the census's walk there, and reads each key's tags. */
function probe(candidates: ReadonlySet<string>): { reach: Map<string, Reach>; tagged: Map<string, string>; kinds: Map<string, Kind>; lits: readonly Lit[] } {
  const lits: Lit[] = [];
  const sources = new Map<string, string>();
  for (const rel of filesUnder(CONTENT, /\.ts$/)) {
    const src = read(rel);
    const edits: Edit[] = [];
    for (const s of stringNodes(ast(rel))) {
      const v = s.value.trim();
      if (!candidates.has(v) || CODE_WORD.test(v)) continue;
      const lit: Lit = { i: lits.length, file: rel, start: s.node.start, end: s.node.end, value: s.value };
      lits.push(lit);
      edits.push({ start: lit.start, end: lit.end, text: JSON.stringify(`${s.value}⟦${lit.i}⟧`) });
    }
    if (edits.length > 0) sources.set(rel, applyEdits(src, edits));
  }
  const reach = new Map<string, Reach>();
  const tagged = new Map<string, string>();
  const kinds = new Map<string, Kind>();
  for (const [key, text, kind] of walkCopy(sources)) {
    tagged.set(key, text);
    kinds.set(key, kind);
    const tags = [...text.matchAll(/⟦(\d+)⟧/g)].map((m) => lits[Number(m[1])]!);
    if (tags.length === 0) continue;
    const bare = text.replace(/⟦\d+⟧/g, "").trim();
    reach.set(key, tags.length === 1 && bare === tags[0]!.value.trim() ? { lit: tags[0]! } : { pieces: tags });
  }
  return { reach, tagged, kinds, lits };
}

/** A noirWords key by its property path in words.ts (its strings are code words the probe does not tag). */
function wordsLiteral(key: string): Lit | null {
  const path = /^noirWords\.(.+)$/.exec(key)?.[1]?.split(".");
  if (path === undefined) return null;
  const rel = `${CONTENT}/words.ts`;
  let at: Node | undefined;
  const find = (n: Node): void => {
    if (at !== undefined) return;
    if (n.type === "VariableDeclarator" && (n["id"] as Node)["name"] === "noirWords") at = n["init"] as Node;
    for (const [k, v] of Object.entries(n)) if (k !== "parent" && v !== null && typeof v === "object") for (const c of Array.isArray(v) ? v : [v]) if (typeof (c as Node)?.type === "string") find(c as Node);
  };
  find(ast(rel));
  for (const name of path) {
    while (at !== undefined && (at.type === "TSAsExpression" || at.type === "TSSatisfiesExpression")) at = at["expression"] as Node;
    const p = at?.type === "ObjectExpression" ? (at["properties"] as Node[]).find((x) => propName(x) === name) : undefined;
    at = p?.["value"] as Node | undefined;
  }
  if (at?.type !== "Literal" || typeof at["value"] !== "string") return null;
  return { i: -1, file: rel, start: at.start, end: at.end, value: at["value"] as string };
}

// ------------------------------------------------------------------------------------------------ Planning the edits

/** Each file's edits; an edit made for one key carries it, so a check after planning can take that key's edit back. */
const edits = new Map<string, (Edit & { readonly key?: string })[]>();
const addEdit = (file: string, e: Edit & { readonly key?: string }) => edits.set(file, [...(edits.get(file) ?? []), e]);
/** Items to take out of a list (an array or an object), by the list node, with the keys that asked. */
const removals = new Map<string, { file: string; list: Node; items: Node[]; take: Map<number, string[]>; what: string }>();
function remove(file: string, list: Node, items: Node[], item: Node, key: string, what: string): void {
  const id = `${file}@${list.start}`;
  const r = removals.get(id) ?? { file, list, items, take: new Map<number, string[]>(), what };
  const i = items.indexOf(item);
  r.take.set(i, [...(r.take.get(i) ?? []), key]);
  removals.set(id, r);
}
const unplaced = (e: Entry, why: string) => outcome.set(e.key, { kind: "unplaced", why });
/** A case the story build takes out of the game: the table cuts its name, which waits on yard-story (CUTS). */
const leavesWithStory = (key: string): boolean => {
  const id = /^(?:content|noirStory)\.cases\[([^\]]+)\]/.exec(key)?.[1];
  return id !== undefined && key !== `content.cases[${id}].name` && entryOf.get(`content.cases[${id}].name`)?.new === null;
};
/** A cut its place does not let go: a line of a case the story build takes out waits with it; anything else is a person's. */
const cutUnplaced = (e: Entry, why: string) =>
  leavesWithStory(e.key) ? outcome.set(e.key, { kind: "waiting", on: "story", what: "a line of a case the story build takes out of the game, whose place does not let it go alone (it leaves with its case)" }) : unplaced(e, why);
const placeOf = (file: string, start: number) => `${file.replace(`${CONTENT}/`, "")}:${lineOf(read(file), start)}`;

const contentTodo = todo.filter((e) => !e.key.startsWith("yard/"));
const candidates = new Set(contentTodo.flatMap((e) => (e.old === null ? [] : [e.old.trim()])));
const { reach, tagged, kinds, lits } = probe(candidates);

/** What each edited literal becomes, with the keys that asked: a literal two keys reach is written once or not at all. */
const litWants = new Map<string, { lit: Lit; text: string; keys: string[] }>();

for (const e of contentTodo) {
  const cut = e.new === null ? CUTS.find(([re]) => re.test(e.key))?.[1] : undefined;
  if (cut !== undefined && "waits" in cut) {
    outcome.set(e.key, { kind: "waiting", on: cut.waits, what: cut.what });
    continue;
  }
  if (e.new === null && cut === undefined) {
    unplaced(e, "a cut no rule says how to remove");
    continue;
  }
  const r = reach.get(e.key);
  const lit = r !== undefined && "lit" in r ? r.lit : r === undefined ? wordsLiteral(e.key) : null;
  if (lit === null) {
    const files = r !== undefined && "pieces" in r ? [...new Set(r.pieces.map((p) => `${p.file.replace(`${CONTENT}/`, "")}:${lineOf(read(p.file), p.start)}`))] : [];
    unplaced(e, files.length > 0 ? `its text is made from ${r !== undefined && "pieces" in r ? r.pieces.length : 0} strings in code (${files.join(", ")})` : "no one string literal in the content reads it (code makes the text)");
    continue;
  }
  if (e.new !== null) {
    const id = `${lit.file}@${lit.start}`;
    const w = litWants.get(id);
    if (w !== undefined && w.text !== e.new) {
      unplaced(e, `one string serves it and ${w.keys.join(", ")}, which the table words differently`);
      for (const k of w.keys) unplaced(entries.find((x) => x.key === k)!, `one string serves it and ${e.key}, which the table words differently`);
      litWants.delete(id);
      continue;
    }
    litWants.set(id, { lit, text: e.new, keys: [...(w?.keys ?? []), e.key] });
    continue;
  }
  // A cut the type lets go.
  const how = cut as Exclude<Cut, { waits: string }>;
  const path = pathTo(ast(lit.file), lit.start, lit.end);
  if (path === null) {
    unplaced(e, "the parser does not find the string the probe found");
    continue;
  }
  const up = (n: number) => path[path.length - 1 - n];
  if (how.how === "element") {
    if (up(1)?.type !== "ArrayExpression") cutUnplaced(e, `not an element of an array literal (${placeOf(lit.file, lit.start)}); a person takes the string out where it stands`);
    else remove(lit.file, up(1)!, up(1)!["elements"] as Node[], up(0)!, e.key, "element");
  } else if (how.how === "line") {
    // The line: the call or object nearest the string that stands in a list (a panel helper's arguments, an array), or
    // as the panel's whole `says`, which then says nothing.
    const li = path.findLastIndex((n, i) => i > 0 && i < path.length - 1 && (n.type === "CallExpression" || n.type === "ObjectExpression") && (path[i - 1]!.type === "ArrayExpression" || (path[i - 1]!.type === "CallExpression" && (path[i - 1]!["arguments"] as Node[]).includes(n)) || propName(path[i - 1]!) === "says"));
    const line = path[li];
    const holder = path[li - 1];
    if (line === undefined || holder === undefined) cutUnplaced(e, `no line of a panel holds it (${placeOf(lit.file, lit.start)}); a person takes it out where it stands`);
    else if (holder.type === "Property") {
      addEdit(lit.file, { start: line.start, end: line.end, text: "null" });
      outcome.set(e.key, { kind: "removed", file: lit.file });
    } else remove(lit.file, holder, (holder.type === "ArrayExpression" ? holder["elements"] : holder["arguments"]) as Node[], line, e.key, "element");
  } else {
    // The property that holds the string, or the nearest one above it with the rule's name.
    const pi = how.prop === undefined ? path.length - 2 : path.findLastIndex((n) => propName(n) === how.prop);
    const prop = path[pi];
    const obj = path[pi - 1];
    const helper = path.findLast((n) => n.type === "CallExpression");
    if (prop?.type !== "Property" || obj?.type !== "ObjectExpression")
      cutUnplaced(e, `no ${how.prop ?? "property"} written as an object's property holds it${helper === undefined ? "" : ` (it is an argument to ${read(lit.file).slice((helper["callee"] as Node).start, (helper["callee"] as Node).end)}(...))`}: a person takes it out at ${placeOf(lit.file, lit.start)}`);
    else if (how.how === "nullProp") {
      addEdit(lit.file, { start: (prop["value"] as Node).start, end: (prop["value"] as Node).end, text: "null" });
      outcome.set(e.key, { kind: "removed", file: lit.file });
    } else remove(lit.file, obj, obj["properties"] as Node[], prop, e.key, "property");
  }
}

/** Lines after a middle element the apply removes: their keys move down, and rekey.ts follows them. */
const renumbered: string[] = [];
/** The content's texts as the walk reads them with no edit, for a split to be checked against. */
let walked: ReadonlyMap<string, string> | undefined;
/** Constants written apart: the keys that read them, the constant, and where it was split. */
const splits: { readonly keys: readonly string[]; readonly constant: string; readonly at: string }[] = [];

/**
 * A constant shared by keys the table words differently, split: at each place the module reads it, the new text in its
 * place (the string, or the object spread with the property in place), run through the census's walk; taken only when
 * exactly one place changes these keys' text to the new one and no other key's text at all. Else a person splits it.
 */
function split(w: { readonly lit: Lit; readonly text: string; readonly keys: readonly string[] }): { edit: Edit; constant: string; at: string } | string {
  const src = read(w.lit.file);
  const c = constantOf(ast(w.lit.file), src, w.lit.start, w.lit.end);
  if (c === null) return `a person splits the string at ${placeOf(w.lit.file, w.lit.start)} (it is no module constant)`;
  const name = `${c.name}${c.prop === null ? "" : `.${c.prop}`} (${placeOf(w.lit.file, w.lit.start)})`;
  walked ??= new Map(walkCopy(new Map()).map(([k, t]) => [k, t]));
  const value = stringSource(src[w.lit.start]!, edges(w.lit.value, w.text));
  const fits = referencesTo(ast(w.lit.file), c.name).flatMap((r) => {
    const edit = { start: r.node.start, end: r.node.end, text: splitSource(c, r.shorthand, value) };
    const now = new Map(walkCopy(new Map([[w.lit.file, applyEdits(src, [edit])]])).map(([k, t]) => [k, t]));
    const changed = [...new Set([...walked!.keys(), ...now.keys()])].filter((k) => walked!.get(k) !== now.get(k));
    return changed.length === w.keys.length && w.keys.every((k) => changed.includes(k) && now.get(k) === w.text.trim()) ? [{ edit, line: lineOf(src, r.node.start) }] : [];
  });
  if (fits.length === 1) return { edit: fits[0]!.edit, constant: name, at: `${placeOf(w.lit.file, fits[0]!.edit.start)}` };
  return `split the constant ${name}: ${fits.length === 0 ? "no one place that reads it changes these keys alone" : `${fits.length} places would`}; a person writes ${w.keys.join(", ")} apart`;
}

// A literal edit stands only when every other key that reads the literal wants the same text: a key that shares it (a
// constant used twice) and is kept, waiting or worded otherwise keeps the edit from being made, and so does a key the
// table does not hold that is not rules text (sharesBlock).
for (const [id, w] of litWants) {
  const others = [...reach].filter(([k, r]) => !w.keys.includes(k) && ("lit" in r ? r.lit.file === w.lit.file && r.lit.start === w.lit.start : r.pieces.some((p) => p.file === w.lit.file && p.start === w.lit.start)));
  const clash = others.filter(([k, r]) => {
    const after = "lit" in r ? w.text : tagged.get(k)!.replace(`${w.lit.value}⟦${w.lit.i}⟧`, w.text).replace(/⟦\d+⟧/g, "");
    return sharesBlock(after, entryOf.get(k)?.new, kinds.get(k));
  });
  if (clash.length > 0) {
    const also = clash.map(([k2]) => `${k2}${entryOf.has(k2) ? "" : " (no entry)"}`).join(", ");
    // A string shared only with a thing the story build takes out of the game (the Spur's form) follows it out: run
    // again once yard-story lands.
    const leaving = clash.every(([k2]) => { const o = outcome.get(k2); return o?.kind === "waiting" && o.on === "story"; });
    litWants.delete(id);
    if (leaving) {
      for (const k of w.keys) outcome.set(k, { kind: "waiting", on: "story", what: "a string shared with a thing the story build takes out of the game (run again after it lands)" });
      continue;
    }
    // A constant the keys read through: written apart at the one place their object reads it, when the walk shows that
    // this changes their text alone.
    const s = split(w);
    if (typeof s !== "string") {
      addEdit(w.lit.file, s.edit);
      splits.push({ keys: w.keys, constant: s.constant, at: s.at });
      for (const k of w.keys) outcome.set(k, { kind: "rewritten", file: w.lit.file });
      continue;
    }
    for (const k of w.keys) unplaced(entryOf.get(k)!, `its string is also ${also}, which the table keeps, words otherwise or does not hold; ${s}`);
    continue;
  }
  const src = read(w.lit.file);
  addEdit(w.lit.file, { start: w.lit.start, end: w.lit.end, text: stringSource(src[w.lit.start]!, edges(w.lit.value, w.text)) });
  for (const k of w.keys) outcome.set(k, { kind: "rewritten", file: w.lit.file });
}

// The client, the recording notice and the page's title, by file and line.
for (const e of todo.filter((x) => x.key.startsWith("yard/"))) {
  const c = clientAt.get(e.key)!;
  const src = read(c.rel);
  const { start, end, form } = c.f.at;
  if (c.rel.endsWith(".html")) {
    if (e.new === null) outcome.set(e.key, { kind: "waiting", on: "a person", what: "the page's title" });
    else {
      addEdit(c.rel, { start, end, text: e.new.replace(/&/g, "&amp;").replace(/</g, "&lt;") });
      outcome.set(e.key, { kind: "rewritten", file: c.rel });
    }
    continue;
  }
  const path = form === "jsx" ? null : pathTo(ast(c.rel), start, end);
  const parent = path?.[path.length - 2];
  if (e.new === null) {
    // A client string is a screen's: even a tooltip's line is required (TipWords.line), so the unit that owns the
    // screen takes it out.
    const unit = CLIENT_UNITS.find(([re]) => re.test(c.rel))?.[1];
    outcome.set(e.key, { kind: "waiting", on: unit ?? "a person", what: unit === undefined ? "a client string in a file no unit names" : "a client string (its screen's unit takes it out; even a tooltip's line is required)" });
    continue;
  }
  // An expression the new text asks for that the old did not have is written only when it parses and reads names the
  // string's place already has (the typecheck is the proof); a plain string's braces are its own placeholders.
  const codeOf = (t: string) => new Set((parts(t) ?? []).filter((p) => p.code).map((p) => p.text.trim()));
  const asked = [...codeOf(e.new)].filter((x) => !codeOf(e.old!).has(x));
  if (asked.length > 0) {
    const near = namesNear(ast(c.rel), pathAround(ast(c.rel), start, end));
    const missing = form === "literal" ? asked : asked.flatMap((x) => {
      try {
        return [...freeNames(parse(`(${x});`, "x.tsx") as Node)].filter((n) => !near.has(n));
      } catch {
        return [`{${x}} does not parse`];
      }
    });
    if (missing.length > 0) {
      // Where a person gives it those names: the function the string stands in.
      const path = pathAround(ast(c.rel), start, end);
      const fn = path.findLast((n) => n.type === "FunctionDeclaration" && n["id"] != null);
      const where = `${fn === undefined ? "its place" : `${String((fn["id"] as Node)["name"])}()`} at ${c.rel.replace("packages/client/src/", "client/")}:${lineOf(src, start)}`;
      unplaced(e, `the new text reads ${[...new Set(missing)].map((m) => `\`${m}\``).join(", ")}, which ${where} does not have; a person gives it ${missing.length === 1 ? "that name" : "those names"} (or words the table with names it has) and runs the tool again`);
      continue;
    }
  }
  const old = src.slice(start, end);
  let text: string | null;
  const value = String(path?.[path.length - 1]?.["value"] ?? "");
  if (form === "literal") text = parent?.type === "JSXAttribute" ? attributeSource(edges(value, e.new)) : stringSource(old[0]!, edges(value, e.new));
  else if (form === "template") text = readAs(templateSource(e.old!, old) ?? "") === readAs(old) ? templateSource(e.new, old) : null;
  else text = readAs(jsxSource(old, e.old!) ?? "") === readAs(old) ? jsxSource(old, e.new) : null;
  if (text === null) {
    unplaced(e, `the ${form === "jsx" ? "JSX text" : "template"} does not read back as its census text, or the new text's braces do not balance`);
    continue;
  }
  // A client key is its file and line: a text that takes more or fewer lines would renumber every key after it.
  if ((text.match(/\n/g) ?? []).length !== (old.match(/\n/g) ?? []).length) {
    unplaced(e, "its new text takes a different number of lines, which would renumber the keys after it in the file");
    continue;
  }
  addEdit(c.rel, { start, end, text, key: e.key });
  outcome.set(e.key, { kind: "rewritten", file: c.rel });
}

// The census reads the client by file and line: scan the client as it will be, and take back any edit whose key would
// not read its new text there (the census does not read a one-word label, or a key moved).
{
  const after = new Map<string, string>();
  for (const [file, es] of edits) if (file.startsWith("packages/client/src/")) after.set(file, applyEdits(read(file), es));
  const now = new Map((await clientStrings(yard, after)).map((c) => [c.key, c.f.text]));
  for (const [file, es] of edits) {
    if (!after.has(file)) continue;
    const back = es.filter((x) => x.key !== undefined && now.get(x.key) !== entryOf.get(x.key)!.new);
    for (const x of back) unplaced(entryOf.get(x.key!)!, now.has(x.key!) ? `the census would read «${short(now.get(x.key!)!, 50)}» at its key, not its new text` : "the census would not read its new text (it reads no one-word label), so its key would leave the census");
    if (back.length > 0) edits.set(file, es.filter((x) => !back.includes(x)));
  }
}

// Removals, list by list. An item goes only when nothing after it in its list stays: taking out a middle element would
// renumber the keys of the lines after it (cracked[1] would become cracked[0]), which the table names by number.
// A middle element may go when the re-key step can follow each line after it (rekey.ts): each shows, once the apply is
// made, a text no other string of its scope shows, so its new key is found by its text alone.
for (const r of removals.values()) {
  const keep = new Set<number>();
  if (r.what === "element") {
    let last = r.items.length;
    while (last > 0 && r.take.has(last - 1)) last--;
    const middle = [...r.take.keys()].filter((i) => i < last);
    if (middle.length > 0) {
      const cutKey = r.take.get(middle[0]!)![0]!;
      // The key's own index (its last [n], or says[n] in a cutscene's key), counted from where the list's lines start
      // (a panel helper's first argument is its picture).
      const index = /says\[(\d+)\]\.says$/.test(cutKey) ? /(?<=says\[)\d+(?=\]\.says$)/ : /(?<=\[)\d+(?=\]$)/;
      const offset = Number(index.exec(cutKey)![0]) - middle[0]!;
      const keyAt = (j: number) => cutKey.replace(index, String(j + offset));
      const gone = new Set([...r.take.keys()].map(keyAt));
      const afterText = (k: string) => (outcome.get(k)?.kind === "rewritten" ? entryOf.get(k)!.new! : live.get(k));
      const later = r.items.map((_, j) => j).filter((j) => j > Math.min(...middle) && !r.take.has(j)).map(keyAt).filter((k) => live.has(k));
      const scope = [...live.keys()].filter((k) => scopeOf(k) === scopeOf(cutKey) && !gone.has(k));
      const alone = (k: string) => scope.filter((x) => afterText(x) === afterText(k)).length === 1;
      if (later.length > 0 && later.every(alone)) renumbered.push(...later);
      else for (const i of middle) keep.add(i);
    }
  }
  for (const i of keep)
    for (const k of r.take.get(i)!) {
      const after = r.items.slice(i + 1).map((n) => readAs(read(r.file).slice(n.start, n.end)).slice(0, 40));
      unplaced(entryOf.get(k)!, `removing it renumbers the ${after.length} line(s) after it in its list (${after.join(" | ")}), and a line after it shows a text another string of its ${scopeOf(k)} shows, so the re-key step could not follow it; a person removes it and renames the keys after it`);
    }
  const take = new Set([...r.take.keys()].filter((i) => !keep.has(i)));
  if (take.size === 0) continue;
  for (const e of removeItems(read(r.file), r.items, take)) addEdit(r.file, e);
  for (const i of take) for (const k of r.take.get(i)!) outcome.set(k, { kind: "removed", file: r.file });
}

// ------------------------------------------------------------------------------------------------ The bible

type BibleLine = { readonly line: number; readonly text: string; readonly did: "rewritten" | "removed" | "kept" | "unmatched" | "ambiguous" | "part"; readonly by?: string };
const bible: BibleLine[] = [];
{
  const src = read(BIBLE);
  const byOld = new Map<string, Entry[]>();
  const news = new Set<string>();
  for (const e of entries) {
    if (e.old !== null && !e.key.startsWith("new:")) byOld.set(e.old, [...(byOld.get(e.old) ?? []), e]);
    if (e.new !== null) news.add(e.new);
  }
  const lists = new Map<string, { list: Node; items: Node[]; take: Set<number> }>();
  const visit = (n: Node, path: Node[]): void => {
    const here = [...path, n];
    if (n.type === "CallExpression" && (n["callee"] as Node).type === "Identifier" && (n["callee"] as Node)["name"] === "say") {
      const arg = (n["arguments"] as Node[])[1];
      if (arg?.type === "Literal" && typeof arg["value"] === "string") {
        const text = arg["value"] as string;
        const line = lineOf(src, n.start);
        // A line the bible wrote as part of a longer built one (the call's speech without its joint) is that entry's.
        const part = text.split(/\s+/).length < 5 || news.has(text) ? [] : entries.filter((e) => e.old !== null && e.old !== text && e.old.includes(text) && !e.key.startsWith("new:"));
        const es = byOld.get(text) ?? (part.length === 1 && part[0]!.new === null ? part : []);
        const wants = new Set(es.map((e) => e.new));
        if (es.length === 0 && part.length > 0) bible.push({ line, text, did: "part", by: part.map((e) => `${e.key} (${e.new === null ? "cut" : `now «${e.new}»`})`).join("; ") });
        else if (es.length === 0) bible.push({ line, text, did: news.has(text) ? "kept" : "unmatched" });
        else if (wants.size > 1) bible.push({ line, text, did: "ambiguous", by: es.map((e) => e.key).join(", ") });
        // A cut's old words that another entry has as its new (a plan line cut where the same words are kept on another
        // screen: Ida's "Keep it, Mr. Sloane." on Act 2's opening panel, cut from the blotter's tooltip) may be either
        // line: a person places it, never the tool (words build screens-1, 2026-12-09).
        else if ([...wants][0] === null && news.has(text)) bible.push({ line, text, did: "ambiguous", by: `${es.map((e) => e.key).join(", ")} cuts these words and another entry keeps them` });
        else if ([...wants][0] === null) {
          const parent = path[path.length - 1]!;
          const list = parent.type === "ArrayExpression" ? { list: parent, items: parent["elements"] as Node[], item: n } : propName(parent) !== null ? { list: path[path.length - 2]!, items: path[path.length - 2]!["properties"] as Node[], item: parent } : null;
          if (list === null) bible.push({ line, text, did: "ambiguous", by: "a say(...) that is neither a list's element nor a property" });
          else {
            const l = lists.get(`${list.list.start}`) ?? { list: list.list, items: list.items, take: new Set<number>() };
            l.take.add(list.items.indexOf(list.item));
            lists.set(`${list.list.start}`, l);
            bible.push({ line, text, did: "removed", by: es[0]!.key });
          }
        } else if ([...wants][0] === text) bible.push({ line, text, did: "kept", by: es[0]!.key });
        else {
          addEdit(BIBLE, { start: arg.start, end: arg.end, text: stringSource(src[arg.start]!, [...wants][0]!) });
          bible.push({ line, text, did: "rewritten", by: es[0]!.key });
        }
      }
    }
    for (const [k, v] of Object.entries(n)) if (k !== "parent" && v !== null && typeof v === "object") for (const c of Array.isArray(v) ? v : [v]) if (typeof (c as Node)?.type === "string") visit(c as Node, here);
  };
  visit(ast(BIBLE), []);
  for (const l of lists.values()) for (const e of removeItems(src, l.items, l.take)) addEdit(BIBLE, e);
}

// ------------------------------------------------------------------------------------------------ The tests

/**
 * A test that quotes an old line is rewritten to its new one only when the line changes everywhere it stood in the
 * game, to the one new text: then the test still quotes the same line. A quoted cut line is listed for a person.
 */
type Quote = { readonly file: string; readonly line: number; readonly text: string; readonly did: "rewritten" | "named" | "cut" | "left"; readonly why?: string };
const quotes: Quote[] = [];
{
  const rewrites = new Map<string, Set<string>>();
  const cuts = new Set<string>();
  const written = new Map<string, number>();
  for (const e of entries) {
    const o = outcome.get(e.key);
    if (e.old === null) continue;
    if (o?.kind === "rewritten") {
      rewrites.set(e.old, (rewrites.get(e.old) ?? new Set()).add(e.new!));
      written.set(e.old, (written.get(e.old) ?? 0) + 1);
    } else if (o?.kind === "removed") {
      cuts.add(e.old);
      written.set(e.old, (written.get(e.old) ?? 0) + 1);
    }
  }
  // How many strings in the game read each text now (content literals and the client's strings).
  const stands = new Map<string, number>();
  for (const rel of filesUnder(CONTENT, /\.ts$/)) for (const s of stringNodes(ast(rel))) if (written.has(s.value.trim())) stands.set(s.value.trim(), (stands.get(s.value.trim()) ?? 0) + 1);
  for (const c of client) if (written.has(c.f.text)) stands.set(c.f.text, (stands.get(c.f.text) ?? 0) + 1);
  // A name inside a longer quote ("Foreclose: 4 damage once for each Debtor", an intent's text built from its name; a
  // relic's text built from noirWords' "off-duty action"): each name the game now shows another way is rewritten where
  // a test quotes it as a whole phrase, longest first. A name the game still shows as it was (kept, waiting, worded two
  // ways) stands for itself, so "Feeds the Fire" keeps its "Fire" when only the room's Fire is renamed.
  const NAME = /\.(name|title)$|^noirWords\./;
  const named = new Map<string, Set<string>>();
  for (const e of entries) {
    if (!NAME.test(e.key) || e.old === null || e.new === null || CODE_WORD.test(e.old)) continue;
    const to = outcome.get(e.key)?.kind === "rewritten" ? e.new : (live.get(e.key) ?? e.old);
    named.set(live.get(e.key) === e.new ? e.new : e.old, (named.get(live.get(e.key) === e.new ? e.new : e.old) ?? new Set()).add(to));
  }
  // The game's strings as the apply leaves them (content: each edited literal's new text in place; client: each
  // rewritten key's new text). A name any of them still shows as a phrase stands for itself in the tests: "The Floor"
  // is renamed on the wiki's page but the relics' text still says it, and "Pick" is a card but "Pick a target." stays.
  const editedLit = new Map<number, string>([...litWants.values()].map((w) => [w.lit.i, w.text]));
  const after = (t: string): string => {
    let out = t;
    for (const m of t.matchAll(/⟦(\d+)⟧/g)) {
      const e = editedLit.get(Number(m[1]));
      if (e !== undefined) out = out.replace(`${lits[Number(m[1])]!.value}${m[0]}`, e);
    }
    return out.replace(/⟦\d+⟧/g, "");
  };
  const afterTexts = [...[...tagged.values()].map(after), ...client.map((c) => (outcome.get(c.key)?.kind === "rewritten" ? entryOf.get(c.key)!.new! : c.f.text))];
  const phrase = (n: string) => new RegExp(`(?<![\\p{L}\\p{N}])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "u");
  const nameTo = new Map(
    [...named].map(([from, tos]) => {
      const to = tos.size === 1 ? [...tos][0]! : from;
      return [from, to === from || afterTexts.some((t) => phrase(from).test(t)) ? from : to];
    }),
  );
  const alts = [...nameTo.keys()].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const nameRe = new RegExp(`(?<![\\p{L}\\p{N}])(?:${alts.join("|")})(?![\\p{L}\\p{N}])`, "gu");
  for (const dir of TESTS)
    for (const rel of filesUnder(dir, /\.(ts|tsx)$/)) {
      const src = read(rel);
      for (const s of stringNodes(ast(rel))) {
        const t = s.value;
        // A code word in a test ("fence") is an id, not a quoted line.
        if (CODE_WORD.test(t)) continue;
        if (!written.has(t)) {
          const renamed = t.replace(nameRe, (m) => nameTo.get(m) ?? m);
          if (renamed !== t) {
            addEdit(rel, { start: s.node.start, end: s.node.end, text: s.parent?.type === "JSXAttribute" ? attributeSource(renamed) : stringSource(src[s.node.start]!, renamed) });
            quotes.push({ file: rel, line: lineOf(src, s.node.start), text: t, did: "named" });
          }
          continue;
        }
        const line = lineOf(src, s.node.start);
        const to = rewrites.get(t);
        const everywhere = (stands.get(t) ?? 0) <= (written.get(t) ?? 0);
        if (cuts.has(t)) quotes.push({ file: rel, line, text: t, did: "cut" });
        else if (to === undefined || to.size !== 1 || !everywhere) quotes.push({ file: rel, line, text: t, did: "left", why: to !== undefined && to.size > 1 ? "the line becomes different texts in different places" : "the line still stands elsewhere in the game" });
        else {
          const text = s.parent?.type === "JSXAttribute" ? attributeSource([...to][0]!) : stringSource(src[s.node.start]!, [...to][0]!);
          addEdit(rel, { start: s.node.start, end: s.node.end, text });
          quotes.push({ file: rel, line, text: t, did: "rewritten" });
        }
      }
    }
}

// ------------------------------------------------------------------------------------------------ Writing and the report

const CHECK = process.argv.includes("--check");
const changed = new Map<string, string>();
for (const [file, es] of edits) {
  try {
    const text = applyEdits(read(file), es);
    if (text !== read(file)) changed.set(file, text);
  } catch (err) {
    throw new Error(`apply: ${file}: ${(err as Error).message}`);
  }
}
if (!CHECK) for (const [file, text] of changed) writeFileSync(join(yard, file), text);

const all = [...outcome.entries()].map(([key, o]) => ({ key, o, e: entryOf.get(key)! }));
const of = <K extends Outcome["kind"]>(k: K) => all.filter((x) => x.o.kind === k) as { key: string; o: Extract<Outcome, { kind: K }>; e: Entry }[];
const md = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");

function report(): string {
  const waiting = of("waiting");
  const units = [...new Set(waiting.map((w) => w.o.on))].sort();
  const byFile = new Map<string, { rewritten: number; removed: number }>();
  for (const x of [...of("rewritten"), ...of("removed")]) {
    const f = byFile.get(x.o.file) ?? { rewritten: 0, removed: 0 };
    f[x.o.kind]++;
    byFile.set(x.o.file, f);
  }
  const bibleOf = (d: BibleLine["did"]) => bible.filter((b) => b.did === d);
  const quoteOf = (d: Quote["did"]) => quotes.filter((q) => q.did === d);
  const testFiles = new Map<string, number>();
  for (const q of quoteOf("rewritten")) testFiles.set(q.file, (testFiles.get(q.file) ?? 0) + 1);
  const lines = [
    `| | |`,
    `|---|---:|`,
    `| Entries in the table | ${entries.length} |`,
    `| Applied: a text rewritten | ${of("rewritten").length} |`,
    `| Applied: a cut string removed | ${of("removed").length} |`,
    `| Kept, and the game shows it | ${of("kept").length} |`,
    `| Already new (or cut and gone) | ${of("done").length} |`,
    `| Waiting on the unit that stops showing it | ${waiting.length} (${units.map((u) => `${u}: ${waiting.filter((w) => w.o.on === u).length}`).join(", ")}) |`,
    `| Shared by every game (core, the protocol's log): not applied | ${of("shared").length} |`,
    `| Skipped: \`plan:\` (built by the team that builds its case) | ${of("plan").length} |`,
    `| Skipped: \`new:\` (placed by the unit that builds its screen) | ${of("new").length} |`,
    `| Moved: the game shows neither old nor new | ${of("moved").length} |`,
    `| Gone: the key is not in the game | ${of("gone").length} |`,
    `| Could not place | ${of("unplaced").length} |`,
    `| Constants split; lines renumbered (rekey.ts follows them) | ${splits.length}; ${renumbered.length} |`,
    `| Bible say(...) lines: rewritten, removed, already right | ${bibleOf("rewritten").length}, ${bibleOf("removed").length}, ${bibleOf("kept").length} |`,
    `| Bible say(...) lines not matched (or matched two ways, or part of a reworded line) | ${bibleOf("unmatched").length + bibleOf("ambiguous").length + bibleOf("part").length} |`,
    `| Test quotes rewritten: a whole line, a name inside a longer quote | ${quoteOf("rewritten").length}, ${quoteOf("named").length} |`,
    `| Test quotes of a cut line, or left as they stand | ${quoteOf("cut").length}, ${quoteOf("left").length} |`,
  ];
  const out = [`## Counts`, "", ...lines, ""];
  out.push(`## Files ${CHECK ? "it would change" : "changed"}`, "", "| File | Rewritten | Removed |", "|---|---:|---:|");
  for (const [f, n] of [...byFile].sort()) out.push(`| \`${f}\` | ${n.rewritten} | ${n.removed} |`);
  if (changed.has(BIBLE)) out.push(`| \`${BIBLE}\` | ${bibleOf("rewritten").length} | ${bibleOf("removed").length} |`);
  for (const [f, n] of [...testFiles].sort()) out.push(`| \`${f}\` (test) | ${n} | 0 |`);
  out.push("", "## Could not place", "", "| Key | Why |", "|---|---|", ...of("unplaced").map((x) => `| \`${x.key}\` | ${md(x.o.why)} |`));
  out.push("", "## Constants split", "", "A constant read by keys the table words differently, written apart at the one place these keys read it (the census's walk showed no other key's text change).", "", "| Keys | Constant | Split at |", "|---|---|---|", ...splits.map((x) => `| ${x.keys.map((k) => `\`${k}\``).join(", ")} | \`${x.constant}\` | \`${x.at}\` |`));
  out.push("", "## Renumbered", "", renumbered.length === 0 ? "None." : `A middle line removed moves the keys of the lines after it down: run \`node tools/words/census.ts\` and \`node tools/words/rekey.ts\` after this tool, and the re-key step follows them by their text: ${renumbered.map((k) => `\`${k}\``).join(", ")}.`);
  out.push("", "## Moved or gone", "", "| Key | Shows now | Its old text is at | Its new text is at |", "|---|---|---|---|");
  for (const x of [...of("moved"), ...of("gone")]) out.push(`| \`${x.key}\` | ${x.o.kind === "moved" ? md(short(x.o.now)) : "*(no such key)*"} | ${x.o.oldAt.map((k) => `\`${k}\``).join(", ")} | ${x.o.newAt.map((k) => `\`${k}\``).join(", ")} |`);
  out.push("", "## Waiting", "");
  for (const u of units) {
    const ws = waiting.filter((w) => w.o.on === u);
    const whats = [...new Set(ws.map((w) => w.o.what))];
    out.push(`- **${u}** (${ws.length}): ${whats.map((w) => `${w} (${ws.filter((x) => x.o.what === w).length})`).join("; ")}.`);
    // Each key under its unit, so a builder sees what is left on the screens it owns.
    for (const w of ws) out.push(`  - \`${w.key}\`: «${md(short(w.e.old ?? ""))}»`);
  }
  out.push("", "## Shared by every game", "", of("shared").map((x) => `\`${x.key}\``).join(", ") || "None.");
  out.push("", "## Bible lines not matched", "", "| Line | Text |", "|---:|---|", ...[...bibleOf("unmatched"), ...bibleOf("ambiguous"), ...bibleOf("part")].sort((a, b) => a.line - b.line).map((b) => `| ${b.line} | ${md(short(b.text, 110))}${b.did === "ambiguous" ? ` (two ways: ${b.by})` : b.did === "part" ? ` (part of ${md(b.by!)})` : ""} |`));
  out.push("", "## Test quotes not rewritten", "", "| File:line | Text | Why |", "|---|---|---|", ...[...quoteOf("cut"), ...quoteOf("left")].map((q) => `| \`${q.file}:${q.line}\` | ${md(short(q.text))} | ${q.did === "cut" ? "the line is cut" : q.why} |`));
  return `${out.join("\n")}\n`;
}

const text = report();
const at = process.argv.indexOf("--report");
if (at >= 0 && process.argv[at + 1] !== undefined) writeFileSync(resolve(process.argv[at + 1]!), text);
const pending = all.filter((x) => ["rewritten", "removed", "unplaced", "moved", "gone"].includes(x.o.kind));
console.log(text.split("\n## Files")[0]);
if (CHECK) {
  if (pending.length > 0) {
    console.error(`apply --check: ${pending.length} keys show neither their new text nor a listed wait (${["rewritten", "removed", "unplaced", "moved", "gone"].map((k) => `${of(k as Outcome["kind"]).length} ${k === "rewritten" || k === "removed" ? `to be ${k}` : k}`).join(", ")})`);
    process.exit(1);
  }
  console.log("apply --check: every key shows its new text, or is listed as waiting");
} else console.log(`apply: ${changed.size} files written`);
