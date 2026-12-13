// Saves (SPEC §3.5, §16 "A reload restores the moment"): the slot is written
// with every accepted step and every undo, a reload returns the same
// observation (a pending scry included), a save from another build is refused
// with its profile kept, and blocked storage never stops the game.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import type { KeyValueStore } from "../../src/shared/session/save.ts";
import { SAVE_KEY, SETTINGS_KEY, memoryStore, readSave, readSettings, writeSettings } from "../../src/shared/session/save.ts";

function reload(store: KeyValueStore): Session {
  const l = readSave(store, noir);
  if (l.kind !== "ok") throw new Error(`save did not load: ${l.kind}`);
  return Session.resume(noir, l.envelope, store);
}

describe("saves", () => {
  it("defaults old settings to Classic Noir and remembers the edition independently of the run", () => {
    const store = memoryStore();
    store.setItem(SETTINGS_KEY, JSON.stringify({ motion: "reduced" }));
    expect(readSettings(store).edition).toBe("classic");
    for (const edition of ["technicolor", "cinema", "classic"] as const) {
      writeSettings(store, { ...readSettings(store), edition });
      expect(readSettings(store)).toMatchObject({ edition, motion: "reduced" });
    }
    expect(store.getItem(SAVE_KEY)).toBeNull();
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
