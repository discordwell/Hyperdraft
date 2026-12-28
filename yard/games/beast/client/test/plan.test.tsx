// The plan of an act: who waits, what each stop holds and pays, and the way to it (KEPT.md B21, B22, R9 to R13, R47).
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/plan.test.tsx

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { bossesOf, caseDef, cloneState, createLog, dealBeside, encSim, finishEncounter, type GameState, goldBounds, LAST_STOP, legalActions, nextStops, seed, step, stopAt, UNKNOWN_STOP } from "../../../../packages/core/src/index.ts";
import { aheadOf, waysThrough } from "../../../../packages/shell/gfx/page-reads.ts";
import { filesOf } from "../../../../packages/shell/src/art/resolve.ts";
import type { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { ActionKey, Rect } from "../../../../packages/shell/src/game.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import { ONE_HAND } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { ASLEEP_SAYS } from "../../mechanics/cage/hard-rooms.ts";
import { atAct, BOSSES_LATER, comesBy, endsOn, gameAt, gameOf, packRun } from "../acts.ts";
import { art, look } from "../art.tsx";
import { behindHisDoors } from "../behind.ts";
import { bossOf } from "../../mechanics/cage/last-fight.ts";
import { engine } from "../engine.tsx";
import { RouteLine } from "../finder.tsx";
import { ASLEEP_WORD, courseNow, GATE_ACT, layerOf, planKey, planOf, plotCourse, SitePlan, unknownSays } from "../grid.tsx";
import { keepPlan, PastPlan, readPlan } from "../history.tsx";
import { INTRO } from "../intro.tsx";
import { nextPictures } from "../next.ts";
import { phonePlanGeometry, phonePlanOver } from "../phone/pages.tsx";
import { bossPageOf, deskPlanGeometry, sheetOf, stripPlanGeometry } from "../plan-lies.ts";
import { ART, type BeastObs, type BeastState, DRAWER, type Model } from "../shape.tsx";
import { boxAt, type Form, FORMS, inPage, plain, storeAt, tagged, wholeOf } from "./page.tsx";
import { finger, mouse, stand } from "./stand.tsx";

/** The page of a run on its plan, the scenes it plays now drawn through. */
function drawn(state: GameState, form: Form = "desk"): string {
  const s = cloneState(state);
  delete (s.run.map as { scenes?: unknown }).scenes;
  return wholeOf(storeAt(s), form, form === "desk" ? boxAt("desk", { w: 1024, h: 768 }) : boxAt("phone"));
}
const stopOf = (s: GameState, id: string) => s.run.map!.stops.find((x) => x.id === id)!;
const obsOf = (s: GameState): BeastObs => engine.observe(s as BeastState) as BeastObs;
const attr = (tag: string, name: string): string => plain(new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1] ?? "");
/** The tags that carry an attribute with this value. */
const withIt = (markup: string, name: string, value: string): readonly string[] => tagged(markup, name).filter((t) => t.v === value).map((t) => t.tag);

/** The first board of a run that offers two ways on or more and meets `also`, played by the greedy player at full health: by the first of his seeds that comes to one. */
function boardWithWays(from: GameState, also: (s: GameState) => boolean = () => true): GameState {
  for (let k = 1; k <= 8; k++) {
    const r0 = rand(k);
    for (let s = from, i = 0; i < 2000; i++) {
      const g = gameOf(s), legal = legalActions(g, s);
      if (s.screen.screen === "board" && legal.filter((l) => l.action.t === "travel").length >= 2 && also(s)) return s;
      if (legal.length === 0) break;
      const r = step(g, s, greedyPolicy(r0, legal, s, g).action, { events: false });
      if (!r.ok) break;
      s = { ...r.state, run: { ...r.state.run, hp: r.state.run.maxHp } };
    }
  }
  throw new Error("no board with two ways on");
}
const run = (n = 70_001): GameState => packRun({ seed: n, difficulty: "regular", variant: null });
// Act 1 ends on the first of its bosses here, and The Doorman comes with everybody walked past, whatever the seed deals.
const start = run();
endsOn(start.run, 1, game.content.acts[0].boss.fallback);
comesBy(start.run, "queue");
const boards = [boardWithWays(start), boardWithWays(atAct(start, 2)), boardWithWays(atAct(start, 3, 2))] as const;

