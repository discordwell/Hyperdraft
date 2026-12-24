// The title the page's first script draws before the game has come (run/Door.tsx): it reads the save by itself, and says
// what the game's own title will say.

import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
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
      expect(savedRun(store.getItem(SAVE_KEY))).toEqual({ act: run.act, day: run.day, hp: run.hp, maxHp: run.maxHp, hard: difficulty === "hard", teller: null, over: null });
    }
  });

  it("offers no run where there is none to read", () => {
    for (const raw of [null, "", "{", "null", "[]", '{"state":null}', '{"state":{"run":{"act":1}}}']) expect(savedRun(raw)).toBeNull();
  });

  // It is up in two seconds on a slow line because it brings nothing of the game: a tooltip that asked the wiki for its page
  // brought the whole pack and the wiki's words with it.
  it("is drawn by a script that carries nothing of the game", () => {
    const seen = new Set<string>();
    const game: string[] = [];
    const read = (file: string): void => {
      if (seen.has(file) || !existsSync(file)) return;
      seen.add(file);
      for (const m of readFileSync(file, "utf8").matchAll(/^(?:import|export)\s+(?!type\b)(?:[^;"]*?\sfrom\s+)?"([^"]+)";/gm)) {
        const from = m[1]!;
        if (from.startsWith("@yard/") || /\/(?:games|wiki)\//.test(from)) game.push(`${file.split("/client/")[1] ?? file}: ${from}`);
        else if (from.startsWith(".")) read(fileURLToPath(new URL(from, `file://${file}`)));
      }
    };
    read(fileURLToPath(new URL("../../src/main.tsx", import.meta.url)));
    expect(seen.size).toBeGreaterThan(20);
    expect(game).toEqual([]);
    // Regression (2026-12-24): core's deals.ts, read by its own file, brought the engine behind it: 134 KB before the title in place of 22.
    expect([...seen].filter((f) => /\/core\/src\/(?:engine|run)\//.test(f))).toEqual([]);
  });
});
