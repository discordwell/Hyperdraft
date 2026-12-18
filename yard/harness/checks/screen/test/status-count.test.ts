// screen.glyphs and a status the game states on or off (asks beast T7-onoff-starstruck, only-skating T7-onoff-count).
// The game's words name such a status's count "none" (`statusCounts`), and its chip draws the glyph alone: beast's
// Starstruck on its marks frame failed as "shows no count" at all five sizes, and so did every only-skating chip of
// Rattled, Slowed and her marks. A chip that says its count is none (`data-status-count`) passes with no count; a
// counted chip with no count, or one that adds with none, fails as before.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import glyphs from "../glyphs.check.ts";
import type { BaseFrame, Mutable } from "../../../plants/screen/base.ts";
import { baseFrameV2, plantRoot } from "../../../plants/screen/base.ts";
import type { FrameFactsV2 } from "../facts.ts";
import type { TestRoot } from "./ctx.ts";
import { NO_GAME, testRoot } from "./ctx.ts";

let t: TestRoot;
beforeEach(() => void (t = testRoot()));
afterEach(() => t.remove());

/** The contract page's fight with Starstruck drawn under e1 with no number, its count said as given, at every size. */
function starstruck(count: "none" | "adds" | null): BaseFrame<FrameFactsV2> {
  const f = baseFrameV2("fight");
  for (const p of Object.values(f.pages) as Mutable<FrameFactsV2>[]) {
    const weak = p.statuses.find((s) => s.owner === "e1")!;
    p.statuses.push({ owner: "e1", status: "starstruck", shown: null, ...(count === null ? {} : { count }), box: { ...weak.box, x: weak.box.x + weak.box.w + 4 } });
  }
  return f;
}

const said = (v: { faults?: readonly { message: string }[] }) => (v.faults ?? []).map((f) => f.message);

describe("screen.glyphs and a status chip with no count", () => {
  it("passes a chip whose count is none: a state on or off drawn by its glyph alone", async () => {
    const v = await glyphs.run(NO_GAME, plantRoot(t.ctx, "onoff-none", [starstruck("none")]));
    expect([v.state, said(v)]).toEqual(["pass", []]);
  });

  it("fails a counted chip with no count, and a bonus that shows none, at every size", async () => {
    for (const count of [null, "adds"] as const) {
      const v = await glyphs.run(NO_GAME, plantRoot(t.ctx, `onoff-${count}`, [starstruck(count)]));
      expect(said(v), String(count)).toEqual(Array.from({ length: 5 }, () => "the status starstruck of e1 shows no count"));
    }
  });
});
