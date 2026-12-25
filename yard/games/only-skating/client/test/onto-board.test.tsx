// A card a fight pays can be dragged onto her board, by mouse and by finger, as every card of a fight can be dragged
// (raise.tsx). Regressions (2026-12-24): the place for it was drawn with a dashed edge, and a card dragged to it did nothing;
// then only that place took one, and a card let go over the cards on her board went home.
// How a drag goes is the shell's own (packages/shell/test/drag*.test.ts). From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/onto-board.test.tsx

import type { ComponentType } from "react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape, ViewProps } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import client from "../index.tsx";
import { PHONE_PAGES } from "../phone/pages.tsx";
import type { Shape } from "../shape.tsx";
import { DROP, ZONE } from "../shape.tsx";
import { DESK_PAGES } from "../views.tsx";

afterEach(() => drags.set(null));

/** Where her board stands in this test, and a point no part of it is near. */
const BOARD = { x: 200, y: 540 }, BESIDE = { clientX: 100, clientY: 100 };
const first = client.frames.scripted().find((x) => { const s = x.save as GameState | null; return s?.screen.screen === "reward" && s.screen.queue[0]?.choice === "card"; })!.save as GameState;
/** Her board is full: twenty-five more than she has, in three rows. */
const hers = Object.values(first.run.deck), more = Array.from({ length: 25 }, (_, i) => ({ ...hers[i % hers.length]!, uid: 5000 + i }));
const pays = { ...first, run: { ...first.run, deck: { ...first.run.deck, ...Object.fromEntries(more.map((c) => [c.uid, c])) } } } as GameState;
/** Something's box on the page, by its own style in her board's (`inset: 0` is all of it). */
type Box = { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number };
const boxOf = (style: Readonly<Record<string, unknown>>, board: { readonly width: number; readonly height: number }): Box => {
  const px = (name: string, all: number) => (Number(style["inset"]) === 0 ? all : Number.parseFloat(String(style[name])));
  const [left, top] = [BOARD.x + px("left", 0), BOARD.y + px("top", 0)];
  return { left, top, right: left + px("width", board.width), bottom: top + px("height", board.height) };
};
const middle = (b: Box) => ({ clientX: (b.left + b.right) / 2, clientY: (b.top + b.bottom) / 2 });
/** The page that offers a won fight's cards. */
async function offered(w: number, h: number) {
  const form = h < 500 ? "phone" : "desk", b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error("no box");
  for (const listens of ["addEventListener", "removeEventListener"]) vi.stubGlobal(listens, () => undefined);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(pays as Shape["state"]);
  store.settleNow();
  const Page = (form === "phone" ? PHONE_PAGES : DESK_PAGES).reward as ComponentType<ViewProps<Shape>>;
  const on = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box, model: store.getSnapshot().model, send: (msg) => store.send(msg) }))));
  const key = store.getSnapshot().model.legal.find((l) => l.action.t === "takeCard")!.key as string;
  return { store, on, key, deck: () => store.getSnapshot().model.obs!.run.deck.length };
}

