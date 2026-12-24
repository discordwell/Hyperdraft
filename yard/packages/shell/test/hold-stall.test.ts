// A finger's hold on a page busy as it lands (ui/Tip.tsx `Tips.touchDown`/`touchUp`): the hold is timed from the press's
// own `timeStamp`, and decided on the lift, so a hold of 400 ms opens the words of what acts however late its handler
// ran, and a quick tap stays a tap. The browser's order is gfx/input/stall.touch.spec.ts.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Press, TipWords, TouchAt } from "../src/ui/Tip.tsx";
import { TIP_PRESS_MS, Tips } from "../src/ui/Tip.tsx";
import { whenHeld } from "../src/ui/hold.ts";

function anchor(tips: Tips, title: string, acts: boolean) {
  const el = { isConnected: true } as HTMLElement;
  const took = { n: 0 };
  const words: TipWords = { title, line: `${title}'s line.` };
  const press: Press = { id: tips.id(), el, from: el, words: () => words, acts, took: () => void took.n++, untook: () => void took.n-- };
  return { press, took };
}

const at = (timeStamp: number, x = 100, y = 100): TouchAt => ({ pointerId: 7, clientX: x, clientY: y, timeStamp });
const open = (tips: Tips) => tips.get()?.words.title ?? null;

describe("a finger's hold on a busy page", () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] }));
  afterEach(() => vi.useRealTimers());

  // Regression (delve-phone's second player, 2026-12-20): the hold's timer started when the handler ran, so a finger
  // held 400 ms while the page was busy as it landed lifted before the timer ran: read as a tap, the control acted.
  it("opens a control's words on a lift 400 ms after the press, though its handler ran 600 ms late", () => {
    const tips = new Tips({ win: new EventTarget(), doc: new EventTarget() });
    const end = anchor(tips, "End turn", true);
    const landed = performance.now() - 600;
    tips.touchDown(end.press, at(landed));
    tips.touchUp(at(landed + TIP_PRESS_MS + 50));
    expect(open(tips)).toBe("End turn");
    expect(end.took.n, "its release click is taken: the control does not act").toBe(1);
  });

  it("leaves a quick tap on a busy page a tap: the control acts, no words", () => {
    const tips = new Tips({ win: new EventTarget(), doc: new EventTarget() });
    const end = anchor(tips, "End turn", true);
    const landed = performance.now() - 600;
    tips.touchDown(end.press, at(landed));
    tips.touchUp(at(landed + 120));
    expect(open(tips)).toBeNull();
    expect(end.took.n).toBe(0);
  });

  it("times the hold's timer from the press: a press handled 300 ms late opens its words 100 ms on", () => {
    const tips = new Tips({ win: new EventTarget(), doc: new EventTarget() });
    const end = anchor(tips, "End turn", true);
    tips.touchDown(end.press, at(performance.now() - 300));
    vi.advanceTimersByTime(TIP_PRESS_MS - 300 + 5);
    expect(open(tips)).toBe("End turn");
  });
});

