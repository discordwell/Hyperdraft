// A press that takes a step takes one (ui/click.ts `useStepsOnce`), where nothing of the step plays that the player did not
// start: at the pace Instant, and for any step that shows nothing. While the foes' turn plays, test/replay-tap.test.ts.

import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";
import type * as Click from "../src/ui/click.ts";
import { createReplayer } from "../src/stage/timeline.ts";
import { testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";

const END = { x: 1500, y: 870 };

/** The page's store and its window, with what App.tsx does of it: END TURN is pressed at `END`, and the page is drawn anew. */
async function page(speed: "instant" | "normal") {
  const { store } = testStore({ speed, ...(speed === "normal" ? { replayer: createReplayer } : {}) });
  store.newRun("regular", { seed: 1, mode: "fixture" });
  const heard = new EventTarget();
  const hears = { addEventListener: heard.addEventListener.bind(heard), removeEventListener: heard.removeEventListener.bind(heard) };
  vi.stubGlobal("window", hears);
  vi.resetModules();
  const click: typeof Click = await import("../src/ui/click.ts");
  const Page = (props: { readonly taken: object | null }) => (click.useStepsOnce(props.taken, () => store.interceptsInput()), null);
  const drawn = () => createElement(Page, { taken: store.lastTaken() });
  const on = await mounted(drawn(), hears);
  return {
    store,
    click,
    /** A click on the window `ms` from now, as a browser says it; whether the page hears it. `does`: what it presses. */
    press: async (at: { readonly x: number; readonly y: number }, does: () => void = () => undefined, ms = 0, detail = 1) => {
      const e = Object.defineProperties(new Event("click", { cancelable: true }), { clientX: { value: at.x }, clientY: { value: at.y }, timeStamp: { value: performance.now() + ms }, detail: { value: detail } });
      heard.dispatchEvent(e);
      if (!e.defaultPrevented) await on.after(() => (does(), on.draw(drawn())));
      return !e.defaultPrevented;
    },
  };
}

describe("a press that takes a step", () => {
  // Regression (a game's lead, 2026-12-24, on a machine that fidgets): at Instant a double click on END TURN ended two turns, and
  // one on a stop of the map took up a card of the fight it led to.
  it("takes one, where the second of two quick ones comes and the next page stands there already", async () => {
    const { store, press } = await page("instant");
    const end = () => void store.press("end");
    expect(await press(END, end)).toBe(true);
    const one = store.lastTaken();
    expect(one).not.toBeNull();
    expect(await press({ x: END.x + 3, y: END.y - 2 }, end, 90), "the second of the double click").toBe(false);
    expect(store.lastTaken()).toBe(one);
  });

  it("leaves a press elsewhere, a key's and one with the next page in sight as they are", async () => {
    for (const [why, at, ms, detail] of [["elsewhere", { x: 900, y: 400 }, 90, 1], ["a key's", { x: 0, y: 0 }, 90, 0], ["later", END, 900, 1]] as const) {
      const { store, press } = await page("instant");
      await press(END, () => void store.press("end"));
      expect(await press(at, undefined, ms, detail), why).toBe(true);
    }
  });

  it("has a machine that presses at once ask by the place it presses", async () => {
    const { store, press, click } = await page("instant");
    await press(END, () => void store.press("end"));
    const at = performance.now() + 60;
    expect([click.isGuarded({ ...END, at }), click.isGuarded({ x: 900, y: 400, at }), click.isGuarding(at)]).toEqual([true, false, false]);
  });

  it("keeps nothing from the presses that go back over steps, nor from those that hurry the foes' turn on", async () => {
    const back = await page("instant");
    await back.press(END, () => void back.store.press("end"));
    await back.press({ x: 40, y: 40 }, () => void back.store.undo(), 700);
    expect(await back.press({ x: 40, y: 40 }, undefined, 780), "UNDO pressed fast").toBe(true);
    const plays = await page("normal");
    await plays.press(END, () => void plays.store.press("end"));
    expect(plays.store.interceptsInput()).toBe(true);
    expect(await plays.press(END, undefined, 90), "told apart by the page's own root").toBe(true);
  });
});
