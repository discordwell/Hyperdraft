// A card burned off the draw pile is seen to go (client/burnt.tsx), at the desk and on a phone.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor, boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { fight, withEnergy } from "../../test/table.ts";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";

const BOXES = { desk: boxFor({ w: 1440, h: 900 }), phone: boxOf({ w: 844, h: 390 }, client.forms ?? [], { top: 0, right: 0, bottom: 0, left: 0 }, true, client.bleeds) };

// Regression (a guest's play, 2026-12-23): the Everburning Lamp burned a card off the draw pile and nothing on the page said which.
for (const on of ["desk", "phone"] as const) it(`shows the card the Everburning Lamp burns, and lets go of it with the next step (${on})`, () => {
  const box = BOXES[on];
  if (!box.ok) throw new Error("no box");
  const clock = new ManualClock();
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: createReplayer });
  store.loadFixture(withEnergy(fight(["everlamp", "beam", "fold", "fold", "beam", "comet", "red", "wake"], { foes: [400] }), 5) as Shape["state"]);
  store.settleNow();
  const burnt = () => [...renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: box.box }))).matchAll(/data-region="burnt" aria-label="([^"]+)"/g)].map((m) => m[1]);
  const played = (key: string) => {
    const seen = new Set<string>();
    expect(store.press(key), key).toBeNull();
    for (let t = 0; t < 4000; t += 40) { for (const b of burnt()) seen.add(b!); clock.advance(40); }
    return [...seen];
  };
  expect(played("play:1")).toEqual([]);
  expect(played("play:3")).toEqual([]);
  expect(played("play:4")).toEqual(["Comet Tail burned."]);
  expect(played("endTurn:")).not.toContain("Comet Tail burned.");
});
