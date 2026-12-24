// The run page shows what lies ahead in the act (BRIEF 5.27, the owner's golden rule; LN22). The template's test reads
// a run on the lead board; beast travels on the Site's plan, so this one reads the plan as `screen.map-shows-ahead`
// does: the run layer hands the run's map over as the engine shows it, and the page draws every stop and path ahead,
// each stop by its own kind with the kind's word in its tooltip, and each harder way with its pay in its tooltip's title
// (`screen.harder-way`). Without them the gate's map check fails every run page. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/ahead.test.tsx
// (T7 round 10, the pages unit, 2026-12-15: the template's lead-board test, read on the plan.)
// On each of the three acts (the unit run, G2, 2026-12-17): the same rule on Acts 2 and 3 (acts.ts `atAct`),
// the sheet's place and "n of 3" read from the game the run is on, Act 3's last stop the front gate with its page, and a
// mark at the gate for each hard room the run walked past, as many as the bar counts (story 6.1, 6.2).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, NEW_PROFILE, UNKNOWN_STOP, bossesOf, legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import type { DesignBox, GameShape, ShellState } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Still } from "../../../../packages/shell/src/cinema/use-still.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { aheadOf } from "../../../../packages/shell/gfx/page-reads.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { behindCount, lastCaseOf } from "../behind.ts";
import { atAct, endsOn, packRun, gameAt, gameOf } from "../acts.ts";
import { GATE_ACT, PlanAcross, bossOf, bossPage, layerOf, mapGlyphs, planOf, queueOf, sheetOf, sheetSvg, titleLines } from "../grid.tsx";
import { PastPlan, keepPlan, readPlan } from "../history.tsx";
import { phonePlanGeometry } from "../phone/pages.tsx";
import { READ } from "../skin.tsx";
import type { BeastObs, BeastState, Model, Shape } from "../shape.tsx";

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
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box as DesignBox })));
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

  it("hands the run's map to the run layer as the engine shows it: its stops, kinds, rows, paths and where he stands", () => {
    const map = o.run.map!;
    expect(layer.map).toBeDefined();
    type Plan = { readonly at: unknown; readonly paths: readonly unknown[]; readonly kinds: unknown; readonly stops: readonly { readonly id: unknown; readonly kind: unknown; readonly row?: unknown; readonly col?: unknown; readonly been?: unknown }[] };
    const shape = (m: Plan) => ({ at: m.at, paths: m.paths, kinds: m.kinds, stops: m.stops.map((s) => ({ id: s.id, kind: s.kind, row: s.row, col: s.col, been: s.been })) });
    expect(shape(layer.map!)).toEqual(shape(map));
  });

  it("has the map's button pressed on the map itself, where it opens nothing, and free on the page he goes to", () => {
    // Regression (the player of whole runs, 2026-12-22): pressed on the map it laid a second, smaller map beside it.
    const g = gameOf(state);
    const on = step(g, state, legalActions(g, state).find((l) => l.action.t === "travel")!.action, { events: false });
    if (!on.ok) throw new Error("no way on");
    const pressed = (s: GameState) => tagsWith(renderPage(s, 1440, 900), "data-control", "map").map((t) => attrOf(t, "aria-pressed"));
    expect(pressed(state)).toEqual(["true"]);
    expect(pressed(on.state)).toEqual([null]);
  });

  it("draws every stop and path ahead at every size, each stop as its own kind with its kind's word in its tooltip", () => {
    const map = layer.map!;
    const ahead = aheadOf(map);
    expect(ahead.stops.length).toBeGreaterThan(5);
    for (const [w, h] of [[1024, 768], [1440, 900], [1920, 1080]] as const) {
      const markup = renderPage(state, w, h);
      for (const id of ahead.stops) {
        const kind = map.stops.find((s) => s.id === id)!.kind;
        const drawn = tagsWith(markup, "data-stop", id);
        expect(drawn.length, `${id} at ${w}x${h}`).toBeGreaterThan(0);
        expect(drawn.map((t) => attrOf(t, "data-stop-kind")), id).toContain(kind);
        const word = map.kinds[kind] ?? kind;
        expect(drawn.some((t) => (attrOf(t, "data-tip") ?? "").includes(word) || (attrOf(t, "aria-label") ?? "").includes(word)), `${id} says ${word}`).toBe(true);
      }
      for (const [a, b] of ahead.paths) expect(tagsWith(markup, "data-path", `${a}>${b}`).length, `${a}>${b} at ${w}x${h}`).toBe(1);
    }
  });

  it("names each harder way's pay on its choice, in its tooltip's title, before it is taken (B5.24-harder-shown)", () => {
    const map = layer.map!;
    const hard = map.stops.filter((s) => s.kind === "hard" && s.been === undefined);
    expect(hard.length).toBeGreaterThan(0);
    const markup = renderPage(state, 1440, 900);
    for (const s of hard) {
      const titles = tagsWith(markup, "data-stop", s.id).map((t) => attrOf(t, "data-tip"));
      expect(titles, s.id).toContain(`${map.kinds["hard"]}: ${s.name}, pays a trophy`);
    }
    // A plain fight's title is its kind's word alone: the pay that marks a harder way is the harder way's.
    const plain = map.stops.find((s) => s.kind === "fight" && s.been === undefined)!;
    expect(tagsWith(markup, "data-stop", plain.id).map((t) => attrOf(t, "data-tip"))).toContain(map.kinds["fight"]);
  });
});

