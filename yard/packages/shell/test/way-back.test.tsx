// The list of the way back (src/ui/WayBack.tsx) under a pointer, on a page that takes long to come.

import { createElement } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import type { DesignBox, GameShape } from "../src/game.ts";
import { WayBack } from "../src/ui/WayBack.tsx";
import { mounted } from "./mounted.ts";

afterEach(() => vi.useRealTimers());

const BOX: DesignBox = { size: { w: 1440, h: 900 }, scale: 1, offset: { x: 0, y: 0 }, fx: 1, fy: 1, form: "desk" };

// Regression (one game's lead, 2026-12-24): each line the pointer had gone over in the meantime was shown, one after the other.
it("shows the line the pointer rests on, and none it went over while the page took long to come", async () => {
  vi.useFakeTimers();
  const waiting: (() => void)[] = [], shown: (number | null)[] = [];
  const picture = (): void => waiting.splice(0).forEach((then) => then());
  vi.stubGlobal("requestAnimationFrame", (then: () => void) => waiting.push(then));
  const lines = [4, 3, 2, 1].map((at) => ({ at, where: at === 4 ? "here" : "back", says: `Step ${at}`, sign: null }));
  const store = { game: { glyphs: {} }, wayList: () => ({ by: null, list: { lines, ends: "", at: 4 } }), peek: (at: number | null) => shown.push(at) } as unknown as Store<GameShape>;
  const { point } = await mounted(createElement(StoreContext.Provider, { value: store }, createElement(WayBack, { box: BOX })));
  const goes = (at: number) => point("data-way", String(at), { pointerType: "mouse", clientX: 10, clientY: at * 30 });
  await goes(3);
  vi.advanceTimersByTime(200);
  await goes(2);
  picture();
  expect(shown).toEqual([]);
  vi.advanceTimersByTime(200);
  await goes(1);
  picture();
  vi.advanceTimersByTime(200);
  picture();
  expect(shown).toEqual([1]);
});
