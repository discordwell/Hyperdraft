// The title the page's first script draws before the game has come (run/Door.tsx): it reads the save by itself, and says
// what the game's own title will say.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { savedRun } from "../../src/run/Door.tsx";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { SAVE_KEY, memoryStore } from "../../src/shared/session/save.ts";
import { Session } from "../../src/shared/session/session.ts";

describe("the title before the game", () => {
  it("tells the run in the save", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const store = memoryStore();
      const { run } = Session.newRun(noir, { seed: 2, difficulty }, { mode: "run", store, profile: NEW_CLIENT_PROFILE }).obs();
      expect(savedRun(store.getItem(SAVE_KEY))).toEqual({ act: run.act, day: run.day, hp: run.hp, maxHp: run.maxHp, hard: difficulty === "hard", over: null });
    }
  });

  it("offers no run where there is none to read", () => {
    for (const raw of [null, "", "{", "null", "[]", '{"state":null}', '{"state":{"run":{"act":1}}}']) expect(savedRun(raw)).toBeNull();
  });
});
