// The published save format (save-format.json) says which saves this build
// loads: a save whose fields match it loads, and one from another build,
// which `readSave` refuses, does not match it. It also says what every key the
// client keeps starts with, which the site's build compares between games.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { memoryStore, readSave, writeSettings, DEFAULT_SETTINGS } from "../../src/shared/session/save.ts";
import { keepsOf } from "../../src/shared/session/kept.ts";
import { RunLogBox } from "../../src/shared/session/runlog.ts";
import { saveFormat } from "../../src/shared/session/save-format.ts";

function matches(raw: string, f: ReturnType<typeof saveFormat>): boolean {
  const env = JSON.parse(raw) as { v?: unknown; schema?: unknown; contentHash?: unknown };
  return env.v === f.v && env.schema === f.schema && env.contentHash === f.contentHash;
}

describe("save format", () => {
  it("names the slot a run is saved under and the fields of a save this build loads", () => {
    const f = saveFormat(noir);
    const store = memoryStore();
    Session.newRun(noir, { seed: 2, difficulty: "regular" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE });
    const raw = store.getItem(f.key)!;
    expect(raw).not.toBeNull();
    expect(matches(raw, f)).toBe(true);
    expect(readSave(store, noir).kind).toBe("ok");

    const other = JSON.stringify({ ...JSON.parse(raw), contentHash: "another-build" });
    store.setItem(f.key, other);
    expect(matches(other, f)).toBe(false);
    expect(readSave(store, noir).kind).toBe("stale");
  });

  // The site check, 2026-12-08: the site's build compared only the save key, and a second game that changed only that
  // shared the rest. Every key this client keeps starts with the prefix it publishes.
  it("names what every key the client keeps starts with: the save, the settings, the player id, the runs he keeps, the outbox", async () => {
    const f = saveFormat(noir);
    expect(f.key.startsWith(f.storage)).toBe(true);
    const store = memoryStore();
    let ids = 0;
    const box = new RunLogBox({ storage: store, url: "http://play.test/runlog", transport: { post: () => Promise.resolve(0), beacon: () => false }, commit: null, now: () => 0, randomId: () => `id-${String(++ids).padStart(8, "0")}`, enabled: true });
    writeSettings(store, DEFAULT_SETTINGS);
    const s = Session.newRun(noir, { seed: 2, difficulty: "regular" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: box });
    s.act(s.obs().legal[0]!.key);
    s.abandon();
    expect(keepsOf(noir, store).shelf.keep(s.recordLines()!)).toBe("kept");
    await box.flush();
    Session.newRun(noir, { seed: 3, difficulty: "regular" }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: box });
    const keys = [...store.data.keys()];
    expect(keys.length).toBeGreaterThanOrEqual(6);
    expect(keys.filter((k) => !k.startsWith(f.storage))).toEqual([]);
  });
});
