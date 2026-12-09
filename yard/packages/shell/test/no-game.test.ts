// The shell names no game (docs/yard/harness/X5-shell.md): no file under packages/shell imports a game's content, the
// first game's client or an engine's rules, and none outside its tests names a game, by its id (a string or a path),
// its folder or its title; the client template (harness/scaffold/client, which a game's T7 copies) names none either. A
// game reaches the shell only through its manifest's `client` (`virtual:yard-game`). A test may name a game it is a
// fixture of (the first game's build is unchanged: test/build.test.ts). The names come from the manifests, so a game
// started tomorrow is covered; the stub (games/stub) and the bench (games/bench, its client test/bench/) are the
// shell's own proofs and are not names to hide.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const YARD = join(import.meta.dirname, "../../..");
const SHELL = join(YARD, "packages/shell");
const TEMPLATE = join(YARD, "harness/scaffold/client");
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
const BANNED_PATHS = [/^packages\/content-[\w-]+\//, /^packages\/client\//, /^packages\/(?:core\/src|mechanics|sim|wiki|players|discover)\//, /^games\//, /^harness\/scaffold\/(?:content|client)\//];

/** Why an import of `spec` from `file` (both relative to yard/) is not allowed, or null. */
export function badImport(file: string, spec: string): string | null {
  if (BANNED_PACKAGES.test(spec)) return `imports ${spec}`;
  if (!spec.startsWith(".")) return null;
  const to = relative(YARD, resolve(YARD, file, "..", spec));
  // The template's own tests read it, as a test may read the game it is a fixture of; the bench fixture is a game's
  // client (games/bench), on the template and the scaffold's pack.
  if (file.startsWith("packages/shell/test/") && to.startsWith("harness/scaffold/client/")) return null;
  if (file.startsWith("packages/shell/test/bench/")) return null;
  return BANNED_PATHS.some((re) => re.test(to)) ? `imports ${to}` : null;
}

type Name = { readonly what: string; readonly re: RegExp };

const esc = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Every game's id (quoted, or as its folder), its title, and the first game's own words; never the stub's. */
function gameNames(): Name[] {
  const games = readdirSync(join(YARD, "games")).filter((g) => g !== "stub" && g !== "bench" && existsSync(join(YARD, "games", g, "game.json")));
  const out: Name[] = games.flatMap((g) => {
    const m = JSON.parse(readFileSync(join(YARD, "games", g, "game.json"), "utf8")) as { readonly id: string; readonly title: string };
    return [
      { what: `the id ${m.id}`, re: new RegExp(`["']${esc(m.id)}["']|games/${esc(m.id)}\\b`) },
      // As words: a title inside another word is not the title ("Her Mark" in "other mark").
      { what: `the title ${m.title}`, re: new RegExp(`\\b${esc(m.title)}\\b`, "i") },
    ];
  });
  // The first game's storage namespace, its hero and its city, which its manifest does not spell.
  for (const w of ["noir", "augie", "harrow"]) out.push({ what: `the first game's word ${w}`, re: new RegExp(`\\b${w}\\b`, "i") });
  return out;
}

/** Each name a text holds, as `file:line: what`. */
export function namesIn(file: string, text: string, names: readonly Name[]): string[] {
  return text.split("\n").flatMap((line, i) => names.filter((n) => n.re.test(line)).map((n) => `${file}:${i + 1}: ${n.what}`));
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

  it("names no game in the shell or the client template", () => {
    const inTests = (f: string) => relative(SHELL, f).split("/").includes("test");
    const bad = [...files(SHELL).filter((f) => !inTests(f)), ...files(TEMPLATE)].flatMap((f) => namesIn(relative(YARD, f), readFileSync(f, "utf8"), names));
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
    expect(importsOf('import a from "x";\nimport "y";\nconst z = await import("z");\nexport { q } from "./q.ts";')).toEqual(["x", "y", "z", "./q.ts"]);
    const planted = 'const id = "four-dollars";\n// the Buried Sun\nconst ok = "stub";';
    expect(namesIn("x.ts", planted, names).map((s) => s.split(": ")[1])).toEqual(["the id four-dollars", "the title The Buried Sun"]);
    expect(namesIn("x.ts", "yard.noir.save", names)).toHaveLength(1);
    // A title is matched as words: "other mark" holds no game's title (the first game's is Her Mark since 2026-12-08).
    expect(namesIn("x.ts", "for any other mark.", names)).toEqual([]);
  });
});
