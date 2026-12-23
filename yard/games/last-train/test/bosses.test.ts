// An act with more than one boss: a run is dealt one of them, never the one of the run before it, and everything that
// names who waits names that one. The bosses added here are a test's own (helpers/more-bosses.ts).

import { describe, expect, it, vi } from "vitest";
import type { GameState, Profile } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, bossCase, newRun, panelsOf, profileAfterRun, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS, FIGHT_KEYS, fight } from "../content/keys.ts";
import { caseDataOf } from "../mechanics/train/data.ts";

vi.mock("../content/foes/act1.ts", async (real) => (await import("./helpers/more-bosses.ts")).foes1(await real()));
vi.mock("../content/foes/act3.ts", async (real) => (await import("./helpers/more-bosses.ts")).foes3(await real()));
vi.mock("../content/fights/act1.ts", async (real) => (await import("./helpers/more-bosses.ts")).fights1(await real()));
vi.mock("../content/fights/act3.ts", async (real) => (await import("./helpers/more-bosses.ts")).fights3(await real()));
vi.mock("../bible/story.ts", async (real) => (await import("./helpers/more-bosses.ts")).bible(await real()));

const start = (n: number, profile: Profile = NEW_PROFILE): GameState => newRun(game, { seed: seed(n), difficulty: "regular", profile });
const waits = (s: GameState, act: 1 | 2 | 3): string => bossCase(game, { ...s.run, act });
/** A run that was dealt this boss in Act 1. */
const dealt = (boss: string): GameState => Array.from({ length: 40 }, (_, i) => start(i)).find((s) => waits(s, 1) === boss)!;

describe("an act with two bosses", () => {
  it("deals each of them to somebody, and none to the same player twice running", () => {
    const seen = new Set<string>();
    let profile = NEW_PROFILE;
    let before: readonly string[] = [];
    for (let i = 0; i < 20; i++) {
      const s = start(i, profile);
      const now = ([1, 3] as const).map((act) => waits(s, act));
      // Act 3's is shown only to a run that comes to Act 3.
      expect(now[0]).not.toBe(before[0]);
      for (const x of now) seen.add(x);
      before = now;
      profile = profileAfterRun(profile, s);
    }
    expect([...seen].sort()).toEqual(["a1_hangman", "a1_spare", "a3_devil", "a3_spare"]);
  });

  it("tells each scene of the one that waits: its own lines, the act's own kept for the act's own, a silence where it has none", () => {
    const told = (s: GameState, id: string) => panelsOf(game, s.run, game.content.map!.scenes!.find((x) => x.id === id)!.panels).map((p) => [p.panel, ...p.lines.map((l) => l.says)]);
    const [own, spare] = [dealt("a1_hangman"), dealt("a1_spare")];
    expect(told(own, "a1-mid").flat()).toContain("Then I'll send my Hangman Express.");
    expect(told(spare, "a1-mid").flat()).toContain("Then I'll send the spare.");
    for (const s of [own, spare]) expect(told(s, "a1-mid").flatMap(([, ...says]) => says)).toHaveLength(3);
    expect(told(own, "a1-late").map(([panel]) => panel)).toEqual(["scene/a1-late", "scene/a1-late"]);
    expect(told(own, "a1-late").flat()).toContain("That's the Hangman Express. It always takes the back carriage first.");
    // Its picture shows the Hangman Express, so another boss's is another.
    expect(told(spare, "a1-late")).toEqual([["scene/a1-late@a1_spare", "I'm in the back carriage.", "I'm not stopping. I'm catching up."]]);
    const { deal: _, ...before } = own.run;
    expect(told({ ...own, run: before as GameState["run"] }, "a1-late")).toEqual(told(own, "a1-late"));
  });

  it("has whoever waits in Act 1 bring the back carriage home", () => {
    expect(FIGHT_KEYS.filter((k) => caseDataOf(game, fight(k))?.bringsBackCar === true)).toEqual(FIGHT_KEYS.filter((k) => FIGHTS[k].kind === "boss" && FIGHTS[k].act === 1));
  });
});
