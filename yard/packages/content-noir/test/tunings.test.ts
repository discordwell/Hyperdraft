// Named tunings (core tunings.ts; BRIEF 5.11, 2026-12-06: "let me play both the loose and the extra loose ones"): loose
// is the content as written and the default, extra loose sets numbers on top of it, and a run started under a tuning
// keeps it in its state so a save, a replay and the trace know which game it belongs to.

import { describe, expect, it } from "vitest";
import type { NamedTuning } from "@yard/core";
import { applyTuning, cardText, contentHash, defaultTuning, gameForRun, loopsIn, newRun, observe, opsIn, seed, step, tuningFaults, tuningOf, withNamedTuning } from "@yard/core";
import { EXTRA_LOOSE, LOOSE, noir } from "../src/index.ts";
import { uncappedGrowth } from "./encounter-lints.ts";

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

// teeth (2026-12-06, BRIEF 5.11: "additionally go and make it extra loose"): the loft's interest, one step beyond loose's.
describe("the loft's interest under each tuning", () => {
  const scene = (g: typeof noir, id: string) => g.content.cases[id as keyof typeof g.content.cases]!.scene.pattern!;
  it.each(["the_ledger_cage", "sorkins_vault", "the_roofs"])("%s counts down 5 turns, then gives the Ragman 1 Grit a turn on loose and 2 on extra loose", (id) => {
    for (const [g, grit] of [[noir, 1], [xl, 2]] as const) {
      const p = scene(g, id);
      expect(p.opener.map((a) => p.actions.find((x) => x.id === a)!.name)).toEqual(["Interest due in 5", "Interest due in 4", "Interest due in 3", "Interest due in 2", "Interest due in 1"]);
      expect(p.then.kind === "cycle" ? p.then.order.map((a) => p.actions.find((x) => x.id === a)!.effect) : null).toEqual([[{ op: "applyStatus", status: "grit", stacks: grit, target: { sel: "named", enemy: "ragman" } }]]);
    }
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

describe("every named tuning keeps the lints a number can break (lints 3, 12, 13 and 22; loose runs them all in lints.test.ts)", () => {
  const tuned = noir.tunings!.list.slice(1).map((t) => [t.name, withNamedTuning(noir, t.name)] as const);

  it.each(tuned)("%s: no card drinks above 2 (lint 3), no loop of 3 pieces pays back energy and cards (lint 12), nothing past the encounter grows without limit (lint 22)", (_name, g) => {
    for (const c of Object.values(g.content.cards)) {
      if (c.type === "junk") continue;
      for (const f of [c.base, c.upgraded]) for (const op of opsIn(f.effect)) if (op.op === "drink") expect(op.n, c.name).toBeLessThanOrEqual(2);
    }
    expect(loopsIn(g.content, 3).map((l) => [...l.pieces].sort().join(" + "))).toEqual([]);
    expect(uncappedGrowth(g.content)).toEqual([]);
  });

  it.each(tuned)("%s: every card it changes still upgrades to something more (lint 13's reading for a tuning that only moves numbers)", (name, g) => {
    const t = noir.tunings!.list.find((x) => x.name === name)!;
    const ids = new Set(Object.keys(t.sets).filter((p) => p.startsWith("cards.")).map((p) => p.split(".")[1]!));
    const tc = { game: g, combat: null };
    for (const id of ids) {
      const c = g.content.cards[id as keyof typeof g.content.cards]!;
      if (c.type === "junk") continue;
      const same = c.base.cost === c.upgraded.cost && cardText(tc, c, false) === cardText(tc, c, true);
      expect(same, `${c.name}: the upgraded face reads as the base`).toBe(false);
      expect(c.upgraded.cost, `${c.name}: the upgrade costs more`).toBeLessThanOrEqual(c.base.cost);
    }
  });
});
