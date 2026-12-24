// What a measure's chunk rests on of the code (harness unit IB, item 3). A measure's cache was keyed by a hash of every
// file under core, mechanics and sim: on delve's A3 the lane took the trunk twice between starts, each time changing
// files there, and the start of 2026-12-15 04:20Z read 0 of 3,920 chunks from a cache of 1,671. It played 128 of them
// again, and all 128 came out the same as their copies: nothing a run did had changed.
//
// A chunk's key rests here on what its runs load and read, as a run reads it:
// - **the files its runs load**: the closure of static imports (and dynamic imports of a written path) from the worker
//   thread that plays the chunk, the game's pack and the files its players name, not every file of a folder. A file no
//   run of the game loads (another game's module, a game's forks and measuring tools, a measure's reader or a bin)
//   changes no chunk. The worker loads the sim's whole index, so every sim file is read: a run is the same whichever of
//   them loads first (the probe pack's arms, digest 47fc94f92e80, under either order), but what a file only loaded
//   does at its load is not proved nothing;
// - **the data its players read by path**: the sim's run policy tables (packages/sim/policy) and the game's own, which
//   the players read by name and which no hash named before (a refit there left every chunk and result standing);
// - **as a run reads them**: a file's TypeScript types and its comments are not run, so a change to a comment or a
//   type alone changes no chunk. White space is read as one space, or one line break where it holds one (a line
//   break can end a statement).
//
// What this cannot narrow: a change to code a run executes changes the key, whether or not it changes a run; that is
// known only by playing the run. On delve both of the lane's merges changed such code (census.ts and the route planner
// at 23:59Z, core's observe.ts and fence.ts at 06:55Z).

import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { dirname, join, relative, resolve } from "node:path";
import { OWN_TABLE } from "@yard/sim";
import { PLAY_SILENT } from "./census.ts";

// ---- a file as a run reads it ------------------------------------------------------------------------------------------

/** Keywords after which a `/` starts a regular expression, not a division. */
const BEFORE_REGEX = new Set(["return", "typeof", "instanceof", "in", "of", "new", "delete", "void", "throw", "case", "do", "else", "yield", "await"]);

/**
 * JavaScript with every comment taken out and each run of white space made one space, or one line break where it held
 * one; strings, templates and regular expressions kept as written. Throws where the text does not lex (an unclosed
 * string, template, comment or expression), so a caller falls back to the text as it is.
 */
export function withoutComments(src: string): string {
  const out: string[] = [];
  let i = 0;
  const n = src.length;
  // What the last token was, for a `/`: after a value it divides, elsewhere it opens a regular expression.
  let value = false;
  // The brace depth at each open template substitution.
  const subs: number[] = [];
  let depth = 0;
  let space: "" | " " | "\n" = "";
  const emit = (s: string): void => {
    if (space !== "" && out.length > 0) out.push(space);
    space = "";
    out.push(s);
  };
  const template = (from: number): number => {
    // From inside a template's text: to its end (returns past the backtick) or to a substitution (past `${`).
    let j = from;
    while (j < n) {
      const c = src[j]!;
      if (c === "\\") j += 2;
      else if (c === "`") return j + 1;
      else if (c === "$" && src[j + 1] === "{") {
        subs.push(depth);
        depth++;
        return j + 2;
      } else j++;
    }
    throw new Error("an unclosed template");
  };
  while (i < n) {
    const c = src[i]!;
    const d = src[i + 1];
    if (c === " " || c === "\t" || c === "\r" || c === "\n" || c === "\f" || c === "\v" || c === " " || c === "﻿") {
      if (c === "\n") space = "\n";
      else if (space === "") space = " ";
      i++;
      continue;
    }
    if (c === "/" && d === "/") {
      while (i < n && src[i] !== "\n") i++;
      continue;
    }
    if (c === "/" && d === "*") {
      const e = src.indexOf("*/", i + 2);
      if (e < 0) throw new Error("an unclosed comment");
      if (src.slice(i, e).includes("\n")) space = "\n";
      else if (space === "") space = " ";
      i = e + 2;
      continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < n && src[j] !== c) {
        if (src[j] === "\\") j++;
        else if (src[j] === "\n") throw new Error("an unclosed string");
        j++;
      }
      if (j >= n) throw new Error("an unclosed string");
      emit(src.slice(i, j + 1));
      i = j + 1;
      value = true;
      continue;
    }
    if (c === "`") {
      const j = template(i + 1);
      emit(src.slice(i, j));
      i = j;
      value = src[j - 1] === "`";
      continue;
    }
    if (c === "}" && subs.length > 0 && subs[subs.length - 1] === depth - 1) {
      subs.pop();
      depth--;
      const j = template(i + 1);
      emit(src.slice(i, j));
      i = j;
      value = src[j - 1] === "`";
      continue;
    }
    if (c === "/" && !value) {
      let j = i + 1;
      let cls = false;
      while (j < n) {
        const x = src[j]!;
        if (x === "\n") throw new Error("an unclosed regular expression");
        if (x === "\\") j++;
        else if (x === "[") cls = true;
        else if (x === "]") cls = false;
        else if (x === "/" && !cls) break;
        j++;
      }
      if (j >= n) throw new Error("an unclosed regular expression");
      j++;
      while (j < n && /[a-z]/i.test(src[j]!)) j++;
      emit(src.slice(i, j));
      i = j;
      value = true;
      continue;
    }
    if (/[A-Za-z_$\u0080-￿]/.test(c) || (c === "#" && /[A-Za-z_$]/.test(d ?? ""))) {
      let j = i + 1;
      while (j < n && /[\w$\u0080-￿]/.test(src[j]!)) j++;
      const word = src.slice(i, j);
      emit(word);
      i = j;
      value = !BEFORE_REGEX.has(word);
      continue;
    }
    if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(d ?? ""))) {
      let j = i + 1;
      while (j < n && /[\w.]/.test(src[j]!)) j++;
      emit(src.slice(i, j));
      i = j;
      value = true;
      continue;
    }
    if (c === "{") depth++;
    if (c === "}") depth--;
    emit(c);
    i++;
    value = c === ")" || c === "]" || c === "}";
  }
  if (subs.length > 0) throw new Error("an unclosed template substitution");
  return out.join("");
}