/** The run layer of a page on `state`, as the views read it. */
const layerAt = (state: GameState) => {
  const o = obsOf(state);
  return layerOf({ obs: o, shown: o, view: null, legal: o.legal.map((l) => ({ key: l.key, action: l.action })), aim: null, rest: null, scene: 0, shell: {} as ShellState } as unknown as Model);
};

/** The plan's sheet as the page draws it: its picture's SVG, and the attributes on it. */
function sheetIn(markup: string): { readonly svg: string; readonly tag: string } {
  const tag = [...markup.matchAll(/<img\b[^>]*data-plan-sheet="[^"]*"[^>]*>/g)].map((m) => m[0])[0]!;
  return { tag, svg: decodeURIComponent(/src="data:image\/svg\+xml;charset=utf-8,([^"]*)"/.exec(tag)![1]!.replaceAll("&amp;", "&")) };
}

/** The glyph a stop is drawn with on the page: the first glyph inside its element. */
const glyphOf = (markup: string, id: string): string | null => {
  const at = markup.indexOf(` data-stop="${id}"`);
  return at < 0 ? null : (/data-glyph="([^"]*)"/.exec(markup.slice(at))?.[1] ?? null);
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
        const word = map.kinds[kind] ?? kind;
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
      const plans = { desk: renderPage(board, 1728, 934), phone: renderToStaticMarkup(createElement(StoreContext.Provider, { value: bareStore() }, createElement(PlanAcross, { map, open: {}, box, geometry: phonePlanGeometry(12, box), act, game: g }))) };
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

  // Regression (the unit run, G2, 2026-12-17): the sheet named its place from a list of its own and counted the pack's
  // acts, so Act 2 read "SHEET 2 OF 1".
  it("titles each act's sheet with its place and its sheet of the run's three, by the art key of its plan", () => {
    for (const board of boards) {
      const act = board.run.act;
      const { svg, tag } = sheetIn(renderPage(board, 1024, 768));
      const place = gameOf(board).content.acts.find((a) => a.act === act)!.name.toUpperCase();
      expect(svg, `act ${act}`).toContain(`>${place}</text>`);
      expect(svg, `act ${act}`).toContain(`>SHEET ${act} OF 3</text>`);
      expect(attrOf(tag, "data-plan-sheet")).toBe(`map/act${act}`);
    }
  });

  // A4 r3 (2026-12-21, LN696): the page by the gate named SCP-3125 by its number; the Doorman is Act 3's boss now.
  it("draws Act 3's last stop as the front gate, with the Doorman's page pinned beside it", () => {
    const [, , three] = boards.map((b) => ({ b, map: layerAt(b).map!, markup: renderPage(b, 1024, 768) }));
    const gate = three!.map.stops.find((s) => s.kind === LAST_STOP)!;
    expect(glyphOf(three!.markup, gate.id)).toBe("gate");
    expect(attrOf(sheetIn(three!.markup).tag, "data-boss-page")).toBe("The Doorman");
    expect(sheetIn(three!.markup).svg).toContain(">DOORMAN</text>");
    expect(mapGlyphs(gameOf(three!.b), GATE_ACT)[LAST_STOP]).toBe("gate");
  });

  // Regression (the G2 verifier, 2026-12-17): only Act 3 pinned a page by its last stop; the stairs of Acts 1 and 2 had
  // none, where the plan's line asks for "the boss's page pinned by the stair at the top" (screens.json "Map"; story
  // synthesis 6.1).
  it("pins the boss's page beside every act's last stop, its name over its drawing, on the run page and on a past plan", () => {
    const want = ["The Grey Man", "O-5", "The Doorman"];
    for (const [i, board] of boards.entries()) {
      const act = board.run.act;
      const map = layerAt(board).map!;
      expect(glyphOf(renderPage(board, 1024, 768), map.stops.find((s) => s.kind === LAST_STOP)!.id), `act ${act}`).toBe(act === GATE_ACT ? "gate" : "boss");
      for (const [w, h] of [[1024, 768], [1440, 900]] as const) {
        const { svg, tag } = sheetIn(renderPage(board, w, h));
        expect(attrOf(tag, "data-boss-page"), `act ${act} at ${w}`).toBe(want[i]);
        const page = svg.slice(svg.indexOf("data-boss-page"));
        expect(page, `act ${act} at ${w}`).toMatch(/^data-boss-page=""/);
        // Its title, a line or two of whole words, and the boss's drawing under it.
        for (const line of titleLines(want[i]!)) expect(page, `act ${act} at ${w}`).toContain(`>${line.toUpperCase()}</text>`);
        expect(page.indexOf("<svg "), `act ${act} at ${w}`).toBeGreaterThan(0);
        expect(page.indexOf("<svg "), `act ${act} at ${w}`).toBeLessThan(page.indexOf("</g>"));
      }
      expect(bossOf(gameOf(board), lastCaseOf(gameOf(board), obsOf(board)))?.name, `act ${act}`).toBe(want[i]);
      // The same sheet, as a past video keeps it (history.tsx PastPlan).
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      const past = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(PastPlan, { plan: { act, map: planOf(obsOf(board))! }, result: "won", last: false, w: 360, h: 300, game: gameOf(board) })));
      expect(/data-boss-page="([^"]*)"/.exec(past)?.[1], `past act ${act}`).toBe(want[i]);
    }
    expect(titleLines("The Grey Man")).toEqual(["The", "Grey Man"]);
    expect(titleLines("SCP-3125")).toEqual(["SCP-3125"]);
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
      expect(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(PastPlan, { plan: kept, result: "lost", last: true, w: 360, h: 440 })))).toContain(`data-boss-page="${name}"`);
      const phone = renderPage(s, 844, 390);
      expect(tagsWith(phone, "data-boss-spot", "").map((t) => attrOf(t, "aria-label"))).toEqual([`Boss: ${name}`]);
      for (const x of other) for (const page of [markup, phone]) expect(page, x).not.toContain(x);
      for (const act of ([2, 3] as const).filter((x) => x > own)) for (const x of [name, ...other]) for (const [w, h] of [[1024, 768], [844, 390]] as const) expect(renderPage(atAct(s, act), w, h), `${x} on act ${act} at ${w}`).not.toContain(x);
    }
  });

  // Regression (seen on the pages, 2026-12-22): the page by the stair kept the plain shape that stands in for a figure
  // after the boss was drawn as one.
  it("puts the boss's own figure on its page once its picture is drawn, and nothing in its place while it is on its way", () => {
    const board = boards[1]!;
    const g = gameOf(board);
    const map = layerAt(board).map!;
    const sheet = sheetOf(map, 700, 800, g);
    const room = sheet.rooms.get(map.stops.find((s) => s.kind === LAST_STOP)!.id)!;
    const drawn = (still: Still): string => {
      const svg = sheetSvg(sheet, 2, g, { ...bossPage(g, lastCaseOf(g, obsOf(board)), room), still });
      return svg.slice(svg.indexOf("data-boss-page"));
    };
    const url = "data:image/png;base64,AAAA";
    expect(drawn({ url })).toContain(`href="${url}"`);
    expect(drawn({ url })).not.toContain("<svg ");
    expect(drawn("waiting")).not.toMatch(/<svg |<image /);
    expect(drawn("none")).toContain("<svg ");
  });

  // Regression (G2 r1 p1, the looker-screen, 2026-12-17): "THE COUNTING MAN" on the page by the stair stood about 5 px
  // tall at 1024 and 1280 by 720, and the stop's tooltip said "Boss" and not who.
  it("letters the boss's page at a size a player reads, and names the boss on the last stop's tooltip", () => {
    const want = ["The Grey Man", "O-5", "The Doorman"];
    for (const [i, board] of boards.entries()) {
      const map = layerAt(board).map!;
      const last = map.stops.find((s) => s.kind === LAST_STOP)!;
      for (const [w, h, least] of [[1024, 768, 9], [1280, 720, 9], [1728, 934, READ]] as const) {
        const markup = renderPage(board, w, h);
        const { svg } = sheetIn(markup);
        const page = svg.slice(svg.indexOf("data-boss-page"));
        const sizes = [...page.slice(0, page.indexOf("</g>")).matchAll(/<text[^>]*font-size="(\d+(?:\.\d+)?)"/g)].map((m) => Number(m[1]));
        expect(sizes.length, `act ${i + 1} at ${w}`).toBeGreaterThan(0);
        expect(Math.min(...sizes), `act ${i + 1} at ${w}`).toBeGreaterThanOrEqual(least);
        const tag = new RegExp(`<[^>]*data-stop="${last.id}"[^>]*>`).exec(markup)?.[0] ?? "";
        expect(tag, `act ${i + 1} at ${w}`).toContain(want[i]!);
      }
    }
  });

  it("stands one mark at the gate for each hard room the run walked past, as many as the bar counts", () => {
    for (const walked of [0, 1, 4]) {
      const board = walked === 2 ? boards[2] : boardWithWays(atAct(start, 3, walked));
      const o = obsOf(board);
      const gate = planOf(o)!.stops.find((s) => s.kind === LAST_STOP)!;
      expect(gate.waits?.n ?? 0, `${walked} walked past`).toBe(walked);
      expect(behindCount(gameAt(o), o) ?? 0, `${walked} walked past`).toBe(walked);
      const markup = renderPage(board, 1024, 768);
      const marks = tagsWith(markup, "data-stop-mark", "waits");
      expect(marks.length, `${walked} walked past`).toBe(walked === 0 ? 0 : 1);
      if (walked === 0) continue;
      expect(attrOf(marks[0]!, "data-mark-n")).toBe(String(walked));
      expect(attrOf(marks[0]!, "data-mark-of")).toBe(gate.id);
      const queue = markup.slice(markup.indexOf(marks[0]!));
      expect([...queue.slice(0, queue.indexOf("</span></span>") + 14).matchAll(/data-queued=""/g)].length, `${walked} walked past`).toBe(walked);
    }
  });

  it("queues the marks that stand beside the room, and counts the rest on the last place", () => {
    expect(queueOf(3, 16, 200)).toEqual({ drawn: 3, more: 0 });
    // 16 px marks 2 px apart: 4 stand in 70 px, so 6 draw 3 and a count of 3.
    expect(queueOf(6, 16, 70)).toEqual({ drawn: 3, more: 3 });
    expect(queueOf(5, 16, 10)).toEqual({ drawn: 1, more: 4 });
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
