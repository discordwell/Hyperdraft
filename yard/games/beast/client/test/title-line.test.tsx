// The line through him on the title (title-line.tsx), as a hand moves it. The page's own frames are stepped by hand here.
// From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/title-line.test.tsx

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CANVAS, REST } from "../title-lies.ts";
import type { Pressed } from "../title-line.tsx";
import { takeLine } from "../title-line.tsx";

const WIDE = 1000;
const REST_PX = (REST / CANVAS.w) * WIDE;

let now = 0;
let frames: ((t: number) => void)[] = [];
beforeEach(() => {
  now = 0;
  frames = [];
  vi.stubGlobal("requestAnimationFrame", (f: (t: number) => void) => frames.push(f));
  vi.stubGlobal("cancelAnimationFrame", () => (frames = []));
  vi.spyOn(performance, "now").mockImplementation(() => now);
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
/** The page's time goes on. */
function goesOn(ms: number): void {
  for (let t = 0; t < ms; t += 16) {
    now += 16;
    const due = frames;
    frames = [];
    for (const f of due) f(now);
    vi.advanceTimersByTime(16);
  }
}

/** The picture `WIDE` px wide with its line, and what is done on it. */
function page(still = false) {
  const said = new Map<string, string>(), marks = new Set(["data-opens"]), pressed: Pressed[] = [];
  const place = (left: number) => ({ left, top: 0, width: WIDE, height: (WIDE * CANVAS.h) / CANVAS.w });
  const at = (): number => (parseFloat(said.get("--cut") ?? `${(REST / CANVAS.w) * 100}`) / 100) * WIDE;
  const box = {
    style: { setProperty: (k: string, v: string) => said.set(k, v) },
    getBoundingClientRect: () => place(0),
    querySelector: () => ({ getBoundingClientRect: () => place(at()) }),
    querySelectorAll: () => [],
    hasAttribute: (k: string) => marks.has(k),
    removeAttribute: (k: string) => marks.delete(k),
  };
  const hold = Object.assign(new EventTarget(), { setPointerCapture: () => {}, setAttribute: () => {}, removeAttribute: () => {} });
  takeLine(box as unknown as HTMLElement, hold as unknown as HTMLElement, still, (what) => pressed.push(what));
  const does = (type: string, clientX: number, clientY = 300, pointerType = "mouse") => hold.dispatchEvent(Object.assign(new Event(type), { clientX, clientY, pointerType, pointerId: 1, button: 0 }));
  return { at, does, pressed, swing: () => parseFloat(said.get("--swing") ?? "0") };
}

describe("the line on the title", () => {
  it("goes with a pointer that comes near it, lazily, and back to its rest once that has left", () => {
    const p = page();
    p.does("pointermove", 900);
    goesOn(500);
    expect(p.at()).toBeCloseTo(REST_PX);
    p.does("pointermove", REST_PX + 40);
    p.does("pointermove", 700);
    goesOn(100);
    expect(p.at()).toBeGreaterThan(REST_PX);
    expect(p.at()).toBeLessThan(560);
    goesOn(3000);
    expect(p.at()).toBeCloseTo(700, 0);
    p.does("pointerleave", 1200);
    goesOn(1000);
    expect(p.at()).toBeCloseTo(700, 0);
    goesOn(6000);
    expect(p.at()).toBeCloseTo(REST_PX, 0);
  });

  it("is dragged by a finger, no further than past his hands, and stays where it is let go", () => {
    const p = page();
    p.does("pointerdown", 500, 300, "touch");
    p.does("pointermove", 1400, 300, "touch");
    goesOn(600);
    expect([p.at() > 900, p.at() < WIDE]).toEqual([true, true]);
    p.does("pointermove", 200, 300, "touch");
    p.does("pointerup", 200, 300, "touch");
    goesOn(6000);
    expect(p.at()).toBeCloseTo(200, 0);
    expect(p.pressed).toEqual([]);
  });

  it("stands still with calm pictures, but for a hand that drags it", () => {
    const p = page(true);
    p.does("pointermove", REST_PX + 10);
    p.does("pointermove", 800);
    goesOn(2000);
    expect(p.at()).toBeCloseTo(REST_PX);
    p.does("pointerdown", 400);
    p.does("pointermove", 800);
    p.does("pointerup", 800);
    goesOn(2000);
    expect(p.at()).toBeCloseTo(800, 0);
  });

  it("tells a press on the cage from one on him, and the cage swings and comes to rest", () => {
    const p = page();
    for (const [x, y] of [[800, 470], [420, 300], [30, 700]] as const) {
      p.does("pointerdown", x, y);
      p.does("pointerup", x, y);
    }
    expect(p.pressed).toEqual(["cage", "him"]);
    goesOn(200);
    expect(Math.abs(p.swing())).toBeGreaterThan(3);
    goesOn(9000);
    expect(Math.abs(p.swing())).toBeLessThan(0.1);
  });
});
