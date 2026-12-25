// What a won fight pays is the end screen of his video (end-screen.tsx; as asked, 2026-12-23): the picture he won in stands
// still behind it as he won it, the cards are stills over it, SKIP stands at the lower right, and there is no headline.
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/end-screen.test.tsx

import { act, createElement } from "react";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { StoreContext, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { edit, putIn } from "../../test/helpers/cage-fixture.ts";
import { audio } from "../audio.ts";
import client from "../index.tsx";
import type { Shape } from "../engine.tsx";
import type { Model } from "../shape.tsx";
import { usePurseWaits } from "../views.tsx";
import { openDocument } from "./small-dom.ts";

/** Act 1's moths, all of them behind the bars: the door pressed next wins it. */
function paid(clock = new ManualClock()): Store<Shape> {
  const frame = client.frames.scripted(null).find((x) => x.id === "encounter-beast_moths");
  const state = edit(structuredClone(frame!.save) as GameState, (es, c) => {
    c.bars = 90;
    for (const e of es.enc.enemies) putIn(es, c, e.uid);
  }, game);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  expect(store.send({ kind: "act", key: "endTurn:press" as never })).toBeNull();
  store.settleNow();
  return store;
}

describe("the end screen of a won fight", () => {
  // Regression (filmed on a Mac, 2026-12-23): nothing played from the door that won the fight until a card was taken.
  it.each(["full", "reduced"] as const)("is quiet while its pay is counted, and has the act's music back once that has rung out: motion %s", async (motion) => {
    const clock = new ManualClock(), store = paid(clock);
    store.setSettings({ motion });
    const quiet = (): boolean => { const { model } = store.getSnapshot(); return audio.hush!("reward", model.obs, model) > 0; };
    expect(quiet()).toBe(true);
    const page = openDocument();
    const { createRoot } = await import("react-dom/client");
    const root = createRoot(page as never);
    const Purse = () => createElement("p", null, usePurseWaits(useSnap().model as Model) ? "as it was" : "paid");
    await act(async () => root.render(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Purse))));
    const told: string[] = [];
    for (let ms = 0; ms <= 1500; ms += 50) {
      told.push(`${page.textContent}, ${quiet() ? "alone" : "with music"}`);
      await act(async () => clock.advance(50));
    }
    await act(async () => root.unmount());
    expect([...new Set(told)]).toEqual(motion === "reduced" ? ["paid, with music"] : ["as it was, alone", "paid, alone", "paid, with music"]);
  });
});

