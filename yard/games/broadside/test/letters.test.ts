// Larger letters (play/grid/board/letters.js): the page's own sheets keep their px, and each size in them follows the player's by the shell's rule.
// At Normal every one is what it was. (The owner, 2026-12-24.)

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import type { TextSize } from "../../../packages/shell/src/theme/text.ts";
import { TEXT_MORE, textPx } from "../../../packages/shell/src/theme/text.ts";
import { lettered } from "../play/grid/board/letters.js";

const BOARD = join(import.meta.dirname, "../play/grid/board");
const STEPS: readonly TextSize[] = ["normal", "large", "largest"];

/** What a browser makes of a size, with `--text-more` at the root and the page's other sizes as given. */
const px = (size: string, text: TextSize, own: Readonly<Record<string, number>> = {}): number => {
  const sum = size
    .replace(/var\(--text-more,0\)/g, String(TEXT_MORE[text]))
    .replace(/var\((--[\w-]+)(?:,[^)]*)?\)/g, (_, name: string) => String(own[name] ?? 0))
    .replace(/([\d.]+)(?:px|vw|vh)/g, "$1")
    .replace(/\b(max|min)\(/g, "Math.$1(")
    .replace(/\bclamp\(/g, "((a,b,c)=>Math.max(a,Math.min(b,c)))(")
    .replace(/\bcalc\(/g, "(");
  return Number(new Function(`return ${sum}`)());
};
const sizeOf = (css: string): string => /font(?:-size)?\s*:([^;}]*)/.exec(css)?.[1] ?? "";

it("a size grows as the shell's do, however it is written", () => {
  for (const text of STEPS) {
    expect(px(sizeOf(lettered("a{font-size:13px}")), text)).toBeCloseTo(textPx(13, text));
    expect(px(sizeOf(lettered("a{font-size:40px}")), text)).toBeCloseTo(textPx(40, text));
    expect(px(sizeOf(lettered("a{font-size:max(15px,var(--least))}")), text, { "--least": 17 })).toBeCloseTo(textPx(17, text));
    expect(px(sizeOf(lettered("a{font-size:clamp(14px,30px,18px)}")), text)).toBeCloseTo(textPx(18, text));
    expect(px(sizeOf(lettered("a{font-size:calc(28px*var(--fit))}")), text, { "--fit": 0.5 })).toBeCloseTo(textPx(14, text));
    expect(px(sizeOf(lettered("a{font-size:var(--words)}")), text, { "--words": 12.5 })).toBeCloseTo(textPx(12.5, text));
  }
});

it("only the size of a font is touched, and what is not in px follows by itself", () => {
  expect(lettered("a{color:red;font:700 21px/1.2 Barlow;padding:4px}")).toBe("a{color:red;font:700 calc(21px + min(21px,16px)*var(--text-more,0))/1.2 Barlow;padding:4px}");
  for (const css of ["a{font:inherit}", "a{font-size:.8em}", "a{font-size:0}", 'a{font-family:"Barlow 2px"}', "a{font-weight:600;margin:3px}"]) expect(lettered(css)).toBe(css);
});

it("no size in the page's sheets stays behind", () => {
  for (const file of readdirSync(BOARD).filter((f) => f.endsWith(".css")))
    for (const [, is = ""] of lettered(readFileSync(join(BOARD, file), "utf8")).matchAll(/(?<=[{;]\s*)font(?:-size)?\s*:([^;{}]*)/g))
      expect(/--text-more/.test(is) || !/\dpx|\dv[wh]|var\(/.test(is), `${file}: ${is}`).toBe(true);
});
