// The rows a thumb takes cards out of one after the other: the hand on a phone, and a scry's cards. The thumb is back for the
// next card sooner than the eye has seen the others move. Regression (a first player by thumb, 2026-12-25): the hand closed up
// after each card, so four times the next quick drag took the neighbour, once for 15 health; and in a scry it took nothing.
// Closing the hand a moment later was no better: it closed under a finger on its way (a finger's play of an act, the same day).

import { createElement } from "react";
import { afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { noir } from "@yard/content-noir";
import { StoreContext, useSnap } from "../../src/shared/app/context.tsx";
import type { Store } from "../../src/shared/app/store.ts";
import type { EncounterModel } from "../../src/encounter/model.ts";
import { encounterModel } from "../../src/encounter/model.ts";
import { PhoneHand } from "../../src/encounter/PhoneHand.tsx";
import { ScryPanel } from "../../src/encounter/ScryPanel.tsx";
import { arrangerOf, pick, scryGeometry, shift, slotRect, trayRect } from "../../src/encounter/scry.ts";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import { mounted } from "../../../shell/test/mounted.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, enc, phoneFrame, s1, uidOf } from "./helpers.ts";

beforeAll(assets);
beforeEach(() => void vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval"] }));
afterEach(() => void vi.useRealTimers());

const model = (store: Store): EncounterModel => encounterModel(store.getSnapshot(), phoneFrame(), store.game.content)!;
const stood = (store: Store, what: (props: { readonly m: EncounterModel }) => ReturnType<typeof createElement> | null) => {
  const Page = () => (useSnap(), createElement(what, { m: model(store) }));
  return mounted(createElement(StoreContext.Provider, { value: store }, createElement(Page)));
};
/** Where the page has each card with this attribute, by its uid. */
const lies = (page: Awaited<ReturnType<typeof mounted>>, attr: string) => {
  const [who, how] = [page.of("div").filter((d) => d[attr] !== undefined), page.styles(attr)];
  return new Map(who.map((d, i) => [Number(d[attr]), [how[i]!["left"], how[i]!["top"]].join()] as const));
};

it("leaves every other card of a phone's hand where it is as one is played, however long the thumb takes, until the next hand", async () => {
  const { store } = s1();
  const page = await stood(store, PhoneHand);
  const before = lies(page, "data-hand-uid"), jab = uidOf(store, "Jab");
  expect(before.size).toBe(5);
  await page.after(() => {
    store.press(store.getSnapshot().obs!.legal.find((l) => l.action.t === "play" && l.action.card === jab)!.key);
    store.timeline.finish();
  });
  before.delete(jab);
  expect(lies(page, "data-hand-uid")).toEqual(before);
  await page.after(() => vi.advanceTimersByTime(10_000));
  expect(lies(page, "data-hand-uid")).toEqual(before);
  await page.after(() => {
    store.press(store.getSnapshot().obs!.legal.find((l) => l.key === "endTurn:")!.key);
    store.timeline.finish();
  });
  const laid = model(store);
  expect([...lies(page, "data-hand-uid").values()]).toEqual(laid.layout.handCards.map((r) => [`${r.x}px`, `${r.y}px`].join()));
});

it("leaves the cards of a scry where they are as one goes to the tray, so the next drag takes the card that was seen there", async () => {
  const { store } = testStore();
  store.load(exampleSession(noir, "scry-stacks", 3));
  store.timeline.finish();
  const page = await stood(store, ScryPanel);
  const m = model(store), p = enc(store).pending!;
  if (p.choice !== "scryPlace") throw new Error("no scry");
  const arranger = arrangerOf(store), g = scryGeometry(m.layout, p.window.length + p.revealed.length, p.by !== null);
  const before = lies(page, "data-scry-card"), [first, ...rest] = arranger.of(p).kept;
  expect(rest.length).toBeGreaterThan(1);
  const thumb = { pointerId: 1, button: 0, pointerType: "touch", isPrimary: true };
  const over = (r: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }) => ({ ...thumb, clientX: g.panel.x + r.x + r.w / 2, clientY: g.panel.y + r.y + r.h / 2 });
  await page.press("data-tip-acts", "true", over(slotRect(g, 0)));
  await page.tells("pointermove", over(trayRect(g)));
  await page.tells("pointerup", over(trayRect(g)));
  expect(arranger.of(p).kept).toEqual(rest);
  before.delete(first!);
  expect(lies(page, "data-scry-card")).toEqual(before);
  // However long the thumb takes, and with the next one picked by a tap; they stand in their order again once one has moved.
  await page.after(() => vi.advanceTimersByTime(10_000));
  await page.after(() => arranger.set(pick(arranger.of(p), rest[0]!)));
  expect(lies(page, "data-scry-card")).toEqual(before);
  await page.after(() => arranger.set(shift(arranger.of(p), rest[0]!, 1)));
  expect([...lies(page, "data-scry-card").values()]).toEqual(rest.map((_, i) => [`${slotRect(g, i).x}px`, `${slotRect(g, i).y - g.badge}px`].join()));
});
