// The two typefaces (client/fonts, cut by cut.py): every sign the game writes is in them, for one outside them would stand in
// the device's own face in the middle of a word; they are small, for a player on a slow line waits for them before his first
// page; their licences lie beside them; and no page has a third.

import { globSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { skinCss } from "../../../../packages/shell/src/theme/css.ts";
import client from "../index.tsx";
import { DIGIT_EM, NAMES, TRACK, WORDS, ems } from "../type.ts";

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

  it("are at most 40 KB a file and 90 KB together, with their licences beside them", () => {
    const sizes = globSync("*.woff2", { cwd: FONTS }).map((f) => statSync(join(FONTS, f)).size);
    expect(sizes.length).toBe(3);
    expect(Math.max(...sizes)).toBeLessThanOrEqual(40 * 1024);
    expect(sizes.reduce((a, n) => a + n, 0)).toBeLessThanOrEqual(90 * 1024);
    for (const f of ["LondrinaSolid-OFL.txt", "FiraSansCondensed-OFL.txt"]) expect(readFileSync(join(FONTS, f), "utf8")).toContain("SIL Open Font License, Version 1.1");
  });

  it("have figures of one width where they count, so that no number moves as it goes", () => {
    expect(new Set([..."0123456789"].map((c) => ems(c, "names"))).size).toBe(1);
    expect(ems("0", "names", TRACK)).toBeLessThanOrEqual(DIGIT_EM);
  });

  it("are the only ones on a page", () => {
    const css = skinCss(client.skin.skins[0]), families = [...css.matchAll(/font-family:\s*([^;}]+)|--font-\w+:\s*([^;}]+)/g)].map((m) => (m[1] ?? m[2])!.trim());
    expect(families.length).toBeGreaterThan(3);
    // A field one writes in has the letters of the page it stands on (the shell's css.ts), and not the browser's own.
    expect(families.filter((f) => f !== "inherit" && !f.startsWith("var(--font-") && !f.startsWith(`"${NAMES}"`) && !f.startsWith(`"${WORDS}"`))).toEqual([]);
    // Nor in a rule or a style of the game's own, or a picture it draws words into.
    const third = /\b(?:Georgia|Arial|Helvetica|Menlo|Consolas|monospace|system-ui|Avenir)\b|(?<!sans-)\bserif\b/;
    expect(read(DELVE).flatMap(({ f, lines }) => (f.endsWith("client/typefaces.ts") ? [] : lines.flatMap((line, i) => (/font/i.test(line) && third.test(line) ? [`${f}:${i + 1}`] : []))))).toEqual([]);
  });
});
