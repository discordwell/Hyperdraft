// The hand after a card has gone out of it with the mouse. Regression (`yard playable`, 2026-12-24): the row closed up half a
// second after the pointer had left it with the card, as the next one was pressed. In each of two runs of some two hundred acts
// the page played the neighbour of the card pressed once, and in one a press was lost. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/hand-closes.test.tsx

import { createElement } from "react";
import { beforeEach, expect, it, vi } from "vitest";
import { StoreContext, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { DRESS } from "../dress.tsx";
import { Fight } from "../fight.tsx";
import client from "../index.tsx";
import type { BeastState, Model, Shape } from "../shape.tsx";
import { DROP, thingFigure } from "../shape.tsx";
import { encounterOf, fightLayout } from "../table.tsx";

const b = boxFor({ w: 1440, h: 900 }, "desk");
if (!b.ok) throw new Error("no box");
const { box } = b;

beforeEach(() => {
  vi.stubGlobal("requestAnimationFrame", () => 0);
  vi.stubGlobal("cancelAnimationFrame", () => undefined);
});

/** The fight on a page that stays, and where each card of its hand lies in the row. */
async function table(s: BeastState) {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  const Drawn = () => createElement(Fight, { model: useSnap().model as unknown as Model, box, send: (i) => void store.send(i), dress: DRESS });
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Drawn)));
  const model = (): Model => store.getSnapshot().model as Model;
  const hand = (): readonly number[] => encounterOf(model().obs!)!.hand.map((h) => h.uid as unknown as number);
  return { page, model, hand, /** How many cards stand up out of the row. */ raised: () => page.styles("data-up").length, lies: () => page.styles("data-tip-through").filter((x) => "translate" in x).map((x) => [x["left"], x["width"], x["translate"]]) };
}

it.each([["is played on the room", "put_up_bars"], ["is aimed at a thing", "surprise"]] as const)("lies at once where it stays, as a card taken out of it by the mouse %s", async (_, kind) => {
  const { s, things } = foeFight([{ key: "moth" }], ["duck", kind, "hello", "duck", "hello"]);
  const { page, model, hand, lies } = await table(s as BeastState), uid = hand()[1]!, l = fightLayout(DRESS, model(), box)!;
  // No element here has a size: the stage lies wherever the card is let go.
  const stage = { dataset: { drop: DROP.stage }, parentElement: null, getBoundingClientRect: () => ({ left: -9999, top: -9999, right: 9999, bottom: 9999 }) };
  Object.assign(document, { querySelectorAll: (what: string) => (what === "[data-drop]" ? [stage] : []) });
  const mouse = (x: number, y: number, more: object = {}) => ({ pointerId: 1, isPrimary: true, pointerType: "mouse", button: 0, buttons: 1, clientX: x, clientY: y, movementX: 9, movementY: 0, timeStamp: 0, ...more });
  const on = l.hand.x + l.slots(5)[1]!.x + 30, foe = l.stands.get(thingFigure(things[0]!))!, goes = { x: foe.feet.x, y: foe.feet.y - foe.height / 2 };
  await page.move("data-card-uid", String(uid), mouse(on, l.hand.y + 40, { buttons: 0 }));
  await page.press("data-card-uid", String(uid), mouse(on, l.hand.y + 40));
  for (const y of [l.hand.y - 20, goes.y]) await page.tells("pointermove", mouse(goes.x, y));
  expect(drags.get()?.uid).toBe(uid);
  await page.tells("pointerup", mouse(goes.x, goes.y, { buttons: 0, timeStamp: 400 }));
  expect(hand()).toHaveLength(4);
  expect(lies()).toEqual(l.slots(4).map((x) => [`${x.x}px`, `${x.w}px`, "0px 0"]));
});

// Regression (2026-12-24): SURPRISE! taken up by a click and played by a click on a foe, the mouse left where it was: the card
// beside it came into its place in the row, and stood up with its forecast as if it were pointed at, 400 px under the pointer.
it("reads no card once one has gone from it to a foe by two clicks, wherever the mouse is left", async () => {
  setInputKind("mouse");
  const { s, things } = foeFight([{ key: "moth" }], ["duck", "surprise", "duck", "hello"]);
  const { page, model, hand, raised } = await table(s as BeastState), uid = hand()[1]!, l = fightLayout(DRESS, model(), box)!;
  const mouse = (x: number, y: number, more: object = {}) => ({ pointerId: 1, isPrimary: true, pointerType: "mouse", button: 0, buttons: 0, clientX: x, clientY: y, movementX: 9, movementY: 0, timeStamp: 0, detail: 1, ...more });
  const click = async (attr: string, value: string, x: number, y: number) => {
    await page.press(attr, value, mouse(x, y, { buttons: 1, movementX: 0 }));
    await page.tells("pointerup", mouse(x, y, { movementX: 0, timeStamp: 80 }));
    await page.point(attr, value, mouse(x, y, { movementX: 0 }));
    await page.click(mouse(x, y, { movementX: 0, timeStamp: 80 }));
  };
  const on = l.hand.x + l.slots(4)[1]!.x + 30, foe = l.stands.get(thingFigure(things[0]!))!, goes = { x: foe.feet.x, y: foe.feet.y - foe.height / 2 };
  await page.move("data-card-uid", String(uid), mouse(on, l.hand.y + 40));
  expect(raised()).toBe(1);
  await click("data-card-uid", String(uid), on, l.hand.y + 40);
  expect(drags.get()).toMatchObject({ uid, carried: true });
  for (const y of [l.hand.y - 20, goes.y]) await page.tells("pointermove", mouse(goes.x, y));
  await click("data-region", "fight", goes.x, goes.y);
  expect([hand().includes(uid), hand().length, drags.get()]).toEqual([false, 3, null]);
  expect(raised()).toBe(0);
});
