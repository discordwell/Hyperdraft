// The typeface is cut to the signs the game writes (client/fonts/cut.py, signs.txt): a sign outside them would stand in the
// device's own face in the middle of a word. Every sign that stands in the game's sources outside a comment, in the shell's
// and in what the wiki's pages in the game are made of, is in the list; the files hold together under 45 KB, for a player on a slow line
// waits for them before his first page (the lead's order, 2026-12-23); and the licence lies beside them.

import { globSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const FONTS = join(import.meta.dirname, "../fonts");
const YARD = join(import.meta.dirname, "../../../..");
const signs = new Set(readFileSync(join(FONTS, "signs.txt"), "utf8"));
/** Drawn on the key of a Mac, whose own face has it. */
signs.add("⌘");

const sources = ["games/pelagic/**/*.{ts,tsx}", "packages/shell/src/**/*.{ts,tsx}", "packages/wiki/src/**/*.{ts,tsx}"]
  .flatMap((g) => globSync(g, { cwd: YARD }))
  .filter((f) => !/\/(test|node_modules)\/|^packages\/wiki\/src\/site\//.test(f));

describe("the typeface", () => {
  it("has every sign the game writes", () => {
    const missing = sources.flatMap((f) => {
      const code = readFileSync(join(YARD, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, "")).replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
      return code.split("\n").flatMap((line, i) => [...new Set(line)].filter((c) => c > "~" && !signs.has(c)).map((c) => `${c} (U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}) in ${f}:${i + 1}`));
    });
    expect(missing).toEqual([]);
  });

  it("is under 45 KB, with its licence beside it", () => {
    const files = globSync("*.woff2", { cwd: FONTS });
    expect(files.length).toBeGreaterThan(0);
    expect(files.reduce((sum, f) => sum + statSync(join(FONTS, f)).size, 0)).toBeLessThan(45 * 1024);
    expect(readFileSync(join(FONTS, "Arima-OFL.txt"), "utf8")).toContain("SIL Open Font License, Version 1.1");
  });
});
