// The foes of an act the wiki holds back (ask.ts `foldsFrom`) are named on the page a run is planned from only behind a
// press, as they are folded on the wiki: the last act's in every game, and an earlier act's where the game says so.

import { describe, expect, it } from "vitest";
import { game } from "../../../games/mothlight/content/index.ts";
import type { OwnPlan, PlanSource } from "../src/plan/core.ts";
import { corePlan } from "../src/plan/core.ts";
import { Odds } from "../src/plan/odds.ts";
import type { RunPlan } from "../src/plan/plan.ts";
import { planFaults } from "../src/plan/plan.ts";

const source: PlanSource = { game, wiki: { title: "Mothlight" }, art: { card: (id) => id, relic: (id) => id } };
/** Its module weighs a page's first card, which nothing here counts. */
const own: OwnPlan = { page: () => ({}) };
const acts = game.content.acts.map((a) => a.act);
const named = Object.values(game.content.cases).map((c) => ({ name: c.name, act: c.act as number }));
/** What the page shows before he opens a drawer; the cards and what they say stand apart. */
const openOf = (plan: RunPlan): string => JSON.stringify([plan.acts.map(({ hidden: _h, ...a }) => a), plan.stops.map(({ hidden: _h, ...s }) => s)]);

describe("who waits in an act the wiki holds back", () => {
  it.each([{ of: "the last act's alone, as every wiki has them" }, { of: "Act 2's too, where the game says so", foldsFrom: 2 }])("stands behind a press: $of", ({ foldsFrom }) => {
    const plan = corePlan({ ...source, ...(foldsFrom === undefined ? {} : { foldsFrom }) }, own);
    const from = foldsFrom ?? acts.at(-1)!;
    expect(planFaults(plan)).toEqual([]);
    const open = openOf(plan);
    for (const act of acts) {
      const shut = (plan.acts[act - 1]!.hidden ?? []).map((h) => h.title);
      expect(shut.some((t) => t.startsWith("Who stands at")), `Act ${act}: ${shut.join(", ")}`).toBe(act >= from);
      expect(shut.includes(act === acts.at(-1) ? "The last boss" : "Its boss"), `Act ${act}: ${shut.join(", ")}`).toBe(act >= from);
    }
    const early = named.filter((c) => c.act < from).map((c) => c.name);
    const late = named.filter((c) => c.act >= from && !early.includes(c.name)).map((c) => c.name);
    expect(late.length).toBeGreaterThan(0);
    for (const name of late) expect(open, `${name} is told openly`).not.toContain(JSON.stringify(name));
    expect(early.some((name) => open.includes(JSON.stringify(name)))).toBe(true);
  });
});

describe("a stop the map hides", () => {
  const plan = corePlan(source, own);
  const dark = plan.stops.find((s) => s.id === "hidden")!;

  it("is one stop of the page, whatever it turns out to be", () => {
    expect(dark.name).toBe(game.content.map!.unknown);
    const kinds = Object.entries(game.content.map!.kinds).filter(([, k]) => k.hidden === true).map(([id]) => id);
    expect(kinds.length).toBeGreaterThan(1);
    for (const act of plan.acts) for (const row of act.rows!) for (const kind of kinds) expect(row).not.toHaveProperty(kind);
    expect(plan.stops.map((s) => s.id).filter((id) => kinds.includes(id))).toEqual([]);
  });

  it("says what it may be, how often and what that gives only behind a press, and the odds count it", () => {
    expect(dark.offers ?? []).toEqual([]);
    const [may] = dark.hidden!;
    const often = may!.lines.map((l) => Number(/(\d+) times in 100/.exec(l)![1]));
    expect(often.reduce((a, b) => a + b, 0)).toBe(100);
    const page = may!.offers!.find((o) => o.how === "choose")!;
    expect(page.chance).toBeGreaterThan(0.2);
    expect(page.chance).toBeLessThan(0.5);
    const common = plan.things.find((t) => t.kind === "card" && t.rarity === "common")!.id;
    const [first] = plan.acts[0]!.rows!.flatMap((r, i) => ((r["hidden"] ?? 0) > 0 ? [i] : []));
    const way = Array.from({ length: first! + 1 }, (_, i) => (i === first ? "hidden" : "fight"));
    const along = new Odds(plan, common).along([way]);
    expect(along.at(-1)!.free).toBeGreaterThan(along.at(-2)!.free);
  });
});

it("asks the game for the page of each kind of fight by the stop that pays it, so one of them may pay none", () => {
  const asked = new Set<string>();
  const plan = corePlan(source, {
    page: (_draws, _tier, _act, stop) => {
      asked.add(stop);
      return stop === "ambush" ? { draws: [] } : {};
    },
  });
  const fights = Object.entries(game.content.map!.kinds).filter(([, k]) => k.does.does === "fight").map(([id]) => id);
  expect([...asked].sort()).toEqual([...fights, "boss"].sort());
  const pages = (stop: string): number => {
    const s = plan.stops.find((x) => x.id === stop)!;
    return [...(s.offers ?? []), ...(s.hidden ?? []).flatMap((h) => h.offers ?? [])].filter((o) => o.how === "choose" && o.draws.some((d) => d.pool === "cards")).length;
  };
  expect([pages("fight") > 0, pages("hard") > 0, pages("hidden")]).toEqual([true, true, 0]);
});

it("names every boss an act may end with, each as likely", () => {
  // Regression (2026-12-22): one boss of the two in Acts 2 and 3 was named, as standing there every time.
  const plan = corePlan(source, own);
  for (const act of game.content.acts) {
    const all = [act.boss, ...(act.others?.bosses ?? [])].map((b) => game.content.cases[b.fallback]!.name);
    const { who, hidden } = plan.acts[act.act - 1]!;
    const said = who?.["boss"]?.map((w) => w.name) ?? hidden!.find((h) => h.title === "The last boss")!.lines;
    expect([...said].sort()).toEqual([...all].sort());
    for (const w of who?.["boss"] ?? []) expect(w.chance).toBeCloseTo(1 / all.length);
  }
});
