// The game's two typefaces are cut to the signs it writes (client/fonts/cut.py, signs.txt): a sign outside them would stand
// in the device's own face in the middle of a word. Every sign that stands in the game's sources outside a comment, in the
// shell's and in what the wiki's pages in the game are made of, is in the list. The files are small, for a player on a slow
// line waits for them (at most 40 KB each and 90 together, as asked, 2026-12-24), and their licences lie beside them.

import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FACES } from "../faces.ts";

const FONTS = join(import.meta.dirname, "../fonts");
const YARD = join(import.meta.dirname, "../../../..");
const signs = new Set([...readFileSync(join(FONTS, "signs.txt"), "utf8")]);

const written = (globs: readonly string[]) => globs.flatMap((g) => globSync(g, { cwd: YARD })).filter((f) => !/\/(test|node_modules|fonts)\/|^packages\/wiki\/src\/site\//.test(f));
/** A source's lines without its comments. */
const codeOf = (f: string): readonly string[] =>
  readFileSync(join(YARD, f), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ""))
    .replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1")
    .split("\n");

describe("the letters", () => {
  it("have every sign the game writes", () => {
    const missing = written(["games/beast/**/*.{ts,tsx}", "packages/shell/src/**/*.{ts,tsx}", "packages/wiki/src/**/*.{ts,tsx}"]).flatMap((f) =>
      codeOf(f).flatMap((line, i) => [...new Set(line)].filter((c) => c > "~" && !signs.has(c)).map((c) => `${c} (U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}) in ${f}:${i + 1}`)),
    );
    expect(missing).toEqual([]);
  });

  it("are the only ones: no page names a face of the device's", () => {
    const named = written(["games/beast/client/**/*.{ts,tsx}"])
      .filter((f) => !/\/client\/((faces|letters)\.ts$|skin\/)/.test(f))
      .flatMap((f) => codeOf(f).flatMap((line, i) => (/Arial|Avenir|DIN Alt|Helvetica|Menlo|system-ui|monospace|sans-serif/.test(line) ? [`${f}:${i + 1}`] : [])));
    expect(named).toEqual([]);
    expect(new Set(Object.values(FACES).map((x) => x.split(",")[0]))).toEqual(new Set(['"Beast Loud"', '"Beast Plain"']));
  });
});
