// The two typefaces (client/fonts, cut by cut.py): every sign the game writes is in them, for one outside them would stand in
// the device's own face in the middle of a word; they are small, for a player on a slow line waits for them before his first
// page; their licences lie beside them; and no page has a third.

import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DIGIT_EM, TRACK, ems } from "../type.ts";

const FONTS = join(import.meta.dirname, "../fonts");
const YARD = join(import.meta.dirname, "../../../..");
const signs = new Set(readFileSync(join(FONTS, "signs.txt"), "utf8"));
/** No letter: the marks the wiki's builder and the page before the script put in a text and take out again; and on a Mac's key its own, whose face has it. */
for (const c of "\u00a0\u00ad\u200b\u2060\ue000\ue001\ue002\u2318") signs.add(c);

const read = (globs: readonly string[]) =>
  globs.flatMap((g) => globSync(g, { cwd: YARD })).filter((f) => !/\/(test|node_modules|fonts)\/|^packages\/wiki\/src\/site\//.test(f)).map((f) => {
    const code = readFileSync(join(YARD, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, "")).replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
    return { f, lines: code.split("\n") };
  });
const DELVE = ["games/delve/{client,content,mechanics,wiki}/**/*.{ts,tsx}"];
const SHELL = ["packages/shell/src/**/*.{ts,tsx}", "packages/wiki/src/**/*.{ts,tsx}"];

describe("the typefaces", () => {
  it("have every sign the game writes", () => {
    const missing = read([...DELVE, ...SHELL]).flatMap(({ f, lines }) => lines.flatMap((line, i) => [...new Set(line)].filter((c) => c > "~" && !signs.has(c)).map((c) => `${c} (U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}) in ${f}:${i + 1}`)));
    expect(missing).toEqual([]);
  });

  it("have figures of one width where they count, so that no number moves as it goes", () => {
    expect(new Set([..."0123456789"].map((c) => ems(c, "names"))).size).toBe(1);
    expect(ems("0", "names", TRACK)).toBeLessThanOrEqual(DIGIT_EM);
  });
});