/** A run on Act 1's plan, on each stop an Unknown can be gone to from: The Doorman comes with everybody walked past in the first two runs, alone in the others. */
const BESIDE = [1, 2, 3, 4].flatMap((n) => {
  const s = packRun({ seed: seed(n) as never, difficulty: "regular", variant: null }), stops = s.run.map!.stops;
  comesBy(s.run, n <= 2 ? "queue" : "chains");
  return stops.filter((a) => a.to.some((id) => stops.find((x) => x.id === id)!.kind === "odd")).map((a) => {
    const at = cloneState(s), map = at.run.map!, way = [a];
    while (way[0]!.row > 0) way.unshift(stops.find((x) => x.to.includes(way[0]!.id))!);
    map.at = a.id;
    map.taken = way.map((x) => x.id);
    map.passed = stops.filter((x) => x.row <= a.row && !map.taken.includes(x.id)).map((x) => x.id);
    at.run.day = a.row + 2;
    at.screen = { screen: "board" };
    dealBeside(game, at.run);
    return at;
  });
});

describe("the plan", () => {
  // BRIEF 5.27, LN22, LN125, LN540.
  it("draws every stop and path ahead on every act, each stop as its own kind with its kind's word, and what each harder way pays", () => {
    const gold = goldBounds(game.content.economy.gold.elite);
    for (const board of boards) {
      const act = board.run.act, map = layerOf(storeAt(board).getSnapshot().model as Model).map!, ahead = aheadOf(map), markup = drawn(board);
      expect(ahead.stops.length, `act ${act}`).toBeGreaterThan(5);
      for (const id of ahead.stops) {
        const kind = map.stops.find((s) => s.id === id)!.kind, stop = withIt(markup, "data-stop", id);
        expect(stop.map((t) => attr(t, "data-stop-kind")), `${id} on act ${act}`).toContain(kind);
        // The run's last fight says how he comes and not its kind (last-fight.ts `comesTip`).
        const word = kind === LAST_STOP && act === GATE_ACT ? "Your last fight" : (map.kinds[kind] ?? kind);
        expect(stop.some((t) => attr(t, "data-tip").includes(word)), `${id} says ${word}`).toBe(true);
      }
      for (const [a, b] of ahead.paths) expect(withIt(markup, "data-path", `${a}>${b}`), `${a}>${b} on act ${act}`).toHaveLength(1);
      // Regression (a player, 2026-12-27): ways that ran close by lay over where one began, and its room seemed to lead nowhere.
      const begins = map.paths.map(([a, b]) => markup.indexOf(`data-way-begins="${a}&gt;${b}"`));
      expect(Math.min(...begins), `act ${act}`).toBeGreaterThan(markup.lastIndexOf("data-corridor="));
      for (const s of map.stops.filter((x) => x.been === undefined)) {
        const [tag] = withIt(markup, "data-stop", s.id), line = attr(tag!, "data-tip-line");
        // Regressions (2026-12-20, 12-22): it said the middle of what a Hard fight pays, and of a fight "a card" alone.
        if (s.kind === "hard") expect([attr(tag!, "data-tip"), line], s.id).toEqual([`${map.kinds["hard"]}: ${s.name}, pays a trophy`, expect.stringContaining(`${gold.min} to ${gold.max} prize money on top of what your cage pays`)]);
        if (s.kind === "fight") expect(line, s.id).toContain("on top of what your cage pays");
        // Regression (2026-12-17): it said Ruth made the card better, while she was held.
        if (s.kind === "rest") expect([/\d+/.exec(line)?.[0], line.includes("Ruth")], s.id).toEqual([/\d+/.exec(board.run.map === undefined ? "" : obsOf(board).run.map!.stops.find((x) => x.id === s.id)!.says!)![0], false]);
      }
    }
  });

  // Regression (2026-12-23): a Hard room's tip said what it pays and not who waits in it.
  it("hangs the number of who waits on every Hard room's door from the act's start, on the desk's plan and the phone's, and gives away no more than the name", () => {
    for (const board of boards) {
      const act = board.run.act, map = planOf(obsOf(board))!, g = gameOf(board), hard = map.stops.filter((s) => s.kind === "hard");
      const roomOf = (id: string) => g.content.cases[board.run.map!.stops.find((s) => s.id === id)!.case!]!;
      expect(hard, `act ${act}`).toHaveLength(3);
      const phone = inPage(storeAt(null), boxAt("phone"), createElement(SitePlan, { map, open: {}, geometry: phonePlanGeometry(12, { x: 0, y: 0, w: 696, h: 190 }), act, game: g }));
      for (const markup of [drawn(board), phone]) {
        for (const s of hard) {
          const who = g.content.enemies[roomOf(s.id).enemies[0]!.enemy]!.name, tag = withIt(markup, "data-stop", s.id)[0]!;
          expect(/data-stop-plate="([^"]*)"/.exec(markup.slice(markup.indexOf(` data-stop="${s.id}"`)))?.[1], `act ${act} ${s.id}`).toBe(/^SCP-(\d+)$/.exec(who)![1]);
          expect(attr(tag, "data-tip")).toContain(who);
          if (s.been === undefined) expect(plain(tag)).not.toContain(roomOf(s.id).name);
        }
        expect(tagged(markup, "data-stop-plate")).toHaveLength(3);
      }
      for (const s of map.stops.filter((x) => x.kind === UNKNOWN_STOP)) expect(s.name, `act ${act} ${s.id}`).toBeUndefined();
    }
  });

  // As asked, 2026-12-24: Acts 1 and 2 end on one of two bosses each, and their maps say which from the first step on.
  it.each([1, 2] as const)("names on Act %i's map the boss its run was dealt, at the stop, on the page by the stair and on a past plan, and neither on the maps after it", (own) => {
    const nameOf = (b: { readonly fallback: string }): string => bossOf(game, game.content.cases[b.fallback as never])!.name;
    const bosses = bossesOf(game.content.acts[own - 1]!), names = bosses.map(nameOf);
    for (const boss of bosses) {
      const name = nameOf(boss), dealt = own === 1 ? run() : atAct(run(), own);
      endsOn(dealt.run, own, boss.fallback);
      const s = boardWithWays(dealt), o = obsOf(s), last = o.run.map!.stops.find((x) => x.kind === LAST_STOP)!, pages = FORMS.map((form) => drawn(s, form));
      expect(attr(withIt(pages[0]!, "data-stop", last.id)[0]!, "data-tip")).toContain(name);
      const past = inPage(storeAt(null), boxAt("desk"), createElement(PastPlan, { plan: readPlan(JSON.parse(JSON.stringify(keepPlan(o))))!, result: "lost", last: true, geometry: deskPlanGeometry(12, { w: 1300, h: 700 }, { side: 4 }) }));
      for (const page of [...pages, past]) expect(tagged(page, "data-boss-page").map((t) => t.v)).toEqual([name]);
      for (const page of pages) for (const x of names) if (x !== name) expect(page).not.toContain(x);
      for (const act of ([2, 3] as const).filter((x) => x > own)) for (const form of FORMS) for (const x of names) expect(drawn(atAct(s, act), form), `${x} on act ${act}, a ${form}`).not.toContain(x);
    }
  });

  // BRIEF 5.161 (2026-12-25), on whoever got out of a room he walked past: "no sign on the plan". The front gate had a mark for each of them, and named them.
  it("says nothing at the front gate of who waits there, however many Hard rooms he walked past", () => {
    const board = boardWithWays(atAct(start, 3, 4)), o = obsOf(board), gate = planOf(o)!.stops.find((s) => s.kind === LAST_STOP)!, names = behindHisDoors(gameAt(o), o);
    expect(names).toHaveLength(4);
    for (const form of FORMS) {
      const markup = drawn(board, form), told = [...withIt(markup, "data-stop", gate.id), ...withIt(markup, "data-mark-of", gate.id)].join(" ");
      expect(told).toContain("Doorman");
      expect(names.filter((name) => told.includes(name)), form).toEqual([]);
    }
  });

  // Regressions (2026-12-12, 12-17): it said of a Hard room walked past that what got out waits "further on", or at the act's boss, and of a
  // way that walked past two of them nothing until it was taken.
  it("says of a way before he takes it how many Hard rooms it walks past, and of each he walked past that it waits at the front gate, under his mark; and nothing of the kind where he comes alone", () => {
    const found = { past: 0, clear: 0, left: 0, alone: 0 };
    const walked = [start, atAct(start, 3)].map((from) => boardWithWays(from, (s) => obsOf(s).run.map!.stops.some((x) => x.kind === "hard" && x.been === "passed")));
    for (const s of [...walked, ...BESIDE]) {
      const follow = s.run.deal?.places[3]?.boss === BOSSES_LATER.cases.gates.queue;
      const map = planOf(obsOf(s))!, markup = drawn(s);
      const reach = (id: string): readonly string[] => [id, ...map.paths.filter(([a]) => a === id).flatMap(([, b]) => reach(b))];
      const hard = (id: string): ReadonlySet<string> => new Set(reach(id).filter((x) => map.stops.some((y) => y.id === x && y.kind === "hard" && y.been === undefined)));
      if (map.at !== null) for (const l of legalActions(gameOf(s), s)) {
        if (l.action.t !== "travel") continue;
        const to = l.action.stop as string, still = hard(to), n = [...hard(map.at)].filter((x) => !still.has(x)).length, line = attr(withIt(markup, "data-stop", to)[0]!, "data-tip-line"), told = /walks past (\w+)/.exec(line)?.[1];
        found[n === 0 ? "clear" : follow ? "past" : "alone"]++;
        expect(told === undefined ? 0 : Number(told) || 1, `${to}: ${line}`).toBe(follow ? n : 0);
      }
      for (const x of map.stops) {
        expect(withIt(markup, "data-chalk-of", x.id).map((t) => attr(t, "data-chalk"))[0] ?? null, x.id).toBe(x.been === "passed" ? "passed" : x.been === "taken" ? "cleared" : null);
        if (x.kind !== "hard" || x.been !== "passed" || !walked.includes(s)) continue;
        found.left++;
        expect(x.left?.says).toMatch(/it waits for you with the Doorman\.$/);
      }
    }
    for (const [what, n] of Object.entries(found)) expect(n, what).toBeGreaterThan(0);
  });

  // Regression (2026-12-22): a tip said "The Meeting" in the log, and nothing on the map said where that was.
  it("wears on a room a tip has named that name, and on no other, on a desk and on a phone", () => {
    const s = cloneState(boards[0]), map = s.run.map!, told = map.stops.filter((x) => x.kind === "fight" && x.row > stopAt(map)!.row)[1]!, kase = ONE_HAND.flat()[0]!;
    map.dealt = { ...map.dealt, [told.id]: kase };
    for (const form of FORMS) expect([...drawn(s, form).matchAll(/data-stop-told="([^"]*)"[^>]*>([^<]*)</g)].map((m) => [m[1], plain(m[2]!)]), form).toEqual([[told.id, caseDef(game.content, kase).name]]);
    // Regression (a player, 2026-12-28): one fight had a name, the others had none, and nothing said why.
    for (const form of FORMS) expect(tagged(drawn(s, form), "data-stop").filter((t) => t.tag.includes("A tip gave you its name.")).map((t) => t.v), form).toEqual([told.id]);
  });

  // Regression (2026-12-12): opened in a fight, the map had the room he was fighting in as cleared.
  it("marks the rooms he won as cleared, and not the one he is fighting in", () => {
    const store = storeAt(boards[0]), before = stopAt(boards[0].run.map!)!.id;
    store.send({ kind: "act", key: legalActions(game, boards[0]).find((l) => l.action.t === "travel" && stopOf(boards[0], l.action.stop).kind === "fight")!.key as unknown as ActionKey });
    store.settleNow();
    const now = store.getSnapshot(), at = (now.model as Model).obs!.run.map!.at!;
    expect(at).not.toBe(before);
    store.openDrawer(DRAWER.map);
    const markup = wholeOf(store, "desk"), chalk = (id: string) => withIt(markup, "data-chalk-of", id).map((t) => attr(t, "data-chalk"));
    expect(withIt(markup, "data-stop", at)).not.toEqual([]);
    expect([chalk(before), chalk(at)]).toEqual([["cleared"], []]);
  });

  // Regression (2026-12-24): on every page of a won run he stood at the end of Act 1.
  it("stands him on the way through the run in the act he is in, and at its end once it is won", () => {
    const standsIn = (parts: readonly number[]): readonly number[] => inPage(storeAt(null), boxAt("desk"), createElement(RouteLine, { word: "", parts, rect: { x: 0, y: 0, w: 900, h: 5 } })).split("flex:1").slice(1).flatMap((x, i) => (x.includes("border-radius:50%") ? [i + 1] : []));
    expect([[0.2, 0, 0], [1, 0.5, 0], [1, 1, 0], [1, 1, 1]].map(standsIn)).toEqual([[1], [2], [3], [3]]);
  });

  // BRIEF 5.138. Regression (2026-12-22): pressed on the map it laid a second, smaller map beside it.
  it("has the map's button pressed on the map itself, where it opens nothing, and free on the page he goes to", () => {
    const store = storeAt(boards[0]), pressed = () => withIt(wholeOf(store, "desk"), "data-control", "map").map((t) => t.includes("aria-pressed=\"true\""));
    expect(pressed()).toEqual([true]);
    store.send({ kind: "act", key: legalActions(game, boards[0]).find((l) => l.action.t === "travel")!.key as unknown as ActionKey });
    store.settleNow();
    expect(pressed()).toEqual([false]);
  });

  it("lays every room on the sheet in the order of its days, clear of every other and of the boss's page, on every page that has the plan", () => {
    const big = { w: 820, h: 324 };
    const PLANS = { page: deskPlanGeometry(12, { w: 1645, h: 824 }, { side: 56 }), narrow: deskPlanGeometry(12, { w: 1180, h: 824 }, { side: 56 }), video: deskPlanGeometry(12, { w: 1370, h: 700 }, { side: 4, top: 48 }), drawer: stripPlanGeometry(12, { w: 356, h: 764 }), strip: stripPlanGeometry(12, { w: 320, h: 632 }), phone: phonePlanGeometry(12, { x: 12, y: 54, ...big }), least: phonePlanGeometry(12, { x: 12, y: 54, w: 616, h: 254 }), over: phonePlanOver(12, { w: 844, h: 390 }), small: phonePlanOver(12, { w: 712, h: 353 }) };
    const apart = (a: Rect, b: Rect): boolean => a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
    for (const n of [1, 2, 3, 4]) {
      const map = planOf(obsOf(run(n)))!, row = new Map(map.stops.map((s) => [s.id, s.row ?? 0] as const));
      for (const [on, geometry] of Object.entries(PLANS)) {
        const sheet = sheetOf(map, geometry), rooms = [...sheet.rooms.values()], at = `${on}, seed ${n}`;
        expect(rooms.map((r) => r.id).sort(), at).toEqual(map.stops.map((s) => s.id).sort());
        for (const { id, box } of rooms) expect(box.x >= 0 && box.y >= 0 && box.x + box.w <= sheet.paper.w && box.y + box.h <= sheet.paper.h, `${at}: ${id} on the sheet`).toBe(true);
        for (const a of rooms) for (const b of rooms) {
          if (a.id < b.id) expect(apart(a.box, b.box), `${at}: ${a.id} and ${b.id}`).toBe(true);
          if (row.get(a.id)! < row.get(b.id)!) expect(sheet.stands ? b.cy < a.cy : a.cx < b.cx, `${at}: ${a.id} before ${b.id}`).toBe(true);
        }
        const last = sheet.rooms.get(map.stops.find((s) => s.kind === LAST_STOP)!.id)!;
        for (const name of ["The Grey Man", "The Counting Man", "SCP-3125"]) {
          const page = bossPageOf(sheet, last, name, ["phone", "least", "over", "small"].includes(on));
          expect(page.x + page.w).toBeLessThanOrEqual(sheet.paper.w);
          for (const r of rooms) expect(apart(page, r.box), `${at}: ${name}'s page and ${r.id}`).toBe(true);
        }
      }
    }
  });
});

