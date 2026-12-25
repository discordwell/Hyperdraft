// The name under a sign (../named.tsx): over the foes and on RIDE ON while Names is on, in the lesson whatever it is, and
// not otherwise. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/named.test.tsx
// Regression (somebody new to it, 2026-12-24): in the lesson the coins over a soldier and the 2 under RIDE ON were guessed at.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { Fight } from "../fight.tsx";
import client from "../index.tsx";
import { lesson, steps } from "../lesson.ts";
import { PhoneFight } from "../phone/fight.tsx";
import type { Shape } from "../shape.tsx";

const boxOf = (w: number, h: number) => {
  const b = boxFor({ w, h }, w < 1000 ? "phone" : "desk");
  if (!b.ok) throw new Error(`${w}x${h} has no box`);
  return b.box;
};
const DESK = { box: boxOf(1728, 934), page: Fight }, PHONE = { box: boxOf(844, 390), page: PhoneFight };
type Page = typeof DESK | typeof PHONE;
/** The third step's position, which asks her to ride on, as a fight of its own or in the lesson, where `step` is asked. */
const position = () => lesson.run(steps()[2]!.state) as Shape["state"];
function drawn(at: Page, how: { readonly labels: boolean; readonly step?: number }): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant", labels: how.labels });
  store.loadFixture(position());
  store.settleNow();
  if (how.step !== undefined) {
    const opens = how.step === 2 ? () => true : (_: unknown, key: string) => !key.startsWith("endTurn:ride");
    store.lay(position(), opens as never, () => true);
    store.settleNow();
    store.say({ at: how.step, of: 6, over: "Scuff", text: "", waits: "order", good: null, buttons: [], shown: true } as never);
  }
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(at.page, { model: store.getSnapshot().model, send: sendOf(store), box: at.box } as never)));
}
const names = (html: string): readonly string[] => [...html.matchAll(/data-name-of-sign=""[^>]*>([^<]*)</g)].map((m) => m[1]!);

describe("a sign's name", () => {
  it("stands under it while Names is on, and not while it is off", () => {
    expect(names(drawn(DESK, { labels: false }))).toEqual([]);
    expect(names(drawn(DESK, { labels: true }))).toEqual(["Takes coin", "Takes coin", "Closing in", "Wipe-out", "Next turn"]);
    // A phone's tail is too small for one that can be read.
    expect(names(drawn(PHONE, { labels: true }))).toEqual(["Takes coin", "Takes coin"]);
  });
  it("stands in the lesson whatever Names is, and RIDE ON has a price only where the step asks for it", () => {
    expect(names(drawn(DESK, { labels: false, step: 2 }))).toEqual(["Takes coin", "Takes coin", "Closing in", "Wipe-out", "Next turn"]);
    for (const at of [DESK, PHONE]) {
      expect(drawn(at, { labels: false, step: 2 })).toContain("data-ride-parts");
      expect(drawn(at, { labels: false, step: 1 })).not.toContain("data-ride-parts");
    }
  });
});
