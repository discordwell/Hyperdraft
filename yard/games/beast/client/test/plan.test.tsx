// The plan of an act: who waits, what each stop holds and pays, and the way to it (KEPT.md B21, B22, R10 to R13).
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/plan.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { bossesOf, caseDef, cloneState, createLog, dealBeside, encSim, finishEncounter, type GameState, LAST_STOP, legalActions, NEW_PROFILE, newRun, nextStops, observe, seed, step, stopAt, UNKNOWN_STOP } from "../../../../packages/core/src/index.ts";
import { aheadOf } from "../../../../packages/shell/gfx/page-reads.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { filesOf } from "../../../../packages/shell/src/art/resolve.ts";
import type { ActionKey, GameShape, ShellState } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { CornerLayer } from "../../../../packages/shell/src/ui/Corner.tsx";
import { fakeReplayer, ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import { ONE_HAND } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { ASLEEP_SAYS } from "../../mechanics/cage/hard-rooms.ts";
import { atAct, endsOn, gameAt, gameOf, packRun } from "../acts.ts";
import { art } from "../art.tsx";
import { behindHisDoors } from "../behind.ts";
import { bossOf } from "../boss-says.ts";
import { engine } from "../engine.tsx";
import { ASLEEP_WORD, GATE_ACT, layerOf, planOf, SitePlan, unknownSays } from "../grid.tsx";
import { keepPlan, PastPlan, readPlan } from "../history.tsx";
import client from "../index.tsx";
import { INTRO } from "../intro.tsx";
import { nextPictures } from "../next.ts";
import { phonePlanGeometry } from "../phone/pages.tsx";
import { deskPlanGeometry } from "../plan-lies.ts";
import { ART, type BeastObs, type BeastState, type Model, type Shape } from "../shape.tsx";

// The run page shows what lies ahead in the act (BRIEF 5.27, the owner's golden rule; LN22). The template's test reads
// a run on the lead board; beast travels on the Site's plan, so this one reads the plan as `screen.map-shows-ahead`
// does: the run layer hands the run's map over as the engine shows it, and the page draws every stop and path ahead,
// each stop by its own kind with the kind's word in its tooltip, and each harder way with its pay in its tooltip's title
// (T7 round 10, the pages unit, 2026-12-15: the template's lead-board test, read on the plan.)
// On each of the three acts (the unit run, G2, 2026-12-17): the same rule on Acts 2 and 3 (acts.ts `atAct`),
// the sheet's place and "n of 3" read from the game the run is on, Act 3's last stop the front gate with its page, and a
// mark at the gate for each hard room the run walked past, as many as the bar counts (story 6.1, 6.2).
describe("the way ahead", () => {
  const unescape = (s: string): string => s.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");

  /**
   * The first board of a run that offers two ways on or more (and meets `also`), played by the greedy player at full health
   * from `from` (a new run of the pack's, by default), against the game the state is on (acts.ts `gameOf`): by the
   * first of the player's seeds whose run comes to one before it ends. A3 (2026-12-18): on the pool's cards and trophies
   * the first seed's walk of Act 3 passed its Hard rooms only where one way went on, and ran on to the run's end.
   */
  function boardWithWays(from?: GameState, also: (s: GameState) => boolean = () => true): GameState {
    for (let k = 1; k <= 8; k++) {
      const r0 = rand(k);
      let s = from ?? newRun(game, { seed: seed(70_001), difficulty: "regular", profile: NEW_PROFILE });
      for (let i = 0; i < 2000; i++) {
        const g = gameOf(s);
        const legal = legalActions(g, s);
        if (s.screen.screen === "board" && legal.filter((l) => l.action.t === "travel").length >= 2 && also(s)) return s;
        // The run is over: nothing more to step.
        if (legal.length === 0) break;
        const r = step(g, s, greedyPolicy(r0, legal, s, g).action, { events: false });
        if (!r.ok) break;
        s = { ...r.state, run: { ...r.state.run, hp: r.state.run.maxHp } };
      }
    }
    throw new Error("no board with two ways on");
  }

  const obsOf = (s: GameState): BeastObs => ({ ...observe(gameOf(s), s), turn: null, block: [], inCells: 0, bosses: [], wonLast: null, owed: [], fallen: [] });

  function renderPage(state: GameState, w: number, h: number): string {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    // The scenes the run plays now drawn through, so the plan itself is the page.
    const bare = JSON.parse(JSON.stringify(state)) as GameState;
    if (bare.run.map !== undefined) delete (bare.run.map as { scenes?: unknown }).scenes;
    store.loadFixture(bare as BeastState);
    const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
    if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }), createElement(CornerLayer, { box: b.box, fight: false, panel: null, inert: false }))));
  }

  /** A store with no run in it, for a part of the page drawn alone. */
  const bareStore = () => new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer }) as unknown as Store<GameShape>;

  /** Every opening tag that carries `attr="value"`. */
  const tagsWith = (markup: string, attr: string, value: string): string[] => [...markup.matchAll(/<[a-z]+\b[^>]*>/g)].map((m) => m[0]).filter((t) => t.includes(` ${attr}="${value.replaceAll(">", "&gt;")}"`));
  const attrOf = (tag: string, name: string): string | null => {
    const m = new RegExp(`\\s${name}="([^"]*)"`).exec(tag);
    return m === null ? null : unescape(m[1]!);
  };

  describe("the run page's view of the act ahead (LN22, B5.27)", () => {
    const state = boardWithWays();
    const o = obsOf(state);
    const layer = layerOf({ obs: o, shown: o, view: null, legal: o.legal.map((l) => ({ key: l.key, action: l.action })), aim: null, rest: null, scene: 0, shell: {} as ShellState } as unknown as Model);

    it("has the map's button pressed on the map itself, where it opens nothing, and free on the page he goes to", () => {
      // Regression (the player of whole runs, 2026-12-22): pressed on the map it laid a second, smaller map beside it.
      const g = gameOf(state);
      const on = step(g, state, legalActions(g, state).find((l) => l.action.t === "travel")!.action, { events: false });
      if (!on.ok) throw new Error("no way on");
      const pressed = (s: GameState) => tagsWith(renderPage(s, 1440, 900), "data-control", "map").map((t) => attrOf(t, "aria-pressed"));
      expect(pressed(state)).toEqual(["true"]);
      expect(pressed(on.state)).toEqual([null]);
    });
  });

  /** The run layer of a page on `state`, as the views read it. */
  const layerAt = (state: GameState) => {
    const o = obsOf(state);
    return layerOf({ obs: o, shown: o, view: null, legal: o.legal.map((l) => ({ key: l.key, action: l.action })), aim: null, rest: null, scene: 0, shell: {} as ShellState } as unknown as Model);
  };

  describe("the plan on each of the three acts", () => {
    const start = packRun({ seed: 70_001, difficulty: "regular", variant: null });
    // Act 1 ends on the first of its bosses here, whichever the seed deals.
    endsOn(start.run, 1, game.content.acts[0].boss.fallback);
    const boards = [boardWithWays(start), boardWithWays(atAct(start, 2)), boardWithWays(atAct(start, 3, 2))] as const;

    it("draws every stop and path ahead on every act, each stop as its own kind with its kind's word, and each harder way's pay", () => {
      for (const board of boards) {
        const map = layerAt(board).map!;
        const ahead = aheadOf(map);
        expect(ahead.stops.length, `act ${board.run.act}`).toBeGreaterThan(5);
        const markup = renderPage(board, 1024, 768);
        for (const id of ahead.stops) {
          const kind = map.stops.find((s) => s.id === id)!.kind;
          const drawn = tagsWith(markup, "data-stop", id);
          expect(drawn.map((t) => attrOf(t, "data-stop-kind")), `${id} on act ${board.run.act}`).toContain(kind);
          // The run's last fight says how he comes and not its kind (boss-says.ts `comesTip`).
          const word = kind === LAST_STOP && board.run.act === GATE_ACT ? "Your last fight" : (map.kinds[kind] ?? kind);
          expect(drawn.some((t) => (attrOf(t, "data-tip") ?? "").includes(word)), `${id} says ${word}`).toBe(true);
        }
        for (const [a, b] of ahead.paths) expect(tagsWith(markup, "data-path", `${a}>${b}`).length, `${a}>${b} on act ${board.run.act}`).toBe(1);
        for (const s of map.stops.filter((x) => x.kind === "hard" && x.been === undefined)) expect(tagsWith(markup, "data-stop", s.id).map((t) => attrOf(t, "data-tip")), s.id).toContain(`${map.kinds["hard"]}: ${s.name}, pays a trophy`);
      }
    });

    // Regression (a fresh player, 2026-12-23): a Hard room's tip said what it pays and not who waits in it, and he learned
    // that SCP-914 had been in one only after he had walked past it.
    it("hangs the number of who waits on every Hard room's door from the act's start, on the desk's plan and the phone's, and gives away no more than the name", () => {
      for (const board of boards) {
        const act = board.run.act;
        const map = layerAt(board).map!;
        const g = gameOf(board);
        const caseOf = (id: string) => g.content.cases[board.run.map!.stops.find((s) => s.id === id)!.case!]!;
        const hard = map.stops.filter((s) => s.kind === "hard");
        expect(hard.length, `act ${act}`).toBe(3);
        const box = { x: 0, y: 0, w: 696, h: 190 };
        const plans = { desk: renderPage(board, 1728, 934), phone: renderToStaticMarkup(createElement(StoreContext.Provider, { value: bareStore() }, createElement(SitePlan, { map, open: {}, geometry: phonePlanGeometry(12, box), act, game: g }))) };
        for (const [form, markup] of Object.entries(plans)) {
          for (const s of hard) {
            const it = `act ${act} ${s.id} on the ${form}`;
            const who = g.content.enemies[caseOf(s.id).enemies[0]!.enemy]!.name;
            expect(who, it).toMatch(/^SCP-\d+$/);
            const drawn = markup.slice(markup.indexOf(` data-stop="${s.id}"`));
            expect(/data-stop-plate="([^"]*)"/.exec(drawn)?.[1], it).toBe(who.slice(4));
            const tag = tagsWith(markup, "data-stop", s.id)[0]!;
            expect(attrOf(tag, "data-tip"), it).toContain(who);
            if (s.been === undefined) expect(tag, it).not.toContain(caseOf(s.id).name.replaceAll("'", "&#x27;"));
          }
          expect(markup.match(/data-stop-plate=/g), `act ${act} on the ${form}`).toHaveLength(3);
        }
        // What is hidden on purpose stays so.
        for (const s of map.stops.filter((x) => x.kind === UNKNOWN_STOP)) expect(s.name, `act ${act} ${s.id}`).toBeUndefined();
      }
    });

    // 2026-12-24: Acts 1 and 2 end on one of two bosses each, and their maps say which from the first step on.
    it.each([1, 2] as const)("names on Act %i's map the boss its run was dealt, at the stop, on the page by the stair and on a past plan, and neither on the maps after it", (own) => {
      const bosses = bossesOf(game.content.acts[own - 1]!);
      for (const boss of bosses) {
        const name = bossOf(game, game.content.cases[boss.fallback])!.name, other = bosses.filter((b) => b !== boss).map((b) => bossOf(game, game.content.cases[b.fallback])!.name);
        const first = packRun({ seed: 70_001, difficulty: "regular", variant: null }), dealt = own === 1 ? first : atAct(first, own);
        endsOn(dealt.run, own, boss.fallback);
        const s = boardWithWays(dealt), o = engine.observe(s), last = o.run.map!.stops.find((x) => x.kind === LAST_STOP)!;
        const markup = renderPage(s, 1024, 768);
        expect(markup).toContain(`data-boss-page="${name}"`);
        expect(attrOf(tagsWith(markup, "data-stop", last.id)[0]!, "data-tip")).toContain(name);
        const kept = readPlan(JSON.parse(JSON.stringify(keepPlan(o))))!;
        const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
        expect(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(PastPlan, { plan: kept, result: "lost", last: true, geometry: deskPlanGeometry(12, { w: 1300, h: 700 }, { side: 4 }) })))).toContain(`data-boss-page="${name}"`);
        const phone = renderPage(s, 844, 390);
        expect(tagsWith(phone, "data-boss-page", name).map((t) => attrOf(t, "aria-label"))).toEqual([`Boss: ${name}`]);
        for (const x of other) for (const page of [markup, phone]) expect(page, x).not.toContain(x);
        for (const act of ([2, 3] as const).filter((x) => x > own)) for (const x of [name, ...other]) for (const [w, h] of [[1024, 768], [844, 390]] as const) expect(renderPage(atAct(s, act), w, h), `${x} on act ${act} at ${w}`).not.toContain(x);
      }
    });

    // BRIEF 5.161 (2026-12-25), on whoever got out of a room he walked past: "no sign on the plan". The front gate had a mark for each of them, and named them.
    it("says nothing at the front gate of who waits there, however many Hard rooms he walked past", () => {
      const board = boardWithWays(atAct(start, 3, 4)), o = obsOf(board), gate = planOf(o)!.stops.find((s) => s.kind === LAST_STOP)!;
      const names = behindHisDoors(gameAt(o), o);
      expect(names).toHaveLength(4);
      for (const [w, h] of [[1024, 768], [844, 390]] as const) {
        const markup = renderPage(board, w, h), told = [...tagsWith(markup, "data-stop", gate.id), ...tagsWith(markup, "data-mark-of", gate.id)].join(" ");
        expect(told).toContain("Doorman");
        expect(names.filter((name) => told.includes(name)), `at ${w}`).toEqual([]);
      }
    });

    // Regression (the unit run, G2, 2026-12-17): on the three acts a Hard room walked past in Act 1 said "It waits at the
    // boss", where Act 1's boss reads nothing of it; it waits at the front gate in Act 3, and an Act 3 room's thing too.
    it("says a hard room walked past in Act 1 or Act 3 waits at the front gate", () => {
      const walkedPast = (s: GameState) => obsOf(s).run.map?.stops.some((x) => x.kind === "hard" && x.been === "passed") === true;
      for (const from of [start, atAct(start, 3)]) {
        const plan = planOf(obsOf(boardWithWays(from, walkedPast)))!;
        const walked = plan.stops.filter((s) => s.kind === "hard" && s.been === "passed");
        expect(walked.length, `act ${from.run.act}`).toBeGreaterThan(0);
        for (const s of walked) expect(s.left?.says, `${s.id} on act ${from.run.act}`).toBe("Walked past, so it waits for you with the Doorman.");
      }
    });
  });
});