// BRIEF 5.178 (the owner, 2026-12-25): which room leads where is seen, and one he marks is never gone into and has no "white box around it".
it.each(FORMS)("lights at a room he points at the ways there and all it still leads to, and a press marks it with a pin and goes nowhere, on a %s", async (form) => {
  for (const board of boards) {
    const s = cloneState(board);
    delete (s.run.map as { scenes?: unknown }).scenes;
    const store = storeAt(s), map = layerOf(store.getSnapshot().model as Model).map!, page = await stand(store, boxAt(form)), how = form === "phone" ? finger({ x: 0, y: 0 }) : mouse({ x: 0, y: 0 });
    const roads = (is: string) => page.having("data-lit", is).map((k) => k.attrs.get("data-corridor")).sort(), pins = () => page.having("data-planned").map((k) => k.attrs.get("data-planned"));
    const ahead = map.stops.filter((x) => page.having("data-control", `plot-${x.id}`).length > 0);
    expect(ahead.length, `act ${board.run.act}`).toBeGreaterThan(4);
    for (const { id } of ahead) {
      await page.point("data-stop", id, how);
      const { there, on } = waysThrough(map, id);
      expect([roads("there"), roads("on")], id).toEqual([there, on]);
      await page.point("nowhere", "", how);
    }
    const { id } = ahead.findLast((x) => !pins().includes(x.id))!, was = JSON.stringify(store.getSnapshot().model!.obs);
    await page.pressOn(page.having("data-control", `plot-${id}`)[0]!, form === "phone" ? "touch" : "mouse");
    expect(pins(), id).toContain(id);
    expect(page.having("data-stop", id)[0]!.attrs.has("data-selected"), id).toBe(false);
    expect(JSON.stringify(store.getSnapshot().model!.obs)).toBe(was);
    await page.away();
  }
});

