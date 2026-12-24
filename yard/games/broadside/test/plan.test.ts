// The page a run is planned from says what the game deals. How near its chances come is counted by hand, since a run takes
// a tenth of a second to deal: `node games/broadside/test/plan.check.ts [runs]`.

import { expect, it } from "vitest";
import { hintFaults, mistakeOf } from "../../../packages/wiki/src/hints.ts";
import { planFaults, usualRoute } from "../../../packages/wiki/src/plan/plan.ts";
import { pagesTyped } from "../../../packages/shell/src/wiki/search.ts";
import { fight, run } from "../content/run.ts";
import { CARDS, FOES } from "../play/grid/shadow/core.mjs";
import { hints } from "../wiki/hints.ts";
import { deal, plan } from "../wiki/plan.ts";
import { html } from "../wiki/build.ts";
import { PAGES } from "../wiki/pages.ts";

it("the plan can be drawn, and names everything a run brings", () => {
  expect(planFaults(plan)).toEqual([]);
  const things = new Set(plan.things.map((t) => t.id));
  const route = usualRoute(plan);
  for (let run = 0; run < 8; run++) {
    const dealt = deal(run, route, (n) => run % n);
    expect(dealt.length).toBe(1 + route.flat().length);
    expect(dealt.flatMap((d) => [...d.free, ...d.sale]).filter((id) => !things.has(id))).toEqual([]);
  }
});

it("every page of the rules has a name and something to say, and leads only to pages that are there", () => {
  const ids = new Set(PAGES.map((p) => p.id));
  expect(ids.size).toBe(PAGES.length);
  for (const p of PAGES) {
    expect(p.title && p.text, p.id).toBeTruthy();
    expect(p.text, p.id).not.toMatch(/undefined|NaN|null/);
    expect(p.links.filter((id) => !ids.has(id)), p.id).toEqual([]);
  }
});

it("whoever types the name a card or a part had before comes to its page", () => { // the names of 24 December 2026: names.md
  const renamed = PAGES.filter((p) => p.asks !== undefined);
  expect(renamed.length).toBeGreaterThan(0);
  expect(renamed.filter((p) => !pagesTyped(p.asks![0]!, PAGES).some((q) => q.id === p.id)).map((p) => p.asks![0])).toEqual([]);
});

it("whatever is pressed on the page of the rules leads to something that stands there", () => {
  const page = html();
  const there = new Set([...page.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id));
  expect([...page.matchAll(/href="#([^"]+)"/g)].map(([, id]) => id).filter((id) => !there.has(id))).toEqual([]);
});

// "A hint that is not true is worse than none." (The lead, 24 December 2026.) Whether one is true no test knows; what can go stale by itself is held here.
it("everybody who can be met has a line of what helps and nobody else, what a hint names is there, and none holds a number", () => {
  const met = fight.ROAD.acts.flatMap((a) => [...a.captains, ...a.end]), all = fight.ROAD.acts.flatMap((a) => [...a.first, ...a.kinds.flat(), ...a.captains, ...a.end]);
  const small = all.flatMap((id) => fight.FOES_OF[id]!.map(([, kind]) => kind));
  expect(hintFaults(hints, { cards: new Set(Object.keys(fight.ROAD.cards)), relics: new Set(Object.keys(run.PARTS)), foes: new Set([...met, ...small]) })).toEqual([]);
  const lines = [...hints.play, ...hints.ways.flatMap((w) => w.lines), ...hints.mistakes, ...Object.values(hints.helps), ...Object.values(hints.pairs ?? {}).map((p) => p.line!)];
  expect(lines.filter((l) => /\d/.test(l) || !/^[A-Z].*\.$/.test(l))).toEqual([]);
  expect(hints.mistakes.filter((l) => mistakeOf(l).instead === "")).toEqual([]);
  const said = new Set(PAGES.filter((p) => !/^u:(play|mistakes|way-)/.test(p.id)).flatMap((p) => p.lines));
  expect(lines.filter((l) => said.has(l)), "the wiki says it already").toEqual([]);
});

it("what the hints send at a small foe is enough to break it", () => {
  const hits = (...ids: string[]): number => ids.reduce((n, id) => n + CARDS[id]!.hits!, 0), sent: Readonly<Record<string, number>> = { torpedoBoat: Math.min(hits("corvette"), hits("fighters", "fighters")), minelayer: hits("corvette", "fighters"), boarder: hits("corvette"), chaser: hits("corvette", "fighters") };
  expect(Object.keys(sent).filter((kind) => sent[kind]! < FOES[kind]!.size)).toEqual([]);
});
