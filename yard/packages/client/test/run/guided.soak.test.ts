// The client's session over many played actions (screen fix 5, 2026-12-05; loops-verify gap 1): the guided cellar
// left at each action of its script, then three turns of random play. They play the game with the sim's random
// player, so they run in `pnpm full` (and `pnpm client:test`), not in `pnpm gfx`, which reads recorded states and
// never plays.

import { describe, expect, it } from "vitest";
import type { Observation } from "@yard/core";
import { noir, wineCellarExample } from "@yard/content-noir";
import { rand, randomPolicy } from "@yard/sim";
import { guidedSession, scriptKeys } from "../../src/run/teach/guided.ts";
import { assets, enc, render, tagsWith } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";

describe("the guided wine cellar", () => {
  it("survives a stray at every action of the script", () => {
    const keys = scriptKeys(wineCellarExample);
    for (let at = 0; at < keys.length; at++) {
      const s = guidedSession(noir, wineCellarExample);
      for (const k of keys.slice(0, at)) s.act(k);
      const stray = s.obs().legal.find((l) => l.key !== keys[at]);
      if (stray === undefined) continue;
      const r = s.act(stray.key);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.leftScript).toBe(true);
      expect(s.suggested()).toBeNull();
      const rr = rand(at + 1);
      let turns = 0;
      for (let i = 0; i < 200 && turns < 3; i++) {
        const obs: Observation = s.obs();
        if (obs.screen.view !== "encounter") break;
        const l = randomPolicy(rr, obs.legal);
        if (l.action.t === "endTurn") turns++;
        expect(s.act(l.key).ok).toBe(true);
      }
    }
  });
});
