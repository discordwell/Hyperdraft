// The lamp on Work (client/work-lamp.tsx): dark while a card can still be laid, lit once nothing is left to lay, dark again
// with a card taken back. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/work-lamp.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { LESSON_ROWS, LESSON_STEPS } from "../../content/lesson.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import client from "../index.tsx";
import type { CourseTurn, Shape, Spot } from "../shape.tsx";
import { KEY } from "../shape.tsx";
import { nothingToLay } from "../work-lamp.tsx";

const desk = boxFor({ w: 1728, h: 934 });
if (!desk.ok) throw new Error("no box");
const lampOf = (store: Store<Shape>): string | undefined => /data-work-lamp="(\w+)"/.exec(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(Page, { box: desk.box }))))?.[1];

it("lights up with nothing left to lay, and is dark again once a card is taken back", () => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.openBoards(LESSON_STEPS.indexOf("order"));
  const deck = store.obs()!.inner.run.deck;
  const row = LESSON_ROWS.order.map(([card, at]) => KEY.lay(deck.find((d) => d.card === kindId(card))!.uid as unknown as number, at));
  const press = (key: string): void => {
    expect(store.press(key), key).toBeNull();
    store.settleNow();
  };
  expect(row).toHaveLength(2);
  const seen = [lampOf(store)];
  for (const key of row) {
    press(key);
    seen.push(lampOf(store));
  }
  expect(seen).toEqual(["dark", "dark", "lit"]);
  expect(store.undo()).toBe(true);
  expect(lampOf(store)).toBe("dark");
  press(row[1]!);
  expect(lampOf(store)).toBe("lit");
});

it("counts a card that lies only by sending a laid one back as nothing left to lay", () => {
  const turn = (...spots: readonly Spot[]) => ({ spots: { 1: spots } }) as unknown as CourseTurn;
  const no: Spot = { why: "It is frozen." };
  expect(nothingToLay(turn(no, { key: KEY.lay(1, 1), back: [2] }))).toBe(true);
  expect(nothingToLay(turn(no, { key: KEY.lay(1, 1), back: [] }))).toBe(false);
  expect(nothingToLay(turn(no, { key: KEY.lay(1, 1) }))).toBe(false);
  expect(nothingToLay(null)).toBe(false);
});

// Found 2026-12-23: "Then press Work." stood over the lamp as it lit.
it("is kept clear by the guide's words, as all else they name is on a fight's page", () => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.openBoards(LESSON_STEPS.indexOf("order"));
  const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(Page, { box: desk.box })));
  const clear = client.tutorial!.find((s) => s.id === "work")!.clear!;
  expect(clear).toContain("[data-work-lamp]");
  for (const [, name] of clear.matchAll(/\[(data-[a-z-]+)/g)) if (name !== "data-stage-line") expect(page, name).toContain(name);
});

// Found 2026-12-23: the dust off a row that lands stood over the names of the cards laid on it.
it("has the row's dust behind a laid card", () => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.openBoards(LESSON_STEPS.indexOf("order"));
  const [card, at] = LESSON_ROWS.order[0]!, uid = store.obs()!.inner.run.deck.find((d) => d.card === kindId(card))!.uid as unknown as number;
  expect(store.press(KEY.lay(uid, at))).toBeNull();
  store.settleNow();
  const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(Page, { box: desk.box })));
  const depth = (mark: string): number => Number(/z-index:(\d+)/.exec(new RegExp(`<[^>]*${mark}[^>]*>`).exec(page)![0])![1]);
  expect(depth("data-row-dust")).toBeLessThan(depth(KEY.lift(uid)));
});
