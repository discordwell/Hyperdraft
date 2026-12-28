// The shell is every game's: nothing outside its tests names a game, by its id, its folder or its title, and it reaches
// no game's content, no other client and no engine's rules. A game comes in only through its manifest's `client`, so one
// started tomorrow is held to this too. The stub (games/stub) and the bench (games/bench) are the shell's own.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { type Name, heldFiles, namesIn, namesOf } from "../node/game-names.ts";

const YARD = join(import.meta.dirname, "../../..");
const SHELL = join(YARD, "packages/shell");
const SELF = import.meta.filename;
const SKIP = new Set(["node_modules", "dist", "out", "test-results", "playwright-report", ".runlog"]);

function files(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (SKIP.has(f)) return [];
    return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx|html|css)$/.test(f) && p !== SELF ? [p] : [];
  });
}

/** What a file imports: every `from "x"`, `import "x"` and `import("x")`. */
function importsOf(text: string): string[] {
  return [...text.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)["']([^"']+)["']/g)].map((m) => m[1]!);
}

/** Packages a shell file may not import: a game's content, the first game's client, an engine's rules. */
const BANNED_PACKAGES = /^@yard\/(?:content-[\w-]+|client|core|mechanics|sim|wiki|players|discover)(?:\/|$)/;
/** Folders a shell file may not reach into. The client template is a game's client: importing it would carry one game into every game's build. */
const BANNED_PATHS = [/^packages\/content-[\w-]+\//, /^packages\/client\//, /^packages\/(?:core\/src|mechanics|sim|wiki|players|discover)\//, /^games\//, /^harness\/scaffold\/(?:content|client)\//, /^harness\/ground\//];

/** Of the wiki, what runs in a page, which any shell file may import and which takes nothing but types from the engine; and what reads a game from disk, for the build alone. */
const WIKI_TERMS = ["packages/wiki/src/registry.ts", "packages/wiki/src/match.ts", "packages/wiki/src/entries.ts", "packages/wiki/src/find.ts", "packages/wiki/src/meant.ts", "packages/wiki/src/speaks.ts"];
const WIKI_AT_BUILD = ["packages/wiki/src/load-terms.ts", "packages/wiki/bin/ask.ts", "packages/wiki/bin/entries.ts", "packages/wiki/src/plan/load.ts", "packages/wiki/src/plan/look.ts"];

/** The checks that deal a pack's fights to draw its pages: they run in Node with the engine, and are in no page. */
const CHECKS = ["packages/shell/node/sweep.tsx", "packages/shell/node/sweep-types.ts", "packages/shell/node/choices.tsx", "packages/shell/node/choices-types.ts"];
const FOR_CHECKS = /^packages\/(?:core|sim)\/src\//;

/** Why an import of `spec` from `file` (both relative to yard/) is not allowed, or null. */
function badImport(file: string, spec: string): string | null {
  if (BANNED_PACKAGES.test(spec)) return `imports ${spec}`;
  if (!spec.startsWith(".")) return null;
  const to = relative(YARD, resolve(YARD, file, "..", spec));
  if (WIKI_TERMS.includes(to)) return null;
  if (file.startsWith("packages/shell/bin/") && WIKI_AT_BUILD.includes(to)) return null;
  // The frame's test asks the page a run is planned on which colours it has: no source of the shell may.
  if (file.startsWith("packages/shell/test/") && to === "packages/wiki/src/plan/look.ts") return null;
  // The templates' own tests read them, as a test may read the game it is a fixture of; the bench fixture is a game's
  // client (games/bench), on the template and the scaffold's pack.
  if (file.startsWith("packages/shell/test/") && /^harness\/(scaffold|ground)\/client\//.test(to)) return null;
  if (file.startsWith("packages/shell/test/bench/")) return null;
  if (CHECKS.includes(file) && FOR_CHECKS.test(to)) return null;
  if (file.startsWith("packages/shell/src/") && CHECKS.includes(to)) return `imports ${to}`;
  return BANNED_PATHS.some((re) => re.test(to)) ? `imports ${to}` : null;
}

/** Every game's id (quoted, or as its folder), its title, and the first game's own words; never the stub's. */
function gameNames(): Name[] {
  const games = readdirSync(join(YARD, "games")).filter((g) => g !== "stub" && g !== "bench" && existsSync(join(YARD, "games", g, "game.json")));
  const out: Name[] = games.flatMap((g) => namesOf(JSON.parse(readFileSync(join(YARD, "games", g, "game.json"), "utf8")) as { readonly id: string; readonly title: string }));
  // The first game's storage namespace, its hero and its city, which its manifest does not spell.
  for (const w of ["noir", "augie", "harrow"]) out.push({ what: `the first game's word ${w}`, re: new RegExp(`\\b${w}\\b`, "i") });
  return out;
}

const names = gameNames(), importsIn = (f: string): readonly string[] => importsOf(readFileSync(join(YARD, f), "utf8"));

describe("the shell", () => {
  it("imports no game's content, no other client and no engine's rules", () => {
    const why = (f: string, s: string): readonly string[] => ((x) => (x === null ? [] : [`${f}: ${x}`]))(badImport(f, s));
    expect(files(SHELL).map((f) => relative(YARD, f)).flatMap((f) => importsIn(f).flatMap((s) => why(f, s)))).toEqual([]);
    const typed = (f: string) => importsOf(readFileSync(join(YARD, f), "utf8").replace(/\bimport\s+type\s[^;]*;/g, ""));
    expect(WIKI_TERMS.flatMap((f) => typed(f).filter((s) => !WIKI_TERMS.includes(relative(YARD, resolve(YARD, f, "..", s)))).map((s) => `${f}: ${s}`))).toEqual([]);
  });

  it("names no game, nor does what a new game's client starts from", () => {
    expect(heldFiles(YARD).flatMap((f) => namesIn(relative(YARD, f), readFileSync(f, "utf8"), names))).toEqual([]);
  });

  it("would be caught at it", () => {
    const store = "packages/shell/src/app/store.ts";
    for (const s of ["@yard/content-noir", "@yard/core", "@yard/wiki", "../../../client/src/main.tsx", "../../../../games/delve/content/index.ts", "../../../../harness/scaffold/client/table.tsx", "../../../wiki/bin/ask.ts", "../../node/sweep.tsx"]) expect(badImport(store, s), s).not.toBeNull();
    for (const s of ["@yard/protocol", "../../../wiki/src/registry.ts"]) expect(badImport(store, s), s).toBeNull();
    expect(namesIn("x.ts", 'const id = "delve";', names)).toHaveLength(1);
    // A title that ends in a mark was never seen (2026-12-20), and one is not found inside another word.
    const marked = namesOf({ id: "zz-marked", title: "Delve!" });
    expect(["// Delve!", "the title Delve! is said", "Undelve! is another", "to delve into it"].map((line) => namesIn("x.ts", line, marked).length)).toEqual([1, 1, 0, 0]);
  });
});
