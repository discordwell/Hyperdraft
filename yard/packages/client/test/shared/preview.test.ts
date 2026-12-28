// Two fights that differ in nothing but the moves you cannot see are one fight to look at, whatever you hold. Regression
// (2026-12-25): with Smoked Glasses on, an upgraded Telegraphed in the hand said "Gain 14 Block", which was the blow nobody could see coming.

import { describe, expect, it } from "vitest";
import type { CardId, GameState, RelicId } from "@yard/core";
import { cloneState, createCard, spendAction, step, supposeHidden, waysHidden } from "@yard/core";
import { noir } from "@yard/content-noir";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { putOn } from "../../src/encounter/targeting.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";

describe("previews", () => {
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
        ...plays.map((l) => `${l.key}: ${JSON.stringify([session.previewPlay(l.key), session.planAfter(l.key, [], false)])}`),
        `the room: ${JSON.stringify([session.plan([], false), obs.screen.enemies.map((e) => session.pattern({ of: "enemy", uid: e.uid })), { ...obs, screen: { ...obs.screen, hand: [] } }])}`,
      ];
    };
    const ids = Object.keys(noir.content.cards) as CardId[];
    const bad: string[] = [];
    let held = 0;
    for (let at = 0; at < ids.length; at += 8) {
      const dealt = cloneState(state, noir);
      if (dealt.screen.screen !== "encounter") throw new Error("not in the fight");
      dealt.screen.enc.player.energy = 9;
      dealt.screen.enc.piles.hand = ids.slice(at, at + 8).map((id) => ({ uid: createCard(dealt.run, id, 1, "run", "start"), paired: false }) as never);
      held += dealt.screen.enc.piles.hand.length;
      const [one, ...others] = Array.from({ length: waysHidden(noir, dealt) }, (_, way) => {
        const s = cloneState(dealt, noir);
        supposeHidden(noir, s, way);
        return says(s);
      });
      expect(others.length).toBeGreaterThan(0);
      for (const other of others) bad.push(...other.flatMap((x, i) => (x === one![i] ? [] : [`${one![i]!.slice(0, 120)} or ${x.slice(0, 120)}`])));
    }
    expect(held).toBeGreaterThan(100);
    expect(bad).toEqual([]);
  });

  // Regression (2026-12-28, a new player in The Tin Derby): The Whole Story put its 3 on a horse he had not picked, and held
  // out it had shown nothing of it, for it draws before it fills.
  it("show on which step a card's Fill goes, though it draws first, and not where that hangs on what it draws", () => {
    const shows = (others: readonly string[]) => {
      const state = cloneState(firstTurnState(noir, "the_tin_derby"), noir);
      if (state.screen.screen !== "encounter") throw new Error("not in the fight");
      state.screen.enc.piles.hand = ["the_whole_story", ...others].map((id) => ({ uid: createCard(state.run, id as CardId, 0, "run", "start"), paired: false }) as never);
      const session = new Session(noir, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
      const play = session.obs().legal.find((l) => l.action.t === "play" && l.action.card === (state.screen.screen === "encounter" ? state.screen.enc.piles.hand[0]!.uid : null))!;
      return [...putOn(session, [{ key: play.key, target: null }]).values()];
    };
    expect(shows(["jab", "duck", "case_file"])).toEqual([3]);
    expect(shows(["jab"])).toEqual([]);
  });
});
