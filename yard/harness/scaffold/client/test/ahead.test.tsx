// The run page shows what lies ahead in the act (BRIEF 5.27, the owner's golden rule; ask delve T7-map-gate-zero): on the
// lead board the template hands the board's view of the act ahead to its run layer (`RunLayer.ahead`, which the page's
// facts carry as `GamePageFacts.ahead`) and draws each day of it by name. Without it, `screen.map-shows-ahead` fails every
// run page that offers two ways on, on every game made from this template. From yard/:
//   node_modules/.bin/vitest run --config <the client's folder>/vitest.config.ts test/ahead.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { legalActions, newRun, observe, seed, step, wordsOf } from "../../../../packages/core/src/index.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { Model, Shape } from "../engine.tsx";
import client from "../index.tsx";
import { AheadRow, cellsOf, layerOf } from "../grid.tsx";

/** The first board of a run that offers two ways on or more, played by the greedy player. */
function boardWithWays(): GameState {
  const r0 = rand(1);
  let s = newRun(game, { seed: seed(70_001), difficulty: "regular" });
  for (let i = 0; i < 2000; i++) {
    const legal = legalActions(game, s);
    if (s.screen.screen === "board" && legal.filter((l) => l.action.t === "follow" || l.action.t === "walkBeat").length >= 2) return s;
    const r = step(game, s, greedyPolicy(r0, legal, s, game).action, { events: false });
    if (!r.ok) break;
    s = { ...r.state, run: { ...r.state.run, hp: r.state.run.maxHp } };
  }
  throw new Error("no board with two ways on");
}

describe("the run page's view of the act ahead", () => {
  it("hands the board's ahead to the run layer and draws each of its days by name", () => {
    const obs = observe(game, boardWithWays());
    const layer = layerOf({ obs, shown: null, dug: [], legal: [] } as unknown as Model);
    expect(layer.ahead?.days.map((d) => d.kind)).toContain("boss");
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(AheadRow, { ahead: layer.ahead! }))).replace(/<!-- -->/g, "");
    expect(layer.ahead!.days.length).toBeGreaterThan(0);
    for (const d of layer.ahead!.days) expect(html).toContain(`Day ${d.day}: ${d.name}`);
  });
});

describe("a way on the run page", () => {
  // The HU check, the frame fixture in a browser: once the scaffold's pack offered its elite beside a plain fight,
  // screen.harder-way failed the template's own run page: the elite's cell said "A hard fight" and nothing of the
  // game's word for an elite or what it pays. Every game made from the template would fail its slice's first gate on it.
  it("names the harder way by the game's word for it and says what each way pays, in its tooltip's title", () => {
    const s = boardWithWays();
    const o = observe(game, s);
    const legal = legalActions(game, s).map((l, i) => ({ key: `k${i}`, action: l.action }));
    let found: GameState | null = null;
    for (let i = 0, t = s; i < 2000 && found === null; i++) {
      const lg = legalActions(game, t);
      if (t.screen.screen === "board" && lg.some((l) => l.action.t === "follow" && game.content.leads[l.action.lead as keyof typeof game.content.leads]?.kind === "elite") && lg.filter((l) => l.action.t === "follow").length >= 2) found = t;
      else {
        const r = step(game, t, greedyPolicy(rand(2), lg, t, game).action, { events: false });
        if (!r.ok) break;
        t = { ...r.state, run: { ...r.state.run, hp: r.state.run.maxHp } };
      }
    }
    expect(legal.length).toBeGreaterThan(0);
    expect(o.screen.view).toBe("board");
    const at = found!;
    const cells = cellsOf(observe(game, at), legalActions(game, at).map((l, i) => ({ key: `k${i}`, action: l.action })) as never);
    const ways = cells.filter((c) => c.place.kind === "fight").map((c) => c.place.tip.title);
    const mark = wordsOf(game).eliteLead ?? "elite";
    expect(ways.filter((t) => t.includes(mark))).toHaveLength(1);
    for (const t of ways) expect(t).toMatch(/\d+ gold/);
  });
});
