// wiki.maker-excused (the YARD kit's design 2.6; row LN4001, the owner, 2026-12-19: "I should be able to ask it to
// explain how a particular mechanic works and get a clean answer"): a census of the makers a game excuses from
// `wiki.term-makers`' probe. Each `reading.unseen` entry of its terms (packages/wiki/src/roles.ts `Unseen`: a maker the
// engine's probe never reaches, with why) is listed with the test that proves the maker makes its term: one test of the
// game's own that runs (an `it` or `test` call in a test file under its folder or its pack's, `.each`'s table with it;
// or an entry of a table of plays keyed by the maker, in a file whose tests run it; never one `.skip`ped, `.todo`,
// `.fails` or in a `describe.skip`) that names the maker as a string whole (its id, or its id with the game's prefix
// dropped, the key a game's tests name a card by: beast's "bargain_bin" for beast_bargain_bin), not only to pass it over
// (`if (k === "final_round") continue`, `k !== "final_round"`); and asserts on the term: names it inside an `expect` or an
// `assert`, or in a value one reads (its id, name or forms in the code, also inside an identifier: `frightOf`;
// `usedPile`'s "used" does not make "used up"; a string that is the term's id or name whole), never only in its title,
// in a comment, inside the printed words it reads or as a key of the data it sets up. An entry no test proves so is
// `wiki.maker-unproved`: the wiki says a thing makes a term, and nothing has run it.
//
// Advisory: a list for a person to read, holding no stage.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import type { Unseen } from "../../../packages/wiki/src/roles.ts";
import type { Check, Ctx, Fault } from "../types.ts";
import { WIKI_WORDS, TERM_STAGES, TRUE_TO_ENGINE, noRegistry, termsFor, verdictOf } from "./terms-read.ts";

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

/**
 * One test of a file: where it starts (its line), its title, its whole text (title and body), and whether it runs and
 * is held to pass (`runs`: not `.skip`, `.todo`, `.fails`, and in no `describe.skip` or `describe.todo`).
 */
export type TestBlock = { readonly line: number; readonly title: string; readonly text: string; readonly runs: boolean };

/** The modifiers of a test or a suite that keep it from running, or run it held to fail. */
const IDLE = /\.(?:skip|todo|fails)\b/;

