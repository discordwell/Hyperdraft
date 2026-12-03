// The guided wine cellar (SPEC §11.1, §16): its script, made of the bible's
// own example, plays through the client's session to the case closing; and
// leaving the script at any of its actions, then playing three turns of
// random legal actions, never throws (a forced shuffle would, so the session
// drops every forced roll at the first stray).

import { describe, expect, it } from "vitest";
import type { Observation } from "@yard/core";
import { noir, wineCellarExample } from "@yard/content-noir";
import { rand, randomPolicy } from "@yard/sim";
import { guidedSession, scriptKeys } from "../../src/run/teach/guided.ts";

describe("the guided wine cellar", () => {
  it("plays its script to the closed case, suggesting each action", () => {
    const s = guidedSession(noir, wineCellarExample);
    for (const key of scriptKeys(wineCellarExample)) {
      expect(s.suggested()).toBe(key);
      const r = s.act(key);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.leftScript).toBe(false);
    }
    expect(s.obs().screen.view).not.toBe("encounter");
  });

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
