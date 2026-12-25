// Who stands on a run's last page (stood.ts), and the way to the next run from it (end.tsx). From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/stood.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { ON_HARD } from "../skin/boards.tsx";
import { overPictures } from "../over.tsx";

const sizes = [
  { form: "desk", w: 1728, h: 934 },
  { form: "phone", w: 844, h: 390 },
] as const;
const boxOf = (s: (typeof sizes)[number]): DesignBox => {
  const b = boxFor({ w: s.w, h: s.h }, s.form);
  if (!b.ok) throw new Error("no box");
  return b.box;
};
const DECK = ["kickflip", "kickflip", "ollie", "ollie", "ollie"];
const storeOn = (storage = memoryStore()): Store<Shape> => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  return store;
};
/** A run of either difficulty with one health left, lost to whoever strikes first as she rides. */
function lost(difficulty: "regular" | "hard", store = storeOn()): Store<Shape> {
  const s = structuredClone(fightOf(game, fight("a2-trench"), DECK, { difficulty })) as GameState;
  s.run.hp = 1;
  store.loadFixture(s as Shape["state"]);
  store.settleNow();
  store.press("endTurn:ride");
  store.settleNow();
  return store;
}
/** A run won, its last pictures gone on from. */
function won(difficulty: "regular" | "hard"): Store<Shape> {
  const store = storeOn(), s = structuredClone(fightOf(game, fight("a2-trench"), DECK, { difficulty })) as GameState;
  store.loadFixture({ ...s, screen: { screen: "over", result: "won" } } as Shape["state"]);
  store.settleNow();
  for (let m = store.getSnapshot().model; m.scene < overPictures(m).length; m = store.getSnapshot().model) {
    store.send({ kind: "local", msg: { t: "scene" } });
    if (store.getSnapshot().model.scene === m.scene) throw new Error("the pictures do not go on");
  }
  return store;
}
const drawn = (store: Store<Shape>, box: DesignBox): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));

describe("the next run", () => {
  it("is one press on either difficulty, the one just played first and lit, and begins at once on its first page", () => {
    for (const last of ["regular", "hard"] as const) {
      for (const size of sizes) {
        const html = drawn(lost(last), boxOf(size)), ways = [...html.matchAll(/<button[^>]*data-move-on="new-run"[^>]*>([A-Z]+)/g)];
        expect(ways.map((w) => w[1]), size.form).toEqual(last === "hard" ? ["HARD", "REGULAR"] : ["REGULAR", "HARD"]);
        expect(ways[0]![0]).toContain('data-control="again"');
        expect(html).not.toContain('data-control="choose-run"');
      }
      const store = lost(last);
      expect(store.send({ kind: "newRun", difficulty: last, variant: null, again: true })).toBeNull();
      const { shell, obs } = store.getSnapshot();
      expect(shell).toMatchObject({ screen: "game", intro: false });
      expect(obs!.run.difficulty).toBe(last);
    }
  });

  // 2026-12-24: the page's one sentence sent him to Hard, and the button it lit was Regular.
  it("is Hard first after a win on Regular while no board has been lent, and Regular again once one has", () => {
    for (const size of sizes) {
      const store = won("regular"), ways = (html: string) => [...html.matchAll(/<button[^>]*data-control="([a-z-]+)"[^>]*data-move-on="new-run"[^>]*>([A-Z]+)/g)].map((w) => [w[1], w[2]]);
      const first = drawn(store, boxOf(size));
      expect(ways(first), size.form).toEqual([["again", "HARD"], ["new-regular", "REGULAR"]]);
      expect(first).toContain(ON_HARD);
      store.openDeals(true);
      const later = drawn(store, boxOf(size));
      expect(ways(later), size.form).toEqual([["again", "REGULAR"], ["new-hard", "HARD"]]);
      expect(later).not.toContain(ON_HARD);
    }
  });
});
