// Previews show nothing hidden (SPEC §6.4, §16): no kept event is a reveal,
// and a spend preview's case events equal the real step's whenever no reveal
// comes before them. Regression (2026-12-03): END TURN's line fell back to
// "SHOWN THREATS ONLY" whenever the next turn's intents were rolled, which is
// every turn; S2's fixture must read "fills 2 steps · -5 HP".

import { describe, expect, it } from "vitest";
import type { CardUid, GameEvent } from "@yard/core";
import { noir } from "@yard/content-noir";
import { rand, randomPolicy } from "@yard/sim";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { eventsOf, revealOf } from "../../src/shared/preview/preview.ts";

const CASE_EVENTS: ReadonlySet<GameEvent["e"]> = new Set(["spent", "hunch", "floor", "placed", "symbolsLost", "held", "stepFilled", "rewritten", "meter"]);

function caseEventsInSpend(events: Parameters<typeof eventsOf>[0]): GameEvent[] {
  return [...eventsOf(events)].filter((x) => x.within.includes("spend") && CASE_EVENTS.has(x.e.e)).map((x) => x.e);
}

describe("previews", () => {
  it("keep no reveal, and a spend's case events match the real step", () => {
    let spends = 0;
    let plays = 0;
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const s = Session.newRun(noir, { seed, difficulty: "regular" }, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
      const r = rand(seed);
      for (let i = 0; i < 300 && s.obs().screen.view !== "over"; i++) {
        const obs = s.obs();
        for (const l of obs.legal) {
          if (l.action.t !== "play") continue;
          const p = s.previewPlay(l.key);
          plays++;
          for (const { e } of eventsOf(p?.events ?? [])) expect(revealOf(e)).toBeNull();
        }
        const legal = randomPolicy(r, obs.legal);
        const spend = legal.action.t === "endTurn" ? s.previewSpend(legal.action.spend, legal.action.optionalFirst) : null;
        const c = s.act(legal.key);
        if (!c.ok) throw new Error("refused");
        if (spend === null) continue;
        spends++;
        for (const { e } of eventsOf(spend.preview.events)) expect(revealOf(e)).toBeNull();
        // The spend block runs before any reveal of the end of turn, so its case events are the real ones, unless a fill
        // in it brings enemies in or swaps an intent (a reveal), where the preview stops (game2-rules, 2026-12-04).
        // Cut at a reveal, the preview's case events are the real step's up to where it stopped; uncut, all of them.
        const mine = caseEventsInSpend(spend.preview.events);
        const real = caseEventsInSpend(c.replay.events);
        expect(mine).toEqual(spend.preview.cut === null ? real : real.slice(0, mine.length));
      }
    }
    expect(spends).toBeGreaterThan(30);
    expect(plays).toBeGreaterThan(100);
  });

  it("read the coming enemy turn's damage past the next turn's new intents (S2)", () => {
    const s = Session.newRun(noir, { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" }, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
    const obs = s.obs();
    if (obs.screen.view !== "encounter") throw new Error("not in the cold open");
    const pick = (name: string): CardUid => obs.screen.view === "encounter" ? obs.screen.hand.find((h) => h.name === name)!.uid : (0 as CardUid);
    const p = s.previewSpend([pick("Shot of Rye"), pick("Case File")], false);
    expect(p).not.toBeNull();
    expect(p!.fills).toBe(2);
    // The Ragpicker's Hook 6 (tune-attrition, 2026-12-05).
    expect(p!.hpLoss).toBe(6);
    expect(p!.closes).toBe(false);
  });
});
