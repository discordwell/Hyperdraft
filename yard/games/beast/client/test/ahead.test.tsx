// The run page shows what lies ahead in the act (BRIEF 5.27, the owner's golden rule; LN22). The template's test reads
// a run on the lead board; beast travels on the Site's plan, so this one reads the plan as `screen.map-shows-ahead`
// does: the run layer hands the run's map over as the engine shows it, and the page draws every stop and path ahead,
// each stop by its own kind with the kind's word in its tooltip, and each harder way with its pay in its tooltip's title
// (`screen.harder-way`). Without them the gate's map check fails every run page. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/ahead.test.tsx
// (T7 round 10, the pages unit, 2026-12-15: the template's lead-board test, read on the plan.)

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, gameForRun, legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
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
import { layerOf } from "../grid.tsx";
import type { BeastObs, BeastState, Model, Shape } from "../shape.tsx";

const unescape = (s: string): string => s.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");

/** The first board of a run that offers two ways on or more, played by the greedy player at full health. */
function boardWithWays(): GameState {
  const r0 = rand(1);
  let s = newRun(game, { seed: seed(70_001), difficulty: "regular", profile: NEW_PROFILE });
  for (let i = 0; i < 2000; i++) {
    const g = gameForRun(game, s.run);
    const legal = legalActions(g, s);
    if (s.screen.screen === "board" && legal.filter((l) => l.action.t === "travel").length >= 2) return s;
    const r = step(g, s, greedyPolicy(r0, legal, s, g).action, { events: false });
    if (!r.ok) break;
    s = { ...r.state, run: { ...r.state.run, hp: r.state.run.maxHp } };
  }
  throw new Error("no board with two ways on");
}

const obsOf = (s: GameState): BeastObs => ({ ...observe(gameForRun(game, s.run), s), turn: null, block: [], inCells: 0, wonLast: null, owed: [], fallen: [] });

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
