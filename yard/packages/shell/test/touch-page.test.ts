// The page under a finger (theme/touch.ts; the YARD kit's touch rules, DESIGN 1.1 rule 5): every skin's stylesheet
// keeps the page from panning, zooming, rubber-banding and pulling to refresh while a drawer's own pan still scrolls; a
// finger's long press selects nothing and calls up no menu; a hover style holds only where a pointer can rest; a card a
// press drags takes no pan at all; and iOS's own pinch is stopped. The browser's reading of it is gfx/input/*.touch.spec.ts.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { INPUT_ATTR } from "../src/app/input.ts";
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

  it("selects nothing and calls up no menu under a finger, a field excepted, and selects as before under a mouse", () => {
    expect(TOUCH_CSS).toContain('[data-region="app"] { -webkit-touch-callout: none; }');
    expect(TOUCH_CSS).toContain(`:root[${INPUT_ATTR}="touch"] [data-region="app"] { -webkit-user-select: none; user-select: none; }`);
    expect(TOUCH_CSS).toMatch(/:is\(input, textarea, \[contenteditable="true"\]\) \{ -webkit-user-select: text; user-select: text;/);
    // The one rule that takes selection away is the finger's.
    expect(TOUCH_CSS.match(/[^}]*\{[^}]*user-select: none/g)?.map((r) => r.slice(0, r.indexOf("{")).trim())).toEqual([`:root[${INPUT_ATTR}="touch"] [data-region="app"]`]);
  });

  it("holds every hover style of the shell only where a pointer can rest", () => {
    const css = blocks(skinCss(tinySkin));
    expect(css.top).not.toContain(":hover");
    const hovering = css.media.filter((m) => m.body.includes(":hover"));
    expect(hovering.length).toBeGreaterThan(0);
    for (const m of hovering) expect(m.when).toBe("(hover: hover)");
    expect(hovering.map((m) => m.body.trim())).toContain("button:hover:not(:disabled) { outline: 2px solid var(--focus); }");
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
