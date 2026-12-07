// The client's session over many played actions (screen fix 5, 2026-12-05; loops-verify gap 1): a save restored after
// every step of random runs. They play the game with the sim's random player, so they run in `pnpm full` (and `pnpm
// client:test`), not in `pnpm gfx`, which reads recorded states and never plays.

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
});
