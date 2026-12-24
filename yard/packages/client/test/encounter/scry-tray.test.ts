// A card in his hand over a scry's row and its tray (ScryPanel.tsx), on a page that stays as a browser keeps it.

import { createElement } from "react";
import { beforeAll, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { encounterModel } from "../../src/encounter/model.ts";
import { ScryPanel } from "../../src/encounter/ScryPanel.tsx";
import { arrangerOf, discard, scryGeometry, slotRect, trayRect } from "../../src/encounter/scry.ts";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import { mounted } from "../../../shell/test/mounted.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, enc, frameAt } from "./helpers.ts";

beforeAll(assets);

// Regression (2026-12-24): a card dragged out of the tray and let go in the row stood in it twice until DONE.
it("lies once in the row when it is carried out of the tray", async () => {
  const { store } = testStore();
  store.load(exampleSession(noir, "scry-stacks", 3));
  store.timeline.finish();
  const m = encounterModel(store.getSnapshot(), frameAt(1728, 934), store.game.content)!;
  const p = enc(store).pending!;
  if (p.choice !== "scryPlace") throw new Error("no scry");
  const arranger = arrangerOf(store);
  const uid = p.revealed[0]!.uid;
  arranger.set(discard(arranger.of(p), uid));
  const page = await mounted(createElement(StoreContext.Provider, { value: store }, createElement(ScryPanel, { m })));
  const row = () => page.of("div").filter((d) => d["data-scry-pos"] !== undefined).map((d) => Number(d["data-scry-card"])).sort();
  const g = scryGeometry(m.layout, p.window.length + p.revealed.length, p.by !== null);
  const to = slotRect(g, 0);
  const pointer = { pointerId: 1, button: 0, pointerType: "mouse", isPrimary: true };
  await page.press("data-scry-out", String(uid), { ...pointer, clientX: 0, clientY: 0 });
  const at = { ...pointer, clientX: g.panel.x + to.x + to.w / 2, clientY: g.panel.y + to.y + to.h / 2 };
  await page.tells("pointermove", at);
  await page.tells("pointerup", at);
  expect(arranger.of(p).kept[0]).toBe(uid);
  expect(row()).toEqual([...arranger.of(p).kept].sort());
});

// Regression (2026-12-24): it stayed in his hand at Escape, at the mouse's other button and as the window lost the focus, and lay wherever it was then let go.
it.each([
  ["Escape", { key: "Escape", preventDefault() {}, stopImmediatePropagation() {} }, "keydown"],
  ["the mouse's other button", { buttons: 3 }, "pointermove"],
  ["the focus lost", {}, "blur"],
])("goes home at %s, and its release puts it nowhere", async (_, how, kind) => {
  const { store } = testStore();
  store.load(exampleSession(noir, "scry-stacks", 3));
  store.timeline.finish();
  const m = encounterModel(store.getSnapshot(), frameAt(1728, 934), store.game.content)!;
  const p = enc(store).pending!;
  if (p.choice !== "scryPlace") throw new Error("no scry");
  const arranger = arrangerOf(store), before = arranger.of(p);
  const page = await mounted(createElement(StoreContext.Provider, { value: store }, createElement(ScryPanel, { m })));
  const g = scryGeometry(m.layout, p.window.length + p.revealed.length, p.by !== null), tray = trayRect(g);
  const pointer = { pointerId: 1, button: 0, buttons: 1, pointerType: "mouse", isPrimary: true };
  const at = { ...pointer, clientX: g.panel.x + tray.x + tray.w / 2, clientY: g.panel.y + tray.y + tray.h / 2 };
  await page.press("data-tip-acts", "true", { ...pointer, clientX: 0, clientY: 0 });
  await page.tells("pointermove", at);
  expect(page.of("div").find((d) => d["data-scry-held"] !== undefined)?.["data-lies"]).toBe("tray");
  await page.tells(kind, { ...at, ...how });
  await page.tells("pointerup", at);
  expect(arranger.of(p)).toEqual(before);
});
