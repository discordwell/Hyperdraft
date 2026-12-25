// The largest words a part of a page holds (ui/largest.ts).
//   node_modules/.bin/vitest run --project "shell*" packages/shell/test/largest.test.ts

import { describe, expect, it } from "vitest";
import { METRICS } from "../src/theme/css.ts";
import { TEXT_MORE, asText, textFactor } from "../src/theme/text.ts";
import { drawLargest, growths } from "../src/ui/largest.ts";

/** A box `room` high whose words take `takes` px at the normal size, and as much more as they are drawn larger than `player` says or the box itself. */
function boxOf(room: number, takes: number, player: number) {
  const said = new Map<string, string>();
  const k = (): number => 1 + Number(said.get("--text-more") ?? player - 1);
  return {
    said,
    size: k,
    el: { clientWidth: 100, scrollWidth: 100, clientHeight: room, get scrollHeight() { return Math.max(room, Math.round(takes * k())); }, style: { setProperty: (n: string, v: string | null) => void said.set(n, v!), removeProperty: (n: string) => (said.delete(n), "") } },
  };
}
const largest = textFactor("largest");

describe("the largest words a box holds", () => {
  it("are the player's where they go in, with nothing written on the box", () => {
    for (const room of [130, 200]) {
      const b = boxOf(room, 100, largest);
      drawLargest(b.el, largest, false);
      expect([b.size(), b.said.size]).toEqual([largest, 0]);
    }
  });

  it("are smaller where they do not, step by step down to the normal size, and never under that", () => {
    for (const [room, at] of [[116, growths(largest)[1]!], [104, 1], [80, 1]] as const) {
      const b = boxOf(room, 100, largest);
      drawLargest(b.el, largest, false);
      expect({ room, at: b.size() }).toEqual({ room, at: expect.closeTo(at) });
      // The shell's own sizes are the box's too: worked out at the root they would stay the player's.
      for (const [k, px] of Object.entries(METRICS.fontSize)) expect(b.said.get(`--fs-${k}`)).toBe(k === "title" ? undefined : asText(px));
    }
  });

  it("are the player's in a list that scrolls at any size", () => {
    const b = boxOf(80, 100, largest);
    drawLargest(b.el, largest, true, true);
    expect(b.size()).toBeCloseTo(1 + TEXT_MORE.largest);
  });

  it("go back to the sheet's own at the normal size", () => {
    const b = boxOf(104, 100, largest);
    drawLargest(b.el, largest, false);
    drawLargest(b.el, 1, false);
    expect(b.said.size).toBe(0);
  });
});
