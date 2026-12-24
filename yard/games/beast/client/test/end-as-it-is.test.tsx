// What the key that ends the turn says with a card in the air. Regression (2026-12-24): with Stampede carried onto END TURN the key
// said 11 and the press took 18, for it plays no card; the shield said what Duck would bring. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/end-as-it-is.test.tsx

import { createElement } from "react";
import { beforeEach, expect, it, vi } from "vitest";
import { StoreContext, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { cancelDrags, drags } from "../../../../packages/shell/src/ui/drag.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { DRESS } from "../dress.tsx";
import { Fight } from "../fight.tsx";
import client from "../index.tsx";
import type { BeastState, Model, Shape } from "../shape.tsx";
import { encounterOf, fightLayout } from "../table.tsx";

/** The fight with Stampede in the hand on a page of this size, and what is asked of it. */
async function fight(w: number, h: number, form: "desk" | "phone") {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error("no box");
  const { box } = b, save = client.frames!.scripted().find((f) => f.id === "card-stampede")!.save as BeastState;
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(save);
  store.settleNow();
  const Drawn = () => createElement(Fight, { model: useSnap().model as unknown as Model, box, send: (i) => void store.send(i), dress: DRESS });
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Drawn)));
  const model = (): Model => store.getSnapshot().model as Model, hand = encounterOf(model().obs!)!.hand, at = hand.findIndex((h) => h.name === "Stampede");
  return { box, store, page, model, hand, at, uid: hand[at]!.uid, hp: (): number => model().obs!.run.hp };
}

beforeEach(() => {
  vi.stubGlobal("requestAnimationFrame", () => 0);
  vi.stubGlobal("cancelAnimationFrame", () => undefined);
  setInputKind("mouse");
  cancelDrags();
});

it("says what the turn costs as it is once the mouse is on it, and that is what the press takes", async () => {
  const { box, page, model, hand, at, uid: card, hp } = await fight(1440, 900, "desk"), uid = String(card), l = fightLayout(DRESS, model(), box)!;
  const costs = () => page.of("span").filter((a) => a["data-costs"] === "press").map((a) => /takes (\d+)/.exec(a["aria-label"] ?? "")?.[1]);
  const mouse = (x: number, y: number, more: object = {}) => ({ pointerId: 1, isPrimary: true, pointerType: "mouse", button: 0, buttons: 0, clientX: x, clientY: y, movementX: 9, movementY: 0, timeStamp: 1000, detail: 1, ...more });
  const [asItIs, whole] = [costs(), hp()], inHand = mouse(l.hand.x + l.slots(hand.length)[at]!.x + 30, l.hand.y + 40), onEnd = mouse(l.ends.x + l.ends.w - 40, l.ends.y + 40);
  await page.move("data-card-uid", uid, inHand);
  await page.press("data-card-uid", uid, { ...inHand, buttons: 1 });
  await page.tells("pointerup", { ...inHand, timeStamp: 1080 });
  await page.point("data-card-uid", uid, inHand);
  await page.click(inHand);
  await page.tells("pointermove", mouse(l.stage.x + l.stage.w / 2, l.stage.y + 60));
  expect([drags.get()?.carried, costs()], "over the room, what it would be with the card played").not.toEqual([true, asItIs]);
  const seen = (): number => Number(page.styles("data-drag-ghost")[0]!["opacity"]);
  expect(seen(), "whole over the room").toBe(1);
  await page.tells("pointermove", onEnd);
  // Off the card's place first, as the mouse goes: this page tells of one it comes onto from nowhere alone.
  await page.point("data-none");
  await page.point("data-control", "end-turn", onEnd);
  expect([drags.get()?.carried, costs(), page.styles("data-preview-of").length]).toEqual([true, asItIs, 0]);
  // Regression (2026-12-24): the card in the air lay over the key and its price.
  expect(seen(), "the key and its price are read through the card").toBeLessThan(0.5);
  await page.press("data-control", "end-turn", { ...onEnd, buttons: 1 });
  await page.click({ ...onEnd, timeStamp: performance.now() });
  expect([whole - hp(), drags.get()]).toEqual([Number(asItIs[0]), null]);
});

// Regression (2026-12-24): on a phone the card stays up as the finger goes to END TURN, which said 11 with it, and the tap took 18.
it("lays a card back at a finger's first tap on a price that counts it, and ends the turn at the next for the price it says", async () => {
  setInputKind("touch");
  const { store, page, model, uid, hp } = await fight(844, 390, "phone"), whole = hp();
  const says = () => /END TURN\D*(\d+)\s*HEALTH/.exec(page.says())?.[1];
  const tap = async () => {
    const how = { pointerId: 2, isPrimary: true, pointerType: "touch", button: 0, clientX: 0, clientY: 0, detail: 1 };
    await page.point("data-control", "end-turn", how);
    await page.press("data-control", "end-turn", { ...how, buttons: 1, timeStamp: performance.now() });
    await page.tells("pointerup", { ...how, buttons: 0, timeStamp: performance.now() });
    await page.click({ ...how, timeStamp: performance.now() });
    await page.point("data-none");
  };
  expect(says(), "with no card up").toBe("18");
  await page.after(() => store.send({ kind: "local", msg: { t: "aim", card: uid } }));
  expect(says(), "with Stampede up").toBe("11");
  await tap();
  expect([model().aim, hp(), says()], "the card is laid back, and nothing is spent").toEqual([null, whole, "18"]);
  await tap();
  expect(whole - hp()).toBe(18);
});
