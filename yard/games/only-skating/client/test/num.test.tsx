// What a number that counts has on the page in each frame, on a page that draws fast and on one that is slow to (num.tsx).

import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { BrowserClock } from "../../../../packages/shell/src/stage/clock.ts";
import { RUNS_UP } from "../kerb-line.tsx";
import { Num } from "../num.tsx";
import { PACE } from "../pace.ts";

/** What is painted in each frame, `ms` apart, from the one in which the number goes from `from` to `to`: when, and what it says. */
async function painted(from: string, to: string, ms: number): Promise<readonly { readonly at: number; readonly says: string }[]> {
  let t = 0, asked: (() => void)[] = [], put!: (n: string) => void;
  const Page = () => {
    const [n, set] = useState(from);
    put = set;
    return <Num now={n} by={{ to: "left", size: 1 }} takes={RUNS_UP} />;
  };
  const page = await mounted(<Page />);
  Object.assign(document.documentElement.style, { getPropertyValue: () => `${PACE.short}ms` });
  vi.stubGlobal("performance", { now: () => t });
  vi.stubGlobal("requestAnimationFrame", (f: () => void) => asked.push(f));
  vi.stubGlobal("cancelAnimationFrame", (n: number) => void (asked[n - 1] = () => {}));
  // The stage moves all the while.
  new BrowserClock().loop(() => true);
  const paints: { at: number; says: string }[] = [];
  for (let k = 0; k < 6 || (k - 4) * ms < 2 * RUNS_UP.roll!; k++) {
    t += ms;
    const now = asked;
    asked = [];
    if (k === 4) await page.after(() => put(to));
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", false);
    for (const f of now) f();
    await Promise.resolve();
    if (k >= 4) paints.push({ at: (k - 4) * ms, says: page.says() });
    // What was only asked for comes after the frame is painted.
    await new Promise((r) => setTimeout(r, 5));
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  }
  return paints;
}

// Regression (2026-12-23, two strangers on a slow machine): the sum of a line that had landed (29, 13, 14, 5) stood on with
// the new hand dealt, and one of them counted it into the next line. It was where the count set out from.
describe("the sum of a line", () => {
  it("says what is so in every frame a slow page draws", async () => {
    for (const ms of [120, 300, 800]) for (const [from, to] of [["29", "0"], ["0", "13"]] as const) expect([...new Set((await painted(from, to, ms)).map((p) => p.says))], `${ms} ms a frame, ${from} to ${to}`).toEqual([to]);
  });

  it("runs to what is so where it can be seen to, and is there as its time is up", async () => {
    for (const ms of [16, 40, 60]) {
      const paints = await painted("29", "0", ms);
      expect(Number(paints[1]!.says), `${ms} ms a frame`).toBeGreaterThan(0);
      expect([...new Set(paints.filter((p) => p.at >= RUNS_UP.roll!).map((p) => p.says))], `${ms} ms a frame`).toEqual(["0"]);
    }
  });
});
