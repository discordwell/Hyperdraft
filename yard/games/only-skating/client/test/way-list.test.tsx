// UNDO in this game, on Regular and on Hard: where it stands, the strips of paper a held one opens (way-back.tsx), and what
// it says one did (engine.tsx `did`). How far it goes is packages/shell's; what each page says there is way-back.test.tsx's.
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/way-list.test.tsx

import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalActions } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, Difficulty, Form, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

const boxOf = (form: Form) => ((b) => (b.ok ? b.box : null)!)(boxFor(form === "phone" ? { w: 844, h: 390 } : { w: 1728, h: 934 }, form));

/** What the page of this store has standing in a form's box, as text. */
const drawn = (store: Store<Shape>, form: Form, what: (box: DesignBox) => ReactNode): string => {
  const box = boxOf(form);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, what(box))));
};

/** A run begun as the title begins it, and its next steps by greedy hands in a fight and by the dice between two. */
function run(difficulty: Difficulty, seed: number) {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.newRun(difficulty, { seed, intro: false });
  const r = rand(seed);
  const settles = () => {
    store.settleNow();
    for (let n = 0; n < 40 && client.views.over(store.getSnapshot().model) !== null; n++) store.send({ kind: "local", msg: store.getSnapshot().model.rest === null ? { t: "scene" } : { t: "restSeen" } });
  };
  settles();
  const state = () => (store as unknown as { readonly session: { readonly now: { readonly state: GameState } } }).session.now.state;
  const on = (until: (s: GameState) => boolean): GameState => {
    for (let n = 0; n < 900 && !until(state()) && state().screen.screen !== "over"; n++) {
      const s = state(), g = gameForRun(game, s.run), legal = legalActions(g, s);
      expect(store.press((s.screen.screen === "encounter" ? greedyPolicy(r, legal, s, g) : legal[r.below(legal.length)]!).key as string)).toBeNull();
      settles();
    }
    return state();
  };
  /** Each UNDO on the page as a form has it; `off`: one that nothing comes of. */
  const undo = (form: Form): string[] =>
    [...drawn(store, form, (box) => createElement(Page, { box })).matchAll(/<button[^>]*data-control="undo"[^>]*>/g)].map(([tag]) => (/ disabled=/.test(tag) ? "off" : "on"));
  return { store, state, on, undo };
}
const FORMS = ["desk", "phone"] as const;

describe("UNDO", () => {
  it("stands on every page of a run of Regular, off where the way back begins, and on the page of one that is lost", () => {
    const r = run("regular", 7);
    for (const form of FORMS) expect(r.undo(form), form).toEqual(["off"]);
    const seen = new Set<string>();
    while (seen.size < 4 && r.state().screen.screen !== "over") {
      const was = r.store.getSnapshot().shell.undoDepth;
      r.on(() => r.store.getSnapshot().shell.undoDepth > was && !seen.has(r.state().screen.screen));
      const at = r.state().screen.screen;
      seen.add(at);
      for (const form of FORMS) expect(r.undo(form), `${at}, ${form}`).toEqual(["on"]);
    }
    expect(r.on(() => false).screen).toMatchObject({ screen: "over", result: "lost" });
    for (const form of FORMS) expect(r.undo(form), `lost, ${form}`).toEqual(["on"]);
  }, 60_000);

  it("is on a page of Hard only while there is something to take back there", () => {
    const r = run("hard", 7);
    for (const until of [() => true, (s: GameState) => s.screen.screen === "encounter", (s: GameState) => s.screen.screen !== "encounter", (s: GameState) => s.screen.screen === "over"]) {
      r.on(until);
      const back = r.store.getSnapshot().shell.undoDepth > 0;
      if (r.state().screen.screen !== "encounter") for (const form of FORMS) expect(r.undo(form), `${r.state().screen.screen}, ${form}`).toEqual(back ? ["on"] : []);
    }
    expect(r.state().screen).toMatchObject({ screen: "over", result: "lost" });
    expect(r.store.getSnapshot().shell.undoDepth).toBe(0);
  }, 60_000);
});