/** A file as a run reads it: a TypeScript file without its types and comments (as it is, where it does not lex); data as it is. */
export function runtimeText(path: string, text: string): string {
  if (!path.endsWith(".ts")) return text;
  try {
    return withoutComments(stripTypeScriptTypes(text, { mode: "strip" }));
  } catch {
    return text;
  }
}

// ---- what a run loads ----------------------------------------------------------------------------------------------------

/** Each workspace package's name and its entry, read from packages/<dir>/package.json. */
function packagesOf(yardRoot: string): ReadonlyMap<string, { readonly dir: string; readonly exports: Readonly<Record<string, string>> }> {
  const out = new Map<string, { dir: string; exports: Record<string, string> }>();
  const root = join(yardRoot, "packages");
  if (!existsSync(root)) return out;
  for (const d of readdirSync(root)) {
    const f = join(root, d, "package.json");
    if (!existsSync(f)) continue;
    try {
      const p = JSON.parse(readFileSync(f, "utf8")) as { readonly name?: string; readonly exports?: string | Record<string, string | Record<string, string>> };
      if (typeof p.name !== "string") continue;
      const ex = typeof p.exports === "string" ? { ".": p.exports } : Object.fromEntries(Object.entries(p.exports ?? {}).flatMap(([k, v]) => (typeof v === "string" ? [[k, v]] : typeof v?.["import"] === "string" ? [[k, v["import"]]] : typeof v?.["default"] === "string" ? [[k, v["default"]]] : [])));
      out.set(p.name, { dir: join(root, d), exports: ex });
    } catch {
      // Not a package this reads.
    }
  }
  return out;
}

/** The specifiers a module imports at run time (static, re-exported, and dynamic with a written path), from its runtime text. */
export function importsOf(js: string): string[] {
  const out: string[] = [];
  for (const re of [/\bimport\s*(?:[\w$*{}\s,]+?\s*from\s*)?["']([^"']+)["']/g, /\bexport\s*(?:\*(?:\s*as\s+[\w$]+)?|\{[^}]*\})\s*from\s*["']([^"']+)["']/g, /\bimport\s*\(\s*["']([^"']+)["']\s*[,)]/g]) for (const m of js.matchAll(re)) out.push(m[1]!);
  return out;
}

/**
 * The files `roots` load (a root that is a folder: each source file in it), every module they import at run time read to
 * the end: relative paths, and `@yard/<name>` to its package's entry. Node's own modules and packages from outside the
 * workspace are not read. Sorted, absolute.
 */
