// A rest is seen (the class of ask beast T7-rest-seen, where a rest went straight on into the next fight and the page
// opened on it with no word of the rest). In Pelagic the Rest is a stop of the slope: while it is chosen at, the page
// is the Rest's; after the rest the run is back on the slope's page, waiting for a way on, and its bar shows the health
// the rest gave. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/rest-seen.test.tsx

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { actionKey, legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import type { ActionKey, DesignBox, Send, ShellState } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { render, testStore } from "../../../../packages/shell/test/helpers.ts";
import { game } from "../../content/index.ts";
import { RunBar } from "../bar.tsx";
import type { Model, Shape } from "../shape.tsx";
import { VALUE } from "../shape.tsx";
import { gangOf } from "../turn.tsx";
import { route } from "../views.tsx";

const r = boxOf({ w: 1440, h: 900 }, ["desk", "phone"]);
if (!r.ok) throw new Error("no desk box");
const DESK: DesignBox = r.box;

function modelOf(s: GameState): Model {
  const o = observe(game, s);
  return {
    obs: { ...o, turn: null, gang: gangOf(o), scry: null },
    shown: null,
    view: null,
    legal: legalActions(game, s).map((l) => ({ key: actionKey(l.action) as string as ActionKey, action: { t: "pack", action: l.action } as const })),
    local: { aim: null, scene: 0, removal: false, kept: null },
    shell: { drawer: null } as unknown as ShellState,
  };
}

/** The first state of a run, played by the greedy player and healed after each step, where a rest is offered. */
function atRest(n: number): GameState {
  const r0 = rand(1);
  let s = newRun(game, { seed: seed(n), difficulty: "regular" });
  for (let i = 0; i < 6000 && s.screen.screen !== "over"; i++) {
    const legal = legalActions(game, s);
    if (legal.some((l) => actionKey(l.action) === "offDuty:rest")) return s;
    const next = step(game, s, greedyPolicy(r0, legal, s, game).action, { events: false });
    if (!next.ok) break;
    s = { ...next.state, run: { ...next.state.run, hp: next.state.run.maxHp } };
  }
  throw new Error("no rest on this run");
}

const hpShown = (m: Model): string | undefined => {
  const html = render(testStore().store, createElement(BoxContext.Provider, { value: DESK }, createElement(RunBar, { m, box: DESK, send: (() => undefined) as Send<Shape> })));
  return new RegExp(`data-value-of="${VALUE.hp}"[^>]*>([^<]*)<`).exec(html)?.[1];
};

describe("a rest at the Rest", () => {
  it("is the Rest's page while chosen at, then the slope's, waiting for a way on, its bar showing the health the rest gave", () => {
    const found = atRest(7);
    const before: GameState = { ...found, run: { ...found.run, hp: Math.floor(found.run.maxHp / 2) } };
    expect(route(modelOf(before))).toEqual({ view: "rest" });
    const rest = legalActions(game, before).find((l) => actionKey(l.action) === "offDuty:rest")!;
    const after = step(game, before, rest.action, { events: false });
    expect(after.ok).toBe(true);
    if (!after.ok) return;
    const m = modelOf(after.state);
    const o = m.obs!;
    expect(o.run.hp).toBeGreaterThan(before.run.hp);
    expect(route(m)).toEqual({ view: "run" });
    expect(m.legal.some((l) => l.action.t === "pack" && l.action.action.t === "travel")).toBe(true);
    expect(hpShown(m)).toBe(`${o.run.hp}/${o.run.maxHp}`);
  });
});
