// A dock in the new look: two faults that were met in play, 2026-12-23.

import { expect, it } from "vitest";
import { OVER_HER, clear } from "../look/dock-lay.ts";
import { FLANK, onBox } from "../look/flank.ts";

it.each([["1296x700", 1440, 778], ["1280x720", 1422, 800], ["1728x934", 1665, 900]] as const)("in a window of %s the longest words of a dock end above her arms, and all of her is on the page", (_, w, h) => {
  for (const words of [20, 60, 110, 167, 190]) {
    const { high, stand } = clear({ form: "desk", size: { w, h } } as never, words);
    // The bar, the row's own room, the hand, the station with a name, and the words.
    expect(54 + 6 + high + 58 + words).toBeLessThanOrEqual(stand.y - OVER_HER * stand.w);
    expect(stand.y + 0.234 * stand.w).toBeLessThanOrEqual(h);
    expect(high).toBeGreaterThanOrEqual(150);
    expect(stand.w).toBeGreaterThanOrEqual(w * 0.5);
  }
});
it("a container is gripped at every place of it, not only near its middle", () => {
  const { w, h } = FLANK.hold;
  for (const [x, y] of [[0, 0], [0.48, 0], [-0.48, 0], [0.48, 0.48], [-0.48, -0.48]] as const) expect(onBox(x * w, y * h)).toBeLessThan(1);
  expect(onBox(w, 0)).toBeGreaterThan(1);
});
