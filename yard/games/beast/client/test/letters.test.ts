// The game's two typefaces are cut to the signs it writes (client/fonts/cut.py, signs.txt): a sign outside them would stand
// in the device's own face in the middle of a word. Every sign that stands in the game's sources outside a comment, in the
// shell's and in what the wiki's pages in the game are made of, is in the list. The files are small, for a player on a slow
// line waits for them (at most 40 KB each and 90 together, as asked, 2026-12-24), and their licences lie beside them.

import { createHash } from "node:crypto";
import { globSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FACES } from "../faces.ts";
import { CUT, WIDTHS } from "../fonts/widths.ts";
import { widthOf } from "../letters.ts";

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

  it("are small, with their licences beside them, and as wide as the pages reckon them", () => {
    const files = globSync("*.woff2", { cwd: FONTS }).sort();
    const sizes = files.map((f) => statSync(join(FONTS, f)).size);
    expect(Math.max(...sizes)).toBeLessThan(40 * 1024);
    expect(sizes.reduce((a, b) => a + b, 0)).toBeLessThan(90 * 1024);
    for (const f of ["Anton-OFL.txt", "Plex-OFL.txt"]) expect(readFileSync(join(FONTS, f), "utf8")).toMatch(/changed: cut to the signs.*Copyright .*SIL Open Font License, Version 1\.1/s);
    // widths.ts was written with these very files.
    expect(Object.fromEntries(files.map((f) => [f, createHash("sha256").update(readFileSync(join(FONTS, f))).digest("hex").slice(0, 12)]))).toEqual(CUT);
    for (const of of Object.values(WIDTHS)) expect([...signs].filter((c) => c !== "\n" && !(c in of))).toEqual([]);
  });

  it("have figures of one width, so that a number does not jump as it counts", () => {
    for (const of of Object.values(WIDTHS)) expect(new Set([..."0123456789"].map((c) => of[c as "0"])).size).toBe(1);
    expect(widthOf("70/70", 20, "loud")).toBe(widthOf("18/70", 20, "loud"));
  });
});
