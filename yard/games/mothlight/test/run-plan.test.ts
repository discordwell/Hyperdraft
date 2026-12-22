// What a run of Mothlight is planned from (wiki/plan.ts), held against the game: ten thousand runs dealt by it down the
// usual way, and four thousand down the one with the most hard fights.

import { describe, expect, it } from "vitest";
import { coreDeal, corePlan, unplanned } from "../../../packages/wiki/src/plan/core.ts";
import type { PlanSource } from "../../../packages/wiki/src/plan/core.ts";
import { held } from "../../../packages/wiki/src/plan/held.ts";
import { openText, planBody } from "../../../packages/wiki/src/plan/page.ts";
import { planFaults } from "../../../packages/wiki/src/plan/plan.ts";
import { game } from "../content/index.ts";
import { choices } from "../content/road.ts";
import type { Trait } from "../mechanics/foes.ts";
import { own } from "../wiki/plan.ts";

const source: PlanSource = { game, wiki: { title: "Mothlight" }, art: { card: (id) => `card/${id}`, relic: (id) => `relic/${id}` } };
const plan = corePlan(source, own);
const deal = coreDeal(source, own);
const most = plan.acts.map((a) => (a.ways.find((w) => w.name === "Most hard fights") ?? a.ways[0]!).stops);

describe("the plan of a run", () => {
  it("can be drawn, and leaves out no card and no relic", () => {
    expect(planFaults(plan)).toEqual([]);
    expect(unplanned(source, plan)).toEqual([]);
  });

  it("keeps the last act's own fights shut", () => {
    const shut = plan.acts.at(-1)!.hidden!.flatMap((h) => h.lines).filter((name) => !plan.acts.slice(0, -1).some((a) => Object.values(a.who ?? {}).flat().some((w) => w.name === name)));
    const open = JSON.stringify({ ...plan, things: [], acts: plan.acts.map(({ hidden: _h, ...a }) => a), stops: plan.stops.map(({ hidden: _h, ...s }) => s) });
    expect(shut.length).toBeGreaterThan(0);
    for (const name of shut) if (!plan.acts.at(-1)!.name.includes(name)) expect(open).not.toContain(name);
  });

  it("tells what the dark water holds and what a keeper comes back as only behind a press", () => {
    // Asked by the game's lead, 2026-12-22: the later forms of the bosses of Acts 2 and 3 with their moves, the choices
    // with what each answer gives, and which dark stops are an ambush.
    const html = planBody(plan);
    const open = openText(html);
    const said = (text: string): string => text.replace(/&#39;/g, "'").replace(/&amp;/g, "&");
    const comeBack = Object.values(game.content.enemies).flatMap((e) => ((e.mech?.["foes"] ?? []) as unknown as Trait[]).flatMap((t) => (t.is === "returns" ? t.then.flatMap((r) => ("held" in r ? [...r.held, ...r.spent] : r)) : []))).map((id) => game.content.enemies[id]!);
    expect(new Set(comeBack.map((e) => e.name)).size).toBeGreaterThan(6);
    const alone = comeBack.filter((e) => !Object.values(game.content.cases).some((c) => c.enemies.some((s) => s.enemy === e.id)));
    for (const { name, pattern } of alone) for (const word of [name, ...pattern.actions.map((a) => a.name)]) expect(said(html), word).toContain(word);
    const shutAway = [...alone.map((e) => e.name), ...choices.flatMap((c) => [c.name, ...c.answers.map((a) => `${a.says}:`)]), "mbush"];
    expect(shutAway.filter((word) => !said(html).includes(word))).toEqual([]);
    expect(shutAway.filter((word) => said(open).includes(word))).toEqual([]);
    expect(open).toContain("Something waits there.");
  });

  it("agrees with ten thousand runs down the usual way", () => {
    expect(held(plan, deal, { runs: 10_000 }).apart).toEqual([]);
  }, 300_000);

  it("agrees with four thousand down the way with the most hard fights", () => {
    expect(held(plan, deal, { route: most, runs: 4_000 }).apart).toEqual([]);
  }, 200_000);
});
