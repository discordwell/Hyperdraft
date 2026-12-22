// `--skill <name>` reads one table (cli.ts SKILLS), so a change to a skill
// changes one line and every sim command follows.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { SKILLS, SEED_POOLS, describeSpec, makeBot, newStats, parseFlags, playMeasuredRun, splitFlags } from "../src/index.ts";

const spelled = (flags: string) => parseFlags(splitFlags(flags));

describe("--skill", () => {
  it("runs the same bot as the table's flags spelled out", () => {
    for (const [name, skill] of Object.entries(SKILLS)) {
      const named = parseFlags(["--skill", name]);
      const plain = spelled(skill.flags);
      expect(named.spec, name).toEqual(plain.spec);
      expect(named.overrides, name).toEqual(plain.overrides);
    }
  });

  it("names each skill's flags", () => {
    // A boss's fight by C3 (the check of Her Mark 5, 2026-12-12: the one-turn leaf missed Mayor Hale's turn 2).
    expect(parseFlags(["--skill", "expert"]).spec).toEqual({ bot: "t2", bossC3: { width: 4, rollouts: 6, horizon: 4 } });
    expect(parseFlags(["--skill", "greedy"]).spec).toEqual({ bot: "greedy" });
  });

  it("lets a later flag change one part of the skill and keeps the rest", () => {
    const f = spelled("--skill expert --boss-c3 2,3,4 --archetype boot --tuning draw=6");
    expect(f.spec).toEqual({ bot: "t2", archetype: "boot", bossC3: { width: 2, rollouts: 3, horizon: 4 } });
    expect(f.overrides.tuning).toEqual([{ path: ["draw"], value: 6 }]);
    // A flag before the skill is the skill's to change.
    expect(spelled("--boss-c3 2,3,4 --skill expert").spec.bossC3).toEqual({ width: 4, rollouts: 6, horizon: 4 });
  });

  it("says which skill ran", () => {
    expect(describeSpec(parseFlags(["--skill", "expert"]))).toBe("expert: t2 boss-c3=4,6,4");
  });

  it("refuses a skill the table does not hold, and names those it does", () => {
    expect(() => parseFlags(["--skill", "novice"])).toThrow(/one of expert, greedy$/);
  });
});

describe("--relic", () => {
  it("starts the run holding the relic, and says so", () => {
    const f = parseFlags(["--skill", "expert", "--relic", "rosas_tab"]);
    expect(describeSpec(f)).toBe("expert: t2 boss-c3=4,6,4 relic=rosas_tab");
    const held: string[][] = [];
    playMeasuredRun(noir, SEED_POOLS.dev[0]!, makeBot(noir, f.spec), newStats(), {
      difficulty: "regular",
      cap: 1,
      tier0: "off",
      relics: f.overrides.relics ?? [],
      onStep: (s) => void held.push([...s.before.run.relics]),
    });
    expect(held[0]).toEqual(["rosas_tab"]);
  });
});

describe("--card", () => {
  it("adds the card to the starting deck after the starter cards, and says so", () => {
    const f = parseFlags(["--skill", "expert", "--card", "filing_system"]);
    expect(describeSpec(f)).toBe("expert: t2 boss-c3=4,6,4 card=filing_system");
    const decks: string[][] = [];
    playMeasuredRun(noir, SEED_POOLS.dev[0]!, makeBot(noir, f.spec), newStats(), {
      difficulty: "regular",
      cap: 1,
      tier0: "off",
      cards: f.overrides.cards ?? [],
      onStep: (s) => void decks.push(Object.values(s.before.run.deck).map((c) => c.card)),
    });
    expect(decks[0]).toEqual([...noir.content.starterDeck, "filing_system"]);
  });
});
