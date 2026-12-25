// The cards of the list to raise at a rest, pointed at one after another with the client run as a page runs it.
//
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/night-list.test.tsx

import client from "../index.tsx";
import { createElement } from "react";
import { expect, it, vi } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { TIP_HOVER_MS, tips } from "../../../../packages/shell/src/ui/Tip.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import type { DelveState, Shape } from "../shape.tsx";
import { CONTROL, FRAME } from "../shape.tsx";
import { script } from "./scripted.ts";

// A picture is painted a while after it is asked for, which here is after the page has gone.
vi.mock("../skin/stills.ts", async (real) => ({ ...(await real<typeof import("../skin/stills.ts")>()), askStill: () => {} }));

// Regression (yard hand, 2026-12-25): a card pointed at says all it does itself and stands large beside the list, and its own
// tooltip said it a third time, over three other cards of the list.
it("opens no words over the list as a card of it is pointed at, one that can be raised or one that can't", async () => {
  const at = boxFor({ w: 1440, h: 900 }, "desk", client.fillsWindow);
  if (!at.ok) throw new Error("no box");
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  const rest = structuredClone(script(null).frames.find((f) => f.id === FRAME.rest)!.save) as DelveState;
  const [first, ...others] = Object.entries(rest.inner.run.deck);
  const deck = Object.fromEntries([[first![0], { ...first![1], tier: 4 }], ...others]);
  store.loadFixture({ ...rest, inner: { ...rest.inner, run: { ...rest.inner.run, deck } } } as DelveState);
  store.settleNow();
  // The small page of `mounted` has no canvas to paint on, and does not say what stands on it.
  await mounted(createElement("p"));
  Object.assign(Object.getPrototypeOf(document.body) as object, { getContext: () => null, isConnected: true });
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: at.box }, createElement(Page, { box: at.box }))));
  /** What a mouse that rests on the first element with this attribute opens. */
  const opens = async (attr: string, value: string) => {
    await page.point(attr, value, { pointerType: "mouse" });
    await page.after(async () => {
      tips.cameUp();
      await new Promise((done) => setTimeout(done, TIP_HOVER_MS + 50));
    });
    return tips.get()?.words.title ?? null;
  };
  expect(await opens("data-control", CONTROL.sit), "words do open here").not.toBeNull();
  await page.after(() => store.send({ kind: "local", msg: { t: "night", open: "sit" } }));
  for (const zone of ["sit", "kept"]) {
    expect(page.of("div").filter((e) => e["data-card-zone"] === zone).length, zone).toBeGreaterThan(0);
    expect(await opens("data-card-zone", zone), zone).toBeNull();
  }
}, 120_000);