// LN22, LN23. Regressions (all 2026-12-12).
describe("a course he plots on the plan", () => {
  // 1a to 2a or 2b; 2a to 3a; 2b to 3b; 3a and 3b to 4a.
  const stops = ["1a", "2a", "2b", "3a", "3b", "4a"].map((id) => ({ id, kind: id === "3b" ? "unknown" : "fight", row: Number(id[0]) - 1 }));
  const paths: [string, string][] = [["1a", "2a"], ["1a", "2b"], ["2a", "3a"], ["2b", "3b"], ["3a", "4a"], ["3b", "4a"]];
  const map = { stops, paths, kinds: { fight: "Fight", unknown: "Unknown" }, at: "1a" };

  it("stays when the Unknown he goes into is dealt and when a fight is won", () => {
    const dealt = { ...map, stops: stops.map((x) => (x.id === "3b" ? { ...x, kind: "odd" } : x)), at: "2b" };
    expect(planKey(dealt)).toBe(planKey(map));
    expect(courseNow(dealt, ["2b", "3b", "4a"])).toEqual(["3b", "4a"]);
  });

  it("is a way he can walk: a room off it is joined to it by the corridors, a room on it cuts it there, and one beside it takes its neighbour's place", () => {
    expect(plotCourse(map, [], "3a")).toEqual(["2a", "3a"]);
    expect(plotCourse(map, ["2a", "3a"], "4a")).toEqual(["2a", "3a", "4a"]);
    expect(plotCourse(map, ["2a", "3a"], "3b")).toEqual(["2b", "3b"]);
    expect(plotCourse(map, ["2a", "3a", "4a"], "3a")).toEqual(["2a"]);
    expect(courseNow({ ...map, at: "2b" }, ["2a", "3a"])).toEqual([]);
    const wide = { ...map, paths: [...paths, ["2a", "3b"]] as [string, string][] };
    expect(plotCourse(wide, ["2a", "3a", "4a"], "3b")).toEqual(["2a", "3b", "4a"]);
    expect(plotCourse(wide, ["2a", "3a", "4a"], "2b")).toEqual(["2b"]);
  });
});