describe.each([["by mouse", 1728, 934, "mouse"], ["by finger", 844, 390, "touch"]] as const)("a card a fight pays, %s", (_, w, h, pointerType) => {
  it("is dragged onto her board, over any part of it, and is taken by no other place", async () => {
    const { store, on, key, deck } = await offered(w, h), had = deck();
    expect(on.of("div").filter((x) => x["data-drop"] !== undefined).map((x) => x["data-drop"])).toEqual([DROP.board]);
    const drawn = on.styleOf("data-her-board"), board = { width: Number.parseFloat(String(drawn["width"])), height: Number.parseFloat(String(drawn["height"])) };
    const takes = boxOf(on.styleOf("data-drop", DROP.board), board), cards = on.styles("data-stuck").map((x) => middle(boxOf(x, board)));
    expect(cards).toHaveLength(had);
    const firstOfAll = cards.reduce((a, b) => (b.clientX + b.clientY < a.clientX + a.clientY ? b : a)), under = { clientX: BOARD.x + board.width / 2, clientY: BOARD.y + board.height + 60 };
    const place = (name: string) => ({ dataset: { drop: name }, parentElement: null, getBoundingClientRect: () => takes });
    const drag = async (to: { readonly clientX: number; readonly clientY: number }, name: string = DROP.board) => {
      vi.spyOn(document, "querySelectorAll").mockImplementation(((what: string) => (what === "[data-drop]" ? [place(name)] : [])) as never);
      const at = { button: 0, isPrimary: true, pointerId: 1, pointerType };
      await on.press("data-raises", key, { ...at, clientX: 5, clientY: 5 });
      await on.tells("pointermove", { ...at, clientX: 60, clientY: 60 });
      await on.tells("pointermove", { ...at, ...to });
      return () => on.tells("pointerup", { ...at, ...to });
    };
    // As long as it is in the air the place is marked, and otherwise where it would be taken.
    const marked = () => on.of("span").filter((x) => x["data-takes"] !== undefined).map((x) => [x["data-takes"], x["data-takes-over"] !== undefined]);
    expect(marked()).toEqual([]);
    // Let go anywhere else, on the page under her board too, it goes home and nothing is taken.
    for (const to of [BESIDE, under]) {
      const letGo = await drag(to);
      expect([drags.get()?.from, marked()]).toEqual([ZONE.reward, [[DROP.board, false]]]);
      await letGo();
      expect([deck(), marked()]).toEqual([had, []]);
    }
    let letGo = await drag(firstOfAll, DROP.stage);
    expect(drags.get()?.over).toBe(null);
    await letGo();
    expect(deck()).toBe(had);
    // Over the first of her cards, at the board's other end from the place it goes to, and over that place.
    for (const to of [firstOfAll, { clientX: BOARD.x + board.width * 0.92, clientY: BOARD.y + board.height / 2 }]) {
      letGo = await drag(to);
      expect(marked()).toEqual([[DROP.board, true]]);
      await letGo();
      expect(deck()).toBe(had + 1);
      await on.after(() => store.undo());
      expect(deck()).toBe(had);
    }
  });

  // Regression (2026-12-24, somebody who played it): one held by its corner hung far from the pointer over her board, half of it off the page.
  it("stays in the hand that holds it as it gets small over her board, wherever on it it was taken", async () => {
    const { on } = await offered(w, h), uid = Number(on.of("div").find((x) => x["data-card-uid"] !== undefined)?.["data-card-uid"]);
    expect(uid).toBeGreaterThan(0);
    const board = { left: 240, top: 550, right: 1500, bottom: 780 }, at = { x: 860, y: 700 }, card = { w: 300, h: 430 };
    vi.spyOn(document, "querySelectorAll").mockImplementation(((what: string) => (what === "[data-drop]" ? [{ dataset: { drop: DROP.board }, parentElement: null, getBoundingClientRect: () => board }] : [])) as never);
    for (const [across, down] of [[0.05, 0.05], [0.95, 0.05], [0.5, 0.5], [0.05, 0.95], [0.95, 0.95]] as const) {
      await on.after(() => drags.set({ uid, from: ZONE.reward, x: at.x + (0.5 - across) * card.w, y: at.y + (0.5 - down) * card.h, grab: { x: card.w / 2, y: card.h / 2 }, ...card, at, over: DROP.board }));
      const ghost = on.styleOf("data-drag-ghost", String(uid)), [left, top] = [Number.parseFloat(String(ghost["left"])), Number.parseFloat(String(ghost["top"]))], held = `held at ${across}, ${down}`;
      expect((at.x - left) / (card.w * 0.42), held).toBeCloseTo(across, 2);
      // A finger has it whole over itself.
      if (pointerType === "touch") expect(at.y - top - card.h * 0.42, held).toBeCloseTo(6, 2);
      else expect((at.y - top) / (card.h * 0.42), held).toBeCloseTo(down, 2);
    }
    await on.after(() => drags.set(null));
  });
});
