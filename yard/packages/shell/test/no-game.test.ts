// The shell names no game (docs/yard/harness/X5-shell.md): no file under packages/shell imports a game's content, the
// first game's client or an engine's rules (but the two checks that deal a pack's fights to draw its pages, `CHECKS`,
// which run in Node and are in no page), and none outside its tests names a game, by its id (a string or a path),
// its folder or its title; the client template (harness/scaffold/client, which a game's T7 copies) names none either. A
// game reaches the shell only through its manifest's `client` (`virtual:yard-game`). A test may name a game it is a
// fixture of (the first game's build is unchanged: test/build.test.ts). The names come from the manifests, so a game
// started tomorrow is covered; the stub (games/stub) and the bench (games/bench, its client test/bench/) are the
// shell's own proofs and are not names to hide.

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
export function importsOf(text: string): string[] {
  return [...text.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)["']([^"']+)["']/g)].map((m) => m[1]!);
}

/** Packages a shell file may not import: a game's content, the first game's client, an engine's rules. */
const BANNED_PACKAGES = /^@yard\/(?:content-[\w-]+|client|core|mechanics|sim|wiki|players|discover)(?:\/|$)/;
/**
 * Folders of the repository a shell file may not reach into; the manifest reader (core/node) is how a game is found.
 * The client template is a game's client (the stub's), and it imports its pack and core's rules: a shell file that
 * imported it would carry one game into every game's build (the X5 check, 2026-12-08, planted it and this lint passed).
 */
