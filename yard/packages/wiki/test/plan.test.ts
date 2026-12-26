// The plan of a run worked out from a game's content (src/plan/core.ts): who may stand where, and what of it a reader sees
// before he presses. A plan's chances against runs of the game are each game's run-plan.test.ts.

import { expect, it } from "vitest";
import { LAST_STOP, UNKNOWN_STOP, caseSlots } from "@yard/core";
import type { CaseDef } from "@yard/core";
import { game } from "../../../games/mothlight/content/index.ts";
import { BOSS } from "../src/plan/core-stops.ts";
import type { OwnPlan, PlanSource } from "../src/plan/core.ts";
import { corePlan } from "../src/plan/core.ts";
import { Odds } from "../src/plan/odds.ts";
import type { RunPlan } from "../src/plan/plan.ts";
import { planFaults } from "../src/plan/plan.ts";

const source: PlanSource = { game, wiki: { title: "Mothlight" }, art: { card: (id) => id, relic: (id) => id } };
/** Its module weighs a page's first card, which nothing here counts. */
const own: OwnPlan = { page: () => ({}) };
const plan = corePlan(source, own), { cases, enemies, acts } = game.content, last = acts.at(-1)!.act, { kinds, unknown } = game.content.map!;
const hiddenKinds = Object.keys(kinds).filter((k) => kinds[k]!.hidden === true);
const all = Object.values(cases);
const foesOf = (of: readonly CaseDef[]): string[] => [...new Set(of.flatMap((c) => caseSlots(c).map((s) => enemies[s.enemy]!.name)))];
/** What the page shows before he opens a drawer; the cards and what they say stand apart. */
const openOf = (p: RunPlan): string => JSON.stringify([p.acts.map(({ hidden: _, ...a }) => a), p.stops.map(({ hidden: _, ...s }) => s)]);

it.each([["the last act's alone, as every wiki has them", undefined], ["Act 2's too, where the game says so", 2]])("names who waits in an act the wiki holds back only behind a press: %s", (_, foldsFrom) => {
  const p = corePlan({ ...source, ...(foldsFrom === undefined ? {} : { foldsFrom }) }, own), open = openOf(p), from = foldsFrom ?? last;
  expect(planFaults(p)).toEqual([]);
  const [early, late] = [all.filter((c) => c.act < from), all.filter((c) => c.act >= from)], names = (of: readonly CaseDef[]) => [...of.map((c) => c.name), ...foesOf(of)];
  const surprises = names(late).filter((n) => !names(early).includes(n));
  expect([surprises.length > 0, surprises.filter((n) => open.includes(JSON.stringify(n)))]).toEqual([true, []]);
  expect(foesOf(all.filter((c) => c.act === last)).filter((n) => !JSON.stringify(p.acts.at(-1)!.hidden).includes(JSON.stringify(n)))).toEqual([]);
  expect(foesOf(early).filter((n) => !open.includes(JSON.stringify(n)))).toEqual([]);
});

// A fight that gives a thing of its own is named in the open for it, in an act the page holds back too.
it("keeps who is in a fight named for what it gives behind a press", () => {
  const wake = all.find((c) => c.act === last && c.tier === "elite")!, gives: CaseDef = { ...wake, onClose: [{ op: "reward", grant: { grant: "relic", tier: "normal" } }] };
  const { who, hidden } = corePlan({ ...source, game: { ...game, content: { ...game.content, cases: { ...cases, [wake.id]: gives } } } }, { ...own, fights: { [wake.id]: ["Won, it gives a horn."] } }).acts.at(-1)!;
  expect(who!["hard"]!.find((w) => w.name === wake.name)).toMatchObject({ offers: [{}] });
  expect(who!["hard"]!.filter((w) => w.foes !== undefined || w.says !== undefined)).toEqual([]);
  const shut = hidden!.flatMap((h) => h.who ?? []).find((w) => w.name === wake.name && w.foes !== undefined)!;
  expect([shut.says, shut.foes!.flatMap((f) => f.foes.map((x) => x.name))]).toEqual([["Won, it gives a horn."], foesOf([wake])]);
});

