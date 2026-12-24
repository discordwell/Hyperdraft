// The game's own letters (letters.ts, client/fonts) hold every sign its words can write, so no word changes face in its
// middle; they are light enough for a slow line; and until they come the machine's own face stands as wide.

import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { NOT_LETTERS, signsIn, signsWritten } from "../../art/letters.ts";
import { CREDITS } from "../credits.ts";
import { FACES } from "../letters.ts";

const FONTS = join(import.meta.dirname, "../fonts");
const FILES = ["archivo-cut.woff2", "archivo-words.woff2"] as const;
let written: ReadonlyMap<string, string>;
beforeAll(async () => {
  written = await signsWritten();
});

describe("the game's own letters", () => {
  it.each(FILES)("%s draws every sign the game, its wiki and its pages write", (file) => {
    const has = signsIn(readFileSync(join(FONTS, file)));
    const missing = [...written].filter(([sign]) => !has.has(sign) && !NOT_LETTERS.has(sign)).map(([sign, where]) => `"${sign}" (U+${sign.codePointAt(0)!.toString(16)}) in ${where}`);
    // One missing: cut the files again (art/letters.py).
    expect(missing).toEqual([]);
    expect([...NOT_LETTERS].filter((sign) => has.has(sign))).toEqual([]);
  });

  it("weigh under 45 KB together, their licence beside them and named in the credits", () => {
    expect(FILES.reduce((n, f) => n + statSync(join(FONTS, f)).size, 0)).toBeLessThan(45_000);
    expect(readFileSync(join(FONTS, "Archivo-OFL.txt"), "utf8")).toContain("SIL OPEN FONT LICENSE");
    expect(CREDITS.flatMap((p) => p.lines).map((l) => l.line).join(" ")).toContain("Archivo");
  });

  it("are asked for before any face of the machine's, the titles' first", () => {
    const [cut, words, ...lent] = FACES;
    expect([cut!.source, words!.source].map((s) => /archivo-(cut|words)/.exec(s)?.[1])).toEqual(["cut", "words"]);
    expect(lent.every((f) => f.source.startsWith("local(") && f.is.sizeAdjust !== undefined)).toBe(true);
  });
});
