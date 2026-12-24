// Why the same card is worth less: its number is what it brings now, paler, with no other figure on it, and the reason is
// under the pointer (mechanics/line/stale.ts `againLine`). Run from yard/:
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
import { AGAIN } from "../../mechanics/line/stale.ts";
import { handNote, stampOf } from "../fight.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { mechOf } from "../shape.tsx";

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
const pageOf = (store: Store<Shape>) => {
  const o = store.getSnapshot().model.obs!;
  if (o.screen.view !== "encounter") throw new Error("no fight");
  return { screen: o.screen, mech: mechOf(o) };
};
const playScout = (store: Store<Shape>): void => {
  store.send({ kind: "act", key: store.getSnapshot().model.legal.find((l) => l.action.t === "play")!.key });
  store.settleNow();
};

describe("the reason a card done again is worth less", () => {
  it.each([["turn", false], ["turn", true], ["line", false], ["line", true]] as const)("is under the pointer on each used card, done before in this %s, and no words of it stand on the page (phone: %s)", (when, phone) => {
    const store = opened(toDraw(when));
    playScout(store);
    const { screen, mech } = pageOf(store);
    expect(screen.hand.map((h) => stampOf(h, mech))).toEqual(screen.hand.map(() => null));
    expect(screen.hand.map((h) => handNote(h, mech, null))).toEqual(screen.hand.map(() => `${AGAIN[when]} It counts half.`));
    expect(screen.hand.length).toBe(2);
    const page = drawn(store, phone);
    // A stranger (2026-12-24) could make nothing of the "½" that lay on it.
    expect(page).not.toMatch(/data-stale|\u00bd/);
    expect(page.match(/<div data-scuffed="1"/g)).toHaveLength(2);
    if (!phone) expect(page.match(/data-lowered=""[^>]*>\+3</g)).toHaveLength(2);
    expect(page.replace(/<[^>]*>/g, " ")).not.toContain("already");
  });
});
