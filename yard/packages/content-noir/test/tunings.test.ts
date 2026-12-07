// Named tunings (core tunings.ts; BRIEF 5.11, 2026-12-06: "let me play both the loose and the extra loose ones"): loose
// is the content as written and the default, extra loose sets numbers on top of it, and a run started under a tuning
// keeps it in its state so a save, a replay and the trace know which game it belongs to.

import { describe, expect, it } from "vitest";
import type { NamedTuning } from "@yard/core";
import { applyTuning, cardText, contentHash, defaultTuning, gameForRun, newRun, observe, seed, step, tuningFaults, tuningOf, withNamedTuning } from "@yard/core";
import { EXTRA_LOOSE, LOOSE, noir } from "../src/index.ts";

const xl = withNamedTuning(noir, "extra-loose");

describe("the noir game's named tunings", () => {
  it("are loose, the default, which sets nothing, and extra loose", () => {
    expect(noir.tunings?.list.map((t) => t.name)).toEqual(["loose", "extra-loose"]);
    expect(defaultTuning(noir)).toBe("loose");
    expect(tuningOf(noir)).toBe("loose");
    expect(LOOSE.sets).toEqual({});
    expect(tuningOf(xl)).toBe("extra-loose");
  });

  it("every tuning applies to the content as written: each path exists, takes a value of its own kind, and changes it", () => {
    for (const t of noir.tunings!.list) expect(tuningFaults(noir.content, t), t.name).toEqual([]);
    expect(Object.keys(EXTRA_LOOSE.sets).length).toBeGreaterThan(0);
  });

  it("extra loose's numbers are in its content and its card text; loose's content is untouched", () => {
    for (const [path, value] of Object.entries(EXTRA_LOOSE.sets)) {
      let at: unknown = xl.content;
      for (const k of path.split(".")) at = (at as Record<string, unknown>)[k];
      expect(at, path).toEqual(value);
    }
    const tc = (g: typeof noir) => ({ game: g, combat: null });
    const changed = Object.keys(EXTRA_LOOSE.sets).filter((p) => p.startsWith("cards.")).map((p) => p.split(".")[1]!);
    for (const id of new Set(changed)) {
      const loose = noir.content.cards[id as keyof typeof noir.content.cards]!;
      const extra = xl.content.cards[id as keyof typeof xl.content.cards]!;
      const reads = (g: typeof noir, d: typeof loose) => (d.type === "junk" ? "" : `${d.base.cost} ${cardText(tc(g), d, false)} | ${d.upgraded.cost} ${cardText(tc(g), d, true)} | ${d.rarity} ${d.base.keywords.join(",")} ${d.upgraded.keywords.join(",")}`);
      expect(reads(xl, extra), id).not.toBe(reads(noir, loose));
    }
    expect(contentHash(xl.content)).not.toBe(contentHash(noir.content));
  });

  it("is one game a name: the same tuning twice is the same object, and back to loose is the content as written", () => {
    expect(withNamedTuning(noir, "extra-loose")).toBe(xl);
    expect(withNamedTuning(xl, "extra-loose")).toBe(xl);
    expect(withNamedTuning(noir, "loose")).toBe(noir);
    expect(withNamedTuning(xl, "loose").content).toBe(noir.content);
    expect(() => withNamedTuning(noir, "tight")).toThrow(/no tuning "tight": the game has loose, extra-loose/);
  });

  it("refuses a tuning that would change the content's structure, name a path that is not there, or set what is already so", () => {
    const bad = (sets: NamedTuning["sets"]): NamedTuning => ({ name: "bad", title: "Bad", about: "", sets });
    expect(tuningFaults(noir.content, bad({ "cards.jab.base.cost": 2 }))).toEqual([]);
    expect(tuningFaults(noir.content, bad({ "cards.jab.base.costs": 2 }))).toEqual(["bad: cards.jab.base.costs does not exist"]);
    expect(tuningFaults(noir.content, bad({ "cards.jab.base.cost": "2" }))[0]).toMatch(/holds a number and cannot take "2"/);
    expect(tuningFaults(noir.content, bad({ "cards.jab.base": 2 }))[0]).toMatch(/holds a object/);
    expect(tuningFaults(noir.content, bad({ "cards.jab.base.cost": 1 }))).toEqual(["bad: cards.jab.base.cost is already 1"]);
    expect(applyTuning(noir.content, bad({ "cards.jab.base.keywords": ["exhaust"] })).cards["jab" as keyof typeof noir.content.cards]!.type).toBe("attack");
    expect(() => applyTuning(noir.content, bad({ "economy.maxHpp": 1 }))).toThrow(/does not exist/);
  });
});

describe("a run under a tuning", () => {
  it("records the tuning in its state, hashes the tuned content, and plays on gameForRun", () => {
    const state = newRun(noir, { seed: seed(5), difficulty: "hard", tuning: "extra-loose" });
    expect(state.run.tuning).toBe("extra-loose");
    expect(state.contentHash).toBe(contentHash(xl.content));
    expect(gameForRun(noir, state.run)).toBe(xl);
    expect(newRun(xl, { seed: seed(5), difficulty: "hard" })).toEqual(state);
    const obs = observe(xl, state);
    expect(obs.run.tuning).toEqual({ name: "extra-loose", title: "Extra loose", isDefault: false });
    const r = step(xl, state, obs.legal[0]!.action);
    expect(r.ok && r.state.run.tuning).toBe("extra-loose");
  });

  it("under the default writes nothing new, so a loose run's state is as it was before tunings", () => {
    const state = newRun(noir, { seed: seed(5), difficulty: "regular" });
    expect("tuning" in state.run).toBe(false);
    expect(newRun(noir, { seed: seed(5), difficulty: "regular", tuning: "loose" })).toEqual(state);
    expect(gameForRun(xl, state.run).content).toBe(noir.content);
    expect(observe(noir, state).run.tuning).toEqual({ name: "loose", title: "Loose", isDefault: true });
  });
});