// A page busy past the hold's time as a finger taps: its timer and the finger's lift both wait, and either may come first.
describe("a lift that waits behind a busy page", () => {
  let now = 0;
  beforeEach(() => {
    now = 0;
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    vi.spyOn(performance, "now").mockImplementation(() => now);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });
  /** The page is busy for `ms`, then runs the timers that came due meanwhile. */
  const busy = (ms: number) => {
    now += ms;
    vi.advanceTimersByTime(TIP_PRESS_MS);
  };
  /** The page is free for `ms`. */
  const free = (ms: number) => {
    now += ms;
    vi.advanceTimersByTime(ms);
  };

  // Regression (the kit, 2026-12-22): a tap of 60 ms on END TURN, on a page busy for 600 ms, opened END TURN's words and
  // ended no turn, one time in four in Chromium: the hold's timer, due while the page was busy, ran before the lift was heard.
  it("is heard before the hold is told: the tap acts and no words open", () => {
    const tips = new Tips({ win: new EventTarget(), doc: new EventTarget() });
    const end = anchor(tips, "End turn", true);
    tips.touchDown(end.press, at(0));
    busy(600);
    expect(open(tips), "the timer ran late: it says nothing yet").toBeNull();
    tips.touchUp(at(60));
    free(1000);
    expect(open(tips)).toBeNull();
    expect(end.took.n, "the control acts").toBe(0);
  });

  it("is heard first where the press itself was handled late, past the hold's time", () => {
    const tips = new Tips({ win: new EventTarget(), doc: new EventTarget() });
    const end = anchor(tips, "End turn", true);
    now = 600;
    tips.touchDown(end.press, at(0));
    free(5);
    expect(open(tips)).toBeNull();
    tips.touchUp(at(60));
    free(1000);
    expect(open(tips)).toBeNull();
  });

  it("still opens the words of a finger that stays down, soon after the page is free again", () => {
    const tips = new Tips({ win: new EventTarget(), doc: new EventTarget() });
    const end = anchor(tips, "End turn", true);
    tips.touchDown(end.press, at(0));
    busy(600);
    expect(open(tips)).toBeNull();
    free(100);
    expect(open(tips)).toBe("End turn");
  });

  // Regression (a film by finger on a slow machine, 2026-12-23): the lift of a tap on a title's button was heard later than
  // the timer waits for it. The tap opened the button's words, began no run, and the next one only closed them.
  it("decides by its own time even after the hold was told: the words close and the click is the control's", () => {
    const win = new EventTarget();
    const tips = new Tips({ win, doc: new EventTarget() });
    const run = anchor(tips, "Regular", true);
    const finger = (type: string, timeStamp: number) => {
      const e = Object.assign(new Event(type), { pointerType: "touch", pointerId: 7, clientX: 100, clientY: 100 });
      Object.defineProperty(e, "timeStamp", { value: timeStamp });
      win.dispatchEvent(e);
    };
    const click = () => {
      const e = new Event("click", { cancelable: true });
      win.dispatchEvent(e);
      return !e.defaultPrevented && run.took.n === 0;
    };
    finger("pointerdown", 0);
    tips.touchDown(run.press, at(0));
    busy(600);
    free(100);
    expect(open(tips), "the hold was told").toBe("Regular");
    finger("pointerup", 60);
    expect(open(tips)).toBeNull();
    expect(click(), "the tap presses").toBe(true);
    // A finger that did stay reads, however late its lift is heard, and presses nothing.
    now = 0;
    finger("pointerdown", 0);
    tips.touchDown(run.press, at(0));
    busy(600);
    free(100);
    finger("pointerup", TIP_PRESS_MS + 50);
    expect(open(tips)).toBe("Regular");
    expect(click(), "the hold's release presses nothing").toBe(false);
  });

  // Found 2026-12-24 where the stage is drawn in software: every timer ran 100 ms late, and a press held for four seconds was no hold.
  it("tells a hold on a page whose every timer runs late", () => {
    const told: string[] = [];
    whenHeld(0, TIP_PRESS_MS, () => told.push("held"));
    for (let i = 0; i < 6; i++) {
      now += TIP_PRESS_MS + 100;
      vi.advanceTimersByTime(TIP_PRESS_MS);
    }
    expect(told).toEqual(["held"]);
  });

  it("tells a hold once and on time on a page that is not busy, and never one called off", () => {
    const told: string[] = [];
    whenHeld(0, TIP_PRESS_MS, () => told.push("held"));
    whenHeld(0, TIP_PRESS_MS, () => told.push("off"))();
    free(TIP_PRESS_MS - 1);
    expect(told).toEqual([]);
    free(1);
    expect(told).toEqual(["held"]);
    free(1000);
    expect(told).toEqual(["held"]);
  });
});
