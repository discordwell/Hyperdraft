
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { atLine, sweep } from "../../../../packages/shell/node/sweep.tsx";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";
import { pilesOf } from "../pages/deck.tsx";
import { fight, play } from "../../test/table.ts";

const out = sweep(client, game);

describe("this client's pages, every card kind in every place", () => {
  it("reaches the game's pages from its pack", () => {
    expect(out.blind).toBeNull();
    expect(out.pages).toBeGreaterThan(0);
  });

  it("draws every card in hand, laid and offered: no page throws, is blank or leaves the card out", () => {
    expect(out.renders.map((f) => `${atLine(f)}: ${f.fault}: ${f.message}`)).toEqual([]);
  });

  it("says only what the engine's step does: each claim it draws is held to the step it names", () => {
    expect(out.says.map((f) => `${atLine(f)}: ${f.message}`)).toEqual([]);
    expect(out.claims.read).toBeGreaterThan(0);
  });
});

describe("a deck laid out in piles", () => {
  it("counts the copies of a card in one place, an upgraded one apart, and loses none", () => {
    const run = newRun(game, { seed: seed(1), difficulty: "hard" });
    const deck = observe(game, run).run.deck;
    const [first, ...rest] = deck;
    const piles = pilesOf([{ ...first!, tier: 1, text: "Better." }, ...rest]);
    expect(piles.length).toBeLessThan(deck.length);
    expect(piles.flatMap((p) => p.uids).sort()).toEqual(deck.map((c) => c.uid).sort());
    expect(piles.find((p) => p.card.text === "Better.")?.uids).toEqual([first!.uid]);
  });

  // In a fight the bar counted Fireflies and Shadows among "every card you own" (2026-12-22).
  it("holds no card that this fight made", () => {
    const before = fight(["openjar", "wisp", "fold", "fold", "fold", "fold"]), after = play(before, "play:1", "play:2");
    expect(client.engine.observe(after).run.deck.length).toBeGreaterThan(6);
    expect(client.engine.observe(after).owned.map((c) => c.uid)).toEqual(client.engine.observe(before).run.deck.map((c) => c.uid));
  });
});

/** A fight a card away from being won, that leaves two things to choose one after the other, and that card. */
function almostWon(): readonly [GameState, ActionKey] {
  const { engine } = client, view = (s: GameState) => engine.observe(s).screen.view;
  for (let n = 1; n < 40; n++) {
    let state = newRun(game, { seed: seed(n), difficulty: "regular" });
    for (let i = 0; i < 400; i++) {
      const keys = engine.legal(engine.observe(state)).map((l) => l.key), key = keys.find((k) => /^play:\d+:e/.test(k)) ?? keys.find((k) => /^(takeRelic|takeCard|travel|play)/.test(k)) ?? keys[0];
      const next = key === undefined ? null : engine.step(state, key);
      if (next === null || !next.ok) break;
      if (view(state) !== "reward" && view(next.state) === "reward" && engine.legal(engine.observe(next.state)).some((l) => /^takeRelic/.test(l.key))) return [state, key!];
      state = next.state;
    }
  }
  throw new Error("no start leads there");
}

// Regression (a film of a boss's reward, 2026-12-24): the buttons had flown into the boat, and lay on the next page of the
// same reward again, to its end.
it("shows what a fight paid on the page it leads to and on no later one", () => {
  const [state, key] = almostWon(), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: createReplayer });
  const paid = () => { store.settleNow(); return store.getSnapshot().model.paid?.gold ?? 0; };
  store.loadFixture(state);
  store.settleNow();
  expect(store.press(key)).toBeNull();
  expect(paid()).toBeGreaterThan(0);
  expect(store.press(client.engine.legal(store.getSnapshot().model.obs!).find((l) => /^takeRelic/.test(l.key))!.key)).toBeNull();
  expect(store.getSnapshot().model.obs?.screen.view).toBe("reward");
  expect(paid()).toBe(0);
});

// Regression (a film of the deck, 2026-12-24): UNDO hung over the open deck's own sign to shut it, and whoever shut the
// deck took back what they had just done.
it.each([["desk", [1728, 934]], ["phone", [844, 390]]] as const)("has no UNDO to press while the deck lies over a page, on a %s", (_, [w, h]) => {
  const [state, key] = almostWon(), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: createReplayer });
  store.loadFixture(state);
  store.settleNow();
  store.press(key);
  store.settleNow();
  const fit = boxOf({ w, h }, client.forms ?? [], { top: 0, right: 0, bottom: 0, left: 0 }, w < 1000, client.bleeds);
  if (!fit.ok) throw new Error("no box");
  const shown = () => [...renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(client.views.corner!, { box: fit.box, model: store.getSnapshot().model, send: () => {} }))).matchAll(/<button[^>]*data-control="undo"[^>]*>/g)].filter(([b]) => !b!.includes("visibility:hidden")).length;
  expect(shown()).toBe(1);
  store.send({ kind: "drawer", open: "deck" });
  expect(store.getSnapshot().model.shell.drawer).toBe("deck");
  expect(shown()).toBe(0);
});
