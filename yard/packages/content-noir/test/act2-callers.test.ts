// Who calls in Act 2 (fights.md 9), and what an answer does to the cases after it, to one sort of case, and to Act 3.

import { describe, expect, it } from "vitest";
import type { FlagId } from "@yard/core";
import { cardDef, casesOfLead, leadId, legalActions, midpointsOf, observe } from "@yard/core";
import { DROWNED_MEN } from "../src/act2/flags.ts";
import { CLEAR, act, fight, firstClear, list, morningsOf, noir, says, seen, won } from "./callers-kit.ts";

const morning = morningsOf(2, leadId("a2_44_bread_over_the_wall"));
const men = (id: string, relics: readonly string[]): number => seen(fight(id, relics, { act: 2 })).enemies.length;
/** The symbols on the case as it starts, and those that wait for the first card you play. */
const filled = (id: string, relics: readonly string[]): number => {
  const v = seen(fight(id, relics, { act: 2 }));
  return v.beats.flatMap((b) => b.steps).reduce((n, x) => n + x.placed, 0) + (v.given ?? []).reduce((n, g) => n + g.n, 0);
};

const ORDINARY = "crates_off_the_molly_b";
const HARD = "the_deacons_furnace";
const BOSS = "sluice_gate_nine";

describe("callers in Act 2", () => {
  it("one is there on the first morning, and each has a price or a gift for every answer", () => {
    for (const c of list.filter((x) => x.act === 2 && x.on?.answered === undefined)) {
      const s = morning(c.id, { hp: 20 });
      firstClear(s);
      const o = observe(noir, s).screen;
      const at = o.view === "board" ? o.caller : undefined;
      expect(at?.name).toBe(c.name);
      for (const w of at!.ways) expect([w.label, `${w.gets}${w.later ?? ""}` !== "", w.key !== null]).toEqual([w.label, true, true]);
      for (const w of c.ways) {
        let after = act(s, `:${c.id}:${w.id}`);
        for (let i = 0; i < 6 && after.screen.screen !== "board"; i++) after = act(after, legalActions(noir, after)[0]!.key);
        expect([w.id, after.screen.screen, after.run.called?.at(-1)?.way]).toEqual([w.id, "board", w.id]);
      }
    }
  });

  it("Doc comes only to somebody under half health", () => {
    const at = (hp: number) => legalActions(noir, morning("docs_table", { hp, maxHp: 70 })).some((l) => l.key.includes("docs_table"));
    expect([at(34), at(35)]).toEqual([true, false]);
  });

  it("what is for a boss fight or a hard case does nothing anywhere else, and is not used up there", () => {
    expect([ORDINARY, HARD, BOSS].map((id) => men(id, ["the_doctors_hard_feelings"]) - men(id, []))).toEqual([0, 1, 0]);
    expect(filled(ORDINARY, ["his_rates_in_print"])).toBe(0);
    expect(filled(BOSS, ["his_rates_in_print"])).toBe(3);
    const s = won(fight(ORDINARY, ["the_doctors_hard_feelings", "somebody_elses_coat"], { act: 2 }));
    expect(s.run.relics).toEqual(["the_doctors_hard_feelings"]);
    expect(says(s, "the_doctors_hard_feelings")).toBe("In your next hard case there's one more man, a Torpedo.");
  });

  it("your picture in the paper makes everybody there surer of himself", () => {
    const grit = (relics: readonly string[]) => seen(fight(ORDINARY, relics, { act: 2 })).enemies.map((e) => e.statuses.grit ?? 0);
    expect(grit(["your_picture_in_the_ledger"])).toEqual(grit([]).map((n) => n + 1));
  });

  it("Miss Toole names your best card and takes it; cutting for it takes any", () => {
    const s = morning("miss_toole_trades");
    const uid = firstClear(s);
    const o = observe(noir, s).screen;
    expect(o.view === "board" && o.caller!.ways[0]!.pays).toBe(`your ${cardDef(noir.content, CLEAR).name}`);
    expect(act(s, ":give").run.deck[uid]).toBeUndefined();
    expect(Object.keys(act(s, ":cut").run.deck)).toHaveLength(Object.keys(s.run.deck).length - 1);
  });

  // Regression (2026-12-24): only the Reading Room had them, and half the runs have Lot Thirty-One in its place, where his answer brought nothing.
  it("what Doc told you is two of the missing men, found, at whichever midpoint Act 3 has", () => {
    const doc = morning("docs_table", { hp: 20 });
    const s = act(doc, ":men");
    expect(s.run.flags).toContain(DROWNED_MEN);
    const later = list.find((c) => c.id === "docs_table")!.ways.find((w) => w.id === "men")!.later!;
    for (const lead of midpointsOf(noir.content.acts.at(-1)!)) for (const id of casesOfLead(noir, lead)) {
      const placed = (flags: readonly FlagId[]) => seen(fight(id, [], { flags })).beats.flatMap((b) => b.steps).reduce((n, x) => n + x.placed, 0);
      expect([id, placed([DROWNED_MEN]) - placed([])]).toEqual([id, 2]);
      expect(later).toContain(noir.content.cases[id]!.name.replace(/^The /, ""));
    }
  });

  // Regression (2026-12-24): the answer stood shut for a deck of starting cards, though it takes any card.
  it("Miss Toole cuts for a starting card too, and has no best card to take from who holds none", () => {
    const open = legalActions(noir, morning("miss_toole_trades")).map((l) => l.key.split(":").at(-1));
    expect([open.includes("give"), open.includes("cut")]).toEqual([false, true]);
  });
});
