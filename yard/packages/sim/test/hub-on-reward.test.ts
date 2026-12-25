// A module's act between fights is taken on every screen it is listed on, a card reward's included. The run policy's
// features for a reward kept only the takes and the skip, so the act was never scored there: on the second game the
// player skipped the reward with ore in its pack, and made 10.7 raises a run where the same player forging first made
// 13.6 (HT-a item 1, cause 1).

import { describe, expect, it } from "vitest";
import { cloneState, legalAction, newRun, observe, seed, step } from "@yard/core";
import type { GameState } from "@yard/core";
import { makeBot, publicModel, runChoice } from "../src/index.ts";
import { MASON, fixture } from "./contract/fixture.ts";

/** The first card reward of a fixture run played by t2, with `stones` of the act's stones carried. */
function rewardWith(stones: number): GameState {
  const player = makeBot(fixture, { bot: "t2" });
  player.reset();
  let s = newRun(fixture, { seed: seed(11), difficulty: "regular" });
  for (let n = 0; n < 4000 && s.screen.screen !== "over"; n++) {
    const obs = observe(fixture, s);
    if (obs.screen.view === "reward" && obs.screen.choice.choice === "card") {
      const c = cloneState(s);
      c.run.mech = { ...c.run.mech, cairn: { act: c.run.act, stones } };
      return c;
    }
    const d = player.decide(obs, publicModel(fixture, s));
    const r = step(fixture, s, legalAction(fixture, s, d.key)!.action, { events: false });
    if (!r.ok) throw new Error(`${d.key} was refused`);
    s = r.state;
  }
  throw new Error("no card reward in the run");
}

describe("a module's act between fights on a card reward", () => {
  // Stays: Delve!: the forge was not seen at a card reward, 11 December 2026.
  it("is listed there, and the run policy takes the first one listed before the reward's take or skip", () => {
    const s = rewardWith(2 * MASON);
    const obs = observe(fixture, s);
    const hub = obs.legal.filter((l) => l.action.t === "mech").map((l) => l.key);
    expect(hub.length).toBeGreaterThan(0);
    expect(runChoice(fixture, obs)[0]!.legal.key).toBe(hub[0]);
  });

  it("short of the price, nothing of the module's is listed and the reward is chosen as before", () => {
    const obs = observe(fixture, rewardWith(MASON - 1));
    expect(obs.legal.some((l) => l.action.t === "mech")).toBe(false);
    expect(["takeCard", "skipCard"]).toContain(runChoice(fixture, obs)[0]!.legal.action.t);
  });
});
