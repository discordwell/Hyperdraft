// `--skill <name>` reads one table (cli.ts SKILLS), so a new calibration of the
// newcomer changes one line and every sim command follows.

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

  it("names the newcomer's flags: T2 with the fitted dial, the rush at the named enemy, and the run policy and spread fitted to the players", () => {
    expect(parseFlags(["--skill", "newcomer"]).spec).toEqual({ bot: "t2", fallible: { epsilon: 7, salt: 17 }, eval: { defeatTarget: 0.6 }, policy: "newcomer", spread: { temp: 4, salt: 17 } });
    expect(parseFlags(["--skill", "careless"]).spec).toEqual({ bot: "t2", fallible: { epsilon: 14, salt: 17 }, eval: { defeatTarget: 0.6 }, policy: "newcomer", spread: { temp: 4, salt: 17 } });
    expect(parseFlags(["--skill", "mid"]).spec).toEqual({ bot: "t2", fallible: { epsilon: 10, salt: 17 } });
    // A boss's fight by C3 (the check of Her Mark 5, 2026-12-12: the one-turn leaf missed Mayor Hale's turn 2).
    expect(parseFlags(["--skill", "expert"]).spec).toEqual({ bot: "t2", bossC3: { width: 4, rollouts: 6, horizon: 4 } });
    expect(parseFlags(["--skill", "greedy"]).spec).toEqual({ bot: "greedy" });
  });

  it("lets a later flag change one part of the skill and keeps the rest", () => {
    const f = spelled("--skill newcomer --fallible 6 --archetype boot --tuning draw=6 --salt 3");
    expect(f.spec).toEqual({ bot: "t2", archetype: "boot", fallible: { epsilon: 6, salt: 3 }, eval: { defeatTarget: 0.6 }, policy: "newcomer", spread: { temp: 4, salt: 3 } });
    expect(f.overrides.tuning).toEqual([{ path: ["draw"], value: 6 }]);
    // A flag before the skill is the skill's to change.
    expect(spelled("--fallible 6 --skill mid").spec.fallible?.epsilon).toBe(10);
  });

  it("says which skill ran", () => {
    expect(describeSpec(parseFlags(["--skill", "newcomer"]))).toBe("newcomer: t2 fallible=7 run-temp=4 eval.defeatTarget=0.6 policy=newcomer");
    expect(describeSpec(parseFlags(["--skill", "newcomer", "--salt", "5"]))).toBe("newcomer: t2 fallible=7 run-temp=4 salt=5 eval.defeatTarget=0.6 policy=newcomer");
    expect(describeSpec(parseFlags(["--skill", "expert"]))).toBe("expert: t2 boss-c3=4,6,4");
  });

  it("refuses a skill the table does not hold", () => {
    expect(() => parseFlags(["--skill", "novice"])).toThrow(/expert, mid, newcomer, careless, greedy/);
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
