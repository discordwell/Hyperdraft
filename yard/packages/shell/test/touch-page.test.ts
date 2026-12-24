// The page under a finger (theme/touch.ts; the YARD kit's touch rules, DESIGN 1.1 rule 5): every skin's stylesheet
// keeps the page from panning, zooming, rubber-banding and pulling to refresh while a drawer's own pan still scrolls; a
// press selects nothing and a finger's calls up no menu; a hover style holds only where a pointer can rest; a card a
// press drags takes no pan at all; a finger's moves where nothing scrolls are the page's alone; and iOS's own pinch is
// stopped. The browser's reading of it is gfx/input/*.touch.spec.ts and page-change*.spec.ts.

import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { INPUT_ATTR, setInputKind } from "../src/app/input.ts";
import { skinCss } from "../src/theme/css.ts";
import { FINGER_MEDIA, TOUCH_CSS, fingerCanTouch, installTouchPage } from "../src/theme/touch.ts";
import { Card } from "../src/ui/card/Card.tsx";
import { faceOf, tinySkin } from "./fixture/game.tsx";
import { render, testStore } from "./helpers.ts";

/** Every rule of a stylesheet outside an at-rule's block, and those inside each `@media` by its condition. */
function blocks(css: string): { readonly top: string; readonly media: readonly { readonly when: string; readonly body: string }[] } {
  const media: { when: string; body: string }[] = [];
  let top = "";
  let i = 0;
  while (i < css.length) {
    const at = css.indexOf("@media", i);
    if (at < 0) {
      top += css.slice(i);
      break;
    }
    top += css.slice(i, at);
    const open = css.indexOf("{", at);
    let depth = 1;
    let j = open + 1;
    for (; j < css.length && depth > 0; j++) depth += css[j] === "{" ? 1 : css[j] === "}" ? -1 : 0;
    media.push({ when: css.slice(at + 6, open).trim(), body: css.slice(open + 1, j - 1) });
    i = j;
  }
  return { top, media };
}

describe("the page under a finger", () => {
  it("is in every skin's stylesheet", () => {
    expect(skinCss(tinySkin)).toContain(TOUCH_CSS);
  });

  it("neither pans, zooms nor rubber-bands, and leaves a drawer's own pan to scroll it", () => {
    expect(TOUCH_CSS).toMatch(/html, body \{[^}]*touch-action: pan-x pan-y;[^}]*-webkit-tap-highlight-color: transparent;/);
    // No overscroll where a finger can touch the page; a desk's (a trackpad's swipe back) as it was.
    const css = blocks(TOUCH_CSS);
    expect(css.top).not.toContain("overscroll-behavior");
    expect(css.media.filter((m) => m.body.includes("overscroll-behavior"))).toEqual([{ when: "(any-pointer: coarse)", body: " html, body { overscroll-behavior: none; } " }]);
    // No rule takes the pan from anything else: a drawer and a list scroll by touch.
    expect([...TOUCH_CSS.matchAll(/touch-action: ([^;]+);/g)].map((m) => m[1])).toEqual(["pan-x pan-y"]);
  });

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

  it("holds every hover style of the shell only where a pointer can rest", () => {
    const css = blocks(skinCss(tinySkin));
    expect(css.top).not.toContain(":hover");
    const hovering = css.media.filter((m) => m.body.includes(":hover"));
    expect(hovering.length).toBeGreaterThan(0);
    for (const m of hovering) expect(m.when).toBe("(hover: hover)");
    expect(hovering.map((m) => m.body.trim())).toContain(`button:hover:not(:disabled, [data-outline="own"], :has([data-outline="here"])) { outline: 2px solid var(--focus); }`);
  });

  it("draws no frame round a place in the hand whose card is still on its way", () => {
    expect(blocks(skinCss(tinySkin)).media.map((m) => m.body.trim())).toContain("button:hover:has([data-flying]) { outline: none; }");
    const { store } = testStore();
    const draw = () => render(store, createElement(Card, { face: faceOf(7, "hit"), w: 152, h: 212 }));
    expect(draw()).not.toContain("data-flying");
    vi.spyOn(store.fx, "flying").mockReturnValue(true);
    expect(draw()).toContain("data-flying");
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

  // Regression (shell-mend, 2026-12-20; shell-touch's verifier): the pinch was stopped on every device, a desk's trackpad
  // pinch in Safari among them. Not measured on macOS: Linux WebKit sends no gesture events.
  it("stops the pinch only where a finger can touch the page, read at each event, as the overscroll rule", () => {
    const doc = new EventTarget() as unknown as Document;
    let coarse = false;
    const stop = installTouchPage(doc, () => coarse);
    const desk = new Event("gesturestart", { cancelable: true });
    doc.dispatchEvent(desk);
    expect(desk.defaultPrevented, "a desk's trackpad pinch").toBe(false);
    coarse = true;
    const finger = new Event("gesturechange", { cancelable: true });
    doc.dispatchEvent(finger);
    expect(finger.defaultPrevented, "a finger's pinch").toBe(true);
    stop();
  });

  it("reads a finger by the overscroll rule's own query", () => {
    const asked: string[] = [];
    const win = (matches: boolean) => ({ matchMedia: (q: string) => (asked.push(q), { matches }) as MediaQueryList });
    expect(fingerCanTouch(win(true))).toBe(true);
    expect(fingerCanTouch(win(false))).toBe(false);
    expect(fingerCanTouch(undefined)).toBe(false);
    expect(new Set(asked)).toEqual(new Set([FINGER_MEDIA]));
    expect(TOUCH_CSS).toContain(`@media ${FINGER_MEDIA} { html, body { overscroll-behavior: none; } }`);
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
    doc = new EventTarget();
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

  it("are the page's alone past a tap's few px, where nothing under it scrolls", () => {
    const stop = installTouchPage(doc as Document, () => true);
    const on = new El();
    sends("touchstart", on, [at(100, 100)]);
    expect(sends("touchmove", on, [at(104, 104)]), "still a tap").toBe(false);
    expect(sends("touchmove", on, [at(100, 140)])).toBe(true);
    stop();
    sends("touchstart", on, [at(100, 100)]);
    expect(sends("touchmove", on, [at(100, 140)]), "uninstalled").toBe(false);
  });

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

  it("stay the page's as a second finger comes down", () => {
    installTouchPage(doc as Document, () => true);
    const on = new El();
    const other = new El({ parentElement: new El({ overflowY: "auto", scrollHeight: 900 }) });
    sends("touchstart", on, [at(100, 100)]);
    sends("touchstart", other, [at(140, 100), at(300, 300)]);
    expect(sends("touchmove", on, [at(190, 100), at(300, 300)])).toBe(true);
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