// LN676. Regression (2026-12-20): with one way on, the run walked into the next room without showing the plan.
it("enters every room after the act's first by his own press on the plan", () => {
  for (const n of [3, 11, 29]) {
    let s = engine.newRun({ seed: n, difficulty: "regular", variant: null }, engine.profiles.fresh), moved = 0;
    for (let i = 0; i < 400 && s.screen.screen !== "over" && s.run.act === 1; i++) {
      if (s.screen.screen === "encounter") {
        // The fight won as it stands: its rewards follow.
        const t = cloneState(s as GameState), es = encSim({ game, state: t, log: createLog(false) });
        es.enc.outcome = "victory";
        finishEncounter(es);
        s = t as BeastState;
        continue;
      }
      const legal = engine.legal(engine.observe(s));
      const pick = legal.find((l) => l.action.t === "travel") ?? legal.find((l) => l.action.t === "offDuty" && l.action.what === "rest") ?? legal[0]!;
      const r = engine.step(s, pick.key as ActionKey);
      if (!r.ok) throw new Error(`seed ${n}: ${pick.key} was refused`);
      const from = s.run.map?.at ?? null, to = r.state.run.map?.at ?? null;
      if (r.state.run.act === 1 && to !== from) {
        moved++;
        expect(pick.key, `${from} to ${to}`).toBe(`travel:${to}`);
      }
      s = r.state;
    }
    expect(moved).toBeGreaterThan(8);
  }
});

