// The run page shows what lies ahead in the act (BRIEF 5.27, the owner's golden rule; LN22). The template's test reads
// a run on the lead board; beast travels on the Site's plan, so this one reads the plan as `screen.map-shows-ahead`
// does: the run layer hands the run's map over as the engine shows it, and the page draws every stop and path ahead,
// each stop by its own kind with the kind's word in its tooltip, and each harder way with its pay in its tooltip's title
// (`screen.harder-way`). Without them the gate's map check fails every run page. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/ahead.test.tsx
// (T7 round 10, the pages unit, 2026-12-15: the template's lead-board test, read on the plan.)
// On each of the three acts (the unit run, G2, 2026-12-17): the same rule on the fixture's Acts 2 and 3 (fixtures.ts),
// the sheet's place and "n of 3" read from the game the run is on, Act 3's last stop the front gate with its page, and a
// mark at the gate for each hard room the run walked past, as many as the bar counts (story 6.1, 6.2).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, NEW_PROFILE, legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import type { DesignBox, GameShape, ShellState } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { aheadOf } from "../../../../harness/checks/screen/map-shows-ahead.check.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { behindCount } from "../behind.ts";
import { atAct, fixtureRun, gameAt, gameOf } from "../fixtures.ts";
import { GATE_ACT, gateNumber, layerOf, mapGlyphs, planOf, queueOf } from "../grid.tsx";
import type { BeastObs, BeastState, Model, Shape } from "../shape.tsx";

const unescape = (s: string): string => s.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");

/**
 * The first board of a run that offers two ways on or more (and meets `also`), played by the greedy player at full health
 * from `from` (a new run of the pack's, by default), against the game the state is on (fixtures.ts `gameOf`).
 */
function boardWithWays(from?: GameState, also: (s: GameState) => boolean = () => true): GameState {
  const r0 = rand(1);
  let s = from ?? newRun(game, { seed: seed(70_001), difficulty: "regular", profile: NEW_PROFILE });
  for (let i = 0; i < 2000; i++) {
    const g = gameOf(s);
    const legal = legalActions(g, s);
    if (s.screen.screen === "board" && legal.filter((l) => l.action.t === "travel").length >= 2 && also(s)) return s;
    const r = step(g, s, greedyPolicy(r0, legal, s, g).action, { events: false });
    if (!r.ok) break;
    s = { ...r.state, run: { ...r.state.run, hp: r.state.run.maxHp } };
  }
  throw new Error("no board with two ways on");
}

const obsOf = (s: GameState): BeastObs => ({ ...observe(gameOf(s), s), turn: null, block: [], inCells: 0, wonLast: null, owed: [], fallen: [] });

function renderPage(state: GameState, w: number, h: number): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  // The scenes the run plays now drawn through, so the plan itself is the page.
  const bare = JSON.parse(JSON.stringify(state)) as GameState;
  if (bare.run.map !== undefined) delete (bare.run.map as { scenes?: unknown }).scenes;
  store.loadFixture(bare as BeastState);
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box as DesignBox })));
}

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
      expect(titles, s.id).toContain(`${map.kinds["hard"]}: pays a trophy`);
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

describe("the plan on each of the three acts (the fixture)", () => {
  const start = fixtureRun({ seed: 70_001, difficulty: "regular", variant: null });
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
      for (const s of map.stops.filter((x) => x.kind === "hard" && x.been === undefined)) expect(tagsWith(markup, "data-stop", s.id).map((t) => attrOf(t, "data-tip")), s.id).toContain(`${map.kinds["hard"]}: pays a trophy`);
    }
  });

  // Regression (the unit run, G2, 2026-12-17): the sheet named its place from a list of its own and counted the pack's
  // acts, so the fixture's Act 2 read "SHEET 2 OF 1".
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

  it("draws Act 3's last stop as the front gate, with the page pinned beside it that has a number where its name should be", () => {
    const [one, two, three] = boards.map((b) => ({ b, map: layerAt(b).map!, markup: renderPage(b, 1024, 768) }));
    const gate = three!.map.stops.find((s) => s.kind === LAST_STOP)!;
    expect(glyphOf(three!.markup, gate.id)).toBe("gate");
    expect(gateNumber(gameOf(three!.b), GATE_ACT)).toBe("SCP-3125");
    expect(attrOf(sheetIn(three!.markup).tag, "data-gate-page")).toBe("SCP-3125");
    expect(sheetIn(three!.markup).svg).toContain(">SCP-3125</text>");
    // The stairs of Acts 1 and 2 are the boss's mark, with no page at them.
    for (const x of [one!, two!]) {
      expect(glyphOf(x.markup, x.map.stops.find((s) => s.kind === LAST_STOP)!.id)).toBe("boss");
      expect(attrOf(sheetIn(x.markup).tag, "data-gate-page")).toBeNull();
    }
    expect(mapGlyphs(gameOf(three!.b), GATE_ACT)[LAST_STOP]).toBe("gate");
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
      for (const s of walked) expect(s.left?.says, `${s.id} on act ${from.run.act}`).toBe("Walked past. It waits at the Front Gate.");
    }
  });
});
