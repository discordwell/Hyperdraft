// The slope is drawn while she is still at a stop (client/slope.tsx `useSlopeReady`): every picture the page then turns to
// is one of those that were read and kept, or the browser reads it in the turn (2026-12-23: 150 ms and more in one frame).

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { actionKey, legalActions, observe, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Send, ShellState } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { render, testStore } from "../../../../packages/shell/test/helpers.ts";
import { game } from "../../content/index.ts";
import { STOP } from "../../content/keys.ts";
import { DRAWINGS } from "../later.tsx";
import { slopeAhead } from "../pages.tsx";
import type { Model, Shape } from "../shape.tsx";
import { partsAhead } from "../slope.tsx";
import { gangOf } from "../turn.tsx";
import { views } from "../views.tsx";
import { come } from "./stood.ts";
import { wonAt } from "./won.ts";

function modelOf(s: GameState): Model {
  const o = observe(game, s);
  return {
    obs: { ...o, turn: null, plan: null, gang: gangOf(o), deck: null, ways: {}, unknown: null, unknownsMet: {}, won: null, foot: "boss-1", beatBy: null, away: false, hunts: 0, undoable: [] },
    shown: null,
    view: null,
    legal: legalActions(game, s).map((l) => ({ key: actionKey(l.action) as string as ActionKey, action: { t: "pack", action: l.action } as const })),
    local: { hand: null, arms: [], laid: 0, act: null, pick: null, scene: null, removal: false, kept: null, went: null, asked: [], asks: null, stirs: null },
    shell: { drawer: null, settings: { motion: "lively" } } as unknown as ShellState,
  };
}
const boxAt = (w: number, h: number): DesignBox => {
  const r = boxOf({ w, h }, ["desk", "phone"]);
  if (!r.ok) throw new Error(`no box at ${w} by ${h}`);
  return r.box;
};
const send = (() => undefined) as Send<Shape>;
const slopeOf = (m: Model, box: DesignBox): string => {
  const page = render(testStore().store, createElement(BoxContext.Provider, { value: box }, createElement(views.run, { model: m, box, send })));
  return page.slice(page.indexOf('data-region="slope"'));
};
/** On from a stop by the first thing done there that ends on the slope. */
function on(s: GameState): GameState {
  for (const l of legalActions(game, s)) {
    const r = step(game, s, l.action);
    if (r.ok && r.state.screen.screen === "board" && legalActions(game, r.state).some((x) => x.action.t === "travel")) return r.state;
  }
  throw new Error("no way on");
}

describe("the slope she goes back to", () => {
  it.each([["a den", () => come(STOP.rest)], ["the cleaners", () => come(STOP.shop)], ["a treasure", () => come(STOP.treasure)], ["a hunt won", () => wonAt("a1-first-fangs")]] as const)("from %s has every one of its pictures made ahead, at a desk and on a phone", (_, at) => {
    const s = at(), it_ = DRAWINGS.now().it!;
    for (const box of [boxAt(1728, 934), boxAt(844, 390)]) {
      const { all, her } = partsAhead(it_, slopeAhead({ model: modelOf(s), box })!);
      const made = new Set([...all, ...her].flatMap(([, pictures]) => pictures()));
      const seen = [...slopeOf(modelOf(on(s)), box).matchAll(/<img [^>]*?src="([^"]+)"/g)].map((m) => m[1]!.replaceAll("&amp;", "&").replaceAll("&#x27;", "'"));
      expect(seen.length).toBeGreaterThan(40);
      expect(seen.filter((src) => !made.has(src)).map((src) => decodeURIComponent(src).slice(0, 200))).toEqual([]);
    }
  });
});
