// An act with more than one boss. The bosses added here are a test's own (helpers/more-bosses.ts).

import { expect, it, vi } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, bossCase, newRun, panelsOf, profileAfterRun, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

vi.mock("../content/foes/act1.ts", async (real) => (await import("./helpers/more-bosses.ts")).foes1(await real()));
vi.mock("../content/foes/act3.ts", async (real) => (await import("./helpers/more-bosses.ts")).foes3(await real()));
vi.mock("../content/fights/act1.ts", async (real) => (await import("./helpers/more-bosses.ts")).fights1(await real()));
vi.mock("../content/fights/act3.ts", async (real) => (await import("./helpers/more-bosses.ts")).fights3(await real()));
vi.mock("../bible/story.ts", async (real) => (await import("./helpers/more-bosses.ts")).bible(await real()));

const waits = (s: GameState, act: 1 | 3): string => bossCase(game, { ...s.run, act });
const told = (s: GameState, id: string): readonly string[] => panelsOf(game, s.run, game.content.map!.scenes!.find((x) => x.id === id)!.panels).flatMap((p) => p.lines.map((l) => l.says));

// The owner, 5.133 and 5.135: several bosses an act, never the same twice running, and the scenes speak of the one that waits.
it("each of an act's bosses is dealt to somebody, none to the same player twice running, and the Devil speaks of the one that waits", () => {
  const threats = new Map<string, readonly string[]>();
  const last = new Set<string>();
  let [profile, before] = [NEW_PROFILE, ""];
  for (let i = 0; i < 20; i++) {
    const s = newRun(game, { seed: seed(i), difficulty: "regular", profile });
    const boss = waits(s, 1);
    expect(boss).not.toBe(before);
    [profile, before] = [profileAfterRun(profile, s), boss];
    expect(threats.get(boss) ?? told(s, "a1-mid")).toEqual(told(s, "a1-mid"));
    threats.set(boss, told(s, "a1-mid"));
    last.add(waits(s, 3));
  }
  const of = (act: 1 | 3): string[] => Object.entries(game.content.cases).flatMap(([id, c]) => (c.act === act && c.tier === "boss" ? [id] : [])).sort();
  expect([[...threats.keys()].sort(), [...last].sort()]).toEqual([of(1), of(3)]);
  expect(of(1)).toContain("a1_spare");
  // Every one hears the same but for the last line, his own.
  expect(new Set([...threats.values()].map((lines) => lines.at(-1))).size).toBe(threats.size);
  expect(new Set([...threats.values()].map((lines) => lines.slice(0, -1).join())).size).toBe(1);
});
