// What a won fight pays is the end screen of his video (end-screen.tsx; as asked, 2026-12-23): the picture he won in stands
// still behind it as he won it, the cards are stills over it, SKIP stands at the lower right, and there is no headline.
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/end-screen.test.tsx

import { act, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { StoreContext, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { edit, putIn } from "../../test/helpers/cage-fixture.ts";
import { audio } from "../audio.ts";
import client from "../index.tsx";
import type { Shape } from "../engine.tsx";
import type { Model } from "../shape.tsx";
import { usePurseWaits } from "../views.tsx";
import { openDocument } from "./small-dom.ts";

const boxOf = (w: number, h: number, form: "desk" | "phone"): DesignBox => {
  const b = boxFor({ w, h }, form, true);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
};
const BOXES = { desk: boxOf(1728, 934, "desk"), phone: boxOf(844, 390, "phone") } as const;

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
const pageOf = (store: Store<Shape>, box: DesignBox): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));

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

describe("a run's last page", () => {
  it("has the corner's signs, each once: the shell lays none there, and its own key to the rules stands down beside his bar", () => {
    const frames = client.frames.scripted(null);
    for (const id of ["ending-lost", "ending-won"])
      for (const [form, box] of Object.entries(BOXES)) {
        const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
        store.loadFixture(structuredClone(frames.find((f) => f.id === id)!.save) as Shape["state"]);
        store.settleNow();
        // The story's pages come before it.
        store.send({ kind: "local", msg: { t: "scene", to: 99 } });
        const markup = pageOf(store, box);
        for (const sign of ["map", "rules", "settings"]) expect(markup.split(`data-control="${sign}"`).length - 1, `${id}, ${form}: ${sign}`).toBe(1);
        expect(markup, `${id}, ${form}: nothing goes back from here`).not.toContain('data-control="undo"');
      }
  });
});