export function loadedFiles(yardRoot: string, roots: readonly string[], read: (path: string) => string = (p) => readFileSync(p, "utf8")): string[] {
  const pkgs = packagesOf(yardRoot);
  const seen = new Set<string>();
  const todo: string[] = [];
  for (const r of roots) {
    if (!existsSync(r)) continue;
    if (statSync(r).isFile()) todo.push(resolve(r));
    else
      todo.push(
        ...readdirSync(r, { withFileTypes: true, recursive: true })
          .filter((e) => e.isFile() && (e.name.endsWith(".ts") || e.name.endsWith(".json")) && !e.name.endsWith(".test.ts"))
          .map((e) => join(e.parentPath, e.name)),
      );
  }
  const target = (from: string, spec: string): string | null => {
    if (spec.startsWith("./") || spec.startsWith("../")) return resolve(dirname(from), spec);
    const m = /^(@yard\/[^/]+)(\/.*)?$/.exec(spec);
    if (m === null) return null;
    const p = pkgs.get(m[1]!);
    const entry = p?.exports[m[2] === undefined ? "." : `.${m[2]}`];
    return p === undefined || entry === undefined ? null : resolve(p.dir, entry);
  };
  while (todo.length > 0) {
    const f = todo.pop()!;
    if (seen.has(f) || !existsSync(f)) continue;
    seen.add(f);
    if (!f.endsWith(".ts")) continue;
    for (const spec of importsOf(runtimeText(f, read(f)))) {
      const t = target(f, spec);
      if (t !== null && !seen.has(t)) todo.push(t);
    }
  }
  return [...seen].sort();
}

/** The hash of `files` as a run reads them (runtimeText), each named from yard/. */
export function codeHash(yardRoot: string, files: readonly string[], read: (path: string) => string = (p) => readFileSync(p, "utf8")): string {
  const h = createHash("sha256");
  for (const f of [...files].sort()) h.update(relative(yardRoot, f)).update("\0").update(runtimeText(f, read(f))).update("\0");
  return h.digest("hex").slice(0, 16);
}

/** Every string in a value that names a file, read from yard/ or as it is: the files a player's spec reads by path. */
export function filesNamed(yardRoot: string, x: unknown, out: Set<string> = new Set()): Set<string> {
  if (typeof x === "string") {
    for (const p of [resolve(yardRoot, x), x]) if (p.length < 4096 && /\.(ts|json)$/.test(p) && existsSync(p) && statSync(p).isFile()) out.add(resolve(p));
  } else if (Array.isArray(x)) for (const y of x) filesNamed(yardRoot, y, out);
  else if (typeof x === "object" && x !== null) for (const y of Object.values(x)) filesNamed(yardRoot, y, out);
  return out;
}

/**
 * What a chunk of whole runs by arm rests on of the code: the files the worker thread that plays it loads (worker.ts
 * and what it imports, every job's module and the sim's whole index among them), what the game's pack imports of the
 * code (its mechanics, core's, the shared modules'), the files the players' specs name (a fitted run policy, a lift
 * table), the game's own run policy table and the sim's, which the players read by name; each as a run reads it. Not the game's whole
 * players folder: delve's holds its forks and measuring tools, which import the harness and every sim file, and which no
 * such run loads. Not the pack's content: each chunk is keyed by the content its arm plays. `read` stands in for the
 * disk in a test.
 */
export type CensusCode = { readonly pack: string; readonly specs: readonly unknown[] };

export function censusCodeFiles(yardRoot: string, x: CensusCode, read?: (path: string) => string): string[] {
  const named = filesNamed(yardRoot, x.specs);
  // A player that names no run policy plays by the game's own table, where it keeps one (sim own-table.ts).
  const own = resolve(dirname(dirname(resolve(x.pack))), OWN_TABLE);
  if (existsSync(own)) named.add(own);
  // A chunk runs on discover's worker thread, which loads every job's module and the sim's whole index.
  const roots = [join(yardRoot, "packages/discover/src/worker.ts"), x.pack, ...named, join(yardRoot, "packages/sim/policy")];
  // The pack's own folder is content, which every chunk is keyed by already, arm by arm (arm-standing.ts armContent):
  // its files stand here only as its mechanics, as in the engine's hash (strength.ts engineHash), and as the files the
  // players name. Kept here, a card retuned in a fix round would send every arm's chunks cold.
  const packRoot = dirname(dirname(resolve(x.pack)));
  const code = (f: string): boolean => !f.startsWith(`${packRoot}/`) || f.startsWith(`${packRoot}/mechanics/`) || named.has(f);
  // The sim's progress and timing files are loaded and never read by a run (census.ts PLAY_SILENT).
  return loadedFiles(yardRoot, roots, read).filter((f) => code(f) && !PLAY_SILENT.includes(relative(yardRoot, f)));
}

export function censusCodeStamp(yardRoot: string, x: CensusCode, read?: (path: string) => string): string {
  return codeHash(yardRoot, censusCodeFiles(yardRoot, x, read), read);
}
