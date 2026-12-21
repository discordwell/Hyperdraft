// wiki.maker-excused (the YARD kit's design 2.6; row LN4001, the owner, 2026-12-19: "I should be able to ask it to
// explain how a particular mechanic works and get a clean answer"): a census of the makers a game excuses from
// `wiki.term-makers`' probe. Each `reading.unseen` entry of its terms (packages/wiki/src/roles.ts `Unseen`: a maker the
// engine's probe never reaches, with why) is listed with the test that proves the maker makes its term: one test of the
// game's own (an `it` or `test` call in a test file under its folder or its pack's, `.each`'s table with it; or an entry
// of a table of plays keyed by the maker, in a file whose tests run it) that names the maker as a string whole (its id,
// or its id with the game's prefix dropped, the key a game's tests name a card by: beast's "bargain_bin" for
// beast_bargain_bin), not only to pass it over (`if (k === "final_round") continue`, `k !== "final_round"`); names the
// term in what it does or in its title (its id, name or forms in the code, also inside an identifier: `frightOf`;
// `usedPile`'s "used" does not make "used up", a title's "used up" does; a string that is the term's id or name whole),
// never in a comment or inside the printed words it reads; and asserts (`expect`). An entry no test proves so is
// `wiki.maker-unproved`: the wiki says a thing makes a term, and nothing has run it.
//
// Advisory: a list for a person to read, holding no stage.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import type { Unseen } from "../../../packages/wiki/src/roles.ts";
import type { Check, Ctx, Fault } from "../types.ts";
import { NOT_HELD, TERM_STAGES, TRUE_TO_ENGINE, noRegistry, termsFor, verdictOf } from "./terms-read.ts";

const YARD = fileURLToPath(new URL("../../../", import.meta.url));

/** A test file and its words, as the check reads it. */
export type TestFile = { readonly path: string; readonly text: string };

/** What a plant gives beside the context: the test files to read in place of the game's. */
export type ExcusedCtx = Ctx & { readonly testFiles?: readonly TestFile[] };

/** The test files of a game: every `*.test.ts` under its folder and under its pack module's folder. */
export async function gameTests(gameId: string): Promise<TestFile[]> {
  const { readManifest } = await import("../../../packages/core/node/manifest.ts");
  const m = readManifest(gameId) as { readonly pack?: { readonly module?: string } };
  const dirs = new Set([join(YARD, "games", gameId)]);
  const mod = m.pack?.module;
  if (mod !== undefined) {
    const d = dirname(join(YARD, mod.replace(/^yard\//, "")));
    // A pack in a package of its own (packages/<name>/src/index.ts): the package's folder.
    dirs.add(/\/src$/.test(d) ? dirname(d) : d);
  }
  const out: TestFile[] = [];
  const walk = (d: string) => {
    if (!existsSync(d)) return;
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.name === "node_modules" || e.name === "dist" || e.name.startsWith(".")) continue;
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.test\.tsx?$/.test(e.name)) out.push({ path: relative(YARD, p), text: readFileSync(p, "utf8") });
    }
  };
  for (const d of dirs) walk(d);
  return out;
}

/** One test of a file: where it starts (its line), its title, and its whole text (title and body). */
export type TestBlock = { readonly line: number; readonly title: string; readonly text: string };

/**
 * The text with every comment, and the inside of every string, template text and regular expression, blanked to spaces
 * (its quotes, its newlines and a template's `${...}` code kept): what is left is code alone, at the same places.
 */
