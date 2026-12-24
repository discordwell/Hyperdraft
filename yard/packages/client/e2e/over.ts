// What lies over something else on the page: a button on words, words on a button, one sign on another. Read off the drawn
// page and not off the layout, so a card that opens in the middle of the room is asked as the rest is.
//
// Regression (a stranger, 2026-12-24): in the office UNDO lay over the FOLLOW of the card he had taken up and over the line
// that says what the job pays. Each stood where its own part of the page had put it, and nothing asked them both.

import type { Page } from "@playwright/test";

/**
 * Every pair of things on the page of which one lies on the other though neither is part of the other: `UNDO on FOLLOW`.
 * What a drawer or a card held up covers whole is not on the page then and is not asked. What a list lets be drawn up clear
 * of a thing at the foot of the screen (UNDO, over the lists of cards on a phone) is not under it for good.
 */
export async function liesOver(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    type Box = { readonly x: number; readonly y: number; readonly r: number; readonly b: number };
    type Thing = { readonly el: Element; readonly box: Box; readonly says: string; readonly is: "pressed" | "words" | "sign"; /** A press on it goes no further. */ readonly takes: boolean };
    const PRESS = "button, a[href], [role=button], input";
    /** A fan of cards lies one over the other, as a hand of cards does; so do the piles, and a figure's chips stand on its picture. */
    const FANNED = "[data-hand-uid], [data-ghost-uid], [data-raised], [data-pile-card], canvas, [data-region=toast], [role=tooltip], [data-explain]";
    const meet = (a: Box, b: Box): Box => ({ x: Math.max(a.x, b.x), y: Math.max(a.y, b.y), r: Math.min(a.r, b.r), b: Math.min(a.b, b.b) });
    const some = (b: Box, least: number): boolean => b.r - b.x > least && b.b - b.y > least;
    const boxOf = (r: DOMRect): Box => ({ x: r.left, y: r.top, r: r.right, b: r.bottom });
    /** The part of a box that what it stands in lets through. */
    const seen = (el: Element, box: Box): Box => {
      let b = meet(box, { x: 0, y: 0, r: innerWidth, b: innerHeight });
      for (let p: Element | null = el; p !== null && p !== document.body; p = p.parentElement) {
        const s = getComputedStyle(p);
        if (s.overflowX !== "visible" || s.overflowY !== "visible") b = meet(b, boxOf(p.getBoundingClientRect()));
      }
      return b;
    };
    /** How far what is in a list can still be drawn up in it, past `top`, which is not in that list. */
    const drawsUp = (el: Element, top: Element): number => {
      for (let p = el.parentElement; p !== null; p = p.parentElement) {
        if (p.contains(top)) return 0;
        if (/auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight + 1) return p.scrollHeight - p.clientHeight - p.scrollTop;
      }
      return 0;
    };
    const faint = (el: Element): boolean => {
      let o = 1;
      for (let p: Element | null = el; p !== null; p = p.parentElement) o *= Number(getComputedStyle(p).opacity);
      return o < 0.15 || !el.checkVisibility({ visibilityProperty: true });
    };
    const alpha = (c: string): number => (c === "transparent" ? 0 : Number(/^rgba\(.*,\s*([\d.]+)\)$/.exec(c)?.[1] ?? 1));
    const filled = (el: Element): boolean => {
      const s = getComputedStyle(el);
      return alpha(s.backgroundColor) > 0.5 || s.backgroundImage !== "none";
    };
    const things: Thing[] = [];
    const root = document.querySelector("#root") ?? document.body;
    const add = (el: Element, r: DOMRect, says: string, is: Thing["is"]): void => {
      if (el.closest(FANNED) !== null || el.closest("[inert]") !== null || faint(el)) return;
      const box = seen(el, boxOf(r));
      if (some(box, 3)) things.push({ el, box, says, is, takes: getComputedStyle(el).pointerEvents !== "none" });
    };
    for (const el of root.querySelectorAll(PRESS)) {
      // A place on a picture that takes a press is no thing of its own there; its words and signs are asked by themselves.
      if (filled(el) && !el.matches(".pop-shade, .hot")) add(el, el.getBoundingClientRect(), (el.getAttribute("data-control") ?? el.getAttribute("aria-label") ?? el.textContent ?? "").trim().slice(0, 40), "pressed");
    }
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n !== null; n = walk.nextNode()) {
      const text = (n.textContent ?? "").trim();
      const el = n.parentElement;
      if (text === "" || el === null || el.closest("style, script, title") !== null) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      // A line's box is taller than its letters.
      for (const r of range.getClientRects()) add(el, new DOMRect(r.x, r.y + r.height * 0.2, r.width, r.height * 0.6), `"${text.slice(0, 40)}"`, "words");
    }
    for (const el of root.querySelectorAll("svg, img")) {
      // The things that lie about in a room are painted on its picture.
      if (el.matches(".hub-pic img")) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 90 && r.height < 90) add(el, r, `the sign ${el.getAttribute("data-sym") || el.getAttribute("alt") || el.closest("[data-tip]")?.getAttribute("data-tip") || el.closest("[class]")?.getAttribute("class") || el.tagName}`, "sign");
    }
    const all = document.head.appendChild(document.createElement("style"));
    all.textContent = "* { pointer-events: auto !important }";
    /** What is printed on a sign: its own number, in the one small part that holds both; and a letter's own shade. */
    const ownPrint = (top: Thing, low: Thing): boolean => {
      if (top.is !== "words") return false;
      if (low.is === "words") return top.says === low.says && Math.abs(top.box.x - low.box.x) < 5 && Math.abs(top.box.y - low.box.y) < 5;
      const part = low.is === "sign" ? low.el.parentElement : null;
      return part !== null && part.contains(top.el) && part.getBoundingClientRect().width < 90;
    };
    /** Two edges that meet by a few pixels are one another's neighbours to a finger; letters are lost by as few as these. */
    const least = (top: Thing, low: Thing): number => (top.is === "words" || low.is === "words" ? 3 : 8);
    const owner = (el: Element): Element => el.closest(PRESS) ?? el;
    const out = new Set<string>();
    for (const top of things)
      for (const low of things) {
        const both = meet(top.box, low.box);
        // Words over the face they are written on take no press from it.
        if (low.is === "pressed" && !top.takes) continue;
        if (top === low || !some(both, least(top, low)) || ownPrint(top, low) || top.el.contains(low.el) || low.el.contains(top.el) || owner(top.el) === owner(low.el)) continue;
        // Words and pictures printed on a picture are of one piece with it.
        if (low.el instanceof HTMLImageElement && low.el.parentElement?.contains(top.el) === true) continue;
        if (drawsUp(low.el, top.el) >= low.el.getBoundingClientRect().bottom - top.box.y) continue;
        const stack = document.elementsFromPoint((both.x + both.r) / 2, (both.y + both.b) / 2);
        const [i, j] = [stack.indexOf(top.el), stack.indexOf(low.el)];
        if (i === -1 || j <= i) continue;
        // Something between them hides the lower: the paper the upper one is written on.
        if (stack.slice(i + 1, j).some((x) => !x.contains(low.el) && filled(x))) continue;
        out.add(`${top.says} on ${low.says}`);
      }
    all.remove();
    return [...out];
  });
}
