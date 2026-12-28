// The page under a finger (theme/touch.ts; the YARD kit's touch rules, DESIGN 1.1 rule 5): every skin's stylesheet
// keeps the page from panning, zooming, rubber-banding and pulling to refresh while a drawer's own pan still scrolls; a
// press selects nothing and a finger's calls up no menu; a hover style holds only where a pointer can rest; a card a
// press drags takes no pan at all; a finger's moves where nothing scrolls are the page's alone; and iOS's own pinch is
// stopped. The browser's reading of it is gfx/input/*.touch.spec.ts.

import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { INPUT_ATTR, setInputKind } from "../src/app/input.ts";
import { TOUCH_CSS, installTouchPage } from "../src/theme/touch.ts";
import { Card } from "../src/ui/card/Card.tsx";
import { faceOf } from "./fixture/game.tsx";
import { render, testStore } from "./helpers.ts";

describe("the page under a finger", () => {
  // Regression (a player, 2026-12-23): only a finger's press selected nothing, and a card dragged by mouse as the fight ended
  // left half of the page that came in the browser's blue.
  it("selects nothing by a finger or a mouse, but in a field and, by mouse, in the rules", () => {
    const rules = new Map([...TOUCH_CSS.matchAll(/^(\S.*?) \{ (.*) \}$/gm)].map((m) => [m[1]!, m[2]!]));
    const field = ':is(input, textarea, [contenteditable="true"])';
    expect(rules.get(":root")).toBe("-webkit-user-select: none; user-select: none; -webkit-touch-callout: none;");
    expect(rules.get(`:root:not([${INPUT_ATTR}="touch"]) [data-region="wiki"], ${field}`)).toBe("-webkit-user-select: text; user-select: text;");
    expect(rules.get(field)).toBe("-webkit-touch-callout: default;");
    expect([...rules.values()].filter((r) => r.includes("user-select"))).toHaveLength(2);
  });

  it("gives a card a press drags no pan, and a card it does not the page's", () => {
    const { store } = testStore();
    const dragged = render(store, createElement(Card, { face: faceOf(7, "hit"), w: 152, h: 212, onPointerDown: () => undefined }));
    const still = render(store, createElement(Card, { face: faceOf(7, "hit"), w: 152, h: 212 }));
    expect(dragged).toMatch(/data-card-uid="7"[^>]*style="[^"]*touch-action:none/);
    expect(still).not.toContain("touch-action");
  });

  it("stops iOS's own pinch, and lets it be once uninstalled", () => {
    const doc = new EventTarget() as unknown as Document;
    const stop = installTouchPage(doc, () => true);
    const pinch = new Event("gesturestart", { cancelable: true });
    doc.dispatchEvent(pinch);
    expect(pinch.defaultPrevented).toBe(true);
    const turn = new Event("gesturechange", { cancelable: true });
    doc.dispatchEvent(turn);
    expect(turn.defaultPrevented).toBe(true);
    stop();
    const after = new Event("gesturestart", { cancelable: true });
    doc.dispatchEvent(after);
    expect(after.defaultPrevented).toBe(false);
  });
});

/** An element as the page's rules look at one: its sheet's own values, what it holds, and what stands round it. */
class El extends EventTarget {
  overflowX = "visible"; overflowY = "visible"; touchAction = "auto";
  scrollWidth = 100; clientWidth = 100; scrollHeight = 100; clientHeight = 100;
  field = false;
  parentElement: El | null = null;
  constructor(is: Partial<El> = {}) {
    super();
    Object.assign(this, is);
  }
  closest(): El | null {
    return this.field ? this : (this.parentElement?.closest() ?? null);
  }
}

describe("a finger's moves on the page", () => {
  /** A document whose elements send it what they hear, as long as they stand on it. */
  let doc: EventTarget;
  beforeEach(() => {
    doc = Object.assign(new EventTarget(), { body: { querySelectorAll: () => [] } });
    vi.stubGlobal("Element", El);
    vi.stubGlobal("getComputedStyle", (el: El) => el);
  });
  afterEach(() => vi.unstubAllGlobals());

  const at = (x: number, y: number) => ({ clientX: x, clientY: y });
  /** What the page makes of a touch event: whether the browser may still do its own with it. `gone`: the page it began on is no longer there. */
  function sends(type: string, on: El, touches: readonly object[], gone = false): boolean {
    const e = Object.assign(new Event(type, { cancelable: true }), { touches });
    Object.defineProperty(e, "target", { value: on });
    on.dispatchEvent(e);
    let last: Event = e;
    if (!gone) {
      last = Object.assign(new Event(type, { cancelable: true }), { touches });
      Object.defineProperty(last, "target", { value: on });
      doc.dispatchEvent(last);
    }
    return e.defaultPrevented || last.defaultPrevented;
  }

  // Regression (a game's lead, 2026-12-23): eleven of eighteen first taps were lost on a page that came under a moving finger.
  it("are so to the end, though the page it began on has gone", () => {
    installTouchPage(doc as Document, () => true);
    const on = new El();
    sends("touchstart", on, [at(100, 100)]);
    expect(sends("touchmove", on, [at(180, 100)], true)).toBe(true);
    // And the next finger's are read anew: what the last one touched hears no more of it.
    const list = new El({ overflowY: "auto", scrollHeight: 900 });
    sends("touchstart", list, [at(100, 100)]);
    expect(sends("touchmove", on, [at(180, 100)], true)).toBe(false);
  });

  it("are the browser's in a list that scrolls and in a field, and never on a card a press drags", () => {
    installTouchPage(doc as Document, () => true);
    const moved = (on: El): boolean => (sends("touchstart", on, [at(100, 100)]), sends("touchmove", on, [at(100, 160)]));
    const list = new El({ overflowY: "auto", scrollHeight: 900 });
    expect(moved(new El({ parentElement: list }))).toBe(false);
    expect(moved(new El({ parentElement: new El({ overflowX: "scroll", scrollWidth: 900 }) }))).toBe(false);
    expect(moved(new El({ parentElement: new El({ overflowY: "auto" }) })), "a list that all fits").toBe(true);
    expect(moved(new El({ parentElement: new El({ touchAction: "none", parentElement: list }) })), "a card in the list").toBe(true);
    expect(moved(new El({ field: true }))).toBe(false);
  });

  it("call up no menu when it is held, but in a field, and leave a mouse's right click its own", () => {
    installTouchPage(doc as Document, () => true);
    const asks = (on: El, pointerType?: string): boolean => {
      const e = Object.assign(new Event("contextmenu", { cancelable: true }), pointerType === undefined ? {} : { pointerType });
      Object.defineProperty(e, "target", { value: on });
      doc.dispatchEvent(e);
      return !e.defaultPrevented;
    };
    expect(asks(new El(), "touch")).toBe(false);
    expect(asks(new El({ field: true }), "touch"), "where one pastes").toBe(true);
    expect(asks(new El(), "mouse")).toBe(true);
    // A browser whose menu names no pointer: by what was used last.
    setInputKind("touch", undefined);
    expect(asks(new El())).toBe(false);
    setInputKind("mouse", undefined);
    expect(asks(new El())).toBe(true);
  });
});
