// Regression (Her Mark 4a's look, finding 9): an optional step's pay showed on the band during the fight only. Learn the
// marks' card came as a second card offer with nothing to say why, and the night wire's 15 gold (paid at the fill) never
// reached the receipt, which read the case's close alone. The receipt now keeps the step that filled and what it paid,
// as its band drew it.

import { describe, expect, it } from "vitest";
import type { EventBlock, Observation } from "@yard/core";
import { parseSpendPayload } from "@yard/core";
import { noir } from "@yard/content-noir";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { receiptOf } from "../../src/shared/session/receipt.ts";

/** A victory's close, as the step that ends a case logs it, with `fill` the optional step's fill before it. */
const won = (fill: boolean): EventBlock[] => [
  ...(fill ? [{ block: "turnEnd", label: "end", children: [{ e: "stepFilled", step: "opt", optional: true }] } as unknown as EventBlock] : []),
  { block: "encounterEnd", label: "close", children: [{ e: "encounterEnded", result: "victory", way: "cracked" }] } as unknown as EventBlock,
];

/** The case's first turn, its optional step filled or not. */
function before(caseId: string, filled: boolean): Observation {
  const o = firstTurnSession(noir, caseId).obs();
  if (o.screen.view !== "encounter" || o.screen.optional === null) throw new Error(`${caseId}: no optional step`);
  return { ...o, screen: { ...o.screen, optional: { ...o.screen.optional, filled } } };
}

describe("the receipt says what the case paid", () => {

  // Regression (six fights on Hard, 2026-12-25): the Night Exchange's slip said +12 while the purse had risen by 56, for each
  // call he takes is paid as he takes it.
  it("counts what the steps of the turns before have paid: the slip is what the purse has risen by", () => {
    const s = firstTurnSession(noir, "the_night_exchange", { cards: ["sweet_talk", "sweet_talk", "legman", "jab", "duck"] });
    const had = s.obs().run.gold;
    let turnsPaid = 0;
    for (let turn = 0; turn < 8 && s.obs().screen.view === "encounter"; turn++) {
      const o = s.obs();
      const ends = o.legal.flatMap((l) => (l.action.t === "endTurn" ? [{ key: l.key, fills: s.plan(parseSpendPayload(l.action.payload)!.spend, false)?.landing.filled.length ?? 0 }] : []));
      s.act(ends.sort((a, b) => b.fills - a.fills)[0]!.key);
      turnsPaid += s.obs().run.gold > o.run.gold ? 1 : 0;
    }
    expect(turnsPaid).toBeGreaterThan(1);
    expect(s.receipt?.gold).toBe(s.obs().run.gold - had);
  });

  // Regression (a newcomer, 2026-12-28): he kept the cups of coffee that pay a hot tip, and the slip had the money alone.
  it("names the hot tip that a case pays as it closes, and only there", () => {
    const won = (caseId: string) => {
      const s = firstTurnSession(noir, caseId, { oneBlow: true, cards: ["jab", "jab", "jab", "jab", "jab"] });
      s.act(s.obs().legal.find((l) => l.action.t === "play" && l.action.target !== null)!.key);
      expect(s.receipt, caseId).not.toBeNull();
      return s.receipt!.tip;
    };
    expect([won("coffee_on_the_picket_line_act2"), won("rosa_hears_things")]).toEqual([true, undefined]);
  });
});

describe("the receipt keeps the optional step's pay", () => {
  // Regression (a player's log, 2026-12-22): The Pot's slip said +60, and +20 beside it for his dice, which were in the 60.
  it("does not say again what went into the case's own pay (what is carried back in to Mrs. Toth)", () => {
    const o = before("mrs_toths_furniture", true);
    expect(o.screen.view === "encounter" && o.screen.optional!.rewardParts.map((p) => p.part)).toEqual(["mech"]);
    expect(receiptOf(won(false), o, o)?.optional?.parts).toEqual([]);
  });

  it("a step filled on an earlier turn, or by the closing step, is on the receipt with its pay; one left empty is not", () => {
    for (const caseId of ["rosa_hears_things", "the_jungle_under_the_viaduct", "a_truck_off_pier_nine_act1"]) {
      const earlier = before(caseId, true);
      const opt = earlier.screen.view === "encounter" ? earlier.screen.optional! : null;
      expect(receiptOf(won(false), earlier, earlier)?.optional, caseId).toEqual({ name: opt!.name, parts: opt!.rewardParts });
      const open = before(caseId, false);
      expect(receiptOf(won(true), open, open)?.optional, caseId).toEqual({ name: opt!.name, parts: opt!.rewardParts });
      expect(receiptOf(won(false), open, open)?.optional, caseId).toBeUndefined();
    }
  });
});