it("holds a stop the map hides as one stop, says what it may be only behind a press, and counts what that may give", () => {
  const dark = plan.stops.find((s) => s.id === "hidden")!, may = dark.hidden![0]!;
  expect([hiddenKinds.length > 1, dark.name, dark.offers ?? [], plan.stops.filter((s) => hiddenKinds.includes(s.id))]).toEqual([true, unknown, [], []]);
  expect(may.lines.reduce((n, l) => n + Number(/(\d+) times in 100/.exec(l)![1]), 0)).toBe(100);
  const common = plan.things.find((t) => t.kind === "card" && t.rarity === "common")!.id, first = plan.acts[0]!.rows!.findIndex((r) => (r["hidden"] ?? 0) > 0);
  const along = new Odds(plan, common).along([Array.from({ length: first + 1 }, (_, i) => (i === first ? "hidden" : "fight"))]);
  expect(along.at(-1)!.free).toBeGreaterThan(along.at(-2)!.free);
});

// 2026-12-22: one boss of the two in Acts 2 and 3 was named, as standing there every time.
it("names every boss an act may end with, each as likely", () => {
  for (const act of acts) {
    const its = [act.boss, ...(act.others?.bosses ?? [])].map((b) => cases[b.fallback]!.name).sort(), { who, hidden } = plan.acts[act.act - 1]!;
    expect([...(who?.[BOSS]?.map((w) => w.name) ?? hidden!.find((h) => h.title === "The last boss")!.lines)].sort()).toEqual(its);
    for (const w of who?.[BOSS] ?? []) expect(w.chance).toBeCloseTo(1 / its.length);
  }
});

it("takes from the game the page of each kind of fight, its signs and what it says of an act", () => {
  const signs = Object.fromEntries([...Object.keys(kinds), LAST_STOP, UNKNOWN_STOP].map((kind) => [kind, `<g id="${kind}"/>`])), ambush = Object.keys(kinds).find((k) => hiddenKinds.includes(k) && kinds[k]!.does.does === "fight")!;
  const p = corePlan(source, { page: (_d, _t, _a, stop) => (stop === ambush ? { draws: [] } : {}), signs, acts: { 2: ["The dark takes a light a turn."] } });
  const pages = (stop: string) => p.stops.filter((s) => s.id === stop).flatMap((s) => [...(s.offers ?? []), ...(s.hidden ?? []).flatMap((h) => h.offers ?? [])]).filter((o) => o.how === "choose" && o.draws.some((d) => d.pool === "cards")).length;
  expect([pages("fight") > 0, pages("hidden")]).toEqual([true, 0]);
  expect(p.stops.map((s) => s.sign)).toEqual(p.stops.map((s) => signs[s.id === BOSS ? LAST_STOP : s.id === "hidden" ? UNKNOWN_STOP : s.id]));
  expect(p.acts.map((a) => (a.where ?? []).includes("The dark takes a light a turn."))).toEqual(acts.map((a) => a.act === 2));
});

// Only Skating, 2026-12-23: its gods come to offer after an act's first fight, which the plan could not tell from any other, and
// a blessing's chance stood 15 points too low. Its run-plan.test.ts holds the chances.
it("keeps a kind of stop apart where the game says so, and refuses one the map does not show", () => {
  const kind = Object.keys(kinds).find((k) => !hiddenKinds.includes(k) && kinds[k]!.does.does === "fight")!, apart = corePlan(source, { ...own, stops: { [kind]: { apart: true, name: "First fight" } } });
  expect(apart.stops.find((s) => s.id === kind)!.name).toBe("First fight");
  for (const wrong of ["opne", "boss"]) expect(() => corePlan(source, { ...own, stops: { [wrong]: { apart: true } } }), wrong).toThrow(`keeps ${wrong} apart`);
});
