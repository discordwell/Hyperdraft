// Applies a reviser's answers to a cold read onto one section's words (docs/yard/noir/words/sections/), so the words
// file and its read-through change together and say the same thing. Run from yard/:
//
//   node tools/words/rewrite-section.ts <section> <answers.json>           rewrites <section>.words.json and .read.md
//   node tools/words/rewrite-section.ts <section> <answers.json> --check   writes nothing; fails on any answer it cannot place
//   node tools/words/rewrite-section.ts render                             fails when a row's text, shown the way the
//                                                                          read-through shows it, is not in the read
//
// The answers file holds `rows`: { key, new, why, shown?, at? }. `new` is the row's new text as a template (null cuts
// it), `why` its reason. The read-through shows a template with each value the game fills in written «its name» and a
// choice between wordings shown by its first; `shown` overrides that when the plain rendering would read worse than the
// screen (a value that holds a whole sentence). `at` names the read-through's `## ` heading to change the line under,
// needed only when another row shows the same line elsewhere. `shownOnly` holds { key, shown, was? } for a row whose
// words stay but whose read-through line was rendered badly. A cut row's line leaves the read-through and joins its
// heading's [Cut: ...] list (a list labelled [Not shown: ...], as earlier rounds wrote it, is kept under its own label;
// a cold reader took "not shown" to mean "not on this route"). An answer already applied is passed over, so the same
// file can be run again after
// it grows. An answer whose `new` is the row's text as it stands only records `why`: why the line stands.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { wordCount } from "./tally.ts";

type Row = { key: string; old: string | null; new: string | null; why: string };
type Answer = { readonly key: string; readonly new: string | null; readonly why: string; readonly shown?: string; readonly at?: string; readonly was?: string };
type ShownOnly = { readonly key: string; readonly shown: string; readonly was?: string; readonly at?: string };
type Answers = { readonly rows: readonly Answer[]; readonly shownOnly?: readonly ShownOnly[] };

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const dir = join(repo, "docs/yard/noir/words/sections");

/** The end of the expression opened at `s[i]` (a `{`, or the `${` of a template literal), past strings and nesting. */
function close(s: string, i: number): number {
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    const c = s[j]!;
    if (c === '"' || c === "'") {
      j = s.indexOf(c, j + 1);
      if (j < 0) return s.length;
    } else if (c === "`") j = endOfTemplate(s, j);
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) return j;
  }
  return s.length;
}

function endOfTemplate(s: string, i: number): number {
  for (let j = i + 1; j < s.length; j++) {
    if (s[j] === "`") return j;
    if (s[j] === "$" && s[j + 1] === "{") j = close(s, j + 1);
  }
  return s.length;
}

/** Splits `a ? b : c` at its first top-level `?` and the `:` that answers it, or null when it is no choice. */
function choice(e: string): readonly [string, string] | null {
  let depth = 0;
  let q = -1;
  for (let j = 0; j < e.length; j++) {
    const c = e[j]!;
    if (c === '"' || c === "'") j = e.indexOf(c, j + 1);
    else if (c === "`") j = endOfTemplate(e, j);
    else if ("([{".includes(c)) depth++;
    else if (")]}".includes(c)) depth--;
    else if (depth === 0 && c === "?" && e[j + 1] !== "?" && e[j + 1] !== "." && e[j - 1] !== "?") {
      if (q < 0) q = j;
    } else if (depth === 0 && c === ":" && q >= 0) {
      // The `:` that closes the first `?`, counting any choice nested in its first branch.
      const first = e.slice(q + 1, j);
      if ((first.match(/(?<![?.])\?(?![?.])/g) ?? []).length === (first.match(/:/g) ?? []).length) return [e.slice(q + 1, j).trim(), e.slice(j + 1).trim()];
    }
    if (j < 0) return null;
  }
  return null;
}

/** One value the game fills in, as the read-through shows it. */
function value(e: string): string {
  const x = e.trim();
  const ch = choice(x);
  if (ch !== null) return value(ch[0]);
  if (/^"[^"]*"$/.test(x) || /^'[^']*'$/.test(x)) return x.slice(1, -1);
  if (x.startsWith("`") && x.endsWith("`")) return template(x.slice(1, -1), "${");
  const path = /^[A-Za-z_$][\w$]*(?:\??\.[A-Za-z_$][\w$]*)*$/.exec(x);
  if (x === "DAYS_PER_ACT") return "12";
  if (path !== null) return `«${x.split(/\??\./).at(-1)}»`;
  return "«…»";
}

