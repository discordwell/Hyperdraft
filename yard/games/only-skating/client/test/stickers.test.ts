// What the sheet of the cards (stickers.ts) may never do to a card's words, which are fitted to its face as it is drawn.
import { expect, it } from "vitest";
import { STICKERS } from "../stickers.ts";

// Regression (played by hand, 2026-12-23): with ten in hand, one picked up had a wider edge that took 3 px of its face, so
// its words broken anew ran past its foot: Hangtime lost its last line. The face is measured before the card is held.
it("a card picked up keeps the face its words were fitted to", () => {
  const rules = [...STICKERS.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, on, does]) => ({ on: on!, does: does! }));
  const held = rules.filter((r) => r.on.includes('[data-selected="true"]'));
  expect(held.length).toBeGreaterThan(0);
  // Its edge is the card's own `::before`; what is under the card's element is its face.
  for (const r of held.filter((r) => /\.card-bar\)$|\.card-text$|\.card-window$/.test(r.on.trim()))) expect(r.does).not.toMatch(/inset|padding|width|height|font/);
});
