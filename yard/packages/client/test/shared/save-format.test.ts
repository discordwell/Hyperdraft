// The published save format (save-format.json) says which saves this build
// loads: a save whose fields match it loads, and one from another build,
// which `readSave` refuses, does not match it.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { memoryStore, readSave } from "../../src/shared/session/save.ts";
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
});
