// An act with more than one boss: a run is dealt one of them, never the one of the run before it, and everything that
// names who waits names that one. The bosses added here are a test's own (helpers/more-bosses.ts).

import { describe, expect, it, vi } from "vitest";
import type { CaseId, GameState, Profile } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, bossCase, makeMap, newRun, panelsOf, profileAfterRun, rowScenes, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { dealt as standing } from "../mechanics/road/chart.ts";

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
    expect([...seen].sort()).toEqual(["a1_hangman", "a1_queen", "a1_show", "a1_spare", "a3_devil", "a3_devil_moon", "a3_devil_table", "a3_spare"]);
  });

  it("tells each scene of the one that waits: his own threat, and nothing of the others", () => {
    const told = (s: GameState, id: string) => panelsOf(game, s.run, game.content.map!.scenes!.find((x) => x.id === id)!.panels).flatMap((p) => p.lines.map((l) => l.says));
    const [own, spare] = [dealt("a1_hangman"), dealt("a1_spare")];
    expect(told(own, "a1-mid").at(-1)).toBe("Then I'll send my Hangman Express.");
    expect(told(spare, "a1-mid").at(-1)).toBe("Then I'll send the spare.");
    for (const s of [own, spare]) expect(told(s, "a1-mid")).toHaveLength(3);
    // The act's last word is the Devil's own, and its picture is of the Hangman's wreck.
    const closes = (s: GameState) => panelsOf(game, s.run, game.content.acts[0].closing!).map((p) => [p.panel, ...p.lines.map((l) => l.says)]);
    expect(closes(own).map(([panel]) => panel)).toEqual(["scene/a1-close"]);
    expect(closes(spare).map(([panel]) => panel)).toEqual(["scene/a1-close@land"]);
    expect(closes(spare)[0]!.slice(1)).toEqual(closes(own)[0]!.slice(1));
  });

  it("plays The Back Carriage where the Hangman waits, and in a run saved before there was another, and nowhere else", () => {
    const plays = (s: GameState): boolean => rowScenes(game, { ...s.run, day: 10 }).some((x) => x.id === "a1-late");
    const own = dealt("a1_hangman");
    const { deal: _, ...before } = own.run;
    expect([plays(own), plays({ ...own, run: before as GameState["run"] }), plays(dealt("a1_spare"))]).toEqual([true, true, false]);
  });

  it("holds the Union Meeting for the Company Town, whose models its steward stops", () => {
    const stands = (boss: string) => {
      const { run } = start(1);
      const act2 = { ...run, act: 2 as const, day: 1, deal: { ...run.deal!, places: { ...run.deal!.places, 2: { boss: boss as CaseId } } } };
      return Array.from({ length: 30 }, (_, i) => Object.values(standing({ ...act2, seed: seed(i), map: makeMap(game, { ...act2, seed: seed(i) }) }, null))).flat();
    };
    expect(stands("a2_town")).toContain("a2-union");
    expect(stands("a2_other")).not.toContain("a2-union");
  });
});
