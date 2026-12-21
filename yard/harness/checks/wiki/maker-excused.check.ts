// wiki.maker-excused (the YARD kit's design 2.6; row LN4001, the owner, 2026-12-19: "I should be able to ask it to
// explain how a particular mechanic works and get a clean answer"): a census of the makers a game excuses from
// `wiki.term-makers`' probe. Each `reading.unseen` entry of its terms (packages/wiki/src/roles.ts `Unseen`: a maker the
// engine's probe never reaches, with why) is listed with the test that proves the maker makes its term: one test of the
// game's own (an `it` or `test` call in a test file under its folder or its pack's, its title and body) that names the
// maker as a string whole (its id, or its id with the game's prefix dropped, the key a game's tests name a card by:
// beast's "bargain_bin" for beast_bargain_bin), names the term as words (its id, name or forms, also inside an
// identifier: `frightOf`, `usedPile`'s "used" does not make "used up", a title's "used up" does), and asserts
// (`expect`). An entry no test proves so is `wiki.maker-unproved`: the wiki says a thing makes a term, and nothing has
// run it.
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

/** The tests of a file: each `it(...)` and `test(...)` call in its code (`.only`, `.skip` and the like too), whole. */
export function testBlocks(text: string): TestBlock[] {
  const out: TestBlock[] = [];
  const code = codeOf(text);
  const call = /(?<![\w$.])(?:it|test)(?:\.(?:only|skip|concurrent|sequential|fails|todo))*\s*\(/g;
  for (let m = call.exec(code); m !== null; m = call.exec(code)) {
    const open = m.index + m[0].length - 1;
    const end = closeOf(code, open);
    const body = text.slice(m.index, end);
    const title = /^[^(]*\(\s*(["'`])((?:\\.|(?!\1)[^\\])*)\1/.exec(body)?.[2] ?? "";
    out.push({ line: text.slice(0, m.index).split("\n").length, title, text: body });
    call.lastIndex = end;
  }
  return out;
}

/** A text's words: identifiers parted at their humps and their underscores, in lower case, each between spaces. */
const wordsOf = (s: string): string => ` ${s.replace(/([a-z\d])([A-Z])/g, "$1 $2").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;

/** The names a game's tests may give a maker: its id, and its id with the game's own prefix dropped (beast_bargain_bin, bargain_bin). */
export function makerNames(id: string, gameId: string): string[] {
  const pre = `${gameId.replace(/-/g, "_")}_`;
  return id.startsWith(pre) && id.length > pre.length ? [id, id.slice(pre.length)] : [id];
}

const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * The tests that prove an entry: each names its maker as a string whole (a name of `makerNames`), its term as words (its
 * id, its name, its forms; a last word's plural too), and asserts. Regression (harness-words, 2026-12-21): a file that
 * held the maker's id and the term's name anywhere, as substrings, was a proof (beast's audio test, which names the
 * megaphone's sound and the panic sound, "proved" a megaphone that makes panic; a pickaxe "proved" a pick), while
 * beast's own tests, which name a card by its key ("bargain_bin", not beast_bargain_bin), proved none.
 */
export function proofsOf(u: Unseen, term: { readonly name?: string | undefined; readonly forms?: readonly string[] | undefined }, files: readonly TestFile[], gameId: string): string[] {
  const maker = new RegExp(`(["'\`])(?:${makerNames(u.ref.id, gameId).map(escape).join("|")})\\1`);
  const phrases = [...new Set([u.term, term.name ?? "", ...(term.forms ?? [])].map((x) => wordsOf(x.replace(/\?/g, "")).trim()).filter((x) => x !== ""))];
  const said = new RegExp(`\\s(?:${phrases.map(escape).join("|")})(?:s|es)?\\s`);
  const out: string[] = [];
  for (const f of files)
    for (const b of testBlocks(f.text))
      if (maker.test(b.text) && /\bexpect\s*\(|\bassert\b/.test(b.text) && said.test(wordsOf(b.text))) out.push(`${f.path}:${b.line}${b.title === "" ? "" : ` "${b.title.length > 70 ? `${b.title.slice(0, 70)}...` : b.title}"`}`);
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
      else faults.push({ code: "wiki.maker-unproved", path: t.file, message: `${what} is excused from the engine's probe ("${u.why}") and no test of the game's (one it or test call) names ${makerNames(u.ref.id, ctx.gameId).map((n) => `"${n}"`).join(" or ")} as a string and ${name ?? u.term} as words, and asserts`, row: TRUE_TO_ENGINE, fix: `write a test in yard/games/${ctx.gameId}/ that sets up the moment the probe cannot reach and shows ${u.ref.id} giving ${name ?? u.term} as the term says` });
    }
    const evidence = unseen.length === 0 ? "the game's terms excuse no maker from the engine's probe (no reading.unseen)" : `${unseen.length} makers excused, read against ${files.length} test files: ${listed.length === 0 ? "none proved" : listed.join("; ")}`;
    return verdictOf(check, ctx, faults, unseen.length, evidence);
  },
};

export default check;
