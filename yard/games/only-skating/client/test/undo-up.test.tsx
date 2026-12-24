// What a page has brought up over itself (closer.tsx, shop.tsx) once a choice made there is taken back: the page as it
// stood, and nothing up on it that she did not bring up again.
// Regression (2026-12-24): a card taken out at the Shop and taken back stood the deck open over the cart again, and the
// first of two cards fixed, or a sleep the gods' offer outlasts, brought its close look back up.

import { createElement } from "react";
import { expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { atShop, keysOf, until } from "../../test/helpers/stops.ts";
import { CLOSER } from "../closer-names.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

const desk = boxFor({ w: 1728, h: 934 }, "desk");
if (!desk.ok) throw new Error("1728x934 draws no box");
const box = desk.box;

async function page(state: GameState, /** Whether what a choice plays is still playing when it is taken back. */ plays = false) {
  for (const listens of ["addEventListener", "removeEventListener"]) vi.stubGlobal(listens, () => undefined);
  vi.stubGlobal("CSS", { escape: (s: string) => s });
  for (const frame of ["requestAnimationFrame", "cancelAnimationFrame"]) vi.stubGlobal(frame, () => 0);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  if (plays) store.setSettings({ speed: "normal" });
  const on = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
  Object.assign(document.body, { matches: () => false });
  const press = async (name: string) => (await on.point("data-control", name), await on.click());
  return {
    store,
    press,
    controls: () => on.of("button").map((x) => x["data-control"]),
    undos: () => ({ buttons: on.of("button").filter((x) => x["data-control"] === "undo").length, onKerb: on.styles("data-undo").length }),
    up: () => on.of("div").map((x) => x["data-region"]).filter((r) => r === "closer" || r === "take-out"),
    does: (key: string) => on.after(() => (store.press(key), store.settleNow())),
    undo: () => on.after(() => void store.send({ kind: "undo" })),
  };
}
const legal = (store: Store<Shape>, t: string) => store.getSnapshot().legal.find((l) => l.action.t === t)!;

it("a card taken out and taken back leaves her at the cart, the deck shut", async () => {
  const at = atShop(), p = await page({ ...at, run: { ...at.run, gold: 900 } });
  await p.press(TAKE_OUT.open);
  expect(p.up()).toEqual(["take-out"]);
  await p.does(legal(p.store, "removeCard").key);
  expect(p.up()).toEqual([]);
  await p.undo();
  expect(p.controls()).toContain(TAKE_OUT.open);
  expect(p.up()).toEqual([]);
});

it("the first of two cards fixed and taken back is not up again", async () => {
  const at = atShop(), p = await page({ ...at, screen: { screen: "study", left: 2, paid: true, does: "upgrade" } as never });
  const fix = legal(p.store, "upgrade");
  const name = p.controls().find((c) => c === CLOSER.at(`upgrade:${String((fix.action as { readonly card: number }).card)}`))!;
  await p.press(name);
  expect(p.up()).toEqual(["closer"]);
  await p.does(fix.key);
  expect(p.store.getSnapshot().shell.undoDepth).toBe(1);
  expect(p.up()).toEqual([]);
  await p.undo();
  expect(p.controls()).toContain(name);
  expect(p.up()).toEqual([]);
});

// Regression (2026-12-24): with everything at a stop taken back, Regular's UNDO went from the kerb to a second place, up
// beside the deck, where the shell puts one on a page that has none.
it("UNDO has one place, on the kerb, whatever there is to take back", async () => {
  const at = atShop(), p = await page({ ...at, run: { ...at.run, gold: 900 } });
  await p.does(legal(p.store, "buyCard").key);
  expect(p.undos()).toEqual({ buttons: 1, onKerb: 1 });
  await p.undo();
  expect(p.store.getSnapshot().shell.undoDepth).toBe(0);
  expect(p.undos()).toEqual({ buttons: 1, onKerb: 1 });
});

it("a sleep taken back while she still sinks into the hammock leaves her at the Rest", async () => {
  const at = until(1, (s) => keysOf(s).includes("offDuty:rest") && s.screen.screen === "board"), p = await page({ ...at, run: { ...at.run, hp: at.run.maxHp - 30 } }, true);
  const name = CLOSER.at("offDuty:rest");
  await p.press(name);
  await p.press(CLOSER.take);
  const { busy, undoDepth } = p.store.getSnapshot().shell;
  expect([busy, undoDepth, p.up()]).toEqual([true, 1, ["closer"]]);
  await p.undo();
  expect(p.store.getSnapshot().shell.undoDepth).toBe(0);
  expect(p.up()).toEqual([]);
  await p.press(name);
  expect(p.controls()).toContain(CLOSER.take);
});

// Regression (Act 4 played on the page, 2026-12-24): at a Rest where the gods offer, the hammock brought up had WALK ON over its own
// button: the sleep could not be taken, and the press turned the gods' gift down.
it("the hammock brought up beside the gods' offer has the page's way on to itself", async () => {
  const at = until(1, (s) => keysOf(s).includes("offDuty:rest") && keysOf(s).includes("mech:debt:walk")), p = await page({ ...at, run: { ...at.run, hp: at.run.maxHp - 30 } });
  expect(p.controls()).toContain("walk-on");
  await p.press(CLOSER.at("offDuty:rest"));
  expect(p.controls()).toContain(CLOSER.take);
  expect(p.controls()).not.toContain("walk-on");
});