const BANNED_PATHS = [/^packages\/content-[\w-]+\//, /^packages\/client\//, /^packages\/(?:core\/src|mechanics|sim|wiki|players|discover)\//, /^games\//, /^harness\/scaffold\/(?:content|client)\//, /^harness\/ground\//];

/**
 * The two halves of the wiki package a shell file may reach, by path (the YARD kit, 2026-12-19: a game's terms are drawn
 * in the game, and its build writes wiki/ask.json). The browser half (the registry and its matcher; since 2026-12-24 what
 * a wiki knows, how one finds something in it, and how a sign over a foe stands in its tables: entries.ts, find.ts, meant.ts) takes nothing
 * but types from the engine, which a test below holds, so any shell file may import it. The half that reads a game from
 * disk and writes the file, and the page its runs are planned from, runs in Node at build time and is in no bundle: only the shell's build script may import it.
 * The rest of the wiki (its builder, its cases, the sim) stays out.
 */
const WIKI_TERMS = ["packages/wiki/src/registry.ts", "packages/wiki/src/match.ts", "packages/wiki/src/entries.ts", "packages/wiki/src/find.ts", "packages/wiki/src/meant.ts"];
const WIKI_AT_BUILD = ["packages/wiki/src/load-terms.ts", "packages/wiki/bin/ask.ts", "packages/wiki/bin/entries.ts", "packages/wiki/src/plan/load.ts", "packages/wiki/src/plan/look.ts"];

/**
 * The checks a client's tests draw every page of its pack with (the harness's, here since 2026-12-22): they build the
 * pack's states with the engine and the sim's players, and are handed the game. No source of the shell may import them.
 */
const CHECKS = ["packages/shell/node/sweep.tsx", "packages/shell/node/sweep-types.ts", "packages/shell/node/choices.tsx", "packages/shell/node/choices-types.ts"];
const FOR_CHECKS = /^packages\/(?:core|sim)\/src\//;

/** Why an import of `spec` from `file` (both relative to yard/) is not allowed, or null. */
export function badImport(file: string, spec: string): string | null {
  if (BANNED_PACKAGES.test(spec)) return `imports ${spec}`;
  if (!spec.startsWith(".")) return null;
  const to = relative(YARD, resolve(YARD, file, "..", spec));
  if (WIKI_TERMS.includes(to)) return null;
  if (file.startsWith("packages/shell/bin/") && WIKI_AT_BUILD.includes(to)) return null;
  // The frame's test asks the page a run is planned on which colours it has: no source of the shell may.
  if (file.startsWith("packages/shell/test/") && to === "packages/wiki/src/plan/look.ts") return null;
  // The template's own tests read it, as a test may read the game it is a fixture of; the bench fixture is a game's
  // client (games/bench), on the template and the scaffold's pack.
  if (file.startsWith("packages/shell/test/") && to.startsWith("harness/scaffold/client/")) return null;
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

describe("the shell names no game", () => {
  const names = gameNames();

  it("imports no game's content, no first game's client and no engine's rules", () => {
    const bad = files(SHELL).flatMap((f) => {
      const rel = relative(YARD, f);
      return importsOf(readFileSync(f, "utf8")).flatMap((s) => {
        const why = badImport(rel, s);
        return why === null ? [] : [`${rel}: ${why}`];
      });
    });
    expect(bad).toEqual([]);
  });

  it("the wiki's terms, which the shell may import, take nothing but types from outside themselves", () => {
    const bad = WIKI_TERMS.flatMap((f) => {
      const text = readFileSync(join(YARD, f), "utf8").replace(/\bimport\s+type\s[^;]*;/g, "");
      return importsOf(text).filter((s) => !WIKI_TERMS.includes(relative(YARD, resolve(YARD, f, "..", s)))).map((s) => `${f}: imports ${s}`);
    });
    expect(bad).toEqual([]);
  });

  it("names no game in the shell or the client template", () => {
    const bad = heldFiles(YARD).flatMap((f) => namesIn(relative(YARD, f), readFileSync(f, "utf8"), names));
    expect(bad).toEqual([]);
  });

  it("catches a planted import and a planted name", () => {
    expect(badImport("packages/shell/src/app/store.ts", "@yard/content-noir")).not.toBeNull();
    expect(badImport("packages/shell/src/app/store.ts", "@yard/core")).not.toBeNull();
    expect(badImport("packages/shell/src/app/store.ts", "../../../client/src/main.tsx")).toBe("imports packages/client/src/main.tsx");
    expect(badImport("packages/shell/src/app/store.ts", "../../../../games/delve/content/index.ts")).toBe("imports games/delve/content/index.ts");
    expect(badImport("packages/shell/src/ui/Glyph.tsx", "../../../../harness/scaffold/client/table.tsx")).toBe("imports harness/scaffold/client/table.tsx");
    expect(badImport("packages/shell/test/template.test.ts", "../../../harness/scaffold/client/table.tsx")).toBeNull();
    expect(badImport("packages/shell/bin/build.ts", "../../core/node/manifest.ts")).toBeNull();
    expect(badImport("packages/shell/src/app/store.ts", "@yard/protocol")).toBeNull();
    // The wiki: the terms' browser half from anywhere in the shell, the half that writes ask.json from the build script
    // alone, and nothing else of it from anywhere.
    expect(badImport("packages/shell/src/ui/Tip.tsx", "../../../wiki/src/registry.ts")).toBeNull();
    expect(badImport("packages/shell/bin/build.ts", "../../wiki/bin/ask.ts")).toBeNull();
    expect(badImport("packages/shell/bin/build.ts", "../../wiki/src/load-terms.ts")).toBeNull();
    expect(badImport("packages/shell/src/ui/Tip.tsx", "../../../wiki/bin/ask.ts")).toBe("imports packages/wiki/bin/ask.ts");
    expect(badImport("packages/shell/src/ui/Tip.tsx", "../../../wiki/src/ask.ts")).toBe("imports packages/wiki/src/ask.ts");
    expect(badImport("packages/shell/bin/build.ts", "../../wiki/src/build.ts")).toBe("imports packages/wiki/src/build.ts");
    expect(badImport("packages/shell/src/ui/Tip.tsx", "@yard/wiki")).not.toBeNull();
    // The two checks: the engine for them alone, no game for them either, and no way from a page to them.
    expect(badImport("packages/shell/node/sweep.tsx", "../../sim/src/bot.ts")).toBeNull();
    expect(badImport("packages/shell/node/replay.ts", "../../sim/src/bot.ts")).toBe("imports packages/sim/src/bot.ts");
    expect(badImport("packages/shell/node/sweep.tsx", "../../../games/delve/content/index.ts")).toBe("imports games/delve/content/index.ts");
    expect(badImport("packages/shell/src/app/App.tsx", "../../node/sweep.tsx")).toBe("imports packages/shell/node/sweep.tsx");
    expect(importsOf('import a from "x";\nimport "y";\nconst z = await import("z");\nexport { q } from "./q.ts";')).toEqual(["x", "y", "z", "./q.ts"]);
    // The second game's title as its manifest has it now (it was "The Buried Sun" until its T2 went back, 2026-12-10).
    const title = JSON.parse(readFileSync(join(YARD, "games/delve/game.json"), "utf8")).title as string;
    const planted = `const id = "four-dollars";\n// ${title.replace(/^The /, "the ")}\nconst ok = "stub";`;
    expect(namesIn("x.ts", planted, names).map((s) => s.split(": ")[1])).toEqual(["the id four-dollars", `the title ${title}`]);
    expect(namesIn("x.ts", "yard.noir.save", names)).toHaveLength(1);
    // A title is matched as words: "other mark" holds no game's title (the first game's is Her Mark since 2026-12-08).
    expect(namesIn("x.ts", "for any other mark.", names)).toEqual([]);
    // A title that ends or starts in a mark is still found, at a line's end, before a space and in quotes, and still
    // not inside another word (the second game became "Delve!" on 2026-12-20 and the word-boundary matcher never saw it).
    const marked = namesOf({ id: "zz-marked", title: "Delve!" });
    for (const line of ["// Delve!", "the title Delve! is said", 'const t = "Delve!";', "delve! in small letters"]) expect(namesIn("x.ts", line, marked), line).toHaveLength(1);
    for (const line of ["Undelve! is another word", "Delve!s", "to delve into it"]) expect(namesIn("x.ts", line, marked), line).toEqual([]);
  });
});
