// What the sheet of the cards (stickers.ts) may never do to a card's words, which are fitted to its face as it is drawn.
import { expect, it } from "vitest";
import { CUTS, HEAD, STICKERS, cutAt } from "../stickers.ts";

// Regression (played by hand, 2026-12-23): with ten in hand, one picked up had a wider edge that took 3 px of its face, so
// its words broken anew ran past its foot: Hangtime lost its last line. The face is measured before the card is held.
it("a card picked up keeps the face its words were fitted to", () => {
  const rules = [...STICKERS.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, on, does]) => ({ on: on!, does: does! }));
  const held = rules.filter((r) => r.on.includes('[data-selected="true"]'));
  expect(held.length).toBeGreaterThan(0);
  // Its edge is the card's own `::before`; what is under the card's element is its face.
  for (const r of held.filter((r) => /\.card-bar\)$|\.card-text$|\.card-window$/.test(r.on.trim()))) expect(r.does).not.toMatch(/inset|padding|width|height|font/);
});

// Regression (2026-12-24, a stranger read every card with its name covered): the flip's round bite sat in the middle of the
// top, exactly where the paintings have her head, and so did the step between the two cuts of a card of two kinds.
it("no card's cut comes down over her head, and each kind's is told from the others by its shape", () => {
  const along = (from: number, to: number) => Array.from({ length: 41 }, (_, i) => from + ((to - from) * i) / 40);
  for (const kinds of CUTS) expect(Math.max(...along(HEAD.from, HEAD.to).map((x) => cutAt(kinds, x))), kinds.join(" and ")).toBeLessThanOrEqual(HEAD.hair);
  const one = CUTS.filter((k) => k.length < 2);
  for (const [i, a] of one.entries()) for (const b of one.slice(i + 1)) expect(Math.max(...along(0, 1).map((x) => Math.abs(cutAt(a, x) - cutAt(b, x)))), `${a[0] ?? "none"} and ${b[0] ?? "none"}`).toBeGreaterThan(0.06);
});
