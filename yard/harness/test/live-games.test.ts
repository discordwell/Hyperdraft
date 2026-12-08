// The harness's tests read fixture games, never a live one (HB, 2026-12-08; ask T6-pinned-tests). A live game is one the
// harness is carrying through its stages: it has a run folder, `yard/runs/<id>/run.json`. Its state changes as its
// stages end, and no lane holds a harness test, so a stage cannot fix a test pinned to its game: three were, and broke
// when the second game's style stage ended. The fixed games (the stub, the probe pack, the anchor) and the fixture games
// under harness/test/fixtures are what a test reads; the first game, which has no run, is read where a test needs a
// whole game's content.
//
// This lint fails a test or a test's helper under yard/harness, yard/tools or yard/loops that names a live game, in code:
// its id as a word (a string, a path, a regex, a name) or its art run's folder. A comment may name one, to tell its
// history. The live games are read from the run folders, so a game started tomorrow is covered the day its run is.
// Its plant is harness/plants/lint/names-live-game.txt.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const YARD = join(import.meta.dirname, "..", "..");
const SELF = import.meta.filename;
const PLANT = join(YARD, "harness/plants/lint/names-live-game.txt");
const SKIP = new Set(["node_modules", "dist", "out", "test-results", "playwright-report", ".cache"]);

/**
 * Test files that still read a live game, each with who moves it to a fixture. The art tools' tests are the art builder's
 * (unit HB, its art part, at work on yard/tools/art when the lint was written): they move there. A file here that no
 * longer names a live game fails the lint, so the list only shrinks.
 */
const NOT_YET: ReadonlyMap<string, string> = new Map([
  ["tools/art/catalog.test.ts", "the art tools' tests: the art builder moves them to fixture games"],
  ["tools/art/check/check.test.ts", "the art tools' tests: the art builder moves them to fixture games"],
  ["tools/art/check/references.test.ts", "the art tools' tests: the art builder moves them to fixture games"],
  ["tools/art/check/screens.test.ts", "the art tools' tests: the art builder moves them to fixture games"],
]);

/** What names a live game in code: its id as a word, and its art run's folder. */
export type Live = { readonly id: string; readonly art: string | null };

/** The games the harness is carrying: each run folder with a `run.json`, with its manifest's art run where it names one. */
function liveGames(): Live[] {
  const runs = join(YARD, "runs");
  if (!existsSync(runs)) return [];
  return readdirSync(runs)
    .filter((id) => existsSync(join(runs, id, "run.json")))
    .map((id) => {
      const f = join(YARD, "games", id, "game.json");
      const art = existsSync(f) ? ((JSON.parse(readFileSync(f, "utf8")) as { art?: { run?: string } }).art?.run ?? null) : null;
      return { id, art: art === null ? null : (art.split("/").at(-1) ?? null) };
    });
}

/** A source with its comments blanked, line for line: `//` to the line's end and `/* ... *\/`, outside strings. */
export function code(src: string): string {
  let out = "";
  let quote: string | null = null;
  for (let i = 0; i < src.length; i++) {
    const c = src[i]!;
    if (quote !== null) {
      out += c;
      if (c === "\\") out += src[++i] ?? "";
      else if (c === quote || (c === "\n" && quote !== "`")) quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      quote = c;
      out += c;
    } else if (c === "/" && src[i + 1] === "/") {
      while (i < src.length && src[i] !== "\n") i++;
      out += "\n";
    } else if (c === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      const stop = end < 0 ? src.length : end + 2;
      out += src.slice(i, stop).replace(/[^\n]/g, " ");
      i = stop - 1;
    } else out += c;
  }
  return out;
}

const esc = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Each line of `src` that names a live game in code, as `<file>:<line>: <what>`. */
export function liveNamesIn(file: string, src: string, live: readonly Live[]): string[] {
  const names = live.flatMap((g) => [
    { what: `the live game ${g.id}`, re: new RegExp(`(?<![A-Za-z0-9_-])${esc(g.id)}(?![A-Za-z0-9_-])`) },
    ...(g.art === null ? [] : [{ what: `${g.id}'s art run ${g.art}`, re: new RegExp(`(?<![A-Za-z0-9_-])${esc(g.art)}(?![A-Za-z0-9_-])`) }]),
  ]);
  return code(src)
    .split("\n")
    .flatMap((line, i) => names.filter((n) => n.re.test(line)).map((n) => `${file}:${i + 1}: ${n.what}`));
}

/** The harness's tests and their helpers: every `*.test.ts`, and every file under a `test/` or `fixtures/` folder. */
function testFiles(dir: string, inTests = false): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    if (SKIP.has(f)) return [];
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return testFiles(p, inTests || f === "test" || f === "fixtures");
    if (p === SELF) return [];
    return /\.test\.ts$/.test(f) || (inTests && /\.(ts|tsx|json|md)$/.test(f)) ? [p] : [];
  });
}

describe("the harness's tests", () => {
  it("name no live game in code: they read fixture games", () => {
    const live = liveGames();
    const files = ["harness", "tools", "loops"].flatMap((d) => testFiles(join(YARD, d)));
    expect(files.length).toBeGreaterThan(50);
    const found = files.flatMap((f) => liveNamesIn(relative(YARD, f), readFileSync(f, "utf8"), live));
    const named = new Set(found.map((x) => x.split(":")[0]!));
    const bad = found.filter((x) => !NOT_YET.has(x.split(":")[0]!));
    expect(bad, `a test reads a live game; read a fixture game (harness/test/fixtures/games.ts, games/stub, games/probe) instead:\n${bad.join("\n")}`).toEqual([]);
    // A file moved to fixtures leaves the list.
    if (live.length > 0) for (const f of NOT_YET.keys()) if (existsSync(join(YARD, f))) expect(named.has(f), `${f} names no live game now: take it off NOT_YET`).toBe(true);
  });

  it("are read by a lint that catches its plant on every line that names the game in code, and on no comment", () => {
    const planted = readFileSync(PLANT, "utf8").replaceAll("LIVE", "lantern").replaceAll("ART", "yard-lantern");
    const found = liveNamesIn("plant", planted, [{ id: "lantern", art: "yard-lantern" }]);
    expect(found).toEqual([
      "plant:9: the live game lantern",
      "plant:10: the live game lantern",
      "plant:11: lantern's art run yard-lantern",
      "plant:12: the live game lantern",
    ]);
  });
});
