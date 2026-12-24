// What the plan of a run says (wiki/plan.ts, drawn on the wiki's plan page) held against the game: runs dealt by it down
// the usual way, and down the one with the most hard fights. How far a share may stray follows from how many are dealt:
// two thousand find a wrong number in seconds, `RUNS=10000` finds a smaller one in minutes.

import { describe, expect, it } from "vitest";
import { coreDeal, corePlan, unplanned } from "../../../packages/wiki/src/plan/core.ts";
import type { PlanSource } from "../../../packages/wiki/src/plan/core.ts";
import { held, rolls } from "../../../packages/wiki/src/plan/held.ts";
import { contrast } from "../../../packages/wiki/src/plan/look.ts";
import { planFaults, usualRoute } from "../../../packages/wiki/src/plan/plan.ts";
import { game } from "../content/index.ts";
import { NAMED_CARDS } from "../content/cards.ts";
import { FIGHT_SPECS } from "../content/fights.ts";
import { goneCards } from "../content/pool.ts";
import { SLICE_KEEPSAKES } from "../content/keepsakes.ts";
import { ARM, FIGHTS, KIN } from "../content/keys.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { unknownPool } from "../mechanics/fall/gang.ts";
import { marks } from "../skin/marks.ts";
import { wikiData } from "../wiki/index.ts";
import { PLANNED, css, own } from "../wiki/plan.ts";

const source: PlanSource = { game, foldsFrom: wikiData.foldsFrom!, wiki: { title: "Pelagic" }, art: { card: (id) => `card/${id}`, relic: (id) => `relic/${id}` } };
const plan = corePlan(source, own);
const deal = coreDeal(source, own);
const RUNS = Number(process.env["RUNS"] ?? 2_000);
const most = plan.acts.map((a) => a.ways.find((w) => w.name === "Most hard fights")!.stops);

describe("the plan of a run", () => {
  it("can be drawn, and leaves out no card but those that have left the offers, the kin a fight turns to her side, the arm a card of hers makes, and what a boss leaves who is in no deal yet", () => {
    expect(planFaults(plan)).toEqual([]);
    const undrawn = Object.entries(SLICE_KEEPSAKES).flatMap(([k, r]) => (FIGHTS.some((f) => f.key === r.of && f.undrawn === true) ? [`r:${idOf(k)}`] : []));
    expect(unplanned(source, plan).sort()).toEqual([`c:${ARM.key}`, ...Object.keys(goneCards(NAMED_CARDS)).map((k) => `c:${idOf(k)}`), ...KIN.flatMap((k) => [1, 2, 3].map((act) => `c:${idOf(k)}_${act}`)), ...undrawn].sort());
  });

  // Regression (2026-12-24, seen in a build): pale letters on the wiki's pale paper.
  it("can be read on the paper of the game's own wiki", () => {
    const inWiki = Object.fromEntries([.../:root\.pl-in \{([^}]*)\}/.exec(css)![1]!.matchAll(/--pl-(\w+): (#\w{6});/g)].map(([, name, colour]) => [name!, colour!]));
    for (const letters of ["ink", "soft", "hard"]) expect([letters, contrast(inWiki[letters]!, inWiki["paper"]!) >= 4.5]).toEqual([letters, true]);
  });

  it("marks each stop as the slope does", () => {
    const { "stop-fight": Fight, "stop-hard": hard, "stop-unknown": Unknown, "stop-treasure": Treasure, "stop-shop": Shop, "stop-rest": Rest, "stop-last": Boss } = marks;
    expect(Object.fromEntries(plan.stops.map((s) => [s.name, s.sign]))).toEqual({ Fight, "Hard fight": hard, Unknown, Treasure, Shop, Rest, Boss });
  });

  // What counts as a surprise in Pelagic beside the Unknowns (its lead, 2026-12-22): who waits past Act 1, Carmine, who
  // comes to the whale, and the quiet rules of the offers.
  it("tells only behind a press who waits past Act 1, who comes to the whale, what an Unknown may be and how a page's cards are chosen", () => {
    const open = JSON.stringify([plan.acts.map(({ hidden: _h, ...a }) => a), plan.stops.map(({ hidden: _h, ...s }) => s), plan.things.filter((t) => t.hidden !== true)]);
    expect(plan.acts.map((a) => a.hidden?.map((h) => h.title) ?? [])).toEqual([[], ["Who stands at a fight", "Who stands at a hard fight", "Its boss"], ["Who stands at a fight", "Who stands at a hard fight", "The last boss"]]);
    expect(plan.acts.at(-1)!.hidden!.at(-1)!.lines).toEqual(["Carmine"]);
    expect(plan.acts.at(-1)!.hidden!.flatMap((h) => h.lines).sort()).toEqual([...new Set(FIGHTS.filter((f) => f.act === 3).map((f) => FIGHT_SPECS[f.key]!.name))].sort());
    for (const name of plan.acts.flatMap((a) => (a.hidden ?? []).flatMap((h) => h.lines))) for (const told of [`"${name}"`, `"${name}: `]) expect(open).not.toContain(told);
    const shut = (id: string) => plan.stops.find((s) => s.id === id)!.hidden!;
    expect(shut("unknown").map((h) => h.lines.length)).toEqual([1, 2, 3].map((act) => unknownPool(act).length));
    for (const id of ["fight", "hard"]) expect(shut(id).at(-1)!.title).toBe("How a fight's cards are chosen");
    expect(open).not.toMatch(/starts a build|of one build/);
    for (const t of plan.things.filter((x) => x.hidden === true)) expect(open).not.toContain(`"${t.name}"`);
  });

  it("deals a run as the game does, though it looks the page's weights up once", () => {
    const { game: _quick, ...slow } = own.deal!;
    const plain = coreDeal({ ...source, game: PLANNED }, { deal: slow });
    const route = usualRoute(plan);
    for (let run = 0; run < 40; run++) {
      const [a, b] = [rolls(run), rolls(run)];
      expect(deal(run, route, (n) => Math.floor(a() * n))).toEqual(plain(run, route, (n) => Math.floor(b() * n)));
    }
  });

  it("agrees with the runs down the usual way", () => {
    expect(held(plan, deal, { runs: RUNS }).apart).toEqual([]);
  }, 300_000);

  it("agrees with half as many down the way with the most hard fights", () => {
    expect(held(plan, deal, { route: most, runs: RUNS / 2 }).apart).toEqual([]);
  }, 200_000);
});
