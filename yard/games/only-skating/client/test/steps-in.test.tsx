// The page as those on it go and the next ones step in, drawn each time the replay has somebody else stand there. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/steps-in.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { FIGHTS } from "../../content/keys.ts";
import { edit, read } from "../../test/helpers/fight.ts";
import { spotFight, tricksFor, unhurt } from "../../test/helpers/spots.ts";
import client from "../index.tsx";
import type { Model, Shape } from "../shape.tsx";
import { encounterOf, weightOf } from "../table.tsx";

const BOXES = [boxFor({ w: 1728, h: 934 }), boxFor({ w: 844, h: 390 }, "phone")].map((b) => {
  if (!b.ok) throw new Error("no page this large");
  return b.box;
});

/** Her landing on the first of them, played as a page plays it, with the page drawn on a desk and on a phone each time somebody else stands there: who does in the end. */
function lands(s: GameState): readonly string[] {
  const clock = new ManualClock(), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: memoryStore(), replayer: createReplayer });
  const model = (): Model => store.getSnapshot().model as unknown as Model;
  store.setSettings({ speed: "normal" });
  store.loadFixture(s as Shape["state"]);
  store.settleNow();
  store.press(`endTurn:land:${read(game, s).enc.enemies[0]!.uid}`);
  let stood = "";
  for (let t = 0; t < 12000; t += 20) {
    clock.advance(20);
    const now = (model().view?.encounter?.enemies ?? []).map((e) => e.uid).join();
    if (now === stood) continue;
    stood = now;
    for (const box of BOXES) renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box })));
  }
  return encounterOf(model().obs)?.enemies.map((e) => e.enemy as string) ?? [];
}

// Regression (2026-12-25, the last fight played by mouse): every landing that brought the Receiver out of Velvet stopped the page. The
// boss's name went by whom the page knew of, and his place by whom it had laid out, where Velvet was gone already.
it("is drawn whoever goes and whoever comes, a boss too, on both settings", () => {
  const bosses = Object.keys(FIGHTS).filter((f) => read(game, spotFight(f)).enc.enemies.some((e) => weightOf(e.enemy) === "boss"));
  expect(bosses.length).toBeGreaterThan(3);
  for (const f of bosses) for (const difficulty of ["regular", "hard"] as const) {
    const s = edit(game, unhurt(spotFight(f, { difficulty })), (es) => {
      // In the park she is by herself: whoever else steps in would keep the landing from her.
      if (f === "a4-park") es.enc.enemies.splice(1);
      es.enc.enemies.forEach((e) => void (e.hp = 1));
    });
    const left = lands(tricksFor(s, [[4000, "flip"]]));
    if (f === "a4-park") expect(left, difficulty).toEqual(["receiver"]);
  }
});
