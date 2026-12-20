// The walker reads the size words are drawn at (gfx/facts.ts `scaleOf`: the computed size times the scale round them)
// on the widest box that shares their scale, not on the words' own box, whose layout width is a whole number.
// Regression (shell-mend, 2026-12-20): read on a word's own box, a 32 px word's rounded width moved its size by 1.5%, so
// the bench's 11 px card names read as 10.88 px and its 12 px rules as 11.97 on every phone page, and the phone's checks
// called them under the floors of 11 and 12.

import { expect, test } from "@playwright/test";
import { collectFacts } from "../facts.ts";

/** Short words of fractional widths at `px`, in a box drawn at `k`. */
const page = (px: number, k: number) => `<!doctype html><html><body style="margin:0">
  <div style="position:absolute;left:0;top:0;width:800px;height:300px;transform:scale(${k});transform-origin:0 0">
    ${["skill", "attack", "Brace", "Look", "Strike"].map((w, i) => `<div style="position:absolute;left:10px;top:${10 + i * 30}px"><span style="font:${px}px sans-serif;padding:0 2.3px">${w}</span></div>`).join("")}
  </div>
</body></html>`;

for (const [px, k] of [
  [11, 1],
  [12, 1],
  [11, 0.8],
  [13, 1.25],
] as const) {
  test(`words drawn at ${px} px in a box at ${k} read as ${px * k} px`, async ({ page: p }) => {
    await p.setViewportSize({ width: 1200, height: 500 });
    await p.setContent(page(px, k));
    const f = await p.evaluate(collectFacts, { png: null });
    const fonts = f.text.filter((t) => /^(skill|attack|Brace|Look|Strike)$/.test(t.text)).map((t) => t.font);
    expect(fonts.length).toBe(5);
    for (const font of fonts) expect(Math.abs(font - px * k), `${fonts.join(" ")}`).toBeLessThan(0.02);
  });
}