// As asked, 2026-12-24.
describe("an Unknown, from the room before it", () => {
  const ROOMS: ReadonlySet<string> = new Set(ONE_HAND.flat());

  it("wears a shut eye where everything sleeps and the fight's cross where it is a fight, on a desk and on a phone, and further off a question mark", () => {
    const seen = { asleep: 0, fight: 0, unknown: 0 };
    for (const [i, s] of BESIDE.entries()) for (const form of FORMS) {
      const markup = drawn(s, form), map = s.run.map!, next = new Set(nextStops(map).map((x) => x.id));
      for (const x of map.stops.filter((y) => y.kind === "odd" && y.row > stopAt(map)!.row)) {
        const tag = withIt(markup, "data-stop", x.id)[0]!, line = attr(tag, "data-tip-line").toLowerCase(), [word, name] = attr(tag, "data-tip").split(": "), kase = map.dealt?.[x.id], is = !next.has(x.id) ? "unknown" : ROOMS.has(kase!) ? "asleep" : "fight";
        const [sign, title, says] = { unknown: ["unknown", "Unknown", unknownSays()], asleep: ["lids", ASLEEP_WORD, ASLEEP_SAYS], fight: ["fight", "Fight", "what your cage pays"] }[is] as [string, string, string];
        seen[is]++;
        expect([/data-glyph="([^"]*)"/.exec(markup.slice(markup.indexOf(` data-stop="${x.id}"`)))?.[1], word], `board ${i}, ${x.id}, a ${form}`).toEqual([sign, title]);
        expect(line).toContain(says.toLowerCase());
        // Regression (a player, 2026-12-28): a fight called Held had its name at the head of the line, where it read as a state.
        expect(name).toBe(is === "unknown" ? undefined : caseDef(game.content, kase!).name);
      }
    }
    for (const [is, n] of Object.entries(seen)) expect(n, is).toBeGreaterThan(3);
  });

  // Regression (2026-12-27): it was a question mark on one page and a fight on the next, and nothing said so.
  it.each(FORMS)("turns over once in sight as he first stands beside it, and wears a small question mark from then on; with motion off nothing turns, on a %s", async (form) => {
    const s = cloneState(BESIDE.at(form === "desk" ? 0 : -1)!), open = nextStops(s.run.map!).filter((x) => x.kind === "odd").map((x) => x.id as string);
    delete (s.run.map as { scenes?: unknown }).scenes;
    const signs = (page: Awaited<ReturnType<typeof stand>>) => open.map((id) => page.having("data-stop", id)[0]!.all().find((k) => k.attrs.has("data-glyph"))!.attrs.get("data-glyph"));
    const opens = async (motion: "full" | "reduced") => {
      const store = storeAt(s), clock = store.clock as unknown as { frozen: () => boolean };
      store.setSettings({ motion });
      clock.frozen = () => false;
      return { page: await stand(store, boxAt(form)), clock: store.clock as unknown as ManualClock };
    };
    const seen: Record<string, unknown> = {};
    for (const motion of ["reduced", "full", "full"] as const) {
      const { page, clock } = await opens(motion), at = [signs(page).every((x) => x === "unknown")];
      await page.after(() => clock.advance(2000));
      seen[`${Object.keys(seen).length} ${motion}`] = [...at, signs(page).some((x) => x === "unknown"), page.having("data-was-unknown").map((k) => k.attrs.get("data-was-unknown")).filter((id) => open.includes(id!)).length];
      await page.away();
    }
    expect(seen).toEqual({ "0 reduced": [false, false, open.length], "1 full": [true, false, open.length], "2 full": [false, false, open.length] });
  });

  it("is the room he walks into", () => {
    for (const s of BESIDE) for (const l of legalActions(game, s)) {
      const kase = l.action.t === "travel" ? s.run.map!.dealt?.[l.action.stop] : undefined;
      if (kase === undefined) continue;
      const r = step(game, s, l.action, { events: false });
      expect(r.ok && r.state.screen.screen === "encounter" && r.state.screen.enc.caseId).toBe(kase);
    }
  });
});

// BRIEF 5.144.
it("fetches first the pictures he meets next: before a run the introduction, then the first room, then the act's other rooms; in a later act that act's first room", () => {
  expect(art.picture(ART.hall), "this tree has no pictures: art-runs/yard-beast is not in its sparse checkout").not.toBeNull();
  const first = nextPictures(null, true), later = nextPictures({ run: { act: 2, deck: [] }, screen: { view: "board" } } as unknown as BeastObs, true);
  const at = (list: typeof first, url: string | null): number => (expect(list, String(url)).toContain(url), list.indexOf(url));
  const order = [...INTRO.screens!.flatMap((s) => filesOf(art, s.picture)), art.picture(look.backdrop(game.content.acts[0]!.coldOpens[0]!)), filesOf(art, ART.close(1))[0]!, art.picture("bg/cells/laundry")].map((url) => at(first, url));
  expect(order).toEqual([...order].sort((a, b) => a - b));
  expect(later[0]).toBe(art.picture(look.backdrop(game.content.acts[1]!.coldOpens[0]!)));
});
