// A card a fight pays can be dragged to the free place on her board, by mouse and by finger, as every card of a fight can be
// dragged (raise.tsx). Regression (2026-12-24): the place was drawn with a dashed edge, and a card dragged to it did nothing.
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

/** Where the page stands in this test: its free place, and the card let go at a point. */
const PLACE = { left: 600, top: 300, right: 700, bottom: 360 }, OVER = { clientX: 650, clientY: 330 }, BESIDE = { clientX: 100, clientY: 100 };
const pays = client.frames.scripted().find((x) => { const s = x.save as GameState | null; return s?.screen.screen === "reward" && s.screen.queue[0]?.choice === "card"; })!.save as GameState;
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
  it("is dragged to the free place on her board, which takes it, and is taken by no other place", async () => {
    const { store, on, key, deck } = await offered(w, h), had = deck();
    expect(on.of("div").filter((x) => x["data-drop"] !== undefined).map((x) => x["data-drop"])).toEqual([DROP.board]);
    const place = (name: string) => ({ dataset: { drop: name }, parentElement: null, getBoundingClientRect: () => PLACE });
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
    // Let go anywhere else, it goes home and nothing is taken.
    let letGo = await drag(BESIDE);
    expect([drags.get()?.from, marked()]).toEqual([ZONE.reward, [[DROP.board, false]]]);
    await letGo();
    expect([deck(), marked()]).toEqual([had, []]);
    letGo = await drag(OVER, DROP.stage);
    expect(drags.get()?.over).toBe(null);
    await letGo();
    expect(deck()).toBe(had);
    letGo = await drag(OVER);
    expect(marked()).toEqual([[DROP.board, true]]);
    await letGo();
    expect(deck()).toBe(had + 1);
    await on.after(() => store.undo());
    expect(deck()).toBe(had);
  });
});
