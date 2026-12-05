// A line's bubble stands on no chip row, and neither does its tail (ui-v2 D16; LineBubble.bubblePlace). Regression
// (screen M3, 2026-12-04): the Peacoat's opening line on Twelve Dollars' first turn stood over his head with its tail
// run straight down through his tell's door chip to his face, so the chip read as part of the line.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { bubblePlace, speakerHead } from "../../src/encounter/LineBubble.tsx";
import { encounterModel } from "../../src/encounter/model.ts";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import type { Rect } from "../../src/shared/layout/screens.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, frameAt } from "./helpers.ts";

describe("a line's tail", () => {
  it("runs through no chip row standing between the bubble and the speaker's face", async () => {
    await assets();
    const t = testStore();
    t.store.load(firstTurnSession(noir, "twelve_dollars_and_a_watch"));
    t.clock.advance(400);
    const m = encounterModel(t.store.getSnapshot(), frameAt(1440, 900), noir.content)!;
    const line = m.enc.stage.line!;
    expect(line.who).toEqual({ by: "enemy", enemy: "peacoat" });
    const head = speakerHead(m, line)!;
    // His tell's door chip, as the page stands it over his head.
    const tell: Rect = { x: head.x - 48, y: head.top - 50, w: 96, h: 40 };
    const [w, h] = [330, 64];
    const p = bubblePlace(m, line, w, h, false, [tell]);
    expect(p.tail).not.toBeNull();
    const t0 = p.tail!;
    const from = t0.side === "bottom" ? { x: p.x + t0.from, y: p.y + h } : { x: t0.side === "left" ? p.x : p.x + w, y: p.y + t0.from };
    const to = { x: p.x + t0.to.x, y: p.y + t0.to.y };
    const inside = Array.from({ length: 11 }, (_, i) => ({ x: from.x + ((to.x - from.x) * (i + 1)) / 12, y: from.y + ((to.y - from.y) * (i + 1)) / 12 })).filter((q) => q.x > tell.x && q.x < tell.x + tell.w && q.y > tell.y && q.y < tell.y + tell.h);
    expect(inside).toEqual([]);
    // And the bubble covers neither the chip nor his face.
    const r = { x: p.x, y: p.y, w, h };
    const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    expect(overlaps(r, tell)).toBe(false);
  });
});
