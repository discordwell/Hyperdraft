// Why the same card is worth less, said once in a run (again.tsx): beside the first of her cards that comes round again used,
// until her next press, and never again. Run from yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/again.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { edit, fightOf, lineIn } from "../../test/helpers/fight.ts";
import { AGAIN } from "../again.tsx";
import client from "../index.tsx";
import type { Local, Shape } from "../shape.tsx";

/** Scout alone in her hand, and two Ollies she has done already to draw with it: in this turn, or earlier in the line she rode on. */
function toDraw(when: "turn" | "line"): GameState {
  return edit(game, fightOf(game, fight("a1-first-boots"), ["scout", "ollie", "ollie"], {}), (es) => {
    const all = Object.values(es.run.deck).map((c) => c.uid);
    const scout = all.find((u) => es.run.deck[u]!.card === ("scout" as never))!, used = all.filter((u) => u !== scout);
    es.enc.piles = { ...es.enc.piles, hand: [{ uid: scout, paired: false }], window: [], unseen: used, discard: [] };
    const did = Object.fromEntries(used.map((u) => [String(u), 1]));
    lineIn(game, es.state).done = when === "turn" ? { line: did, turn: did } : { line: did, turn: {} };
  });
}
const opened = (state: GameState): Store<Shape> => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant", motion: "full" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  return store;
};
const drawn = (store: Store<Shape>, phone: boolean): string => {
  const b = phone ? boxFor({ w: 844, h: 390 }, "phone") : boxFor({ w: 1728, h: 934 });
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
};
const said = (page: string): readonly string[] => [...page.matchAll(/data-again=""[^>]*>([^<]*)</g)].map((x) => x[1]!);
const playScout = (store: Store<Shape>): void => {
  store.send({ kind: "act", key: store.getSnapshot().model.legal.find((l) => l.action.t === "play")!.key });
  store.settleNow();
};

describe("the reason a card done again is worth less", () => {
  it.each([["turn", false], ["turn", true], ["line", false], ["line", true]] as const)("is said beside the first used card alone, done before in this %s (phone: %s), until her next press", (when, phone) => {
    const store = opened(toDraw(when));
    expect(said(drawn(store, phone))).toEqual([]);
    playScout(store);
    expect(said(drawn(store, phone))).toEqual([AGAIN[when]]);
    store.send({ kind: "local", msg: { t: "toldAgain" } });
    expect(said(drawn(store, phone))).toEqual([]);
  });

  it("is not said again in the run: not after another step, a reload, or a step taken back", () => {
    const { slice } = client;
    const told: Local = slice.update(slice.init(), { t: "toldAgain" }, null);
    expect(slice.kept!.read(JSON.parse(JSON.stringify(slice.kept!.write(told))) as never)?.toldAgain).toBe(true);
    expect((slice.cancel!(slice.init(), told) ?? slice.init()).toldAgain).toBe(true);
    const store = opened(toDraw("turn"));
    store.send({ kind: "local", msg: { t: "toldAgain" } });
    playScout(store);
    expect(said(drawn(store, false))).toEqual([]);
    expect(slice.init().toldAgain ?? false).toBe(false);
  });
});
