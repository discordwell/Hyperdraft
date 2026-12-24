// The game's letters are cut to the signs it writes (client/fonts/cut.py, signs.txt): a sign outside them would stand in the device's own letters in the middle of a word. Every sign in the game's sources outside a comment, in the
// shell's and in what the wiki is made of is in each face, read out of the very files. They are small, for a visitor on a slow line waits for them (asked for so, 2026-12-24: they were 211 KB).
// From yard/: node_modules/.bin/vitest run --project game games/viviston/test/letters.test.ts

import { globSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { brotliDecompressSync } from "node:zlib";
import { describe, expect, it } from "vitest";

const FONTS = join(import.meta.dirname, "../client/fonts"), YARD = join(import.meta.dirname, "../../.."), FACES = globSync("*.woff2", { cwd: FONTS }).sort();
/** The signs a face has, by the table in it that says so (WOFF2, a `cmap` of format 4). */
function signsOf(file: string): ReadonlySet<number> {
  const b = readFileSync(file); let at = 48, from = 0, map = -1;
  const number = (): number => { let n = 0; for (;;) { const c = b[at++]!; n = n * 128 + (c & 127); if (c < 128) return n; } };
  for (let i = 0; i < b.readUInt16BE(12); i++) {
    const flags = b[at++]!, tag = flags & 63; if (tag === 63) at += 4; const long = number(), /* the letters' own two tables are packed in a way of their own */ packed = tag === 10 || tag === 11 ? flags >> 6 !== 3 : flags >> 6 !== 0;
    if (tag === 0) map = from; from += packed ? number() : long;
  }
  const t = brotliDecompressSync(b.subarray(at, at + b.readUInt32BE(20))).subarray(map), all = new Set<number>();
  for (let i = 0; i < t.readUInt16BE(2); i++) {
    const s = t.subarray(t.readUInt32BE(8 + 8 * i)); if (s.readUInt16BE(0) !== 4) continue; const n = s.readUInt16BE(6), end = (k: number): number => s.readUInt16BE(14 + k), start = (k: number): number => s.readUInt16BE(16 + n + k);
    for (let k = 0; k < n; k += 2) for (let c = start(k); c <= end(k) && c < 0xffff; c++) all.add(c);
  }
  return all;
}
const written = (globs: readonly string[]): readonly string[] => globs.flatMap((g) => globSync(g, { cwd: YARD })).filter((f) => !/\/(test|node_modules|fonts|players)\/|^packages\/wiki\/src\/site\//.test(f));
/** A source without its comments, its line ends kept, and with what it writes by number written out; what is by number for no reader is a private one, or half of a letter. */
const codeOf = (f: string): readonly string[] => readFileSync(join(YARD, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, "")).replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1")
  .replace(/\\u([0-9a-fA-F]{4})/g, (_, n: string) => (/^(03|e0)/i.test(n) ? "" : String.fromCharCode(parseInt(n, 16)))).split("\n");

describe("the letters", () => {
  const all = FACES.map((f) => [f, signsOf(join(FONTS, f))] as const);
  it("have every sign the game writes, each of them", () => {
    const wanting = written(["games/viviston/**/*.{ts,tsx}", "packages/shell/src/**/*.{ts,tsx}", "packages/wiki/src/**/*.{ts,tsx}"]).flatMap((f) => codeOf(f).flatMap((line, i) => [...new Set(line)].flatMap((c) => {
      const less = c < " " ? [] : all.filter(([, has]) => !has.has(c.codePointAt(0)!)).map(([face]) => face);
      return less.length === 0 ? [] : [`${c} (U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}) in ${f}:${i + 1}: not in ${less.join(", ")}`];
    })));
    expect(wanting).toEqual([]);
  });
  it("are no more than signs.txt says", () => { const said = new Set([...readFileSync(join(FONTS, "signs.txt"), "utf8")].map((c) => c.codePointAt(0)!)); for (const [face, has] of all) expect([...has].filter((c) => c > 126 && !said.has(c)), face).toEqual([]); });
  it("are small, with their licence beside them", () => {
    expect(FACES).toHaveLength(6); const sizes = FACES.map((f) => statSync(join(FONTS, f)).size);
    expect(Math.max(...sizes)).toBeLessThan(20 * 1024); expect(sizes.reduce((a, b) => a + b)).toBeLessThan(100 * 1024);
    expect(readFileSync(join(FONTS, "OFL.txt"), "utf8")).toMatch(/changed and under names of their own.*Copyright .*SIL Open Font License, Version 1\.1/s);
  });
});