// The plan before each room (LN676, the Mac's browser check of the hosted build, 2026-12-20): with only one way on, the
// run walked into the next room without showing the plan, twice in Act 1, for core goes straight on to a stop that is
// the one way on (WORDS.md rule 8). On a map a stretch with one way on is fine (LN379, the owner: "Look at the Slay the
// Spire maps"), so the plan waits for the press (content/map.ts `waits: ["rooms"]`; core run/map.ts `waitsAt`): every
// room after the act's first is entered by the player's own press on the plan. Act 1 walked on the pack with each fight
describe("one way on", () => {
  /** A fight won as it stands: the core closes it as won, and its rewards follow. */
  function won(s: BeastState): BeastState {
    const t = cloneState(s as GameState);
    encSim({ game, state: t, log: createLog(false) }).enc.outcome = "victory";
    finishEncounter(encSim({ game, state: t, log: createLog(false) }));
    return t as BeastState;
  }

  type Moved = { readonly key: string; readonly from: string | null; readonly to: string | null };

  /** Act 1 from a seed: every step that left the room he stood in, and every run page with one way on. */
  function walk(seed: number): { readonly moved: readonly Moved[]; readonly oneWay: number } {
    let s = engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh);
    const moved: Moved[] = [];
    let oneWay = 0;
    for (let i = 0; i < 400 && s.screen.screen !== "over" && s.run.act === 1; i++) {
      if (s.screen.screen === "encounter") {
        s = won(s);
        continue;
      }
      const legal = engine.legal(engine.observe(s));
      const travels = legal.filter((l) => l.action.t === "travel");
      if (s.screen.screen === "board" && travels.length === 1 && legal.length === 1) oneWay++;
      // On the plan, its first way on; a Rest room sleeps; elsewhere the page's first choice.
      const pick = travels[0] ?? legal.find((l) => l.action.t === "offDuty" && l.action.what === "rest") ?? legal[0];
      if (pick === undefined) throw new Error(`seed ${seed}: nothing to press on ${s.screen.screen}`);
      const r = engine.step(s, pick.key as ActionKey);
      if (!r.ok) throw new Error(`seed ${seed}: ${pick.key} was refused`);
      const from = s.run.map?.at ?? null;
      const to = r.state.run.map?.at ?? null;
      if (r.state.run.act === 1 && to !== from) moved.push({ key: pick.key as string, from, to });
      s = r.state;
    }
    return { moved, oneWay };
  }

  describe("the plan before each room (LN676)", () => {
    const walks = [3, 11, 29].map(walk);

    it("enters every room after the act's first by his own press on the plan", () => {
      for (const w of walks) {
        expect(w.moved.length).toBeGreaterThan(8);
        for (const m of w.moved) expect(m, `${m.from} to ${m.to}`).toMatchObject({ key: `travel:${m.to}` });
      }
    });
  });
});

