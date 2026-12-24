// The run page shows the slope ahead (BRIEF 5.27, the owner's golden rule; `screen.map-shows-ahead`, `screen.harder-way`):
// the run layer hands the act's whole map to the page, each stop open now by the legal action that goes there, and the
// page draws every stop with its kind's word and every path between them, and says a harder fight's pay in its tooltip
// before it is chosen. The template's lead board and its days ahead are gone: Pelagic travels on a map alone. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/ahead.test.tsx

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { actionKey, legalActions, observe } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Send, ShellState } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { render, tagsWith, testStore } from "../../../../packages/shell/test/helpers.ts";
import { game } from "../../content/index.ts";
import { layerOf } from "../grid.tsx";
import type { Model, Shape } from "../shape.tsx";
import { gangOf } from "../turn.tsx";
import { viewsOf } from "../views.tsx";
import { walk } from "./runs.ts";

const r = boxOf({ w: 1440, h: 900 }, ["desk", "phone"]);
if (!r.ok) throw new Error("no desk box");
const DESK: DesignBox = r.box;

function modelOf(s: GameState): Model {
  const o = observe(game, s);
  return {
    obs: { ...o, turn: null, plan: null, gang: gangOf(o), deck: null, ways: {}, unknown: null, unknownsMet: {}, won: null, foot: "boss-1", beatBy: null, away: false, hunts: 0, undoable: [] },
    shown: null,
    view: null,
    legal: legalActions(game, s).map((l) => ({ key: actionKey(l.action) as string as ActionKey, action: { t: "pack", action: l.action } as const })),
    local: { hand: null, arms: [], laid: 0, act: null, pick: null, scene: null, removal: false, kept: null, went: null, asked: [], asks: null, stirs: null },
    shell: { drawer: null, settings: { motion: "system" } } as unknown as ShellState,
  };
}

/** The boards of one run that offer two ways on or more. */
const boards = (n: number): Model[] =>
  [...walk(n)].filter((s) => s.screen.screen === "board" && legalActions(game, s).filter((l) => l.action.t === "travel").length >= 2).map(modelOf);

const BOARDS = boards(7);
const runPage = (m: Model): string => render(testStore().store, createElement(BoxContext.Provider, { value: DESK }, createElement(viewsOf(null).run, { model: m, box: DESK, send: (() => undefined) as Send<Shape> })));
const travelKeys = (m: Model): string[] => m.legal.flatMap((l) => (l.action.t === "pack" && l.action.action.t === "travel" ? [l.key] : [])).sort();

describe("the run layer on the slope", () => {
  it("hands the act's whole map to the page, and each stop open now by the action that goes there", () => {
    expect(BOARDS.length).toBeGreaterThan(0);
    for (const m of BOARDS) {
      const map = m.obs!.run.map!;
      const layer = layerOf(m);
      expect(layer.map?.stops.map((s) => s.id)).toEqual(map.stops.map((s) => s.id));
      expect(layer.map?.paths).toEqual(map.paths);
      expect(layer.open.map((p) => p.key).sort()).toEqual(travelKeys(m));
      expect(layer.open.map((p) => p.place.id).sort()).toEqual([...map.next].sort());
      expect(layer.passed.map((p) => p.id)).toEqual(map.stops.filter((s) => s.been === "taken").map((s) => s.id));
    }
  });
});

describe("the slope's page", () => {
  it("draws every stop with its kind's word, and every path between them", () => {
    for (const m of [BOARDS[0]!, BOARDS[BOARDS.length - 1]!]) {
      const map = layerOf(m).map!;
      const html = runPage(m);
      for (const s of map.stops) {
        const [tag] = tagsWith(html, { "data-stop": s.id });
        expect(tag, s.id).toBeDefined();
        const word = map.kinds[s.kind] ?? s.kind;
        expect(`${/aria-label="([^"]*)"/.exec(tag!)?.[1] ?? ""} ${/data-tip="([^"]*)"/.exec(tag!)?.[1] ?? ""}`).toContain(word);
      }
      for (const [a, b] of map.paths) expect(tagsWith(html, { "data-path": `${a}&gt;${b}` })).toHaveLength(1);
      // Each stop open now is drawn as the control that goes there (a press sends its legal action: RunMap's ActionButton).
      for (const p of layerOf(m).open) expect(tagsWith(html, { "data-control": `stop-${p.place.id}`, "data-stop-been": "next" })).toHaveLength(1);
    }
  });

  it("names a harder fight by the content's word for it and says what it pays, before it is chosen", () => {
    const kinds = game.content.map!.kinds;
    const harder = Object.entries(kinds).flatMap(([k, d]) => (d.does.does === "fight" && d.does.tier === "elite" ? [k] : []));
    expect(harder.length).toBeGreaterThan(0);
    const open = (b: Model): boolean => b.obs!.run.map!.stops.some((s) => harder.includes(s.kind) && b.obs!.run.map!.next.includes(s.id));
    // The first run that comes to one: which run does changes with the cards of the pack.
    let m = BOARDS.find(open);
    for (let n = 1; m === undefined && n <= 6; n++) m = boards(n).find(open);
    if (m === undefined) throw new Error("no run comes to a harder fight");
    expect(m).toBeDefined();
    const map = layerOf(m).map!;
    const html = runPage(m);
    for (const s of map.stops.filter((x) => map.next?.includes(x.id))) {
      const tip = /data-tip="([^"]*)"/.exec(tagsWith(html, { "data-stop": s.id })[0]!)![1]!;
      if (harder.includes(s.kind)) {
        expect(tip.startsWith(map.kinds[s.kind]!)).toBe(true);
        if ((s.pays?.gold ?? 0) > 0) expect(tip).toContain(String(s.pays!.gold));
      } else for (const k of harder) expect(tip.startsWith(map.kinds[k]!)).toBe(false);
    }
  });
});
