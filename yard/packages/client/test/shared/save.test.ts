// Saves (SPEC §3.5, §16 "A reload restores the moment"): the slot is written
// with every accepted step and every undo, a reload returns the same
// observation (a pending scry included), a save from another build is refused
// with its profile kept, and blocked storage never stops the game.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { rand, randomPolicy } from "@yard/sim";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import type { KeyValueStore } from "../../src/shared/session/save.ts";
import { SAVE_KEY, memoryStore, readSave } from "../../src/shared/session/save.ts";

function reload(store: KeyValueStore): Session {
  const l = readSave(store, noir);
  if (l.kind !== "ok") throw new Error(`save did not load: ${l.kind}`);
  return Session.resume(noir, l.envelope, store);
}

describe("saves", () => {
  it("restore the exact moment after every step, scries and rewards included", () => {
    const store = memoryStore();
    // Seed 1: the first whose random walk reaches a reward since tune-attrition (2026-12-05) made the cold opens' enemies
    // harder (it was seed 11, whose walk now loses the cold open).
    const s = Session.newRun(noir, { seed: 1, difficulty: "regular" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE });
    const r = rand(5);
    const seen = new Set<string>();
    for (let i = 0; i < 300 && s.obs().screen.view !== "over"; i++) {
      const before = s.obs();
      const back = reload(store);
      expect(back.obs()).toEqual(before);
      const screen = before.screen;
      seen.add(screen.view === "encounter" && screen.pending !== null ? `pending:${screen.pending.choice}` : screen.view);
      const ok = s.act(randomPolicy(r, before.legal).key);
      expect(ok.ok).toBe(true);
    }
    expect(seen.has("encounter")).toBe(true);
    expect(seen.has("reward")).toBe(true);
  });

  it("refuse a save from another build and keep its profile", () => {
    const store = memoryStore();
    const profile = { ...NEW_CLIENT_PROFILE, runsPlayed: 3 };
    Session.newRun(noir, { seed: 2, difficulty: "regular" }, { mode: "run", store, profile });
    const env = JSON.parse(store.getItem(SAVE_KEY)!) as { contentHash: string };
    store.setItem(SAVE_KEY, JSON.stringify({ ...env, contentHash: "another-build" }));
    const l = readSave(store, noir);
    expect(l.kind).toBe("stale");
    expect(l.kind === "stale" ? l.profile.runsPlayed : -1).toBe(3);
  });

  it("keep playing when storage throws, and say so", () => {
    const blocked: KeyValueStore = {
      getItem: () => null,
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
      removeItem: () => {},
    };
    const s = Session.newRun(noir, { seed: 3, difficulty: "regular" }, { mode: "run", store: blocked, profile: NEW_CLIENT_PROFILE });
    expect(s.saveError).toContain("Quota");
    const r = s.act(s.obs().legal[0]!.key);
    expect(r.ok).toBe(true);
  });

  it("are never written by the guided cellar or a fixture", () => {
    const store = memoryStore();
    const s = Session.newRun(noir, { seed: 4, difficulty: "regular" }, { mode: "fixture", store, profile: NEW_CLIENT_PROFILE });
    s.act(s.obs().legal[0]!.key);
    expect(store.getItem(SAVE_KEY)).toBeNull();
  });
});