// From the room before it one sees what an Unknown is (content/map.ts `odd`; as asked, 2026-12-24): a room one hand long
// wears a shut eye on the plan and a fight the fight's cross, and each says so when pointed at; one further off is a question
// mark still. What the plan showed is what he walks into, and what it says of a sleeping room is true of every one.
describe("the room next door", () => {
  const ROOMS: ReadonlySet<string> = new Set(ONE_HAND.flat());

  /** A run on the plan, on each stop of its first act that an Unknown can be gone to from. */
  function besideOne(n: number): GameState[] {
    const s = newRun(game, { seed: seed(n), difficulty: "regular" });
    const stops = s.run.map!.stops;
    return stops.filter((a) => a.to.some((id) => stops.find((x) => x.id === id)!.kind === "odd")).map((a) => {
      const at = cloneState(s), map = at.run.map!;
      // The way here, back from where he stands.
      const way = [a];
      while (way[0]!.row > 0) way.unshift(stops.find((x) => x.to.includes(way[0]!.id))!);
      map.at = a.id;
      map.taken = way.map((x) => x.id);
      map.passed = stops.filter((x) => x.row <= a.row && !map.taken.includes(x.id)).map((x) => x.id);
      at.run.day = a.row + 2;
      at.screen = { screen: "board" };
      dealBeside(game, at.run);
      return at;
    });
  }
  const BOARDS = [1, 2, 3, 4].flatMap(besideOne);

  function page(s: GameState, w: number, h: number): string {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(s as Shape["state"]);
    const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
    if (!b.ok) throw new Error("no box");
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
  }

  /** A stop as it is drawn: its sign, and the words a pointer gets. */
  function drawn(markup: string, id: string): { readonly sign: string; readonly title: string; readonly line: string } {
    const from = markup.slice(markup.lastIndexOf("<", markup.indexOf(` data-stop="${id}"`))), tag = from.slice(0, from.indexOf(">"));
    const of = (attr: string): string => new RegExp(`${attr}="([^"]*)"`).exec(tag)?.[1]?.replaceAll("&#x27;", "'") ?? "";
    return { sign: /data-glyph="([^"]*)"/.exec(from)?.[1] ?? "", title: of("data-tip"), line: of("data-tip-line") };
  }

  describe("an Unknown, from the room before it", () => {
    it("wears a shut eye where everything sleeps and the fight's cross where it is a fight, on a desk and on a phone, and further off a question mark", () => {
      const seen = { asleep: 0, fight: 0, unknown: 0 };
      for (const [i, s] of BOARDS.entries())
        for (const [w, h] of [[1728, 934], [844, 390]] as const) {
          const markup = page(s, w, h), map = s.run.map!, next = new Set(nextStops(map).map((x) => x.id));
          for (const x of map.stops.filter((y) => y.kind === "odd" && y.row > stopAt(map)!.row)) {
            const d = drawn(markup, x.id), it = `board ${i}, ${x.id}, ${w} wide`, kase = map.dealt?.[x.id];
            if (!next.has(x.id)) {
              seen.unknown++;
              expect(d, it).toMatchObject({ sign: "unknown", title: "Unknown" });
              expect(d.line.toLowerCase(), it).toContain(unknownSays().toLowerCase());
              continue;
            }
            const asleep = ROOMS.has(kase!);
            seen[asleep ? "asleep" : "fight"]++;
            expect(d, it).toMatchObject(asleep ? { sign: "lids", title: ASLEEP_WORD } : { sign: "fight", title: "Fight" });
            expect(d.line, it).toContain(caseDef(game.content, kase!).name);
            expect(d.line.toLowerCase(), it).toContain(asleep ? ASLEEP_SAYS.toLowerCase() : "win a card on top of what your cage pays");
            // Told by a tip is another thing: nothing is pinned to the plan for one he only sees.
            expect(markup, it).not.toContain(`data-stop-told="${x.id}"`);
          }
        }
      for (const k of ["asleep", "fight", "unknown"] as const) expect(seen[k], k).toBeGreaterThan(3);
    });

    it("is the room he walks into", () => {
      for (const s of BOARDS)
        for (const l of legalActions(game, s)) {
          if (l.action.t !== "travel") continue;
          const kase = s.run.map!.dealt?.[l.action.stop], r = step(game, s, l.action, { events: false });
          if (kase === undefined) continue;
          if (!r.ok || r.state.screen.screen !== "encounter") throw new Error("no fight");
          expect(r.state.screen.enc.caseId).toBe(kase);
        }
    });
  });
});

