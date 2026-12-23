// What the pointer hears on the pages.

import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { answers } from "../client/move/answer.ts";

const heard: string[] = [];
const says = { feels: () => void heard.push("take"), lay: () => void heard.push("lay"), no: () => void heard.push("no"), empty: () => void heard.push("empty") };

/** Enough of a page to be pointed at. */
class Thing { readonly isConnected = true; closest(css: string): Thing | null { return css.startsWith("button") ? this : null; } }
const ears = new Map<string, (e: object) => void>();
/** As the browser tells of it: what is newly under the pointer comes with no movement of its own, whoever moved. */
const mouse = (type: "pointerover" | "pointermove", target: Thing, x: number, by = "mouse"): void => ears.get(type)?.({ target, clientX: x, clientY: 0, movementX: 0, movementY: 0, pointerType: by });

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("Element", Thing);
  vi.stubGlobal("addEventListener", (type: string, f: (e: object) => void) => ears.set(type, f));
  heard.length = 0;
  answers(says);
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

test("a mouse that comes to rest on a button is answered; a sweep over many, a finger and a page that comes under a still mouse are not", () => {
  vi.advanceTimersByTime(1000);
  mouse("pointerover", new Thing(), 10); mouse("pointermove", new Thing(), 10);
  vi.advanceTimersByTime(200);
  expect(heard).toEqual(["take"]);
  for (let i = 0; i < 8; i++) { mouse("pointerover", new Thing(), 20 + i); vi.advanceTimersByTime(20); }
  expect(heard).toEqual(["take"]);
  vi.advanceTimersByTime(200);
  expect(heard).toEqual(["take", "take"]);
  mouse("pointerover", new Thing(), 27);
  mouse("pointerover", new Thing(), 90, "touch");
  vi.advanceTimersByTime(200);
  expect(heard).toEqual(["take", "take"]);
});
