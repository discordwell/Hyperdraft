// T5 r5 p1 triage (beast's probes, round 5, the cage pack): one test for each defect this round's six players found,
// merged and named once in the run's results/T5/r5/p1/triage.md (findings F1 to F11). Each fails on the lane's head
// 2fee7ea33 for the reason its name gives and passes once the fixer mends it. Where a finding has two mends (the rule
// follows the words, or the words follow the rule), the test holds the words as the card prints them; the fixer who
// takes the other mend says so in the finding and changes the test with it.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { fenceActions, newRun, seed } from "../../../packages/core/src/index.ts";
import { game as pack } from "../content/index.ts";
import { KINDS, STARTER, kindId } from "../mechanics/cage/cards.ts";
import { CAGE_TUNING } from "../mechanics/cage/tuning.ts";
import { ctxOf, fakeRoom, playKind } from "./helpers/fake-room.ts";

describe("T5 r5 triage: the cage pack's defects the players found", () => {

  // F3 (model-a run1 lines 89 and 97): The Bullhorn says "Your first loud card each turn is Loud 3 more", but the turn's
  // noise read the printed Loud: Found You! at Loud 5 added 0 while Encore at 6 added 6 (rules.ts `noise`).
  // T5 r9: The Bullhorn lifts the first card that is big as printed (looker-rules finding 3), so its card is Jump Scare's.
  it("F3: The Bullhorn's card counts in this turn's Loud at the Loud it now has", () => {
    const room = fakeRoom([{ nerve: 30, push: 4 }], { ctx: ctxOf({}, ["bullhorn"]) });
    playKind(room, "jump_scare", 1);
    const loud = KINDS.jump_scare.base.loud + CAGE_TUNING.bullhorn;
    expect(loud).toBeGreaterThanOrEqual(CAGE_TUNING.bigLoud);
    expect(room.s.noise).toBe(loud);
  });

  // F7 (model-b [1:140]): Cool Down says "spend all your Hype: gain 3 Block for each Hype spent"; under Confetti Cannon
  // it spent 5 of 11 and gave 33, Block for the Hype kept as well as the Hype spent (rules.ts `spendHype` reads all).
  it("F7: Cool Down under Confetti Cannon gives its Block for each Hype it spends, as it says", () => {
    const ops = KINDS.cool_down.base.ops as readonly { readonly cage?: string; readonly n?: number; readonly block?: number }[];
    const per = ops.find((o) => o.cage === "cooldown")!.n!;
    // A3 r1 (the fixer's F2): its floor of Block first, then Block for each Hype it spends.
    const floor = ops.reduce((n, o) => n + (o.block ?? 0), 0);
    const room = fakeRoom([{ nerve: 8, push: 4 }], { s: { hype: 11 }, ctx: ctxOf({}, ["confetti"]) });
    playKind(room, "cool_down");
    const spent = 11 - room.s.hype;
    expect(spent).toBeGreaterThan(0);
    expect(room.hero.block).toBe(floor + per * spent);
  });

  // F11 (LN255, the triage's pick; models a and d, first-timer-a and -b): Put Up Bars, Duck and Hello, Everybody! are
  // kept by kind, so the remover thins only the four Surprise!, the starter's one aimed scare. One copy of each kept kind
  // stays kept, so a calm is in every deck (LN153), Duck's halfway one since
  // 2026-12-21 (LN743), and the rest can go. The fixer's reading (T5 r5 p1): the shop
  // removes one card a visit, so every copy is offered while another of it stays, as each Surprise! is, and the last
  // copy never is.
  it("F11: the remover may take any copy of a kept kind but its last", () => {
    const s = newRun(pack, { seed: seed(1), difficulty: "regular" });
    const shop = (st: GameState) => ({ ...st, run: { ...st.run, gold: 999 }, screen: { screen: "fence", stock: { cards: [], relics: [], removalUsed: false, removalPrice: 0 } } }) as unknown as GameState;
    const out = (at: GameState) => fenceActions(pack, at).flatMap((a) => (a.t === "removeCard" ? [at.run.deck[a.card as never]!.card] : []));
    const at = shop(s);
    for (const k of ["put_up_bars", "duck"] as const) {
      const copies = STARTER.filter((x) => x === k).length;
      expect(copies, k).toBeGreaterThan(1);
      expect([k, out(at).filter((c) => c === kindId(k)).length]).toEqual([k, copies]);
    }
    expect(out(at).filter((c) => c === kindId("hello")).length, "one Hello, Everybody!: its last copy").toBe(0);
    const ducks = Object.values(s.run.deck).filter((c) => c.card === kindId("duck"));
    const deck = Object.fromEntries(Object.entries(s.run.deck).filter(([, c]) => c.uid !== ducks[0]!.uid));
    expect(out(shop({ ...s, run: { ...s.run, deck } } as GameState)).filter((c) => c === kindId("duck")).length, "the last Duck").toBe(0);
  });
});
