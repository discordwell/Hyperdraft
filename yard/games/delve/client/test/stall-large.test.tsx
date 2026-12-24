// A card of the pack pointed at stands large at the head of the page, with the client run as a page runs it: index.tsx first.
// Regression (2026-12-24): stall.tsx was run before views.tsx, whose number it read then. A browser stops there; the tests'
// own runner hands on nothing for the number, and the card had no place from the top.
//
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/stall-large.test.tsx

import client from "../index.tsx";
import { createElement } from "react";
import { expect, it, vi } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import type { Shape } from "../shape.tsx";
import { FRAME } from "../shape.tsx";
import { script } from "./scripted.ts";

// A picture is painted a while after it is asked for, which here is after the page has gone.
vi.mock("../skin/stills.ts", async (real) => ({ ...(await real<typeof import("../skin/stills.ts")>()), askStill: () => {} }));

it("stands 16 px from the top", async () => {
  const at = boxFor({ w: 1440, h: 900 }, "desk", client.fillsWindow);
  if (!at.ok) throw new Error("no box");
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(structuredClone(script(null).frames.find((f) => f.id === FRAME.trader)!.save) as Shape["state"]);
  store.settleNow();
  // The small page of `mounted` has no canvas to paint on.
  await mounted(createElement("p"));
  Object.assign(Object.getPrototypeOf(document.body) as object, { getContext: () => null });
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: at.box }, createElement(Page, { box: at.box }))));
  await page.point("data-list-card", "", { pointerType: "mouse" });
  expect(page.styles("data-card-pane").map((s) => s["top"])).toEqual(["16px"]);
}, 120_000);
