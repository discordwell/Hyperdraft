// Screen truth (truth.ts) on real pages: the contract page's fight, whose game holds its figures and legal keys, and the
// first game's exhaust choice with the state read back from what it draws. Each passes as drawn, and each fault the
// second game's slice found by breaking its client (2026-12-09) fails: a status dropped, an intent one off, a lost move
// drawn as the move, a control that takes an action that is not legal.

import { describe, expect, it } from "vitest";
import type { FrameFactsV2 } from "../facts.ts";
import { truthProblems } from "../truth.ts";
import type { Mutable } from "../../../plants/screen/base.ts";
import { baseFrameV2 } from "../../../plants/screen/base.ts";
import { SIZE, truthBase } from "../../../plants/screen/truth-base.ts";

const fight = () => baseFrameV2("fight").pages["1440x900"]! as Mutable<FrameFactsV2> & { legal?: string[] };

describe("screen truth", () => {
  it("passes a page that draws what the state holds", () => {
    expect(truthProblems(fight() as FrameFactsV2)).toEqual([]);
    expect(truthProblems(truthBase().page as never)).toEqual([]);
    expect(SIZE).toBe("1280x720");
  });

  it("fails a status held and not drawn, or drawn with another count", () => {
    const p = fight();
    p.statuses = p.statuses.filter((s) => s.owner !== "e1");
    expect(truthProblems(p as FrameFactsV2)).toEqual(["the status weak 2 of e1 is held and not drawn"]);
    const q = fight();
    q.statuses.find((s) => s.owner === "hero")!.shown = 4;
    expect(truthProblems(q as FrameFactsV2)).toEqual(["the status guard of hero is drawn as 4, and the state holds 5"]);
  });

  it("fails an intent not drawn, one whose number or times differ, and a chip the state does not hold", () => {
    const p = fight();
    p.intents = [];
    expect(truthProblems(p as FrameFactsV2)).toEqual(["the intent of e1 is held and not drawn"]);
    const q = fight();
    q.intents[0]!.chips[0]!.n = 7;
    expect(truthProblems(q as FrameFactsV2)).toEqual(["the intent of e1 holds 2×6 and draws 2×7"]);
    // A move lost and drawn as the move: the state holds the lost chip, the page draws the attack.
    const r = fight();
    (r.game as unknown as { figures: { intent: { chips: { glyph: string; n: number | null; times: number }[] } | null }[] }).figures[0]!.intent!.chips = [{ glyph: "lost", n: null, times: 1 }];
    expect(truthProblems(r as FrameFactsV2)).toEqual(["the intent of e1 holds no number and draws 2×6", "the intent of e1 draws a attack chip the state does not hold", "the intent of e1 holds a lost chip that is not drawn"]);
  });

  it("fails an enabled control whose action is not legal, and not a disabled one", () => {
    const p = fight();
    const end = p.controls.find((c) => c.attrs["action-key"] === "end")!;
    end.attrs["action-key"] = "lift:3";
    expect(truthProblems(p as FrameFactsV2)).toEqual(["the control move-on:end is drawn to take lift:3, which is not a legal action here"]);
    end.disabled = true;
    expect(truthProblems(p as FrameFactsV2)).toEqual([]);
  });

  it("compares nothing it is not told: a page with no legal keys or held figures", () => {
    const p = fight();
    delete p.legal;
    (p.game as { figures?: unknown }).figures = undefined;
    p.statuses = [];
    expect(truthProblems(p as FrameFactsV2)).toEqual([]);
  });
});
