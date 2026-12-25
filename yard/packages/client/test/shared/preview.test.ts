// Previews show nothing hidden (SPEC §6.4, §16): no kept event of a play's
// preview is a reveal. Ending the turn is core's plan (endTurnPlan), checked
// against the real step in protocol/test/truth/plan.test.ts. Regression
// (2026-12-03): END TURN's line fell back to "SHOWN THREATS ONLY" whenever the
// next turn's intents were rolled, which is every turn; S2's fixture must read
// the Ragpicker's whole shown hit past no Block. Regression (2026-12-25): with
// Smoked Glasses on, an upgraded Telegraphed in the hand said "Gain 14 Block",
// which was the blow nobody could see coming.

import { describe, expect, it } from "vitest";
import type { CardId, CardUid, GameState, RelicId } from "@yard/core";
import { actionKey, cloneState, createCard, parseSpendPayload, spendAction, step, supposeHidden, waysHidden } from "@yard/core";
import { noir } from "@yard/content-noir";
import { frameSessions } from "./frames.ts";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { eventsOf, revealOf } from "../../src/shared/preview/preview.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";

describe("previews", () => {
  it("of a play keep no reveal", () => {
    let plays = 0;
    // Every state real play recorded (loops/frames.jsonl), each with every legal play.
    for (const { session: s, obs } of frameSessions()) {
      for (const l of obs.legal) {
        if (l.action.t !== "play") continue;
        const p = s.previewPlay(l.key);
        plays++;
        for (const { e } of eventsOf(p?.events ?? [])) expect(revealOf(e)).toBeNull();
      }
    }
    expect(plays).toBeGreaterThan(100);
  });

  it("read the coming enemy turn's damage past the next turn's new intents (S2)", () => {
    const s = Session.newRun(noir, { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" }, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
    // Nobody swings on turn 1, so on to the first turn the Ragpicker does.
    if (!s.act(actionKey(spendAction([]))).ok) throw new Error("the first turn does not end");
    const obs = s.obs();
    if (obs.screen.view !== "encounter") throw new Error("not in the cold open");
    // The spend that fills most of the case, short of closing it: what it brings in and shows for the turn after counts for nothing.
    const plans = obs.legal.flatMap((l) => (l.action.t === "endTurn" ? [s.plan(parseSpendPayload(l.action.payload)!.spend, false)!] : [])).filter((x) => !x.closes);
    const p = plans.reduce((a, b) => (b.landing.filled.length > a.landing.filled.length ? b : a));
    expect(p.landing.filled.length).toBeGreaterThan(0);
    // The shown hit, as the game numbers it, all of it past no Block.
    const shown = obs.screen.enemies.flatMap((e) => e.intent?.parts ?? []).reduce((n, part) => n + (part.part === "hit" ? part.hits * part.perHit : 0), 0);
    expect(shown).toBeGreaterThan(0);
    expect([p.afterBlock, p.unknown, p.closes]).toEqual([shown, [], false]);
  });

  // Two fights that differ in nothing but the moves you cannot see must be one fight to look at, whatever you hold.
  it("tell nothing of a move you cannot see, and nor does any card in the hand", () => {
    const first = step(noir, firstTurnState(noir, "fulton_street_at_dawn", { relics: ["smoked_glasses" as RelicId] }), spendAction([]));
    if (!first.ok || first.state.screen.screen !== "encounter") throw new Error("the first turn does not end");
    const { state } = first;
    const says = (s: GameState) => {
      const session = new Session(noir, s, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
      const obs = session.obs();
      if (obs.screen.view !== "encounter") throw new Error("not in the fight");
      const plays = obs.legal.filter((l) => l.action.t === "play");
      return [
        ...obs.screen.hand.map((c) => `${c.name}: ${JSON.stringify([c.text, c])}`),
        ...plays.map((l) => `${l.text}: ${JSON.stringify([session.previewPlay(l.key), session.planAfter(l.key, [], false)])}`),
        `the room: ${JSON.stringify([session.plan([], false), obs.screen.enemies.map((e) => session.pattern({ of: "enemy", uid: e.uid })), { ...obs, screen: { ...obs.screen, hand: [] } }])}`,
      ];
    };
    const ids = Object.keys(noir.content.cards) as CardId[];
    const bad: string[] = [];
    let held = 0;
    for (const tier of [0, 1]) for (let at = 0; at < ids.length; at += 8) {
      const dealt = cloneState(state, noir);
      if (dealt.screen.screen !== "encounter") throw new Error("not in the fight");
      dealt.screen.enc.player.energy = 9;
      dealt.screen.enc.piles.hand = ids.slice(at, at + 8).map((id) => ({ uid: createCard(dealt.run, id, tier, "run", "start"), paired: false }) as never);
      held += dealt.screen.enc.piles.hand.length;
      const [one, ...others] = Array.from({ length: waysHidden(noir, dealt) }, (_, way) => {
        const s = cloneState(dealt, noir);
        supposeHidden(noir, s, way);
        return says(s);
      });
      expect(others.length).toBeGreaterThan(0);
      for (const other of others) bad.push(...other.flatMap((x, i) => (x === one![i] ? [] : [`${one![i]!.slice(0, 120)} or ${x.slice(0, 120)}`])));
    }
    expect(held).toBeGreaterThan(200);
    expect(bad).toEqual([]);
  }, 60_000);
});
