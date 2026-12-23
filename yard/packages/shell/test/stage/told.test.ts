// The page is at rest once the parts of the figures it was told of are up (stage/told.ts), on either stage.

import { describe, expect, it } from "vitest";
import type { FigureId } from "../../src/game.ts";
import { ManualClock } from "../../src/stage/clock.ts";
import { Told } from "../../src/stage/told.ts";
import { ARRIVE_FADE_MS } from "../../src/ui/presence.ts";

function told() {
  const clock = new ManualClock();
  const news: (readonly FigureId[])[] = [];
  return { clock, news, told: new Told(clock, (ids) => void news.push(ids)) };
}

describe("who the page was told stands in their place", () => {
  // Regression (gfx/input/rest.spec.ts on the 3D stage, 2026-12-22): a slow frame ended the walk and the parts' fade in
  // one step, so the page said it was at rest on the frame it was first told, their plates still at opacity 0.
  it("is at rest only once the parts of the last to come have had their fade since the tell", () => {
    const { clock, news, told: t } = told();
    clock.advance(5000);
    expect(t.shown(["hero", "e1"])).toBe(false);
    expect(news).toEqual([["hero", "e1"]]);
    clock.advance(ARRIVE_FADE_MS);
    expect(t.shown(["hero", "e1"])).toBe(false);
    clock.advance(100);
    expect(t.shown(["hero", "e1"])).toBe(true);
  });

  it("tells news alone, and waits for nothing where somebody left", () => {
    const { clock, news, told: t } = told();
    t.tell(["hero", "e1", "e2"]);
    clock.advance(1000);
    t.tell(["hero", "e1", "e2"]);
    expect(news).toHaveLength(1);
    t.tell(["hero", "e2"]);
    expect(news).toHaveLength(2);
    expect(t.shown(["hero", "e2"])).toBe(true);
  });
});