export function codeOf(text: string): string {
  const out = text.split("");
  const blank = (i: number) => {
    if (out[i] !== "\n") out[i] = " ";
  };
  const stack: string[] = [];
  let last = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    const top = stack[stack.length - 1];
    if (top === "'" || top === '"' || top === "`" || top === "/re" || top === "/re[") {
      if (c === "\\") {
        blank(i);
        blank(++i);
      } else if ((top === "'" || top === '"') && (c === top || c === "\n")) stack.pop();
      else if (top === "`" && c === "`") stack.pop();
      else if (top === "`" && c === "$" && text[i + 1] === "{") {
        stack.push("${");
        i++;
      } else if (top === "/re" && (c === "/" || c === "\n")) stack.pop();
      else if (top === "/re" && c === "[") {
        blank(i);
        stack.push("/re[");
      } else if (top === "/re[" && c === "]") {
        blank(i);
        stack.pop();
      } else blank(i);
      continue;
    }
    if (top === "//" || top === "/*") {
      if (top === "//" && c === "\n") stack.pop();
      else if (top === "/*" && c === "*" && text[i + 1] === "/") {
        blank(i);
        blank(++i);
        stack.pop();
      } else blank(i);
      continue;
    }
    if (c === "/" && (text[i + 1] === "/" || text[i + 1] === "*")) {
      stack.push(text[i + 1] === "/" ? "//" : "/*");
      blank(i);
      blank(++i);
      continue;
    }
    if (/\s/.test(c)) continue;
    // A slash where a value starts is a regular expression; after a value it divides.
    if (c === "/" && (last === "" || /[(,=:[!&|?{};+\-*%<>~^]/.test(last))) {
      stack.push("/re");
      last = "/";
      continue;
    }
    last = c;
    if (c === "'" || c === '"' || c === "`") stack.push(c);
    else if (c === "{" && top === "${") stack.push("{");
    else if (c === "}" && top === "${") stack.pop();
    else if (c === "{" && stack.length > 0) stack.push("{");
    else if (c === "}" && top === "{") stack.pop();
  }
  return out.join("");
}

/** The index just past the bracket that closes the one at `open`, in code alone (`codeOf`); the text's end where none does. */
function closeOf(code: string, open: number): number {
  let depth = 0;
  for (let i = open; i < code.length; i++) {
    const c = code[i];
    if (c === "(" || c === "[" || c === "{") depth++;
    else if ((c === ")" || c === "]" || c === "}") && --depth === 0) return i + 1;
  }
  return code.length;
}

/**
 * The tests of a file: each `it(...)` and `test(...)` call in its code (`.only`, `.skip` and the like too), whole, and an
 * `.each(table)(title, fn)` with its table. Regression (harness-words verify r2): `it.each` was read as no test, so a
 * maker its table named and its body proved stayed unproved.
 */
export function testBlocks(text: string): TestBlock[] {
  const out: TestBlock[] = [];
  const code = codeOf(text);
  const call = /(?<![\w$.])(?:it|test)(?:\.(?:only|skip|concurrent|sequential|fails|todo|each))*\s*\(/g;
  for (let m = call.exec(code); m !== null; m = call.exec(code)) {
    let open = m.index + m[0].length - 1;
    let end = closeOf(code, open);
    // `.each(table)(title, fn)`: the title and the body are the next call's.
    const next = /\.each\s*\($/.test(m[0]) ? /^\s*\(/.exec(code.slice(end)) : null;
    if (next !== null) {
      open = end + next[0].length - 1;
      end = closeOf(code, open);
    }
    const title = /^\(\s*(["'`])((?:\\.|(?!\1)[^\\])*)\1/.exec(text.slice(open, end))?.[2] ?? "";
    out.push({ line: text.slice(0, m.index).split("\n").length, title, text: text.slice(m.index, end) });
    call.lastIndex = end;
  }
  return out;
}

/**
 * The entries of a table of plays that a file's tests run (`const PLAYS = { bargain_bin: (t) => { ... } }`, and an `it`
 * per key): each property keyed by one of `names` whose value is a function, from its key to its value's end, titled by
 * its key. None in a file with no test. Regression (harness-words verify r2): a play in such a table, run by one `it` a
 * key, was read as no test of its maker.
 */
export function tableEntries(text: string, names: readonly string[]): TestBlock[] {
  if (names.length === 0 || testBlocks(text).length === 0) return [];
  const code = codeOf(text);
  const out: TestBlock[] = [];
  const key = new RegExp(`(?<![\\w$.])(["']?)(${names.map(escape).join("|")})\\1\\s*:\\s*(?:async\\s+)?(?:function\\b|\\([^()]*\\)\\s*=>|[\\w$]+\\s*=>)`, "g");
  for (let m = key.exec(text); m !== null; m = key.exec(text)) {
    // A key in the code (its first letter or its quote kept by codeOf), not in a comment or a string.
    if (code[m.index] !== text[m.index]) continue;
    let depth = 0;
    let i = m.index + m[0].length;
    for (; i < code.length; i++) {
      const c = code[i];
      if (c === "(" || c === "[" || c === "{") depth++;
      else if (c === ")" || c === "]" || c === "}") {
        if (depth === 0) break;
        depth--;
      } else if ((c === "," || c === ";") && depth === 0) break;
    }
    out.push({ line: text.slice(0, m.index).split("\n").length, title: m[2]!, text: text.slice(m.index, i) });
    key.lastIndex = i;
  }
  return out;
}

/** A text's words: identifiers parted at their humps and their underscores, in lower case, each between spaces. */
const wordsOf = (s: string): string => ` ${s.replace(/([a-z\d])([A-Z])/g, "$1 $2").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;

/** The names of the language's own methods (an array's `push`, a string's `includes`): a call of one says no term. */
const BUILT_IN = new Set([Array.prototype, String.prototype, Object.prototype, Map.prototype, Set.prototype, Promise.prototype, Number.prototype].flatMap((p) => Object.getOwnPropertyNames(p)));

/** The words of code alone (`codeOf`), each call of the language's own methods (`xs.push(x)`) dropped. */
const codeWords = (code: string): string => wordsOf(code.replace(/\.\s*([A-Za-z_$][\w$]*)(?=\s*\()/g, (all: string, name: string) => (BUILT_IN.has(name) ? "." : all)));

/** The strings of a text's code (not those inside its comments or other strings), each whole, where it stands. */
function stringsOf(text: string, code: string): { readonly at: number; readonly end: number; readonly value: string }[] {
  const out: { at: number; end: number; value: string }[] = [];
  const re = /(["'])((?:\\.|(?!\1)[^\\\n])*)\1/g;
  for (let m = re.exec(text); m !== null; m = re.exec(text)) {
    if (code[m.index] !== m[1]) {
      re.lastIndex = m.index + 1;
      continue;
    }
    out.push({ at: m.index, end: m.index + m[0].length, value: m[2]! });
  }
  return out;
}

/**
 * Whether the string at `at` to `end` of code alone is named only to be passed over: a side of `!==`, or inside the test
 * of an `if` that goes on past it (`continue`, `return`, `break`).
 */
function passedOver(code: string, at: number, end: number): boolean {
  if (/!==?$/.test(code.slice(0, at).trimEnd()) || /^!==?/.test(code.slice(end).trimStart())) return true;
  const cond = /(?<![\w$])if\s*\(/g;
  for (let m = cond.exec(code); m !== null; m = cond.exec(code)) {
    const open = m.index + m[0].length - 1;
    const close = closeOf(code, open);
    if (open < at && end <= close && /^\s*\{?\s*(?:continue|return|break)\b/.test(code.slice(close))) return true;
  }
  return false;
}

/** The names a game's tests may give a maker: its id, and its id with the game's own prefix dropped (beast_bargain_bin, bargain_bin). */
export function makerNames(id: string, gameId: string): string[] {
  const pre = `${gameId.replace(/-/g, "_")}_`;
  return id.startsWith(pre) && id.length > pre.length ? [id, id.slice(pre.length)] : [id];
}

const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * The tests that prove an entry: each names its maker as a string whole (a name of `makerNames`; a table's entry by its
 * key), not only to pass it over; names its term in its code (its id, its name, its forms as words, also inside an
 * identifier, a last word's plural too; or a string that is its id or its name whole) or in its title; and asserts.
 * Comments and the printed words a test reads say nothing. Regressions (harness-words): a file that held the maker's id
 * and the term's name anywhere, as substrings, was a proof (verify r1: beast's audio test "proved" a megaphone that makes
 * panic, a pickaxe a pick), while beast's tests, which name a card by its key, proved none; and a test that named the
 * maker only to skip it, with the term in a comment, and tests that read only printed words, were proofs (verify r2:
 * beast's marks.test.ts "every word has a worth" for final_round's Block, giveaway.test.ts's "every reader says its
 * count" for Clear the Shelves' Used up).
 */
export function proofsOf(u: Unseen, term: { readonly name?: string | undefined; readonly forms?: readonly string[] | undefined }, files: readonly TestFile[], gameId: string): string[] {
  const names = makerNames(u.ref.id, gameId);
  const phrases = [...new Set([u.term, term.name ?? "", ...(term.forms ?? [])].map((x) => wordsOf(x.replace(/\?/g, "")).trim()).filter((x) => x !== ""))];
  const said = new RegExp(`\\s(?:${phrases.map(escape).join("|")})(?:s|es)?\\s`);
  const whole = new Set([u.term, u.term.replace(/-/g, "_"), ...(term.name === undefined ? [] : [term.name])]);
  const out: string[] = [];
  for (const f of files) {
    const tests = testBlocks(f.text).map((b) => ({ b, keyed: false }));
    const table = tableEntries(f.text, names).map((b) => ({ b, keyed: true }));
    for (const { b, keyed } of [...tests, ...table]) {
      const code = codeOf(b.text);
      if (!/\bexpect\s*\(|\bassert\b/.test(code)) continue;
      const strings = stringsOf(b.text, code);
      if (!keyed && !strings.some((s) => names.includes(s.value) && !passedOver(code, s.at, s.end))) continue;
      if (!said.test(wordsOf(b.title)) && !said.test(codeWords(code)) && !strings.some((s) => whole.has(s.value))) continue;
      out.push(`${f.path}:${b.line}${b.title === "" ? "" : ` "${b.title.length > 70 ? `${b.title.slice(0, 70)}...` : b.title}"`}`);
    }
  }
  return out;
}

const check: Check = {
  id: "wiki.maker-excused",
  rows: [TRUE_TO_ENGINE],
  level: "data",
  cls: "advisory",
  holds: NOT_HELD,
  stages: [...TERM_STAGES],
  plants: ["wiki.maker-unproved"],
  async run(_game, ctx) {
    const t = await termsFor(ctx);
    if (t.terms === null) return noRegistry(check, ctx, t.file);
    const unseen = t.reading.unseen ?? [];
    const files = (ctx as ExcusedCtx).testFiles ?? (await gameTests(ctx.gameId));
    const faults: Fault[] = [];
    const listed: string[] = [];
    for (const u of unseen) {
      const term = t.terms.terms.find((x) => x.id === u.term);
      const name = term?.name;
      const proofs = proofsOf(u, { name, forms: term?.forms }, files, ctx.gameId);
      const what = `${u.ref.kind} ${u.ref.id} makes ${u.term}`;
      if (proofs.length > 0) listed.push(`${what}: proved by ${proofs.slice(0, 2).join(", ")}${proofs.length > 2 ? ` and ${proofs.length - 2} more` : ""}`);
      else faults.push({ code: "wiki.maker-unproved", path: t.file, message: `${what} is excused from the engine's probe ("${u.why}") and no test of the game's (one it or test call, or an entry of a table of plays its tests run) names ${makerNames(u.ref.id, ctx.gameId).map((n) => `"${n}"`).join(" or ")} as a string, not only to pass it over, and ${name ?? u.term} in its code or its title, and asserts`, row: TRUE_TO_ENGINE, fix: `write a test in yard/games/${ctx.gameId}/ that sets up the moment the probe cannot reach and shows ${u.ref.id} giving ${name ?? u.term} as the term says` });
    }
    const evidence = unseen.length === 0 ? "the game's terms excuse no maker from the engine's probe (no reading.unseen)" : `${unseen.length} makers excused, read against ${files.length} test files: ${listed.length === 0 ? "none proved" : listed.join("; ")}`;
    return verdictOf(check, ctx, faults, unseen.length, evidence);
  },
};

export default check;
