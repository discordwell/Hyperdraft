// What is seen in a state is worked out once (src/session/seen.ts).
// Regression (a game's lead, 2026-12-24): the title of somebody with a run looked at the same state four times over, and a
// run's beginning twice, 4 to 12 ms each on a desk.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { GameClient } from "../src/game.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { choose, rand, testStore } from "./helpers.ts";

/** The game with every look at a state counted. */
function counted(): { readonly game: GameClient<TinyShape>; readonly looks: Map<unknown, number> } {
  const looks = new Map<unknown, number>();
  const observe: typeof tiny.engine.observe = (state) => (looks.set(state, (looks.get(state) ?? 0) + 1), tiny.engine.observe(state));
  return { game: { ...tiny, engine: { ...tiny.engine, observe } }, looks };
}

describe("a look at a state", () => {
  it("is taken once, however a run goes: played, taken back, saved, left for the title and gone on with", () => {
    const { game, looks } = counted(), kept = new Map<string, string>(), next = rand(7);
    const storage = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) };
    const play = (store: ReturnType<typeof testStore>["store"], steps: number): void => {
      for (let i = 1; i <= steps && store.getSnapshot().legal.length > 0; i++) {
        store.press(choose("random", store.getSnapshot().legal, next));
        store.settleNow();
        if (i % 4 === 0) store.undo();
        store.settleNow();
      }
    };
    const { store } = testStore({ game, storage });
    store.newRun("regular");
    play(store, 9);
    const before = looks.size;
    expect(before).toBeGreaterThan(6);
    store.toTitle();
    store.getSnapshot();
    expect(store.continueRun()).toBe(true);
    play(store, 9);
    expect(looks.size).toBeGreaterThan(before);
    expect([...looks.values()].filter((n) => n > 1)).toEqual([]);
  });

  it("goes through one place of the shell", () => {
    const src = join(import.meta.dirname, "../src"), all = readdirSync(src, { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f));
    expect(all.filter((f) => /\bengine\.observe\(/.test(readFileSync(join(src, f), "utf8").replace(/^\s*(?:\/\/|\*|\/\*).*$/gm, "")))).toEqual([join("session", "seen.ts")]);
  });
});