/** A template as shown: each `{expr}` (or `${expr}` inside a backtick string) by its value. */
function template(t: string, open: "{" | "${"): string {
  let out = "";
  for (let i = 0; i < t.length; i++) {
    const at = open === "{" ? t[i] === "{" : t[i] === "$" && t[i + 1] === "{";
    if (!at) {
      out += t[i];
      continue;
    }
    const start = open === "{" ? i : i + 1;
    const end = close(t, start);
    out += value(t.slice(start + 1, end));
    i = end;
  }
  return out;
}

export const render = (t: string): string => template(t, "{");

const quoted = (line: string) => `> ${line}`;

type Block = { readonly heading: string; readonly from: number; readonly to: number };

/** The read-through's `#`/`##` blocks, as line ranges. */
function blocks(lines: readonly string[]): Block[] {
  const out: Block[] = [];
  lines.forEach((l, i) => {
    if (/^#{1,2} /.test(l)) {
      const last = out.at(-1);
      if (last !== undefined) out[out.length - 1] = { ...last, to: i };
      out.push({ heading: l.replace(/^#+ /, ""), from: i, to: lines.length });
    }
  });
  return out;
}

/** Line indexes of `> text` in the read-through, inside the block headed `at` when given. */
function find(lines: readonly string[], text: string, at: string | undefined): number[] {
  const scope = at === undefined ? [{ heading: "", from: 0, to: lines.length }] : blocks(lines).filter((b) => b.heading === at);
  if (at !== undefined && scope.length === 0) throw new Error(`no heading "## ${at}" in the read-through`);
  return scope.flatMap((b) => lines.slice(b.from, b.to).flatMap((l, i) => (l === quoted(text) ? [b.from + i] : [])));
}

/** Removes the quoted line at `i` with the `>` spacer beside it, so the block keeps its shape. */
function drop(lines: string[], i: number): void {
  if (lines[i - 1] === ">") lines.splice(i - 1, 2);
  else if (lines[i + 1] === ">") lines.splice(i, 2);
  else lines.splice(i, 1);
}

/** Adds a cut line to its block's description: `[Cut: «a», «b».]`, or to an older `[Not shown: ...]` list. */
function noteCut(lines: string[], i: number, text: string): void {
  const b = blocks(lines).findLast((x) => x.from <= i);
  if (b === undefined) return;
  const d = lines.findIndex((l, j) => j > b.from && j < b.to && l.startsWith("*"));
  if (d < 0) return;
  const line = lines[d]!;
  if (line.includes(`«${text}»`)) return;
  const list = /\[(Cut|Not shown): (.*)\.\]\*$/;
  const m = list.exec(line);
  lines[d] = m !== null ? line.replace(list, `[${m[1]}: ${m[2]}, «${text}».]*`) : line.replace(/\*$/, ` [Cut: «${text}».]*`);
}

type Wrapped = { readonly rows?: number; readonly words?: { readonly before: number; readonly after: number }; readonly entries: Row[] };

/** A section's words file: a list of rows, or act3's `{ about, section, rows, words, entries }` around one. Its text
 *  after a rewrite keeps its own indent, so the diff holds only the rows that changed, and a wrapper's counts (rows,
 *  and words after, each string's words as `tally.ts` counts them) follow its rows. */
function readWords(section: string): { readonly rows: Row[]; readonly text: () => string } {
  const path = join(dir, `${section}.words.json`);
  const text = readFileSync(path, "utf8");
  const parsed = JSON.parse(text) as Row[] | Wrapped;
  const indent = /^[[{]\n( +)/.exec(text)?.[1]?.length ?? 1;
  if (Array.isArray(parsed)) return { rows: parsed, text: () => `${JSON.stringify(parsed, null, indent)}\n` };
  const rows = parsed.entries;
  const counts = () => ({
    ...(parsed.rows === undefined ? {} : { rows: rows.length }),
    ...(parsed.words === undefined ? {} : { words: { ...parsed.words, after: rows.reduce((n, r) => n + (r.new === null ? 0 : wordCount(r.new)), 0) } }),
  });
  return { rows, text: () => `${JSON.stringify({ ...parsed, ...counts(), entries: rows }, null, indent)}\n` };
}

function apply(section: string, answers: Answers, check: boolean): void {
  const wordsPath = join(dir, `${section}.words.json`);
  const readPath = join(dir, `${section}.read.md`);
  const words = readWords(section);
  const rows = words.rows;
  const byKey = new Map(rows.map((r) => [r.key, r]));
  const lines = readFileSync(readPath, "utf8").split("\n");
  const faults: string[] = [];

  // Every line a row shows, before any answer, to tell a line one row owns from one several share.
  const owners = new Map<string, Set<string>>();
  for (const r of rows) if (r.new !== null) owners.set(render(r.new), (owners.get(render(r.new)) ?? new Set()).add(r.key));
  const newShown = new Map<string, string | null>();
  for (const a of answers.rows) newShown.set(a.key, a.new === null ? null : (a.shown ?? render(a.new)));
  for (const s of answers.shownOnly ?? []) newShown.set(s.key, s.shown);

  const place = (key: string, was: string, now: string | null, at: string | undefined) => {
    const sharers = [...(owners.get(was) ?? new Set([key]))];
    const together = sharers.every((k) => newShown.has(k) && newShown.get(k) === now);
    if (!together && at === undefined) {
      faults.push(`${key}: «${was}» is shown by other rows too (${sharers.filter((k) => k !== key).join(", ")}); name the heading with "at"`);
      return;
    }
    const hits = find(lines, was, together ? undefined : at);
    if (hits.length === 0) {
      // Already applied: the new line is there, or a cut line is in its block's [Cut] list.
      const applied = now === null ? lines.some((l) => l.startsWith("*") && l.includes(`«${was}»`)) : find(lines, now, together ? undefined : at).length > 0;
      if (!applied) faults.push(`${key}: «${was}» is not in the read-through${at === undefined ? "" : ` under "${at}"`}`);
      return;
    }
    for (const i of (together ? hits : hits.slice(0, 1)).reverse()) {
      if (now === null) {
        noteCut(lines, i, was);
        drop(lines, i);
      } else lines[i] = quoted(now);
    }
  };

  const done = new Set<string>();
  for (const a of answers.rows) {
    const r = byKey.get(a.key);
    if (r === undefined) {
      faults.push(`${a.key}: no such row in ${section}.words.json`);
      continue;
    }
    if (r.new !== null && r.new !== a.new) {
      const was = a.was ?? render(r.new);
      const now = newShown.get(a.key)!;
      if (was !== now && !done.has(`${was}\u0000${now}\u0000${a.at ?? ""}`)) {
        place(a.key, was, now, a.at);
        done.add(`${was}\u0000${now}\u0000${a.at ?? ""}`);
      }
    } else if (r.new === null && a.new !== null) faults.push(`${a.key}: was cut; bringing a row back is placed by hand`);
    r.new = a.new;
    r.why = a.why;
  }
  for (const s of answers.shownOnly ?? []) {
    const r = byKey.get(s.key);
    if (r === undefined || r.new === null) {
      faults.push(`${s.key}: no shown row to re-render`);
      continue;
    }
    const was = s.was ?? render(r.new);
    if (!done.has(`${was}\u0000${s.shown}\u0000${s.at ?? ""}`)) {
      place(s.key, was, s.shown, s.at);
      done.add(`${was}\u0000${s.shown}\u0000${s.at ?? ""}`);
    }
  }

  if (faults.length > 0) {
    console.error(faults.join("\n"));
    process.exit(1);
  }
  console.log(`${answers.rows.length} answers (${answers.rows.filter((a) => a.new === null).length} cuts), ${(answers.shownOnly ?? []).length} lines re-rendered`);
  if (check) return;
  writeFileSync(wordsPath, words.text());
  writeFileSync(readPath, lines.join("\n"));
}

/** How well `render` matches a read-through: the rows whose shown line it cannot find, as a quoted line or as words
 *  painted into a picture («...» in a description, outside its [Cut: ...] or [Not shown: ...] list). */
function renderCheck(section: string): void {
  const rows = readWords(section).rows;
  const text = readFileSync(join(dir, `${section}.read.md`), "utf8");
  const read = new Set(text.split("\n"));
  const painted = text.replace(/\[(?:Cut|Not shown): [^\]]*\]/g, "");
  const shown = rows.filter((r) => r.new !== null);
  const missing = shown.filter((r) => !read.has(quoted(render(r.new!))) && !painted.includes(`«${render(r.new!)}»`));
  for (const r of missing) console.log(`${r.key}\n  ${render(r.new!)}`);
  console.log(`${shown.length - missing.length} of ${shown.length} shown rows found`);
  if (missing.length > 0) process.exit(1);
}

const [a, b, c] = process.argv.slice(2);
if (a === "render") renderCheck(b ?? "chrome");
else if (a !== undefined && b !== undefined) apply(a, JSON.parse(readFileSync(resolve(b), "utf8")) as Answers, c === "--check");
else {
  console.error("usage: node tools/words/rewrite-section.ts <section> <answers.json> [--check] | render [section]");
  process.exit(2);
}
