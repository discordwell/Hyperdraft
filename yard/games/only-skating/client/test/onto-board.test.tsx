// A card a fight pays can be dragged onto her board, by mouse and by finger, as every card of a fight can be dragged
// (raise.tsx). Regressions (2026-12-24): the place for it was drawn with a dashed edge, and a card dragged to it did nothing;
// then only that place took one, and a card let go over the cards on her board went home.
// How a drag goes is the shell's own (packages/shell/test/drag*.test.ts).

import type { ComponentType } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ViewProps } from "../../../../packages/shell/src/game.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { PHONE_PAGES } from "../phone/pages.tsx";
import type { Shape } from "../shape.tsx";
import { DROP, ZONE } from "../shape.tsx";
import { DESK_PAGES } from "../views.tsx";
import type { Form } from "./page.tsx";
import { boxAt, frame, live, storeAt } from "./page.tsx";

afterEach(() => drags.set(null));

type Box = { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number };
/** Where her board stands in this test. */
const BOARD = { x: 200, y: 540 };
/** Something's box on the page, by its own style in her board's (`inset: 0` is all of it). */
const boxOf = (style: Readonly<Record<string, unknown>>, board: { readonly width: number; readonly height: number }): Box => {
  const px = (name: string, all: number) => (Number(style["inset"]) === 0 ? all : Number.parseFloat(String(style[name])));
  const [left, top] = [BOARD.x + px("left", 0), BOARD.y + px("top", 0)];
  return { left, top, right: left + px("width", board.width), bottom: top + px("height", board.height) };
};
const middle = (b: Box) => ({ clientX: (b.left + b.right) / 2, clientY: (b.top + b.bottom) / 2 });
/** The page has one place that takes a card, by this name and in this box. */
const takes = (name: string, at: Box) => vi.spyOn(document, "querySelectorAll").mockImplementation(((what: string) => (what === "[data-drop]" ? [{ dataset: { drop: name }, parentElement: null, getBoundingClientRect: () => at }] : [])) as never);

/** The page that offers a won fight's cards, her board full: twenty-five more than she has, in three rows. */
async function offered(form: Form) {
  const pays = structuredClone(frame("reward")), hers = Object.values(pays.run.deck);
  for (let i = 0; i < 25; i++) Object.assign(pays.run.deck, { [5000 + i]: { ...hers[i % hers.length]!, uid: 5000 + i } });
  const store = storeAt(pays), Page = (form === "phone" ? PHONE_PAGES : DESK_PAGES).reward as ComponentType<ViewProps<Shape>>;
  const on = await live(store, form, <Page box={boxAt(form)} model={store.getSnapshot().model} send={(msg) => store.send(msg)} />);
  return { store, on, deck: () => store.getSnapshot().model.obs!.run.deck.length };
}

describe.each([["mouse", "desk"], ["touch", "phone"]] as const)("a card a fight pays, by %s", (pointerType, form) => {
  it("is dragged onto her board, over any part of it, and is taken by no other place", async () => {
    const { store, on, deck } = await offered(form), had = deck(), key = store.getSnapshot().model.legal.find((l) => l.action.t === "takeCard")!.key as string;
    const drawn = on.styleOf("data-her-board"), board = { width: Number.parseFloat(String(drawn["width"])), height: Number.parseFloat(String(drawn["height"])) };
    const place = boxOf(on.styleOf("data-drop", DROP.board), board), cards = on.styles("data-stuck").map((x) => middle(boxOf(x, board)));
    expect(cards).toHaveLength(had);
    // As long as it is in the air the place is marked, and otherwise where it would be taken.
    const marked = () => on.of("span").filter((x) => x["data-takes"] !== undefined).map((x) => [x["data-takes"], x["data-takes-over"] !== undefined]);
    const letsGo = async (to: { readonly clientX: number; readonly clientY: number }, over: boolean, name: string = DROP.board) => {
      takes(name, place);
      const at = { button: 0, isPrimary: true, pointerId: 1, pointerType };
      await on.press("data-raises", key, { ...at, clientX: 5, clientY: 5 });
      await on.tells("pointermove", { ...at, clientX: 60, clientY: 60 });
      await on.tells("pointermove", { ...at, ...to });
      if (name === DROP.board) expect(marked()).toEqual([[DROP.board, over]]);
      await on.tells("pointerup", { ...at, ...to });
      expect(deck()).toBe(had + (over ? 1 : 0));
      if (!over) expect(marked()).toEqual([]);
    };
    const first = cards.reduce((a, b) => (b.clientX + b.clientY < a.clientX + a.clientY ? b : a));
    // Let go anywhere else, on the page under her board too, it goes home and nothing is taken.
    await letsGo({ clientX: 100, clientY: 100 }, false);
    await letsGo({ clientX: BOARD.x + board.width / 2, clientY: BOARD.y + board.height + 60 }, false);
    await letsGo(first, false, DROP.stage);
    // Over the first of her cards, at the board's other end from the place it goes to, and over that place.
    for (const to of [first, { clientX: BOARD.x + board.width * 0.92, clientY: BOARD.y + board.height / 2 }]) {
      await letsGo(to, true);
      await on.after(() => store.undo());
      expect(deck()).toBe(had);
    }
  });

  // Regression (2026-12-24, somebody who played it): one held by its corner hung far from the pointer over her board, half of it off the page.
  it("stays in the hand that holds it as it gets small over her board, wherever on it it was taken", async () => {
    const { on } = await offered(form), uid = Number(on.of("div").find((x) => x["data-card-uid"] !== undefined)!["data-card-uid"]);
    const at = { x: 860, y: 700 }, card = { w: 300, h: 430 }, px = (x: unknown) => Number.parseFloat(String(x));
    takes(DROP.board, { left: 240, top: 550, right: 1500, bottom: 780 });
    for (const [across, down] of [[0.05, 0.05], [0.5, 0.5], [0.95, 0.95]] as const) {
      await on.after(() => drags.set({ uid, from: ZONE.reward, x: at.x + (0.5 - across) * card.w, y: at.y + (0.5 - down) * card.h, grab: { x: card.w / 2, y: card.h / 2 }, ...card, at, over: DROP.board }));
      const ghost = on.styleOf("data-drag-ghost", String(uid)), small = 0.42, held = `held at ${across}, ${down}`;
      expect((at.x - px(ghost["left"])) / (card.w * small), held).toBeCloseTo(across, 2);
      // A finger has it whole over itself.
      if (pointerType === "touch") expect(at.y - px(ghost["top"]) - card.h * small, held).toBeCloseTo(6, 2);
      else expect((at.y - px(ghost["top"])) / (card.h * small), held).toBeCloseTo(down, 2);
    }
  });
});