/** Where the suites that never run stand in code alone (`codeOf`): `describe.skip(...)`, `describe.todo(...)`, `xdescribe(...)`, whole. */
function idleSuites(code: string): (readonly [number, number])[] {
  const out: (readonly [number, number])[] = [];
  const call = /(?<![\w$.])(?:(?:describe|suite)((?:\.(?:only|skip|concurrent|sequential|shuffle|todo|each))*)|xdescribe)\s*\(/g;
  for (let m = call.exec(code); m !== null; m = call.exec(code)) {
    if (m[0].startsWith("xdescribe") || IDLE.test(m[1] ?? "")) out.push([m.index, closeOf(code, m.index + m[0].length - 1)]);
  }
  return out;
}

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
 * `.each(table)(title, fn)` with its table; each said to run or not (`runs`). Regressions (harness-words): `it.each` was
 * read as no test, so a maker its table named and its body proved stayed unproved (verify r2); and a test that never
 * runs (`it.skip`, one inside `describe.skip`) or runs held to fail (`it.fails`) was a proof (verify r3, its M11, M13, M16).
 */
export function testBlocks(text: string): TestBlock[] {
  const out: TestBlock[] = [];
  const code = codeOf(text);
  const idle = idleSuites(code);
  const call = /(?<![\w$.])(?:it|test)((?:\.(?:only|skip|concurrent|sequential|fails|todo|each))*)\s*\(/g;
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
    const runs = !IDLE.test(m[1] ?? "") && !idle.some(([a, b]) => a < m.index && m.index < b);
    out.push({ line: text.slice(0, m.index).split("\n").length, title, text: text.slice(m.index, end), runs });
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
  if (names.length === 0 || !testBlocks(text).some((b) => b.runs)) return [];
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
    out.push({ line: text.slice(0, m.index).split("\n").length, title: m[2]!, text: text.slice(m.index, i), runs: true });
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

/** The index past the end of the statement whose part starts at `from`, in code alone: a `;` or a line end that ends it, or the bracket round it closing. */
function statementEnd(code: string, from: number): number {
  let depth = 0;
  for (let i = from; i < code.length; i++) {
    const c = code[i]!;
    if (c === "(" || c === "[" || c === "{") depth++;
    else if (c === ")" || c === "]" || c === "}") {
      if (depth === 0) return i;
      depth--;
    } else if (depth === 0 && c === ";") return i;
    else if (depth === 0 && c === "\n") {
      // A line goes on where it ends on an operator or the next starts with one (a chain, a ternary's arm).
      const before = code.slice(from, i).trimEnd().slice(-1);
      const after = code.slice(i + 1).trimStart().charAt(0);
      if (!/[=+\-*/%&|^<>,(?:.!]/.test(before) && !/[.?:+\-*/%&|^<>=,)\]}]/.test(after)) return i;
    }
  }
  return code.length;
}

/**
 * Where a test asserts, in code alone (`codeOf`): each `expect(...)` or `assert(...)` (`expect.soft`, `assert.equal` the
 * same) with the chain of its matcher after it (`.not.toBe(2)`), whole.
 */
export function assertions(code: string): (readonly [number, number])[] {
  const out: (readonly [number, number])[] = [];
  const start = /(?<![\w$.])(?:expect|assert)(?:\.[\w$]+)*\s*\(/g;
  for (let m = start.exec(code); m !== null; m = start.exec(code)) {
    let end = closeOf(code, m.index + m[0].length - 1);
    for (let link = /^\s*\??\.\s*[\w$]+/.exec(code.slice(end)); link !== null; link = /^\s*\??\.\s*[\w$]+/.exec(code.slice(end))) {
      end += link[0].length;
      const call = /^\s*\(/.exec(code.slice(end));
      if (call !== null) end = closeOf(code, end + call[0].length - 1);
    }
    out.push([m.index, end]);
    start.lastIndex = end;
  }
  return out;
}

/**
 * Where a test makes a value its assertions read, in code alone: each name an assertion names, where it is declared or
 * given (`const got = r.fright(1)`, `n += frightOf(s)`, `out.push(...)`), from its `=` (or the call's bracket) to its
 * statement's end.
 */
function readers(code: string, asserts: readonly (readonly [number, number])[]): (readonly [number, number])[] {
  const read = new Set(asserts.flatMap(([a, z]) => code.slice(a, z).match(/[A-Za-z_$][\w$]*/g) ?? []));
  const out: (readonly [number, number])[] = [];
  const declared = /(?<![\w$.])(?:const|let|var)\s+([^=;]+?)\s*=(?![=>])/g;
  for (let m = declared.exec(code); m !== null; m = declared.exec(code)) {
    if ((m[1]!.match(/[A-Za-z_$][\w$]*/g) ?? []).some((n) => read.has(n))) out.push([m.index + m[0].length, statementEnd(code, m.index + m[0].length)]);
  }
  const given = /(?<![\w$.])([A-Za-z_$][\w$]*)\s*(?:[-+*/%]|\|\||&&|\?\?)?=(?![=>])/g;
  for (let m = given.exec(code); m !== null; m = given.exec(code)) if (read.has(m[1]!)) out.push([m.index + m[0].length, statementEnd(code, m.index + m[0].length)]);
  const put = /(?<![\w$.])([A-Za-z_$][\w$]*)\s*\.\s*(?:push|unshift|set|add)\s*\(/g;
  for (let m = put.exec(code); m !== null; m = put.exec(code)) if (read.has(m[1]!)) out.push([m.index + m[0].length - 1, closeOf(code, m.index + m[0].length - 1)]);
  return out;
}

/** Whether the word or string at `at` in code alone is an object's key (`{ fright: 8 }`, `, "push": 3`): data a test sets up, not what it reads. */
const isKey = (code: string, at: number, end: number): boolean => /[{,]\s*$/.test(code.slice(0, at)) && /^\s*:(?!:)/.test(code.slice(end));

/** Code alone with every object's key blanked (`{ nerve: 8, fright: 8 }` keeps its numbers, not its keys). */
const keysBlanked = (code: string): string => code.replace(/([{,]\s*)([A-Za-z_$][\w$]*)(?=\s*:(?!:))/g, (_all: string, lead: string, key: string) => `${lead}${" ".repeat(key.length)}`);

/** The names a game's tests may give a maker: its id, and its id with the game's own prefix dropped (beast_bargain_bin, bargain_bin). */
export function makerNames(id: string, gameId: string): string[] {
  const pre = `${gameId.replace(/-/g, "_")}_`;
  return id.startsWith(pre) && id.length > pre.length ? [id, id.slice(pre.length)] : [id];
}

const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * The tests that prove an entry: each runs (`TestBlock.runs`); names its maker as a string whole (a name of
 * `makerNames`; a table's entry by its key), not only to pass it over; and asserts on its term: names it (its id, its
 * name, its forms as words, also inside an identifier, a last word's plural too; or a string that is its id or its name
 * whole) inside an assertion, or in a value one reads (`const got = r.fright(1)`), never only as the key of data it sets
 * up. Comments, a test's title and the printed words a test reads say nothing. Regressions (harness-words): a file that
 * held the maker's id and the term's name anywhere, as substrings, was a proof (verify r1: beast's audio test "proved" a
 * megaphone that makes panic, a pickaxe a pick), while beast's tests, which name a card by its key, proved none; a test
 * that named the maker only to skip it, with the term in a comment, and tests that read only printed words, were proofs
 * (verify r2: beast's marks.test.ts "every word has a worth" for final_round's Block, giveaway.test.ts's "every reader
 * says its count" for Clear the Shelves' Used up); and a test that never runs or runs held to fail, one that names the
 * term only in its title, and one that names it only in the room it sets up and asserts something else were proofs
 * (verify r3, its M11 to M16: beast's marks.test.ts "Final Round shuts the door now" for Final Round's Fright and Push,
 * asserting only what is caged and the hero's health).
 */
export function proofsOf(u: Unseen, term: { readonly name?: string | undefined; readonly forms?: readonly string[] | undefined }, files: readonly TestFile[], gameId: string): string[] {
  const names = makerNames(u.ref.id, gameId);
  const phrases = [...new Set([u.term, term.name ?? "", ...(term.forms ?? [])].map((x) => wordsOf(x.replace(/\?/g, "")).trim()).filter((x) => x !== ""))];
  const said = new RegExp(`\\s(?:${phrases.map(escape).join("|")})(?:s|es)?\\s`);
  const whole = new Set([u.term, u.term.replace(/-/g, "_"), ...(term.name === undefined ? [] : [term.name])]);
  // The term's words of four letters or more, each with its "-ed" or "-s" dropped where four letters stay ("creeped", "creep").
  const stems = [...new Set(phrases.flatMap((p) => p.split(" ")).filter((w) => w.length >= 4).flatMap((w) => [w, w.replace(/(?:ed|s)$/, "")]).filter((w) => w.length >= 4))];
  const out: string[] = [];
  for (const f of files) {
    const tests = testBlocks(f.text).map((b) => ({ b, keyed: false }));
    const table = tableEntries(f.text, names).map((b) => ({ b, keyed: true }));
    for (const { b, keyed } of [...tests, ...table]) {
      if (!b.runs) continue;
      const code = codeOf(b.text);
      const asserts = assertions(code);
      if (asserts.length === 0) continue;
      const strings = stringsOf(b.text, code);
      if (!keyed && !strings.some((s) => names.includes(s.value) && !passedOver(code, s.at, s.end))) continue;
      const reads = readers(code, asserts);
      const inside = (spans: readonly (readonly [number, number])[], at: number, end: number) => spans.some(([a, z]) => a <= at && end <= z);
      const words = [...asserts.map(([a, z]) => code.slice(a, z)), ...reads.map(([a, z]) => keysBlanked(code.slice(a, z)))].map(codeWords).join(" ");
      const named = strings.some((s) => whole.has(s.value) && (inside(asserts, s.at, s.end) || (inside(reads, s.at, s.end) && !isKey(code, s.at, s.end))));
      // A title that names the term, with an assertion that reads it by a word of it, the game's own name for the count
      // (beast's `creepOf` under "each give of Creeped Out gives 1 more", `r.s.noise` under "the big noise").
      const byTitle = said.test(wordsOf(b.title)) && stems.some((w) => words.includes(` ${w} `));
      if (!said.test(words) && !named && !byTitle) continue;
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
  side: WIKI_WORDS,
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
      else faults.push({ code: "wiki.maker-unproved", path: t.file, message: `${what} is excused from the engine's probe ("${u.why}") and no test of the game's that runs (one it or test call, or an entry of a table of plays its tests run) names ${makerNames(u.ref.id, ctx.gameId).map((n) => `"${n}"`).join(" or ")} as a string, not only to pass it over, and asserts on ${name ?? u.term} (names it in an expect or an assert, or in a value one reads)`, row: TRUE_TO_ENGINE, fix: `write a test in yard/games/${ctx.gameId}/ that sets up the moment the probe cannot reach and shows ${u.ref.id} giving ${name ?? u.term} as the term says` });
    }
    const evidence = unseen.length === 0 ? "the game's terms excuse no maker from the engine's probe (no reading.unseen)" : `${unseen.length} makers excused, read against ${files.length} test files: ${listed.length === 0 ? "none proved" : listed.join("; ")}`;
    return verdictOf(check, ctx, faults, unseen.length, evidence);
  },
};

export default check;