// The order the game's pictures are fetched in behind the page (next.ts), on this tree's own finals: what the page
// draws next before what it draws later, the act the run stands in before another, and every final in the end.
describe("the next page", () => {
  const runOn = (act: number) => ({ run: { act, deck: [] }, screen: { view: "board" } }) as unknown as BeastObs;
  const at = (list: readonly (string | null)[], url: string | null): number => {
    expect(url).not.toBeNull();
    const i = list.indexOf(url);
    expect(i, String(url)).toBeGreaterThanOrEqual(0);
    return i;
  };

  describe("the pictures that come next", () => {
    it("before a run: the introduction, then the first room, then the act's close and its other rooms", () => {
      const list = nextPictures(null, true);
      const intro = INTRO.screens!.flatMap((s) => filesOf(art, s.picture));
      const order = intro.map((url) => at(list, url));
      expect(order).toEqual([...order].sort((a, b) => a - b));
      const close = at(list, filesOf(art, ART.close(1))[0]!);
      expect(order.at(-1)!).toBeLessThan(at(list, art.picture(ART.hall)));
      expect(at(list, art.picture(ART.hall))).toBeLessThan(close);
      expect(close).toBeLessThan(at(list, art.picture("bg/cells/laundry")));
    });

    it("in a later act: that act's place first, and no introduction before it", () => {
      const list = nextPictures(runOn(2), true);
      expect(list[0]).toBe(art.picture("bg/offices/filing"));
      expect(at(list, art.picture("bg/cells/laundry"))).toBeGreaterThan(0);
    });
  });
});
