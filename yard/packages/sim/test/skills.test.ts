// `--skill <name>` reads one table (cli.ts SKILLS), so a new calibration of the
// newcomer changes one line and every sim command follows.

import { describe, expect, it } from "vitest";
import { SKILLS, describeSpec, parseFlags, splitFlags } from "../src/index.ts";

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

  it("names the newcomer's flags: T2 at fallible 4 with the newcomer run policy", () => {
    expect(parseFlags(["--skill", "newcomer"]).spec).toEqual({ bot: "t2", fallible: { epsilon: 4, salt: 17 }, run: { study: 7.5, rest: 20 } });
    expect(parseFlags(["--skill", "mid"]).spec).toEqual({ bot: "t2", fallible: { epsilon: 10, salt: 17 } });
    expect(parseFlags(["--skill", "expert"]).spec).toEqual({ bot: "t2" });
    expect(parseFlags(["--skill", "greedy"]).spec).toEqual({ bot: "greedy" });
  });

  it("lets a later flag change one part of the skill and keeps the rest", () => {
    const f = spelled("--skill newcomer --fallible 6 --archetype boot --tuning draw=6");
    expect(f.spec).toEqual({ bot: "t2", archetype: "boot", fallible: { epsilon: 6, salt: 17 }, run: { study: 7.5, rest: 20 } });
    expect(f.overrides.tuning).toEqual([{ path: ["draw"], value: 6 }]);
    // A flag before the skill is the skill's to change.
    expect(spelled("--fallible 6 --skill mid").spec.fallible?.epsilon).toBe(10);
  });

  it("says which skill ran, and that the newcomer is provisional", () => {
    expect(describeSpec(parseFlags(["--skill", "newcomer"]))).toMatch(/^newcomer \(provisional\): t2 fallible=4 run\.study=7\.5 run\.rest=20$/);
    expect(describeSpec(parseFlags(["--skill", "expert"]))).toBe("expert: t2");
  });

  it("refuses a skill the table does not hold", () => {
    expect(() => parseFlags(["--skill", "novice"])).toThrow(/expert, mid, newcomer, greedy/);
  });
});
